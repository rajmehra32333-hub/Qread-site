/* Test parent dashboard. This login is a preview only, not real security. Never put real child data here.
   Everything shown comes from DATA below, which a real backend would supply. */
(function () {
  var $ = function (i) { return document.getElementById(i); };
  var root = $('v-parent-login'), dash = $('pDash');
  var KIDS = [
    { child: 'Mira', info: 'Age 5 · Level 1: Letter sounds',
      next: { when: 'Thu 24 Dec, 10:00 AM', what: 'Class 4 · new sounds i and n' },
      skills: [['Listening', [70, 84, 92], 'Hearing the first sound in a word'], ['Letter sounds', [40, 55, 68], 'Matching a sound to its letter'], ['Blending', [20, 32, 44], 'Joining sounds into a word']],
      sounds: [['s', 95], ['t', 82], ['p', 65], ['a', 55]],
      words: ['at', 'sat', 'pat', 'tap', 'sap'],
      good: ['Going well: listening', 'Up from 70% to 92% in three classes. Mira hears first sounds confidently.'],
      hard: ['Needs help: the middle sound /a/', 'This is holding back blending. It is common at this stage and improves with short, frequent practice.'],
      todo: 'Say “s…a…t” slowly, stretching the /a/, and let Mira say the word.',
      week: ['Learned the sound p and read 5 words.', 'The middle sound /a/ is still hard.', 'New sounds i and n.'],
      classes: [
        ['Class 3', 'Tue 22 Dec', 'New sound p, and reading pat, tap and sap.', 'Heard every first sound. Needs more time on the middle sound, a.', 'Find three things that start with /p/.'],
        ['Class 2', 'Sat 19 Dec', 'Blending at and sat.', 'Blended with a little help. Joined in happily.', 'Say s…a…t slowly, then fast.'],
        ['Class 1', 'Thu 17 Dec', 'First sounds s, a, t.', 'Enjoyed the warm-up song and picked up /s/ quickly.', 'Play “I spy” with /s/.']],
      tasks: ['Say the /a/ sound, then find two things that start with it', 'Blend s…a…t and p…a…t three times each', 'Read a picture book for ten minutes and spot the letter s'],
      badges: [['First sound', true], ['First word', true], ['First 5 words', true], ['First 10 words', false]],
      road: 0 },
    { child: 'Kabir', info: 'Age 7 · Level 3: Letter teams',
      next: { when: 'Sat 26 Dec, 11:00 AM', what: 'Class 4 · letter team ee' },
      skills: [['Listening', [82, 88, 94], 'Picking out each sound in a word'], ['Letter teams', [35, 58, 72], 'Two letters making one sound'], ['Reading aloud', [48, 56, 66], 'Reading a short sentence smoothly']],
      sounds: [['sh', 90], ['ch', 78], ['ai', 66], ['th', 52]],
      words: ['ship', 'shop', 'chip', 'chat', 'rain', 'tail', 'thin'],
      good: ['Going well: the sh team', 'Kabir now reads sh words without stopping.'],
      hard: ['Needs help: th', 'Kabir sometimes says /f/ for th. Showing the tongue between the teeth helps.'],
      todo: 'Say “thin” and “fin” in front of a mirror, and let Kabir spot the difference.',
      week: ['Learned ai and read rain and tail.', 'th still sounds like f.', 'The letter team ee.'],
      classes: [
        ['Class 3', 'Wed 23 Dec', 'Letter team ai: rain, tail.', 'Read both words well. Slow down on longer ones.', 'Hunt for ai words on signs.'],
        ['Class 2', 'Mon 21 Dec', 'th: thin, this.', 'Tongue position needs practice.', 'Mirror practice for th.'],
        ['Class 1', 'Fri 18 Dec', 'sh and ch.', 'Picked up sh very quickly.', 'List three sh words.']],
      tasks: ['Mirror practice: thin and fin, five times', 'Read the sentence “The fish is in the shop”', 'Find two words with ai in a book'],
      badges: [['First letter team', true], ['First 5 words', true], ['First sentence', false], ['First story', false]],
      road: 2 }
  ];
  var SAY = { s: 'sss', t: 'tuh', p: 'puh', a: 'aah', sh: 'shhh', ch: 'chuh', ai: 'ay', th: 'thh' };
  var DATA = KIDS[0], kid = 0, recs = [[], []], slot = '', game = null;
  function speak(t) {
    try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(SAY[t] || t); u.lang = 'en-GB'; u.rate = 0.7; speechSynthesis.speak(u); return true; } catch (e) { return false; }
  }
  function btn(t, attr, go) { return '<button type="button" class="pbtn' + (go ? ' go' : '') + '" ' + attr + '>' + t + '</button>'; }
  function get(k) { try { return sessionStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { } }
  function wa(t) { return 'https://wa.me/919205657151?text=' + encodeURIComponent(t); }
  function link(t, msg, go) { return '<a class="pbtn' + (go ? ' go' : '') + '" target="_blank" rel="noopener" href="' + wa(msg) + '">' + t + '</a>'; }
  function card(title, body, cls) { return '<div class="pc ' + (cls || '') + '">' + (title ? '<h3>' + title + '</h3>' : '') + body + '</div>'; }
  function meter(p, c) { return '<div class="meter"><i style="width:' + p + '%;background:' + c + '"></i></div>'; }
  function level(p) { return p >= 80 ? ['Strong', '#1F9D57'] : p >= 60 ? ['Practising', '#E0A100'] : ['Needs help', '#FF6A55']; }
  function ins(c, t, b) { return '<div class="ins" style="--c:' + c + '"><b>' + t + '</b>' + b + '</div>'; }
  function nextCard() {
    var slots = ['Mon 28 Dec, 10:00 AM', 'Tue 29 Dec, 5:00 PM', 'Wed 30 Dec, 11:00 AM'];
    return card('Next class', '<p><b>' + DATA.next.when + '</b><br>' + DATA.next.what + '</p><div class="pbtns">' + btn('Join class', 'data-join') + btn('Reschedule', 'data-resched') + '</div><p data-joinmsg role="status"></p><div id="pSlots" hidden><p>Pick a new time:</p><div class="pbtns">' + slots.map(function (x) { return btn(x, 'data-slot="' + x + '"'); }).join('') + '</div><p data-slotmsg role="status"></p></div>', 'hi');
  }
  var panes = {
    today: function () {
      return nextCard() +
        '<div class="ptiles"><div><b>3/3</b><span>classes attended</span></div><div><b>' + DATA.sounds.length + '</b><span>sounds tracked</span></div><div><b>' + DATA.words.length + '</b><span>words read</span></div></div>' +
        card('What this means for ' + DATA.child, ins('#1F9D57', DATA.good[0], DATA.good[1]) + ins('#FF6A55', DATA.hard[0], DATA.hard[1]) + ins('#2F54EB', 'Do this today (5 minutes)', DATA.todo) +
          '<div class="pbtns">' + btn('Open this week’s practice', 'data-go="practice"', true) + '</div>');
    },
    progress: function () {
      var main = DATA.skills[DATA.skills.length === 3 && DATA.road === 0 ? 2 : 1];
      var road = ['Letter sounds', 'Blending and segmenting', 'Letter teams like sh and ee', 'Tricky words like the and was', 'Fluent reading'];
      return card('Skills now', DATA.skills.map(function (s) { var v = s[1], n = v[v.length - 1]; return '<div class="prow"><span>' + s[0] + '</span><span>' + n + '% · +' + (n - v[0]) + '</span>' + meter(n, level(n)[1]) + '<small>' + s[2] + '</small></div>'; }).join('')) +
        card(main[0] + ', class by class', '<div class="pbars">' + main[1].map(function (v) { return '<div style="height:' + Math.min(100, v * 1.4) + '%">' + v + '%</div>'; }).join('') + '</div><div class="plbl"><span>Class 1</span><span>Class 2</span><span>Class 3</span></div><p class="sub">Rising every class. Three classes is still early, so watch the trend, not one score.</p>') +
        card('Sound by sound', DATA.sounds.map(function (s) { var l = level(s[1]); return '<div class="prow"><span>/' + s[0] + '/</span><span>' + l[0] + '</span>' + meter(s[1], l[1]) + '</div>'; }).join('')) +
        card('Words ' + DATA.child + ' can read', '<div class="chips">' + DATA.words.map(function (w) { return '<b>' + w + '</b>'; }).join('') + '</div>') +
        card('Badges and certificates', '<div class="pbadges">' + DATA.badges.map(function (b) { return '<div class="' + (b[1] ? 'got' : '') + '"><i>' + (b[1] ? '★' : '☆') + '</i>' + b[0] + '<small>' + (b[1] ? 'Earned' : 'Not yet') + '</small></div>'; }).join('') + '</div>' +
          '<div class="pcert"><small>QRead · Test certificate</small><b>' + DATA.child + '</b><span>earned the “First 5 words” badge</span></div><div class="pbtns"><a class="pbtn go" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent('Test only: ' + DATA.child + ' earned the “First 5 words” badge at QRead!') + '">Share on WhatsApp</a></div>') +
        card('Reading journey', '<ul class="road">' + road.map(function (r, i) { return '<li class="' + (i < DATA.road ? 'done' : i === DATA.road ? 'now' : '') + '">' + r + (i === DATA.road ? ' (' + DATA.child + ' is here)' : '') + '</li>'; }).join('') + '</ul>');
    },
    reports: function () {
      var w = DATA.week, text = 'QRead test summary for ' + DATA.child + '\nLearned: ' + w[0] + '\nStill hard: ' + w[1] + '\nNext: ' + w[2];
      return card('This week in three lines', '<p><b>Learned:</b> ' + w[0] + '</p><p><b>Still hard:</b> ' + w[1] + '</p><p><b>Next:</b> ' + w[2] + '</p><div class="pbtns"><a class="pbtn go" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(text) + '">Send on WhatsApp</a><a class="pbtn" href="mailto:?subject=' + encodeURIComponent('Weekly reading summary') + '&body=' + encodeURIComponent(text) + '">Send by email</a></div>') +
        DATA.classes.map(function (c) { return card(c[0] + ' · ' + c[1], '<p><b>Covered:</b> ' + c[2] + '</p><p><b>Teacher Anita:</b> ' + c[3] + '</p><p><b>At home:</b> ' + c[4] + '</p>'); }).join('') +
        card('Have a question?', '<div class="pbtns">' + link('Message us on WhatsApp', 'Hi QRead, this is a test: I have a question about ' + DATA.child + '’s report.', true) + '</div>');
    },
    practice: function () {
      var done = get('qr_tasks' + kid).split(',');
      return card('This week’s practice', '<p class="sub" id="pCount" role="status"></p><div class="meter" id="pBar"><i></i></div>' + DATA.tasks.map(function (t, i) { return '<label class="pchk"><input type="checkbox" data-task="' + i + '"' + (done.indexOf(String(i)) > -1 ? ' checked' : '') + '><span>' + t + '</span></label>'; }).join('')) +
        card('Sound buttons', '<p>Tap to hear each sound.</p><div class="pbtns">' + DATA.sounds.map(function (s) { return btn('▶ /' + s[0] + '/', 'data-say="' + s[0] + '"'); }).join('') + '</div><p class="sub">Test version: this is your device’s computer voice. Your teacher’s recordings will replace it.</p>') +
        card('Game: which sound?', '<p id="pQ" role="status">Press play, listen, then tap the sound you heard.</p><div class="pbtns">' + btn('▶ Play a sound', 'data-play', true) + '</div><div class="pbtns">' + DATA.sounds.map(function (s) { return btn(s[0], 'data-guess="' + s[0] + '"'); }).join('') + '</div>') +
        card('Tips that help', '<p>Say sounds, not letter names: “sss”, not “ess”.</p><p>Praise the try, even when the word comes out wrong.</p><p>Stop while it is still fun.</p>');
    },
    listen: function () {
      return card('Hear ' + DATA.child + ' read', '<p>Record the same words every two weeks and compare.</p><p class="chips">' + DATA.words.slice(0, 4).map(function (w) { return '<b>' + w + '</b>'; }).join('') + '</p><label class="pbtn go">Record or choose audio<input type="file" accept="audio/*" capture data-rec hidden></label><p class="sub">Test version: the recording stays on this device and disappears when you reload the page. Nothing is uploaded.</p>') +
        card('Recordings', recs[kid].length ? recs[kid].map(function (r, i) { return '<p><b>Recording ' + (i + 1) + '</b></p><audio controls src="' + r + '" style="width:100%"></audio>'; }).join('') : '<p class="sub">No recordings yet.</p>');
    },
    account: function () {
      return card('Classes and fees', '<p><b>Sample plan: 8 classes</b></p><p class="sub">3 used · 5 left</p>' + meter(37.5, '#2F54EB') + '<p><b>Renewal:</b> around 16 Jan 2027</p>') +
        card('Payment receipts', '<p class="sub">Receipts will appear here once real payments are set up. No payments are taken on this test account.</p><div class="pbtns">' + link('Ask about fees', 'Hi QRead, this is a test: I have a question about fees.') + '</div>') +
        card('Your children', '<p>Mira and Kabir are both on this login. Switch using the names at the top.</p>');
    }
  };
  var tabs = [['today', 'Today'], ['progress', 'Progress'], ['reports', 'Reports'], ['practice', 'Practice'], ['listen', 'Listen'], ['account', 'Account']];
  function count() {
    var all = dash.querySelectorAll('[data-task]'), done = [];
    all.forEach(function (c) { if (c.checked) done.push(c.getAttribute('data-task')); });
    if (!all.length) return;
    set('qr_tasks' + kid, done.join(','));
    $('pCount').textContent = done.length + ' of ' + all.length + ' done';
    $('pBar').firstChild.style.cssText = 'width:' + (done.length / all.length * 100) + '%;background:#1F9D57';
  }
  function show(tab) {
    $('pPane').innerHTML = panes[tab]();
    dash.querySelectorAll('[data-tab]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-tab') === tab); });
    count();
  }
  function signed(on) {
    $('pLogin').hidden = on; dash.hidden = !on; set('qr_test_in', on ? '1' : '0');
    if (on) draw('today'); else dash.innerHTML = '';
  }
  function draw(tab) {
    DATA = KIDS[kid]; game = null;
    dash.innerHTML = '<div class="pkids">' + KIDS.map(function (k, i) { return btn(k.child, 'data-kid="' + i + '" aria-pressed="' + (i === kid) + '"'); }).join('') + '<button type="button" class="pout" data-out>Log out</button></div><div class="phead"><div><h2>' + DATA.child + '’s reading</h2><small>' + DATA.info + ' · Test account, made-up data</small></div></div><div class="ptabs">' + tabs.map(function (t) { return '<button type="button" data-tab="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div><div id="pPane"></div>';
    show(tab);
  }
  $('pForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = $('pId').value.trim().toLowerCase() === 'parent@qread.test' && $('pPw').value === 'Qread@123';
    $('pErr').textContent = ok ? '' : 'That ID or password is not right. Please try again.';
    if (ok) { $('pPw').value = ''; document.activeElement.blur(); signed(true); window.scrollTo(0, 0); }
  });
  $('pFill').addEventListener('click', function () { $('pId').value = 'parent@qread.test'; $('pPw').value = 'Qread@123'; $('pErr').textContent = ''; });
  root.addEventListener('click', function (e) {
    var t = e.target.closest('[data-tab],[data-go],[data-join],[data-out],[data-kid],[data-resched],[data-slot],[data-say],[data-play],[data-guess]'); if (!t) return;
    var q = $('pQ');
    if (t.hasAttribute('data-kid')) { kid = +t.getAttribute('data-kid'); draw('today'); }
    else if (t.hasAttribute('data-resched')) $('pSlots').hidden = !$('pSlots').hidden;
    else if (t.hasAttribute('data-slot')) { slot = t.getAttribute('data-slot'); dash.querySelector('[data-slotmsg]').innerHTML = 'Test only, nothing is booked yet. ' + link('Send request on WhatsApp', 'Hi QRead, this is a test: please move ' + DATA.child + '’s class to ' + slot + '.'); }
    else if (t.hasAttribute('data-say')) speak(t.getAttribute('data-say'));
    else if (t.hasAttribute('data-play')) { if (!game) game = DATA.sounds[Math.floor(Math.random() * DATA.sounds.length)][0]; q.textContent = speak(game) ? 'Which sound was that?' : 'Sound is not available in this browser.'; }
    else if (t.hasAttribute('data-guess')) { if (!game) q.textContent = 'Press play first.'; else if (t.getAttribute('data-guess') === game) { q.textContent = 'Yes! Well done. Play again for a new sound.'; game = null; } else q.textContent = 'Not quite. Listen again.'; }
    else if (t.hasAttribute('data-tab')) show(t.getAttribute('data-tab'));
    else if (t.hasAttribute('data-go')) { show(t.getAttribute('data-go')); window.scrollTo(0, 0); }
    else if (t.hasAttribute('data-join')) dash.querySelector('[data-joinmsg]').textContent = 'This is a test account. The real class link will open here.';
    else { $('pId').value = ''; signed(false); window.scrollTo(0, 0); }
  });
  root.addEventListener('change', function (e) { if (e.target.hasAttribute('data-task')) count();
    if (e.target.hasAttribute('data-rec') && e.target.files[0]) { recs[kid].push(URL.createObjectURL(e.target.files[0])); show('listen'); } });
  function sync() { document.documentElement.classList.toggle('on-portal', location.hash === '#parent-login'); }
  window.addEventListener('hashchange', sync); sync();
  if (get('qr_test_in') === '1') signed(true);
})();
