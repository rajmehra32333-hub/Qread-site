(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- logo (mark + wordmark, drawn from the final QRead logo) ---------- */
  var uid = 0;
  function logoSVG(dark, animate) {
    uid++;
    var c1 = dark ? '#FF7A66' : '#FF6A55', c2 = dark ? '#7C93FF' : '#2F54EB', c3 = dark ? '#B07CFF' : '#7B3FF2';
    var ink = dark ? '#FFF8EC' : '#14193F', id = 'qm' + uid;
    return '<svg viewBox="-14 -14 560 136" role="img" aria-label="QRead">' +
      '<defs><mask id="' + id + '" maskUnits="userSpaceOnUse" x="-30" y="-30" width="170" height="170"><path d="M10.39,19.49 A50,50 0 1 1 80.51,89.61" fill="none" stroke="#fff" stroke-width="23" stroke-linecap="round"/></mask></defs>' +
      '<path d="M89.61,80.51 A50,50 0 1 1 19.49,10.39" fill="none" stroke-width="23" stroke-linecap="round" stroke="' + c1 + '"/>' +
      '<path d="M10.39,19.49 A50,50 0 1 1 80.51,89.61" fill="none" stroke-width="23" stroke-linecap="round" stroke="' + c2 + '"/>' +
      '<path d="M89.61,80.51 A50,50 0 1 1 19.49,10.39" fill="none" stroke-width="23" stroke-linecap="round" stroke="' + c3 + '" mask="url(#' + id + ')"/>' +
      '<path d="M85.4,85.4 L108,108" fill="none" stroke-width="23" stroke-linecap="round" stroke="' + c3 + '"/>' +
      '<circle ' + (animate ? 'class="dot-wiggle" ' : '') + 'cx="53" cy="52" r="11" fill="#FFB81C"/>' +
      '<g fill="none" stroke="' + ink + '" stroke-width="23" stroke-linecap="round" stroke-linejoin="round">' +
      '<g transform="translate(148,0)"><path d="M0,0 H38 A27,27 0 0 1 38,54 H0 M0,0 V100 M36,54 L68,100"/></g>' +
      '<g transform="translate(253,0)"><path d="M0,66 H68 A34,34 0 1 0 60,88"/></g>' +
      '<g transform="translate(358,0)"><circle cx="34" cy="66" r="34"/><path d="M68,32 V100"/></g>' +
      '<g transform="translate(463,0)"><circle cx="34" cy="66" r="34"/><path d="M68,0 V100"/></g></g></svg>';
  }
  $$('[data-logo]').forEach(function (el) {
    var dark = el.hasAttribute('data-dark');
    el.innerHTML = logoSVG(dark, !dark && !reduce);
  });

  /* logo: always takes you to the top of Home */
  $$('[data-logo]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      if (typeof closeMenu === 'function') closeMenu();
      if (current === 'home' || location.hash === '' || location.hash === '#home') {
        if (location.hash !== '#home') history.replaceState(null, '', '#home');
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      } else {
        location.hash = 'home';
      }
    });
  });

  /* Book buttons always land on the form */
  function toForm() {
    var fcard = $('#formcard'); if (!fcard) return;
    var coarse = window.matchMedia && matchMedia('(pointer:coarse)').matches;
    setTimeout(function () {
      if (window.innerWidth <= 960) fcard.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
      else window.scrollTo({ top: 0, behavior: 'auto' });
      var f = $('#parentName'); if (f && !coarse) f.focus({ preventScroll: true });
    }, 120);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="#book-demo"]'); if (!a) return;
    if (current === 'book-demo') { e.preventDefault(); toForm(); }
  });

  /* ---------- router ---------- */
  var ROUTES = ['home', 'why-phonics', 'how-it-helps', 'why-qread', 'book-demo', 'find-your-level', 'sample-report', 'parent-dashboard', 'why-different', 'parent-login', 'privacy', 'terms'];
  var current = null;
  var ind = $('#ind'), linksEl = $('#links');

  function placeInd(name) {
    var a = $$('a', linksEl).filter(function (x) { return x.getAttribute('href') === '#' + name; })[0];
    if (!a) { ind.style.width = '0px'; return; }
    ind.style.width = a.offsetWidth + 'px';
    ind.style.transform = 'translateX(' + a.offsetLeft + 'px)';
  }
  function route() {
    var h = (location.hash || '').replace('#', '');
    /* in-page sections on Home that the menus link to */
    var ANCH = { 'our-promise': 'ourPromise' }, anchor = ANCH[h] || null;
    if (anchor) h = 'home';
    if (ROUTES.indexOf(h) < 0) h = 'home';
    var first = current === null;
    function toAnchor(late) {
      if (!anchor) return;
      setTimeout(function () {
        var el = document.getElementById(anchor); if (!el) return;
        window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 86, behavior: (reduce || !late) ? 'auto' : 'smooth' });
      }, late ? 60 : 30);
      $$('.links a, .sheet a:not(.btn)').forEach(function (a) { if (a.getAttribute('href') === '#' + ANCH_KEY(anchor)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    }
    function ANCH_KEY(id) { for (var k in ANCH) if (ANCH[k] === id) return k; return ''; }
    if (h === current) { closeMenu(); toAnchor(true); return; }
    current = h;
    $$('.view').forEach(function (v) {
      var on = v.getAttribute('data-view') === h;
      v.hidden = !on;
      v.classList.remove('enter');
      if (on && !first && !reduce) { void v.offsetWidth; v.classList.add('enter'); }
    });
    $$('.links a, .sheet a:not(.btn)').forEach(function (a) {
      if (a.getAttribute('href') === '#' + h) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    placeInd(h);
    closeMenu();
    window.scrollTo({ top: 0, behavior: 'auto' });
    var names = { privacy: 'Privacy Policy', terms: 'Terms and Conditions', home: 'QRead', 'why-phonics': 'Why phonics', 'how-it-helps': 'How it helps', 'why-qread': 'Why QRead', 'book-demo': 'Book a free phonics demo', 'find-your-level': 'Find your child’s level', 'sample-report': 'Sample reports', 'parent-dashboard': 'Parent dashboard', 'why-different': 'What makes QRead different', 'parent-login': 'Parent login' };
    document.title = h === 'home' ? 'QRead | Online phonics classes for kids' : names[h] + ' | QRead';
    armReveals();
    syncFloat();
    if (h === 'home') startBoard(); else stopBoard();
    updatePath();
    if (h === 'book-demo') applyQuizLevel();
    if (h === 'book-demo' && !first) toForm();
    toAnchor(false);
  }
  window.addEventListener('hashchange', route);
  /* same link tapped again: the hash does not change, so scroll ourselves */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="#our-promise"]'); if (!a) return;
    if (location.hash !== '#our-promise') return;
    e.preventDefault(); closeMenu();
    var el = document.getElementById('ourPromise'); if (!el) return;
    setTimeout(function () { window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 86, behavior: reduce ? 'auto' : 'smooth' }); }, 40);
  });
  window.addEventListener('resize', function () { placeInd(current); updatePath(); });

  /* mobile menu */
  var burger = $('#burger'), sheet = $('#sheet');
  function closeMenu() {
    sheet.classList.remove('open'); document.documentElement.classList.remove('menu-open'); burger.setAttribute('aria-expanded', 'false');
    burger.firstElementChild.firstElementChild.setAttribute('href', '#i-menu');
    burger.setAttribute('aria-label', 'Open menu');
  }
  burger.addEventListener('click', function () {
    var open = sheet.classList.toggle('open'); document.documentElement.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.firstElementChild.firstElementChild.setAttribute('href', open ? '#i-close' : '#i-menu');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });

  /* ---------- scroll reveal (starts from a visible state, nudges into place) ---------- */
  var io = null;
  function armReveals() {
    if (reduce || !('IntersectionObserver' in window)) return;
    if (!io) {
      io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.remove('pre'); io.unobserve(e.target); } });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    }
    $$('.view:not([hidden]) [data-r]').forEach(function (el) {
      if (el.__armed) return;
      el.__armed = true;
      var r = el.getBoundingClientRect();
      if (r.top > window.innerHeight * 0.92) { el.classList.add('pre'); io.observe(el); }
    });
  }

  /* ---------- dock + scroll progress ---------- */
  var dock = $('#dock'), fc = $('#floatCta'), prog = $('#prog');
  function syncFloat() {
    if (!dock) return;
    var book = current === 'book-demo';
    var show = book || window.scrollY > 320;
    dock.classList.toggle('show', show);
    dock.classList.toggle('nobook', book);
    fc.tabIndex = (show && !book) ? 0 : -1;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    prog.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, window.scrollY / max) : 0).toFixed(4) + ')';
  }
  window.addEventListener('scroll', syncFloat, { passive: true });

  /* ---------- learning path progress ---------- */
  var path = $('#path');
  function updatePath() {
    if (!path || path.closest('[hidden]')) return;
    var r = path.getBoundingClientRect(), vh = window.innerHeight;
    var p = (vh * 0.6 - r.top) / r.height;
    p = Math.max(0, Math.min(1, p));
    path.style.setProperty('--p', p.toFixed(3));
    $$('.stg', path).forEach(function (s) {
      var sr = s.getBoundingClientRect();
      s.classList.toggle('on', sr.top < vh * 0.62);
    });
  }
  window.addEventListener('scroll', updatePath, { passive: true });

  /* ---------- hero: pointer parallax on the big ring ---------- */
  var big = $('#bigmark');
  if (big && !reduce) {
    window.addEventListener('pointermove', function (e) {
      var x = (e.clientX / window.innerWidth - 0.5) * 22, y = (e.clientY / window.innerHeight - 0.5) * 22;
      big.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + (x * 0.25).toFixed(2) + 'deg)';
    }, { passive: true });
  }



  /* ---------- speech: one helper for every sound on the site ---------- */
  var QSAY = (function () {
    var ok = ('speechSynthesis' in window) && typeof window.SpeechSynthesisUtterance !== 'undefined';
    var voice = null, failed = false;
    function pick() {
      try {
        var vs = speechSynthesis.getVoices() || [];
        var en = vs.filter(function (v) { return /^en[-_]/i.test(v.lang) || /^en$/i.test(v.lang); });
        voice = en.filter(function (v) { return /en[-_]GB/i.test(v.lang) && /female|serena|kate|martha|libby|sonia|google uk english female/i.test(v.name); })[0] ||
          en.filter(function (v) { return /en[-_](GB|IN|AU)/i.test(v.lang); })[0] || en.filter(function (v) { return v.localService; })[0] || en[0] || null;
      } catch (e) { voice = null; }
    }
    if (ok) { pick(); try { speechSynthesis.addEventListener('voiceschanged', pick); } catch (e) { speechSynthesis.onvoiceschanged = pick; } }
    function mk(text, rate, onstart, onend) {
      var u = new SpeechSynthesisUtterance(text);
      if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = 'en-GB';
      u.rate = rate || 0.85; u.pitch = 1.08; u.volume = 1;
      if (onstart) u.onstart = onstart;
      if (onend) u.onend = onend;
      u.onerror = function (e) { if (e && (e.error === 'not-allowed' || e.error === 'synthesis-unavailable' || e.error === 'audio-hardware')) failed = true; };
      return u;
    }
    /* items: [{t:'text', r:rate, on:fn}], must be called straight from a tap */
    function play(items) {
      if (!ok) return false;
      try {
        speechSynthesis.cancel();
        if (speechSynthesis.paused) speechSynthesis.resume();
        items.forEach(function (it) { speechSynthesis.speak(mk(it.t, it.r, it.on, it.end)); });
        return true;
      } catch (e) { return false; }
    }
    return { ok: function () { return ok && !failed; }, play: play, word: function (w) { return play([{ t: w, r: 0.8 }]); } };
  })();
  /* how a phonics teacher would say each sound, written so a speech voice says it well */
  var SOUNDS = { s: 'sss', sh: 'shhh', i: 'ih', p: 'puh', c: 'kuh', k: 'kuh', ck: 'kuh', a: 'aah', t: 'tuh', f: 'fff', r: 'rrr', o: 'aw', g: 'guh', ai: 'ay', n: 'nnn', ch: 'chuh', u: 'uh', m: 'mmm', oo: 'ooo', b: 'buh', h: 'huh', d: 'duh', e: 'eh', l: 'lll' };

  /* ---------- hero: sound-button word card ---------- */
  (function () {
    var box = $('#wcWord'); if (!box) return;
    var W = [
      { w: 'ship', g: ['sh', 'i', 'p'], s: ['/sh/', '/i/', '/p/'] },
      { w: 'cat', g: ['c', 'a', 't'], s: ['/k/', '/a/', '/t/'] },
      { w: 'frog', g: ['f', 'r', 'o', 'g'], s: ['/f/', '/r/', '/o/', '/g/'] },
      { w: 'rain', g: ['r', 'ai', 'n'], s: ['/r/', '/ai/', '/n/'] },
      { w: 'chick', g: ['ch', 'i', 'ck'], s: ['/ch/', '/i/', '/k/'] },
      { w: 'sun', g: ['s', 'u', 'n'], s: ['/s/', '/u/', '/n/'] },
      { w: 'moon', g: ['m', 'oo', 'n'], s: ['/m/', '/oo/', '/n/'] }
    ];
    var i = 0, tk = 0, hint = $('#wcHint'), cnt = $('#wcCount');
    var NOSOUND = 'Sound is not available in this browser. Open the site in Chrome or Safari, and check your phone is not on silent.';
    function render() {
      var d = W[i]; tk++;
      box.innerHTML = d.g.map(function (g, k) {
        return '<button type="button" class="gr' + (g.length > 1 ? ' two' : '') + '" data-k="' + k + '" aria-label="' + g + ', sound ' + d.s[k] + '"><span class="gl">' + g + '</span><span class="mk" aria-hidden="true"></span></button>';
      }).join('');
      box.classList.remove('whole');
      cnt.textContent = (i + 1) + ' of ' + W.length;
      hint.textContent = 'Tap a dot or a bar to hear the sound it marks.';
    }
    function lit(k) { $$('.gr', box).forEach(function (b, n) { b.classList.toggle('on', n === k); }); }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('.gr'); if (!b) return; tk++;
      var k = +b.getAttribute('data-k'); box.classList.remove('whole'); lit(k); buzz(10);
      var g = W[i].g[k], played = QSAY.play([{ t: SOUNDS[g] || g, r: 0.7 }]);
      hint.innerHTML = '<b>' + g + '</b> makes the sound <b>' + W[i].s[k] + '</b>' + (played ? '' : '<small>' + NOSOUND + '</small>');
    });
    $('#wcRead').addEventListener('click', function () {
      var t = ++tk, d = W[i], started = false, finished = false; box.classList.remove('whole');
      function stepTo(k) { if (t !== tk) return; started = true; lit(k); buzz(8); hint.innerHTML = d.s.slice(0, k + 1).join(' '); }
      function done() { if (t !== tk || finished) return; started = true; finished = true; lit(-1); box.classList.add('whole'); buzz([10, 40, 20]); hint.innerHTML = d.s.join(' ') + ' &nbsp;makes&nbsp; <b>' + d.w + '</b>'; }
      /* queue every sound now, inside the tap, so phones allow it */
      var items = d.g.map(function (g, k) { return { t: SOUNDS[g] || g, r: 0.7, on: function () { stepTo(k); } }; });
      items.push({ t: d.w, r: 0.8, on: done });
      var played = QSAY.play(items);
      /* if the browser has no voice, or never starts speaking, still show the blend */
      function visual() {
        var k = 0;
        (function step() { if (t !== tk) return; if (k < d.g.length) { stepTo(k); k++; setTimeout(step, reduce ? 150 : 520); } else { done(); if (!played || !QSAY.ok()) hint.innerHTML += '<small>' + NOSOUND + '</small>'; } })();
      }
      if (!played) visual(); else setTimeout(function () { if (!started && t === tk) { try { speechSynthesis.cancel(); } catch (e) { } played = false; visual(); } }, 1500);
      if (played) setTimeout(function () { if (!finished && t === tk) done(); }, 1500 * (d.g.length + 1));
    });
    $('#wcNext').addEventListener('click', function () { i = (i + 1) % W.length; buzz(8); render(); });
    render();
  })();


  /* ---------- 10-second "book a demo" popup, once per visit ---------- */
  (function () {
    var nd = $('#nudge'), bg = $('#nudgeBg'); if (!nd) return;
    var shown = false, lastFocus = null;
    try { shown = sessionStorage.getItem('qr_nudge') === '1'; } catch (e) { }
    function blocked() {
      var r = (location.hash || '#home').slice(1);
      return r === 'book-demo' || r === 'privacy' || r === 'terms' || document.documentElement.classList.contains('menu-open') ||
        ($('#askp') && !$('#askp').hidden) || (document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName));
    }
    function open() {
      shown = true; try { sessionStorage.setItem('qr_nudge', '1'); } catch (e) { }
      lastFocus = document.activeElement;
      bg.hidden = false; nd.hidden = false;
      requestAnimationFrame(function () { bg.classList.add('in'); nd.classList.add('in'); });
      buzz([12, 60, 18]);
      setTimeout(function () { $('#ndGo').focus({ preventScroll: true }); }, 60);
    }
    function close() {
      nd.classList.remove('in'); bg.classList.remove('in');
      setTimeout(function () { nd.hidden = true; bg.hidden = true; }, 260);
      if (lastFocus && lastFocus.focus) try { lastFocus.focus({ preventScroll: true }); } catch (e) { }
    }
    function tryOpen() { if (shown) return; if (blocked()) { setTimeout(tryOpen, 5000); return; } open(); }
    if (!shown) setTimeout(tryOpen, 10000);
    $('#ndX').addEventListener('click', function () { buzz(8); close(); });
    $('#ndLater').addEventListener('click', function () {
      buzz([8, 30, 8]); nd.classList.add('step2'); nd.setAttribute('aria-labelledby', 'ndT2');
      setTimeout(function () { $('#ndWa').focus({ preventScroll: true }); }, 50);
    });
    $('#ndNo').addEventListener('click', function () { buzz(8); close(); });
    $('#ndWa').addEventListener('click', function () { buzz(14); close(); });
    $('#ndSample').addEventListener('click', function () { buzz(10); close(); });
    bg.addEventListener('click', close);
    $('#ndGo').addEventListener('click', function () { buzz(14); close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !nd.hidden) close(); });
  })();

  /* ---------- ticker ---------- */
  /* teaching order, exactly as QRead teaches it */
  var sounds = 's a t p m n i d o g c k b h u r e l f j v w x y z qu'.split(' ');
  var tr = $('#track');
  /* the line is drawn twice so it can flow round without a gap */
  if (tr) tr.innerHTML = sounds.concat(sounds).map(function (s) {
    var v = /^[aeiou]$/.test(s) ? ' v' : '', two = s.length > 1 ? ' two' : '';
    return '<span class="lt5' + v + two + '"><b>' + s + '</b><i></i></span>';
  }).join('');

  /* ---------- sound blending board ---------- */
  var WORDS = {
    sun: { l: ['s', 'u', 'n'], snd: ['/s/', '/u/', '/n/'],
      svg: '<svg viewBox="0 0 80 80"><g stroke="#FFC21A" stroke-width="5" stroke-linecap="round"><path d="M40 6v9M40 65v9M6 40h9M65 40h9M16 16l6 6M58 58l6 6M64 16l-6 6M22 58l-6 6"/></g><circle cx="40" cy="40" r="18" fill="#FFC21A"/><circle cx="34" cy="37" r="2.4" fill="#14193F"/><circle cx="46" cy="37" r="2.4" fill="#14193F"/><path d="M33 45c3 4 11 4 14 0" stroke="#14193F" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>' },
    bus: { l: ['b', 'u', 's'], snd: ['/b/', '/u/', '/s/'],
      svg: '<svg viewBox="0 0 80 80"><rect x="8" y="20" width="64" height="38" rx="9" fill="#FF6A55"/><rect x="15" y="27" width="14" height="12" rx="3" fill="#FFF8EC"/><rect x="33" y="27" width="14" height="12" rx="3" fill="#FFF8EC"/><rect x="51" y="27" width="14" height="12" rx="3" fill="#FFF8EC"/><rect x="8" y="46" width="64" height="4" fill="#14193F" opacity=".25"/><circle cx="24" cy="60" r="8" fill="#14193F"/><circle cx="56" cy="60" r="8" fill="#14193F"/><circle cx="24" cy="60" r="3" fill="#FFF8EC"/><circle cx="56" cy="60" r="3" fill="#FFF8EC"/></svg>' },
    hat: { l: ['h', 'a', 't'], snd: ['/h/', '/a/', '/t/'],
      svg: '<svg viewBox="0 0 80 80"><ellipse cx="40" cy="56" rx="32" ry="8" fill="#2F54EB"/><path d="M20 54c0-22 8-34 20-34s20 12 20 34z" fill="#7C93FF"/><path d="M21 48h38v7H21z" fill="#FFC21A"/></svg>' }
  };
  var board = $('#board'), tilesEl = $('#tiles'), picEl = $('#pic'), eqEl = $('#eq'), blendBtn = $('#blendBtn');
  var word = 'sun', token = 0, auto = true, timer = null;

  function wait(ms, t) { return new Promise(function (res) { timer = setTimeout(function () { res(t === token); }, ms); }); }
  function setWord(w) {
    word = w; token++;
    var d = WORDS[w];
    board.classList.remove('done');
    picEl.innerHTML = d.svg;
    tilesEl.innerHTML = d.l.map(function (ch, i) {
      return '<button type="button" class="tile" data-i="' + i + '" aria-label="Sound ' + d.snd[i] + '"><i>' + d.snd[i] + '</i>' + ch + '</button>';
    }).join('');
    eqEl.textContent = 'Three sounds, one word.';
    blendBtn.textContent = 'Blend it';
    $$('.words button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-w') === w ? 'true' : 'false'); });
  }
  function hit(i) {
    var t = $$('.tile', tilesEl)[i]; if (!t) return;
    t.classList.add('hit'); setTimeout(function () { t.classList.remove('hit'); }, 520);
  }
  function say(txt) {
    try {
      QSAY.word(txt);
    } catch (e) { /* audio is optional */ }
  }
  function blend(speak) {
    var d = WORDS[word];
    board.classList.add('done');
    eqEl.innerHTML = d.snd.join(' + ') + ' = <b>' + word + '</b>';
    blendBtn.textContent = 'Split it';
    if (speak) say(word);
  }
  function split() {
    board.classList.remove('done');
    eqEl.textContent = 'Three sounds, one word.';
    blendBtn.textContent = 'Blend it';
  }
  async function cycle() {
    var t = token;
    while (auto && t === token) {
      split();
      if (!(await wait(900, t))) return;
      for (var i = 0; i < 3; i++) { hit(i); if (!(await wait(620, t))) return; }
      blend(false);
      if (!(await wait(3200, t))) return;
    }
  }
  function startBoard() {
    if (!board || reduce) { if (board && !board.__init) { setWord('sun'); board.__init = 1; } return; }
    if (!board.__init) { setWord('sun'); board.__init = 1; }
    stopBoard(); token++;
    if (auto) cycle();
  }
  function stopBoard() { clearTimeout(timer); token++; }

  if (board) {
    $('#words').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      auto = false; clearTimeout(timer); setWord(b.getAttribute('data-w'));
    });
    tilesEl.addEventListener('click', function (e) {
      var t = e.target.closest('.tile'); if (!t) return;
      auto = false; token++; clearTimeout(timer);
      if (board.classList.contains('done')) split();
      var i = +t.getAttribute('data-i'); hit(i); say(WORDS[word].l[i]);
    });
    blendBtn.addEventListener('click', function () {
      auto = false; token++; clearTimeout(timer);
      if (board.classList.contains('done')) split(); else blend(true);
    });
  }

  /* ---------- form ---------- */
  var COUNTRIES = ['India', 'United Arab Emirates', 'United States', 'United Kingdom', 'Canada', 'Australia', 'Singapore', 'Saudi Arabia', 'Qatar', 'Kuwait', 'Oman', 'Bahrain', 'New Zealand', 'Ireland', 'Germany', 'France', 'Netherlands', 'Spain', 'Italy', 'Sweden', 'Switzerland', 'South Africa', 'Nigeria', 'Kenya', 'Ghana', 'Egypt', 'Malaysia', 'Indonesia', 'Thailand', 'Philippines', 'Hong Kong', 'Japan', 'South Korea', 'Sri Lanka', 'Nepal', 'Bangladesh', 'Pakistan', 'Mauritius', 'Brazil', 'Mexico', 'Other'];
  var cSel = $('#country'), aSel = $('#childAge');
  if (cSel) COUNTRIES.forEach(function (c) { var o = document.createElement('option'); o.value = o.textContent = c; cSel.appendChild(o); });
  if (aSel) { for (var a = 3; a <= 10; a++) { var o = document.createElement('option'); o.value = String(a); o.textContent = a + ' years'; aSel.appendChild(o); } var o2 = document.createElement('option'); o2.value = '11+'; o2.textContent = '11 or older'; aSel.appendChild(o2); }
  var CFG = { phone: '919205657151', base: 'Asia/Kolkata', slotsIST: ['10:00', '12:00', '16:00', '18:00', '19:30'], daysOffIST: [0], days: 14, leadHours: 12 , sb: { url: 'https://ligkfteigomupiaxtyiz.supabase.co', key: 'sb_publishable_b_ALGMwqr7f6_fj2Q8D3lg_aGZkgjt5' } };

  /* ---------- visit counter: only on the live site ---------- */
  if (!window.claude && /(^|\.)qread\.in$/.test(location.hostname)) {
    fetch(CFG.sb.url + '/rest/v1/site_visits', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: CFG.sb.key, Prefer: 'return=minimal' },
      body: JSON.stringify({ page: location.pathname.slice(0, 200) })
    }).catch(function () { });
  }
  var sel = { day: '', t: 0 };
  var tzEl = $('#tz');
  try { if (tzEl && !tzEl.value) tzEl.value = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { }

  var form = $('#demoForm');
  function setBad(el, bad) { var f = el.closest('.fld'); if (f) f.classList.toggle('bad', bad); }
  function val(id) { return ($('#' + id).value || '').trim(); }
  function checkedVal(name) { var r = $('input[name=' + name + ']:checked', form); return r ? r.value : ''; }
  function validate() {
    var bad = [];
    function need(id, ok) { var el = $('#' + id); setBad(el, !ok); if (!ok) bad.push(el); }
    need('parentName', val('parentName').length > 1);
    need('email', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val('email')));
    need('phone', val('phone').replace(/[^\d]/g, '').length >= 8);
    need('country', !!val('country'));
    need('childName', val('childName').length > 0);
    need('childAge', !!val('childAge'));
    var lv = !!checkedVal('level'); $('#levelFld').classList.toggle('bad', !lv); if (!lv) bad.push($('#lvl1'));
    var sl = !!sel.t; $('#slotFld').classList.toggle('bad', !sl); if (!sl) bad.push($('#dayStrip').firstChild || $('#tz'));
    var cn = $('#consent').checked; $('#consentErr').style.display = cn ? 'none' : 'block'; if (!cn) bad.push($('#consent'));
    return bad;
  }
  $$('input,select,textarea', form).forEach(function (el) {
    el.addEventListener('input', function () { if (el.closest('.fld.bad')) el.closest('.fld').classList.remove('bad'); if (el.name === 'consent') $('#consentErr').style.display = 'none'; });
  });

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  async function save(data) {
    /* On qread.in: Supabase when configured, otherwise finish on WhatsApp. Inside Claude: the artifact database. */
    if (!window.claude) {
      if (CFG.sb && CFG.sb.url && CFG.sb.key) {
        var res = await fetch(CFG.sb.url + '/rest/v1/demo_requests', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', apikey: CFG.sb.key, Prefer: 'return=minimal' },
          body: JSON.stringify({
            parent_name: data.parentName, email: data.email, phone: data.phone, country: data.country,
            child_name: data.childName, child_age: data.childAge, level: data.level,
            demo_start: data.demoStartUTC, demo_local: data.demoLocal, demo_ist: data.demoIST,
            time_zone: data.timeZone, notes: data.notes, parent_consent: true,
            updates_email: data.updatesEmail, updates_whatsapp: data.updatesWhatsApp, policy_version: data.policyVersion
          })
        });
        if (!res.ok) throw new Error('save ' + res.status);
        return 'saved';
      }
      return 'whatsapp';
    }
    var db = null;
    try { db = await Promise.race([window.claude.use('db'), new Promise(function (r) { setTimeout(function () { r(null); }, 8000); })]); } catch (e) { db = null; }
    if (!db) throw new Error('offline');
    var id = 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    await db.doc('demoRequests/' + id).set(data);
    return id;
  }
  function consentLines(d) {
    return 'Parent consent (policy ' + d.policyVersion + '): yes\nUpdates by email: ' + (d.updatesEmail ? 'yes' : 'no') + '\nUpdates on WhatsApp: ' + (d.updatesWhatsApp ? 'yes' : 'no');
  }
  function waBooking(d) {
    var t = 'Hi QRead, I would like to book a free phonics demo.\nChild: ' + d.childName + ', age ' + d.childAge + '\nLevel: ' + d.level + '\nDemo: ' + d.demoLocal + ' (' + d.timeZone + '), ' + d.demoIST + ' IST\nParent: ' + d.parentName + '\nEmail: ' + d.email + '\nPhone: ' + d.phone + '\nCountry: ' + d.country + (d.notes ? '\nNotes: ' + d.notes : '') + '\n' + consentLines(d);
    return 'https://wa.me/' + CFG.phone + '?text=' + encodeURIComponent(t);
  }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    var msg = $('#formmsg'); msg.className = 'formmsg'; msg.innerHTML = '';
    var bad = validate();
    if (bad.length) { goStep(stepOf(bad[0]), false); buzz([30, 40, 30]); bad[0].focus({ preventScroll: false }); return; }
    var data = {
      parentName: val('parentName'), email: val('email'), phone: val('phone'), country: val('country'),
      childName: val('childName'), childAge: val('childAge'), level: checkedVal('level'),
      demoStartUTC: new Date(sel.t).toISOString(), demoLocal: slotLabel(sel.t, tzNow()), demoIST: slotLabel(sel.t, CFG.base), timeZone: tzNow(), notes: val('notes'),
      parentConsent: true, updatesEmail: $('#updEmail').checked, updatesWhatsApp: $('#updWa').checked, policyVersion: '1.0', status: 'new', createdAt: new Date().toISOString()
    };
    var btn = $('#sendBtn'); btn.disabled = true; btn.style.opacity = .7; btn.firstChild.textContent = 'Sending… ';
    try {
      var how = await save(data);
      buzz([25, 50, 25, 50, 70]);
      showDone(data, how === 'whatsapp');
    } catch (err) {
      btn.disabled = false; btn.style.opacity = 1; btn.firstChild.textContent = 'Book my free demo ';
      var text = 'QRead demo request\nParent: ' + data.parentName + '\nEmail: ' + data.email + '\nPhone: ' + data.phone + '\nCountry: ' + data.country +
        '\nChild: ' + data.childName + ', age ' + data.childAge + '\nLevel: ' + data.level + '\nDemo: ' + data.demoLocal + ' (' + data.timeZone + '); ' + data.demoIST + ' IST\nNotes: ' + data.notes + '\n' + consentLines(data);
      msg.className = 'formmsg show';
      msg.innerHTML = 'We could not send this just now, and nothing has been lost. Send your details to us on WhatsApp instead, or try again in a moment.<a class="btn wa-send" target="_blank" rel="noopener" href="https://wa.me/' + CFG.phone + '?text=' + encodeURIComponent(text) + '">Send on WhatsApp</a><textarea readonly id="fallbackText" aria-label="Your details">' + esc(text) + '</textarea>';
      $('#fallbackText').addEventListener('focus', function () { this.select(); });
    }
  });

  function showDone(d, waOnly) {
    var wrap = $('#formwrap');
    wrap.innerHTML =
      '<div class="thanks" role="status"><svg class="mk" viewBox="-20 -20 150 150" aria-hidden="true">' +
      '<defs><mask id="dm" maskUnits="userSpaceOnUse" x="-30" y="-30" width="190" height="190"><path d="M10.39,19.49 A50,50 0 1 1 80.51,89.61" fill="none" stroke="#fff" stroke-width="21" stroke-linecap="round"/></mask></defs>' +
      '<path class="bm-c" pathLength="100" d="M89.61,80.51 A50,50 0 1 1 19.49,10.39"/><path class="bm-b" pathLength="100" d="M10.39,19.49 A50,50 0 1 1 80.51,89.61"/>' +
      '<path class="bm-v" d="M89.61,80.51 A50,50 0 1 1 19.49,10.39" mask="url(#dm)"/><path class="bm-t" d="M85.4,85.4 L108,108" fill="none"/><circle class="bm-d" cx="53" cy="52" r="11"/></svg>' +
      '<h2>Thank you, ' + esc(d.parentName.split(' ')[0]) + '.</h2>' +
      (waOnly ? '<p class="lead" style="text-align:center">One last step: send these details to us on WhatsApp, and we will confirm ' + esc(d.childName) + '’s free demo.</p>'
              : '<p class="lead" style="text-align:center">We have your request for ' + esc(d.childName) + '. We will be in touch to confirm the time of the free demo.</p>') +
      '<div class="recap"><div><span>Child</span><b>' + esc(d.childName) + ', ' + esc(d.childAge) + '</b></div><div><span>Demo time</span><b>' + esc(d.demoLocal) + '</b></div><div><span>Your time zone</span><b>' + esc(d.timeZone) + '</b></div><div><span>We will contact you at</span><b>' + esc(d.email) + '</b></div></div>' +
      '<div class="done-act"><a class="btn wa-send" target="_blank" rel="noopener" href="' + waBooking(d) + '">' + (waOnly ? 'Send on WhatsApp' : 'Confirm on WhatsApp') + '</a><a class="btn line" href="#home">Back to home</a></div>' +
      '<p class="done-fine">' + (waOnly ? 'Your slot is held once we reply on WhatsApp.' : 'Tap “Confirm on WhatsApp” to get your class link faster.') + '</p></div>';
    $('#formcard').scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
  }

  /* ---------- fixed demo slots ---------- */
  function tzNow() {
    var z = (tzEl && tzEl.value || '').trim();
    try { new Intl.DateTimeFormat('en', { timeZone: z }); return z || Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { return Intl.DateTimeFormat().resolvedOptions().timeZone || CFG.base; }
  }
  function fmt(opts, tz) { return new Intl.DateTimeFormat('en-GB', Object.assign({ timeZone: tz }, opts)); }
  function slotLabel(t, tz) { return fmt({ weekday: 'short', day: 'numeric', month: 'short' }, tz).format(t) + ', ' + fmt({ hour: 'numeric', minute: '2-digit', hour12: true }, tz).format(t).toUpperCase(); }
  function allSlots() {
    var out = [], now = Date.now(), ist = new Date(now + 5.5 * 3600e3);
    for (var i = 0; i <= CFG.days; i++) {
      var d = new Date(Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate() + i));
      if (CFG.daysOffIST.indexOf(d.getUTCDay()) >= 0) continue;
      CFG.slotsIST.forEach(function (s) {
        var hm = s.split(':'), t = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), +hm[0], +hm[1]) - 5.5 * 3600e3;
        if (t > now + CFG.leadHours * 3600e3) out.push(t);
      });
    }
    return out;
  }
  function renderSlots() {
    var tz = tzNow(), key = fmt({ year: 'numeric', month: '2-digit', day: '2-digit' }, tz);
    var byDay = {}, order = [];
    allSlots().forEach(function (t) { var k = key.format(t).split('/').reverse().join('-'); if (!byDay[k]) { byDay[k] = []; order.push(k); } byDay[k].push(t); });
    if (sel.t && !allSlots().some(function (t) { return t === sel.t; })) sel = { day: '', t: 0 };
    if (sel.t) sel.day = key.format(sel.t).split('/').reverse().join('-');
    var strip = $('#dayStrip'), grid = $('#slotGrid');
    strip.innerHTML = order.map(function (k) {
      var t = byDay[k][0];
      return '<button type="button" class="day" data-k="' + k + '" aria-pressed="' + (k === sel.day) + '"><span>' + fmt({ weekday: 'short' }, tz).format(t) + '</span><b>' + fmt({ day: 'numeric' }, tz).format(t) + '</b><span>' + fmt({ month: 'short' }, tz).format(t) + '</span></button>';
    }).join('');
    function showDay(k) {
      grid.innerHTML = (byDay[k] || []).map(function (t) {
        return '<button type="button" class="slot" data-t="' + t + '" aria-pressed="' + (t === sel.t) + '">' + fmt({ hour: 'numeric', minute: '2-digit', hour12: true }, tz).format(t).toUpperCase() + '</button>';
      }).join('');
    }
    showDay(sel.day);
    summary();
    strip.onclick = function (e) {
      var b = e.target.closest('.day'); if (!b) return;
      sel.day = b.getAttribute('data-k'); if (sel.t && byDay[sel.day].indexOf(sel.t) < 0) sel.t = 0;
      $$('.day', strip).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      showDay(sel.day); summary(); progress();
    };
    grid.onclick = function (e) {
      var b = e.target.closest('.slot'); if (!b) return;
      sel.t = +b.getAttribute('data-t'); $('#slotFld').classList.remove('bad');
      $$('.slot', grid).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      summary(); progress();
    };
  }
  function summary() {
    var s = $('#slotSummary'), tz = tzNow();
    s.textContent = sel.t ? 'Your demo: ' + slotLabel(sel.t, tz) + ' (' + tz + '). That is ' + fmt({ hour: 'numeric', minute: '2-digit', hour12: true }, CFG.base).format(sel.t).toUpperCase() + ' in India.' : (sel.day ? 'Now pick a time.' : 'Choose a day to see open times.');
  }
  var tzT; tzEl.addEventListener('input', function () { clearTimeout(tzT); tzT = setTimeout(renderSlots, 350); });
  renderSlots();

  /* ---------- form progress ---------- */
  function ok(id, re) { var v = ($('#' + id).value || '').trim(); return re ? re.test(v) : v.length > 0; }
  function progress() {
    var s1 = ok('parentName') && ok('email', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/) && ok('phone', /\d{8,}/) && ok('country');
    var s2 = ok('childName') && ok('childAge') && !!checkedVal('level');
    var s3 = !!sel.t;
    [s1, s2, s3].forEach(function (v, i) { $$('#fsteps li')[i].classList.toggle('done', v); });
  }
  form.addEventListener('input', progress); form.addEventListener('change', progress);
  /* ---------- three-step booking wizard ---------- */
  var fsets = $$('fieldset', form), stepI = 0;
  form.classList.add('wiz');
  fsets.forEach(function (fs, i) {
    var nav = document.createElement('div'); nav.className = 'wnav';
    if (i === fsets.length - 1) { var sr = $('.sendrow', form); if (sr) sr.insertAdjacentHTML('afterbegin', '<button type="button" class="btn line wback">Back</button>'); return; }
    if (i > 0) nav.innerHTML += '<button type="button" class="btn line wback">Back</button>';
    nav.innerHTML += '<button type="button" class="btn wnext">Continue <svg class="ico"><use href="#i-arrow"/></svg></button>';
    fs.appendChild(nav);
  });
  function stepOk(i) {
    var bad = [];
    function need(id, ok) { var el = $('#' + id); setBad(el, !ok); if (!ok) bad.push(el); }
    if (i === 0) {
      need('childName', val('childName').length > 0);
      need('childAge', !!val('childAge'));
      var lv = !!checkedVal('level'); $('#levelFld').classList.toggle('bad', !lv); if (!lv) bad.push($('#lvl1'));
    } else if (i === 1) {
      var sl = !!sel.t; $('#slotFld').classList.toggle('bad', !sl); if (!sl) bad.push($('#dayStrip').querySelector('button') || $('#tz'));
    }
    return bad;
  }
  function goStep(i, focus) {
    stepI = Math.max(0, Math.min(fsets.length - 1, i));
    fsets.forEach(function (fs, k) { fs.classList.toggle('on', k === stepI); });
    form.classList.toggle('last', stepI === fsets.length - 1);
    $$('#fsteps li').forEach(function (li, k) { li.classList.toggle('cur', k === stepI); li.classList.toggle('past', k < stepI); });
    if (focus) {
      var card = $('#formcard'); var r = card.getBoundingClientRect();
      if (r.top < 0 || r.top > window.innerHeight * .4) window.scrollTo({ top: window.scrollY + r.top - 90, behavior: reduce ? 'auto' : 'smooth' });
      var first = $('input:not([type=radio]),select', fsets[stepI]);
      if (first && window.matchMedia('(hover:hover)').matches) setTimeout(function () { first.focus({ preventScroll: true }); }, 250);
    }
  }
  function stepOf(el) { for (var k = 0; k < fsets.length; k++) if (fsets[k].contains(el)) return k; return fsets.length - 1; }
  form.addEventListener('click', function (e) {
    var n = e.target.closest('.wnext'), b = e.target.closest('.wback');
    if (n) { var bad = stepOk(stepI); if (bad.length) { buzz([30, 40, 30]); bad[0].focus(); return; } buzz(14); goStep(stepI + 1, true); }
    if (b) { buzz(10); goStep(stepI - 1, true); }
  });
  $$('#fsteps li').forEach(function (li, k) { li.addEventListener('click', function () { if (k < stepI) { buzz(10); goStep(k, true); } }); });
  form.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && stepI < fsets.length - 1) { e.preventDefault(); var nb = $('.wnext', fsets[stepI]); if (nb) nb.click(); }
  });
  form.addEventListener('change', function (e) { if (e.target.name === 'level') buzz(8); });
  goStep(0, false);

  ['email', 'phone'].forEach(function (id) {
    $('#' + id).addEventListener('blur', function () { if (this.value.trim()) { var re = id === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/ : /\d{8,}/; setBad(this, !re.test(id === 'phone' ? this.value.replace(/\D/g, '') : this.value.trim())); } });
  });

  /* ---------- ask anything (routes to WhatsApp) ---------- */
  var askp = $('#askp'), askBtn = $('#askBtn'), askText = $('#askText'), askName = $('#askName'), askSend = $('#askSend');
  function waLink(msg) { return 'https://wa.me/' + CFG.phone + '?text=' + encodeURIComponent(msg); }
  function askUpdate() {
    var q = askText.value.trim(), n = askName.value.trim();
    var msg = 'Hi QRead! ' + q + (n ? '\n\n- ' + n : '');
    askSend.href = q ? waLink(msg) : '#';
    askSend.setAttribute('aria-disabled', q ? 'false' : 'true');
  }
  function askOpen(o) {
    askp.hidden = !o; askBtn.setAttribute('aria-expanded', o ? 'true' : 'false');
    if (o) setTimeout(function () { askText.focus(); }, 60);
  }
  askBtn.addEventListener('click', function () { askOpen(askp.hidden); });
  $('#askX').addEventListener('click', function () { askOpen(false); askBtn.focus(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !askp.hidden) { askOpen(false); askBtn.focus(); } });
  $('#askChips').addEventListener('click', function (e) { var c = e.target.closest('.chip'); if (!c) return; askText.value = c.textContent; askUpdate(); askText.focus(); });
  askText.addEventListener('input', askUpdate); askName.addEventListener('input', askUpdate);
  askSend.addEventListener('click', function (e) { if (askSend.getAttribute('aria-disabled') === 'true') e.preventDefault(); });
  askUpdate();


  /* ---------- phonics listening game ---------- */
  (function () {
    var q = $('#gQ'); if (!q) return;
    var opts = $('#gOpts'), msg = $('#gMsg'), dots = $$('#gDots i'), endEl = $('#gEnd');
    var rounds = [{ s: '/s/', w: 'sun' }, { s: '/b/', w: 'bus' }, { s: '/h/', w: 'hat' }], r = 0, busy = false;
    function shuffle(a) { return a.map(function (x) { return [Math.random(), x]; }).sort(function (x, y) { return x[0] - y[0]; }).map(function (x) { return x[1]; }); }
    function render() {
      busy = false; endEl.hidden = true;
      var t = rounds[r];
      q.innerHTML = 'Tap the picture that starts with <b>' + t.s + '</b>';
      msg.textContent = 'Say each word out loud and listen.';
      dots.forEach(function (d, i) { d.classList.toggle('on', i < r); });
      opts.innerHTML = shuffle(['sun', 'bus', 'hat']).map(function (w) { return '<button type="button" class="gopt" data-w="' + w + '" aria-label="' + w + '">' + WORDS[w].svg + '<span>' + w + '</span></button>'; }).join('');
    }
    opts.addEventListener('click', function (e) {
      var b = e.target.closest('.gopt'); if (!b || busy) return;
      var t = rounds[r];
      if (b.getAttribute('data-w') === t.w) {
        busy = true; b.classList.add('ok'); msg.textContent = 'Yes! ' + t.w + ' starts with ' + t.s + '.'; buzz([20, 40, 20]);
        setTimeout(function () {
          r++;
          if (r >= rounds.length) {
            dots.forEach(function (d) { d.classList.add('on'); });
            q.textContent = 'You heard all three sounds!'; opts.innerHTML = '';
            msg.textContent = 'This is how a QRead class feels: small wins, one after another.'; endEl.hidden = false; buzz([25, 50, 25, 50, 70]);
          } else render();
        }, 1200);
      } else { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); msg.textContent = 'Nearly! Listen for ' + t.s + ' at the start, and try again.'; buzz(30); }
    });
    $('#gAgain').addEventListener('click', function () { r = 0; render(); });
    render();
  })();


  /* ---------- readiness quiz ---------- */
  var quizLevel = null;
  function applyQuizLevel() {
    if (!quizLevel || !form || checkedVal('level')) return;
    var r = $('#' + quizLevel.id); if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); }
  }
  (function () {
    var box = $('#quiz'); if (!box) return;
    var Q = [
      { q: 'Does your child know the sounds that letters make, like /s/ for the letter s?', h: 'The sound, not the letter name.', o: ['Not yet', 'A few letters', 'Most letters'] },
      { q: 'If you say the sounds /c/ /a/ /t/ slowly, can your child tell you the word?', h: 'This is called blending.', o: ['Not yet', 'Sometimes', 'Yes, usually'] },
      { q: 'Can your child read simple words such as “sit” or “pen” by themselves?', h: 'Without help from you or the pictures.', o: ['Not yet', 'A few', 'Yes, quite a lot'] },
      { q: 'What happens with words like “ship” or “rain”, where two letters make one sound?', h: 'Pick the closest.', o: ['We have not tried these', 'They stumble or guess', 'They read many of them'] },
      { q: 'When your child meets a new word, what do they usually do?', h: 'Think of the last time you read together.', o: ['Wait for me to read it', 'Guess from the picture or first letter', 'Try to sound it out'] }
    ];
    var LV = [
      { id: 'lvl1', name: 'Just starting', stage: 0, body: 'We begin with listening games and the first few letter sounds, so your child builds a strong base without any pressure.', why: 'Letter sounds and blending are still new, which is a perfectly normal place to begin.' },
      { id: 'lvl2', name: 'Knows some letter sounds', stage: 1, body: 'We fill the gaps in the letter sounds, then start blending those sounds into short words.', why: 'Your child has made a start with letter sounds. Blending them into words is the next big step.' },
      { id: 'lvl3', name: 'Reads a few simple words', stage: 2, body: 'We widen the words your child can read and introduce letter teams like sh, ch and ee.', why: 'Your child can already read simple words. Letter teams and tricky words will unlock a lot more.' },
      { id: 'lvl4', name: 'Reads, but guesses or struggles', stage: 3, body: 'We swap guessing for a method that works on any new word, and build fluency from there.', why: 'Your child reads some words but leans on guessing. A sound-by-sound method gives them something that keeps working.' }
    ];
    var STAGES = ['Letter sounds', 'Blending', 'Letter teams', 'Tricky words', 'Fluent reading'];
    var ans = [], i = 0;
    function score() {
      var s = ans.reduce(function (t, x) { return t + x; }, 0);
      if (ans[2] >= 1 && ans[4] === 1) return LV[3];
      if (s <= 3) return LV[0];
      if (s <= 6) return LV[1];
      return LV[2];
    }
    function ask() {
      var d = Q[i];
      box.innerHTML = '<div class="qprog"><span>Question ' + (i + 1) + ' of ' + Q.length + '</span><div class="qbar"><i style="width:' + (i / Q.length * 100) + '%"></i></div></div>' +
        '<h2>' + d.q + '</h2><p class="qhint">' + d.h + '</p><div class="qopts">' +
        d.o.map(function (t, k) { return '<button type="button" class="qopt' + (ans[i] === k ? ' on' : '') + '" data-k="' + k + '">' + t + '</button>'; }).join('') +
        '</div><div class="qnav"><button type="button" class="qback" id="qBack"' + (i === 0 ? ' disabled' : '') + '>&larr; Back</button><span class="qfine">Just a guide, not a test.</span></div>';
      $('#qBack').addEventListener('click', function () { if (i > 0) { i--; ask(); } });
      $$('.qopt', box).forEach(function (b) {
        b.addEventListener('click', function () {
          ans[i] = +b.getAttribute('data-k'); $$('.qopt', box).forEach(function (x) { x.classList.toggle('on', x === b); });
          setTimeout(function () { if (i < Q.length - 1) { i++; ask(); } else result(); }, 260);
        });
      });
    }
    function result() {
      var lv = score(); quizLevel = lv;
      box.innerHTML = '<div class="qres"><span class="badge">Good place to start</span><h2>' + lv.name + '</h2>' +
        '<p class="lead" style="max-width:none">' + lv.body + '</p>' +
        '<div class="qstage" aria-label="Where this sits on the phonics road">' + STAGES.map(function (s, k) { return '<span class="' + (k === lv.stage ? 'here' : '') + '">' + s + '</span>'; }).join('') + '</div>' +
        '<div class="why"><b>Why this fits:</b> ' + lv.why + '</div>' +
        '<div class="cta-row"><a class="btn" href="#book-demo">Book a free phonics demo <svg class="ico"><use href="#i-arrow"/></svg></a><button type="button" class="btn line" id="qAgain">Take it again</button></div>' +
        '<p class="qfine">This is a friendly guide, not a test. Your teacher will check where your child really is in the demo class, and we will already know where to begin.</p></div>';
      $('#qAgain').addEventListener('click', function () { ans = []; i = 0; quizLevel = null; ask(); });
      buzz([25, 50, 25, 50, 70]);
      box.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
    }
    ask();
  })();

  /* ---------- haptics ---------- */
  function buzz(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { } }
  window.__buzz = buzz;
  document.addEventListener('pointerdown', function (e) {
    if (e.target.closest('.btn,.fab,.opt,.tile,.words button,.chip,.day,.slot,summary,.burger,.x,.qopt,.gopt')) buzz(9);
  }, { passive: true });
  /* buttons stay in place: no magnetic pull towards the pointer */

  route();
  if (!location.hash) current = 'home';

  /* ---------- Dot, the QRead mascot ---------- */
  function dotSVG() {
    return '<svg viewBox="0 0 100 112" role="img" aria-label="Dot, the QRead mascot">' +
      '<path d="M50 14c-3-9 2-13 8-12-1 5-3 9-8 12z" fill="#2F54EB" stroke="#14193F" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M40 16c-6-6-12-3-13 2 6 2 10 1 13-2z" fill="#FF6A55" stroke="#14193F" stroke-width="3" stroke-linejoin="round"/>' +
      '<ellipse cx="34" cy="102" rx="12" ry="7" fill="#FF6A55" stroke="#14193F" stroke-width="3"/>' +
      '<ellipse cx="66" cy="102" rx="12" ry="7" fill="#FF6A55" stroke="#14193F" stroke-width="3"/>' +
      '<path d="M10 60c-8-3-9-14-3-18M90 60c8-3 9-14 3-18" fill="none" stroke="#14193F" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="50" cy="60" r="41" fill="#FFC21A" stroke="#14193F" stroke-width="3.5"/>' +
      '<path d="M22 44c4-8 11-13 19-14" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="5" stroke-linecap="round"/>' +
      '<g class="eye blink"><ellipse cx="36" cy="55" rx="10" ry="12" fill="#fff" stroke="#14193F" stroke-width="3"/><circle class="pp" cx="37" cy="57" r="5.2" fill="#14193F"/><circle cx="39" cy="54.6" r="1.7" fill="#fff"/></g>' +
      '<g class="eye blink"><ellipse cx="64" cy="55" rx="10" ry="12" fill="#fff" stroke="#14193F" stroke-width="3"/><circle class="pp" cx="63" cy="57" r="5.2" fill="#14193F"/><circle cx="65" cy="54.6" r="1.7" fill="#fff"/></g>' +
      '<ellipse cx="22" cy="72" rx="6" ry="4" fill="#FF6A55" opacity=".55"/><ellipse cx="78" cy="72" rx="6" ry="4" fill="#FF6A55" opacity=".55"/>' +
      '<path d="M40 76c4 8 16 8 20 0" fill="#14193F" stroke="#14193F" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/>' +
      '<path d="M45 81c3 2 7 2 10 0" fill="none" stroke="#FF6A55" stroke-width="3" stroke-linecap="round"/>' +
      '</svg>';
  }
  $$('[data-dotface]').forEach(function (el) { el.innerHTML = dotSVG(); });
  var dots = $$('[data-dot]');
  dots.forEach(function (el) {
    el.innerHTML = dotSVG();
    el.setAttribute('role', 'button'); el.setAttribute('tabindex', '0');
    el.setAttribute('aria-label', 'Dot, the QRead mascot. Tap to say hi.');
    var say = el.getAttribute('data-say');
    function hi() {
      el.classList.remove('bounce'); void el.offsetWidth; el.classList.add('bounce');
      buzz(14);
      var r = el.getBoundingClientRect();
      confetti(r.left + r.width / 2, r.top + r.height / 3, 14);
      var old = el.querySelector('.speech'); if (old) old.remove();
      var s = document.createElement('span'); s.className = 'speech'; s.textContent = say || pick(['Hi there!', 'Let\u2019s read!', 'Sounds are fun!', 'You got this!', 'Ready?']);
      s.style.cssText = 'right:70%;top:-26px';
      el.appendChild(s); setTimeout(function () { s.remove(); }, 2200);
    }
    el.addEventListener('click', hi);
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hi(); } });
  });
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function buzz(n) { try { if (navigator.vibrate) navigator.vibrate(n); } catch (e) {} }

  /* eyes follow the finger or cursor */
  var look = null;
  function onPoint(e) {
    var p = e.touches ? e.touches[0] : e; if (!p) return;
    if (look) return;
    look = requestAnimationFrame(function () {
      look = null;
      dots.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        var dx = p.clientX - (r.left + r.width / 2), dy = p.clientY - (r.top + r.height * .5);
        var d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 160) * 3.4;
        var x = dx / d * k, y = dy / d * k;
        $$('.pp', el).forEach(function (pp) { pp.style.transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px)'; });
      });
    });
  }
  if (!reduce) { addEventListener('pointermove', onPoint, { passive: true }); addEventListener('touchmove', onPoint, { passive: true }); }

  /* confetti, in brand colours */
  function confetti(x, y, n) {
    if (reduce) return;
    var cols = ['#FF6A55', '#2F54EB', '#FFC21A', '#7B3FF2', '#25D366'];
    for (var i = 0; i < (n || 22); i++) {
      var c = document.createElement('i'); c.className = 'cf';
      c.style.left = x + 'px'; c.style.top = y + 'px'; c.style.background = cols[i % cols.length];
      c.style.border = '2px solid #14193F';
      if (i % 3 === 0) c.style.borderRadius = '50%';
      document.body.appendChild(c);
      var a = Math.random() * Math.PI * 2, v = 70 + Math.random() * 110;
      var dx = Math.cos(a) * v, dy = Math.sin(a) * v - 70;
      c.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: 'translate(' + dx + 'px,' + (dy + 150) + 'px) rotate(' + (Math.random() * 540 - 270) + 'deg)', opacity: 0 }],
        { duration: 900 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = (function (el) { return function () { el.remove(); }; })(c);
    }
  }
  /* celebrate: blend board finished, game finished, form sent */
  var bd = $('#board');
  if (bd) new MutationObserver(function () { if (bd.classList.contains('done')) { var r = bd.getBoundingClientRect(); confetti(r.left + r.width / 2, r.top + r.height / 2, 26); } }).observe(bd, { attributes: true, attributeFilter: ['class'] });
  var gm = $('#game');
  if (gm) new MutationObserver(function () { if ($('.gend', gm)) { var r = gm.getBoundingClientRect(); confetti(r.left + r.width / 2, Math.max(80, r.top + 120), 30); } }).observe(gm, { childList: true, subtree: true });
  var qz = $('#quiz');
  if (qz) new MutationObserver(function () { if ($('.qres', qz) && !qz._c) { qz._c = 1; var r = qz.getBoundingClientRect(); confetti(r.left + r.width / 2, Math.max(80, r.top + 100), 30); } else if (!$('.qres', qz)) qz._c = 0; }).observe(qz, { childList: true, subtree: true });
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.btn,.slot,.day,.qopt,.gopt,.chip'); if (b && !reduce) buzz(8); }, true);


  /* ---------- scribbles: hand-drawn lines that draw themselves ---------- */
  $$('.dd path').forEach(function (p, i) { p.setAttribute('pathLength', '1'); p.style.setProperty('--i', i % 5); });
  $$('.u svg path,.circ svg path').forEach(function (p) { p.setAttribute('pathLength', '1'); });
  var drawIO = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('go'); drawIO.unobserve(e.target); } });
  }, { threshold: .4 }) : null;
  function armDraw() {
    $$('.u,.dd,.circ').forEach(function (el) {
      if (el.classList.contains('go')) return;
      if (drawIO) drawIO.observe(el); else el.classList.add('go');
    });
  }
  armDraw(); addEventListener('hashchange', function () { setTimeout(armDraw, 120); });


  /* the Ask button calls out to visitors now and then */
  (function () {
    var pill = $('#askBtn'), dockEl = $('#dock'), panel = $('#askp'), opened = false, t;
    if (!pill) return;
    pill.addEventListener('click', function () { opened = true; pill.classList.remove('shouting'); });
    function call() {
      if (opened || !dockEl.classList.contains('show') || !panel.hidden) return;
      pill.classList.add('shouting'); buzz(10);
      clearTimeout(t); t = setTimeout(function () { pill.classList.remove('shouting'); }, 5200);
    }
    setTimeout(call, 4000);
    setInterval(call, 24000);
    var seen = false;
    new MutationObserver(function () { if (!seen && dockEl.classList.contains('show')) { seen = true; setTimeout(call, 1400); } }).observe(dockEl, { attributes: true, attributeFilter: ['class'] });
  })();


  /* ---------- tactile feel: ripple + press feedback + haptics ---------- */
  (function () {
    var sel = '.btn,.diffcard,.askpill,.tile,.words button,.qopt,.gopt,.slot,.day,.chip,.lcard,.wb,.sheet a,.burger,.dot-slot';
    document.addEventListener('pointerdown', function (e) {
      var t = e.target.closest && e.target.closest(sel); if (!t) return;
      var strong = t.matches('.btn,.diffcard,.askpill,.tile');
      buzz(strong ? [12] : 6);
      if (reduce) return;
      var r = t.getBoundingClientRect(), s = Math.max(r.width, r.height) * 1.6, d = document.createElement('span');
      d.className = 'rip'; d.style.cssText = 'width:' + s + 'px;height:' + s + 'px;left:' + (e.clientX - r.left - s / 2) + 'px;top:' + (e.clientY - r.top - s / 2) + 'px';
      var cs = getComputedStyle(t); if (cs.position === 'static') t.style.position = 'relative';
      t.appendChild(d); setTimeout(function () { d.remove(); }, 650);
    }, { passive: true });
    /* a tiny tick while swiping through the "why phonics" cards */
    var ws = document.querySelector('.wb-steps');
    if (ws) { var last = -1; ws.addEventListener('scroll', function () { var i = Math.round(ws.scrollLeft / (ws.clientWidth * .74)); if (i !== last) { last = i; buzz(8); } }, { passive: true }); }
  })();

})();
