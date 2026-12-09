/* Mendez Dance Company — page interactions (no libraries) */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var mq = function (q) { return window.matchMedia ? window.matchMedia(q).matches : false; };
  var reduceMotion = mq('(prefers-reduced-motion: reduce)');
  var onScreen = function (el) {
    if (!el || document.hidden) return false;
    var r = el.getBoundingClientRect();
    return r.bottom > 0 && r.top < (window.innerHeight || 800);
  };

  /* ---------- Always open on the hero ---------- */
  // Don't let the browser restore an old scroll position or jump to a #section in the address.
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (location.hash && history.replaceState) history.replaceState(null, '', location.pathname + location.search);
  window.scrollTo(0, 0);
  window.addEventListener('pageshow', function () { window.scrollTo(0, 0); });

  /* ---------- Hero video ---------- */
  var heroVideo = $('.hero-video');
  if (heroVideo && !reduceMotion) {
    heroVideo.muted = true;
    var p = heroVideo.play && heroVideo.play();
    if (p && p.catch) p.catch(function () {});
  }

  /* ---------- Hero blur (desktop menu open / hovering the headline) ---------- */
  var heroBg = $('[data-x=heroBg]'), heroContent = $('[data-x=heroContent]'), heroText = $('[data-x=heroText]');
  var megaOpen = false, textFocus = false;
  function paintHero() {
    if (!heroBg) return;
    heroBg.style.filter = megaOpen ? 'blur(10px) brightness(0.55)' : (textFocus ? 'blur(8px) brightness(0.6)' : 'none');
    heroBg.style.transform = (megaOpen || textFocus) ? 'scale(1.04)' : 'scale(1)';
    if (heroContent) heroContent.style.opacity = megaOpen ? '0.35' : '1';
  }
  var isTouch = function () { return mq('(hover: none)'); };
  var setFocus = function (on) { if (on !== textFocus) { textFocus = on; paintHero(); } };
  if (heroText) {
    heroText.classList.add('hero-tap');
    // Desktop: blur while hovering the headline
    heroText.addEventListener('mouseenter', function () { if (!isTouch()) setFocus(true); });
    heroText.addEventListener('mouseleave', function () { if (!isTouch()) setFocus(false); });
    heroText.addEventListener('focusin', function () { if (!isTouch()) setFocus(true); });
    heroText.addEventListener('focusout', function () { if (!isTouch()) setFocus(false); });
    // Touch screens: tap the headline to blur, tap again (or anywhere else) to clear.
    heroText.addEventListener('click', function (e) {
      if (!isTouch() || (e.target.closest && e.target.closest('a, button'))) return;
      setFocus(!textFocus);
    });
    document.addEventListener('click', function (e) { if (textFocus && !heroText.contains(e.target)) setFocus(false); });
  }

  /* ---------- Desktop "Performances" menu ---------- */
  var megaBtn = $('[data-x=megaBtn]'), mega = $('#mega-menu');
  function setMega(open) {
    if (!mega || open === megaOpen) return;
    megaOpen = open;
    mega.hidden = !open;
    megaBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    megaBtn.style.background = open ? '#EDEDED' : 'transparent';
    megaBtn.style.color = open ? '#0B0B0B' : '#EDEDED';
    var chev = $('svg', megaBtn); if (chev) chev.style.transform = open ? 'rotate(180deg)' : 'none';
    paintHero();
  }
  if (megaBtn && mega) {
    megaBtn.addEventListener('click', function () { setMega(!megaOpen); });
    megaBtn.addEventListener('mouseenter', function () { setMega(true); });
    $$('[data-x-cm]').forEach(function (el) { el.addEventListener('mouseenter', function () { setMega(false); }); });
    $$('a', mega).forEach(function (a) { a.addEventListener('click', function () { setMega(false); }); });
  }

  /* ---------- Phone menu ---------- */
  var menuBtn = $('[data-x=menuBtn]'), menu = $('#mobile-menu'), menuOpen = false;
  function setMenu(open) {
    if (!menu || open === menuOpen) return;
    menuOpen = open;
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    var bars = $$('span > span', menuBtn);
    if (bars.length === 2) {
      bars[0].style.top = open ? '5px' : '0px'; bars[0].style.transform = 'rotate(' + (open ? 45 : 0) + 'deg)';
      bars[1].style.top = open ? '5px' : '10px'; bars[1].style.transform = 'rotate(' + (open ? -45 : 0) + 'deg)';
    }
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', function () { setMenu(!menuOpen); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setMenu(false); setMega(false); } });
  }

  /* ---------- Header: hidden after the hero, back when scrolling up ---------- */
  var hdr = $('[data-x=hdr]'), hdrIn = $('[data-x=hdrIn]'), hero = $('#top');
  if (hdr) {
    var mode = 'top', lastY = 0, heroH = hero ? hero.offsetHeight : 860, ticking = false;
    hdr.addEventListener('mouseleave', function () { setMega(false); });
    var apply = function (m) {
      hdr.classList.remove('stuck', 'hidden');
      if (m !== 'top') hdr.classList.add(m);
      hdr.style.position = m === 'top' ? 'absolute' : 'fixed';
      if (hdrIn) hdrIn.style.padding = (m === 'top' ? '20px' : '10px') + ' 24px';
    };
    var setMode = function (m) {
      if (m === mode) return;
      var from = mode;
      mode = m;
      if (m === 'stuck' && from === 'top') {
        // Start just above the screen, then slide down into place
        hdr.style.transition = 'none';
        apply('hidden');
        void hdr.offsetHeight;
        hdr.style.transition = '';
        requestAnimationFrame(function () { requestAnimationFrame(function () { if (mode === 'stuck') apply('stuck'); }); });
      } else apply(m);
      if (m === 'hidden') { setMega(false); setMenu(false); setFocus(false); }
    };
    var update = function () {
      ticking = false;
      var y = window.scrollY || window.pageYOffset || 0;
      var up = y < lastY - 4, down = y > lastY + 4, m = mode;
      if (mq('(max-width:700px)')) {
        // Phones: hero header scrolls away with the hero; past the hero the dark bar slides in and stays
        if (y > heroH - 40) m = 'stuck';
        else if (y < 120) m = 'top';
        else if (m === 'stuck') m = 'hidden';
      }
      else if (y <= heroH) m = 'top';
      else if (up) m = 'stuck';
      else if (down || m === 'top') m = 'hidden';
      if (up || down || y <= heroH) lastY = y;
      setMode(m);
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', function () {
      heroH = hero ? hero.offsetHeight : 860;
      update();
    }, { passive: true });
    update();
  }

  /* ---------- About: paragraph, division and photo change every 16 s ---------- */
  var about = $('[data-x=about]'), paras = $$('[data-x=ap]'), divs = $$('[data-x=div]'), photos = $$('[data-x=dphoto]');
  var aboutIdx = 0, aboutPaused = false;
  function paintAbout() {
    var prev = (aboutIdx + 2) % 3;
    paras.forEach(function (p, k) {
      var on = k === aboutIdx;
      p.style.opacity = on ? '1' : '0';
      p.style.transform = on ? 'translateY(0)' : (k === prev ? 'translateY(-28px)' : 'translateY(28px)');
      p.setAttribute('aria-hidden', on ? 'false' : 'true');
    });
    divs.forEach(function (d, k) {
      var on = k === aboutIdx;
      d.style.opacity = on ? '1' : '0';
      d.style.transform = on ? 'none' : 'translateY(8px)';
      d.setAttribute('aria-hidden', on ? 'false' : 'true');
    });
    photos.forEach(function (ph, k) {
      var on = k === aboutIdx;
      ph.style.opacity = on ? '1' : '0';
      ph.style.transform = 'scale(' + (on ? 1 : 1.04) + ')';
      ph.setAttribute('aria-hidden', on ? 'false' : 'true');
    });
  }
  if (paras.length === 3) {
    if (reduceMotion) {
      // Show all three paragraphs stacked, no rotation
      paras.forEach(function (p) { p.style.gridArea = 'auto'; p.style.margin = '0 0 16px'; p.style.opacity = '1'; p.style.transform = 'none'; p.setAttribute('aria-hidden', 'false'); });
    } else {
      if (about) {
        about.addEventListener('mouseenter', function () { aboutPaused = true; });
        about.addEventListener('mouseleave', function () { aboutPaused = false; });
      }
      setInterval(function () {
        if (aboutPaused || !onScreen(about)) return;
        aboutIdx = (aboutIdx + 1) % 3;
        paintAbout();
      }, 16000);
    }
  }

  /* ---------- Stats: rise in when visible; on phones show one at a time ---------- */
  var stats = $('[data-x=stats]'), statI = 0;
  if (stats) {
    if ('IntersectionObserver' in window) {
      var so = new IntersectionObserver(function (entries) {
        if (entries.some(function (en) { return en.isIntersecting; })) { stats.classList.add('in'); so.disconnect(); }
      }, { threshold: 0.3 });
      so.observe(stats);
    } else stats.classList.add('in');
    if (!reduceMotion) {
      setInterval(function () {
        if (!mq('(max-width:700px)') || !onScreen(stats)) return;
        stats.classList.remove('s' + statI);
        statI = (statI + 1) % 4;
        stats.classList.add('s' + statI);
      }, 4000);
    }
  }

  /* ---------- Performances: pick from the playlist ---------- */
  var card = $('[data-x=pc]'), rows = $$('[data-x=prow]');
  if (card && rows.length) {
    var cardImg = $('img', card);
    var cardText = $$('span:last-of-type > span', card);
    // Touch screens: first tap on the thumbnail shows the "Watch full performance" button;
    // only a tap on that button opens the video.
    var setPill = function (on) { card.classList.toggle('pill-on', on); };
    card.addEventListener('click', function (e) {
      if (!isTouch()) return;
      var onPill = e.target.closest && e.target.closest('.play-pill');
      if (onPill && card.classList.contains('pill-on')) return; // open the video
      e.preventDefault();
      setPill(!card.classList.contains('pill-on'));
    });
    document.addEventListener('click', function (e) { if (!card.contains(e.target)) setPill(false); });
    rows.forEach(function (row, i) {
      row.addEventListener('click', function () {
        setPill(false);
        var d = row.dataset;
        card.href = d.href;
        card.setAttribute('aria-label', 'Watch ' + d.title);
        if (cardImg && d.thumb) cardImg.src = d.thumb;
        if (cardText.length === 3) { cardText[0].textContent = d.year; cardText[1].textContent = d.title; cardText[2].textContent = d.event; }
        rows.forEach(function (r, k) {
          var on = k === i;
          r.setAttribute('aria-pressed', on ? 'true' : 'false');
          r.style.borderLeftColor = on ? '#EBF212' : 'transparent';
          r.style.background = on ? '#202125' : 'transparent';
        });
        // Phones and tablets: bring the section label to just under the header so the video is in view
        if (mq('(max-width:900px)')) {
          var label = $('#performances p, #performances h2') || card;
          var y = label.getBoundingClientRect().top + (window.scrollY || window.pageYOffset) - (mq('(max-width:700px)') ? 76 : 96);
          window.scrollTo({ top: Math.max(0, y), behavior: reduceMotion ? 'auto' : 'smooth' });
        }
      });
    });
  }

  /* ---------- Competitions: show / hide the previous competition ---------- */
  var prevBtn = $('[data-x=prevBtn]'), prev = $('#prev-comp');
  if (prevBtn && prev) {
    prevBtn.addEventListener('click', function () {
      var open = prev.hidden;
      prev.hidden = !open;
      prevBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      prevBtn.firstChild.textContent = (open ? 'Hide previous competition' : 'Show previous competition') + ' ';
      var arrow = prevBtn.lastElementChild; if (arrow) arrow.style.transform = open ? 'rotate(180deg)' : 'rotate(0deg)';
    });
  }

  /* ---------- Elevate: hover a row to play its clip; titles scramble ---------- */
  var elList = $('[data-x=elList]'), media = $$('[data-x=elMedia]'), elRows = $$('[data-x=elRow]');
  var names = elRows.map(function (r) { var n = $('.el-name', r); return n ? n.getAttribute('aria-label') : ''; });
  var scrTimer = null;
  function scramble(i) {
    if (reduceMotion) return;
    var el = $('.el-name', elRows[i]); if (!el) return;
    var name = names[i], len = name.length, ticks = 14, t = 0, glyphs = 'XO+';
    if (scrTimer) { clearInterval(scrTimer.id); scrTimer.el.textContent = scrTimer.name; }
    var id = setInterval(function () {
      t++;
      if (t >= ticks) { clearInterval(id); el.textContent = name; scrTimer = null; return; }
      var shown = Math.floor((t / ticks) * len), out = '';
      for (var k = 0; k < len; k++) { var ch = name[k]; out += (k < shown || ch === ' ' || ch === '.') ? ch : glyphs[Math.floor(Math.random() * 3)]; }
      el.textContent = out;
    }, 55);
    scrTimer = { id: id, el: el, name: name };
  }
  function paintElevate(active) {
    media.forEach(function (m, k) {
      var on = k === active;
      m.style.opacity = on ? '1' : '0';
      m.style.filter = on ? 'blur(0px)' : 'blur(24px)';
      m.style.transform = 'scale(' + (on ? 1 : 1.06) + ')';
      var v = $('video', m);
      if (v) { if (on) { var pp = v.play(); if (pp && pp.catch) pp.catch(function () {}); } else v.pause(); }
    });
    elRows.forEach(function (r, k) {
      r.style.opacity = (active > -1 && k !== active) ? '0.4' : '1';
      var n = $('.el-name', r); if (n) n.style.color = k === active ? '#EBF212' : '#EDEDED';
    });
  }
  elRows.forEach(function (r, i) { r.addEventListener('mouseenter', function () { paintElevate(i); scramble(i); }); });
  if (elList) elList.addEventListener('mouseleave', function () { paintElevate(-1); });
  var elevate = $('#elevate');
  if (elevate && 'IntersectionObserver' in window && !reduceMotion) {
    var eo = new IntersectionObserver(function (entries) {
      if (entries.some(function (en) { return en.isIntersecting; })) {
        eo.disconnect();
        elRows.forEach(function (_, i) { setTimeout(function () { scramble(i); }, i * 900); });
      }
    }, { threshold: 0.35 });
    eo.observe(elevate);
  }

  /* ---------- In-page links: land with the section label just under the header ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
    var hash = a.getAttribute('href');
    if (hash.length < 2) return;
    var target = document.getElementById(hash.slice(1));
    if (!target) return;
    e.preventDefault();
    requestAnimationFrame(function () {
      var y = 0;
      if (hash !== '#top') {
        var label = target.querySelector('p, h2') || target;
        y = label.getBoundingClientRect().top + (window.scrollY || window.pageYOffset) - (mq('(max-width:700px)') ? 76 : 96);
      }
      window.scrollTo({ top: Math.max(0, y), behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  });

  /* ---------- OPUS poster slider ---------- */
  var opus = $('[data-x=opus]'), opusIdx = 0;
  if (opus) {
    var go = function (dir) {
      opusIdx = (opusIdx + dir + 2) % 2;
      opus.scrollTo({ left: opusIdx * opus.clientWidth, behavior: reduceMotion ? 'auto' : 'smooth' });
    };
    var pb = $('[data-x=opusPrev]'), nb = $('[data-x=opusNext]');
    if (pb) pb.addEventListener('click', function () { go(-1); });
    if (nb) nb.addEventListener('click', function () { go(1); });
    opus.addEventListener('scroll', function () { if (opus.clientWidth) opusIdx = Math.round(opus.scrollLeft / opus.clientWidth); }, { passive: true });
  }
})();
