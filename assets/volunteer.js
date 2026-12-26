/* Volunteer sign-up form.
   data-endpoint on #vform holds the Google Apps Script web app address.
   While it is empty, answers go by WhatsApp or email instead. */
(function () {
  'use strict';
  var d = document, $ = function (i) { return d.getElementById(i); }, form = $('vform');
  if (!form) return;
  var PHONE = '8801739778059', MAIL = 'info@setufoundation.orgs.bd', KEY = 'setu-volunteer';
  var endpoint = form.dataset.endpoint, preview = form.hasAttribute('data-preview');
  var steps = [].slice.call(d.querySelectorAll('.step')), cur = 0, lang = 'en', ref = '', sentBy = '';
  form.noValidate = true;

  var DIST = 'Bagerhat বাগেরহাট|Bandarban বান্দরবান|Barguna বরগুনা|Barishal বরিশাল|Bhola ভোলা|Bogura বগুড়া|Brahmanbaria ব্রাহ্মণবাড়িয়া|Chandpur চাঁদপুর|Chapainawabganj চাঁপাইনবাবগঞ্জ|Chattogram চট্টগ্রাম|Chuadanga চুয়াডাঙ্গা|Cox’s_Bazar কক্সবাজার|Cumilla কুমিল্লা|Dhaka ঢাকা|Dinajpur দিনাজপুর|Faridpur ফরিদপুর|Feni ফেনী|Gaibandha গাইবান্ধা|Gazipur গাজীপুর|Gopalganj গোপালগঞ্জ|Habiganj হবিগঞ্জ|Jamalpur জামালপুর|Jashore যশোর|Jhalokati ঝালকাঠি|Jhenaidah ঝিনাইদহ|Joypurhat জয়পুরহাট|Khagrachhari খাগড়াছড়ি|Khulna খুলনা|Kishoreganj কিশোরগঞ্জ|Kurigram কুড়িগ্রাম|Kushtia কুষ্টিয়া|Lakshmipur লক্ষ্মীপুর|Lalmonirhat লালমনিরহাট|Madaripur মাদারীপুর|Magura মাগুরা|Manikganj মানিকগঞ্জ|Meherpur মেহেরপুর|Moulvibazar মৌলভীবাজার|Munshiganj মুন্সীগঞ্জ|Mymensingh ময়মনসিংহ|Naogaon নওগাঁ|Narail নড়াইল|Narayanganj নারায়ণগঞ্জ|Narsingdi নরসিংদী|Natore নাটোর|Netrokona নেত্রকোণা|Nilphamari নীলফামারী|Noakhali নোয়াখালী|Pabna পাবনা|Panchagarh পঞ্চগড়|Patuakhali পটুয়াখালী|Pirojpur পিরোজপুর|Rajbari রাজবাড়ী|Rajshahi রাজশাহী|Rangamati রাঙ্গামাটি|Rangpur রংপুর|Satkhira সাতক্ষীরা|Shariatpur শরীয়তপুর|Sherpur শেরপুর|Sirajganj সিরাজগঞ্জ|Sunamganj সুনামগঞ্জ|Sylhet সিলেট|Tangail টাঙ্গাইল|Thakurgaon ঠাকুরগাঁও|Outside_Bangladesh বাংলাদেশের_বাইরে'
    .split('|').map(function (s) { return s.split(' ').map(function (x) { return x.replace(/_/g, ' '); }); });
  var T = {
    need: ['Please fill this in.', 'এটি পূরণ করুন।'], pick: ['Please choose one.', 'একটি বেছে নিন।'], picks: ['Please choose at least one.', 'অন্তত একটি বেছে নিন।'],
    tel: ['Enter a mobile number such as 01712345678. Start with + for a number outside Bangladesh.', 'সঠিক মোবাইল নম্বর দিন, যেমন 01712345678। বিদেশি নম্বর হলে শুরুতে + দিন।'],
    mail: ['This email address does not look right.', 'ইমেইল ঠিকানাটি সঠিক নয়।'], agree: ['Please tick this so we can contact you.', 'যোগাযোগের অনুমতি দিতে টিক দিন।'],
    choose: ['Choose your district', 'জেলা বেছে নিন'], next: ['Next step', 'পরের ধাপ'], wa: ['Send by WhatsApp', 'হোয়াটসঅ্যাপে পাঠান'], send: ['Send my sign-up', 'নিবন্ধন পাঠান'], busy: ['Sending', 'পাঠানো হচ্ছে'],
    how: ['This opens WhatsApp or your email app with your answers ready. Press send there to finish.', 'হোয়াটসঅ্যাপ বা ইমেইল অ্যাপে আপনার উত্তর তৈরি থাকবে। শেষ করতে সেখানে সেন্ড চাপুন।'],
    pre: ['Preview only. Nothing you enter here is sent.', 'এটি শুধু প্রিভিউ। এখানকার কোনো তথ্য পাঠানো হবে না।'],
    fail: ['We could not send your form. Check your connection and try again, or send it by WhatsApp or email.', 'ফর্মটি পাঠানো যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন, অথবা হোয়াটসঅ্যাপ বা ইমেইলে পাঠান।'],
    ty: ['Thank you, ', 'ধন্যবাদ, '], got: ['We have your sign-up and will contact you about the next activity.', 'আপনার নিবন্ধন পেয়েছি। পরবর্তী কার্যক্রমের খবর আমরা জানাব।'],
    one: ['One thing left: press send in WhatsApp or your email app. Then we will contact you about the next activity.', 'আর একটি কাজ বাকি: হোয়াটসঅ্যাপ বা ইমেইল অ্যাপে সেন্ড চাপুন। এরপর আমরা যোগাযোগ করব।'],
    ref: ['Your reference: ', 'আপনার রেফারেন্স: '], step: ['Step {n} of 4', '৪ ধাপের মধ্যে ধাপ {n}'], edit: ['Edit', 'বদলান'],
    c1: ['I signed up to', 'আমি সেতুর স্বেচ্ছাসেবক'], c2: ['volunteer with SETU', 'হতে নিবন্ধন করেছি'], join: ['Join me', 'আপনিও যোগ দিন']
  };
  function tr(k) { return T[k][lang === 'bn' ? 1 : 0]; }
  function each(s, f) { [].forEach.call(d.querySelectorAll(s), f); }
  function picked(n) { return [].slice.call(form.querySelectorAll('[name="' + n + '"]:checked')); }
  function vals(n) { return picked(n).map(function (e) { return e.value; }).join(', '); }
  function shown(n) { return picked(n).map(function (e) { return e.parentNode.querySelector('[data-bn]').textContent; }).join(', '); }
  function v(i) { return $(i).value.trim(); }
  function latin(s) { return s.replace(/[০-৯]/g, function (c) { return c.charCodeAt(0) - 2534; }); }
  function tel(s) {
    s = latin(s).replace(/[\s()-]/g, '');
    var m = /^(?:\+?88)?(01[3-9]\d{8})$/.exec(s);
    return m ? '+88' + m[1] : /^\+(?!880)\d{8,15}$/.test(s) ? s : '';
  }
  function minor() { return vals('age') === 'Under 18'; }

  /* Bridge: a leaf grows for each finished step */
  var deck = d.querySelector('#bridge .deck'), len = deck.getTotalLength(), NS = 'http://www.w3.org/2000/svg', at = .125, raf;
  [.125, .375, .625, .875].forEach(function (t) {
    var p = deck.getPointAtLength(len * t), g = d.createElementNS(NS, 'g');
    g.setAttribute('transform', 'translate(' + p.x + ' ' + (p.y - 6) + ') rotate(' + (t - .5) * 70 + ')');
    g.innerHTML = '<g><path d="M0 0C-26-18-24-52 6-70C28-44 26-16 0 0Z"/><path d="M1-10L5-54"/></g>';
    $('leaves').appendChild(g);
  });
  function place(t) { var p = deck.getPointAtLength(len * t); $('walker').setAttribute('transform', 'translate(' + p.x + ' ' + p.y + ')'); at = t; }
  function walk(to) {
    d.querySelector('#bridge .done').style.setProperty('--p', to);
    [].forEach.call($('leaves').children, function (g, i) { g.setAttribute('class', i < cur ? 'on' : ''); });
    cancelAnimationFrame(raf);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return place(to);
    var from = at, t0 = performance.now();
    (function go(now) { var k = Math.min(1, Math.max(0, now - t0) / 800); place(from + (to - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) raf = requestAnimationFrame(go); })(t0);
  }

  /* Language */
  function setLang(l) {
    lang = l; $('main').lang = l;
    each('#main [data-bn]', function (e) { if (!e.dataset.en) e.dataset.en = e.textContent; e.textContent = l === 'bn' ? e.dataset.bn : e.dataset.en; });
    each('[data-ph]', function (e) { if (!e.dataset.phen) e.dataset.phen = e.placeholder; e.placeholder = l === 'bn' ? e.dataset.ph : e.dataset.phen; });
    each('[data-lang]', function (b) { b.setAttribute('aria-pressed', b.dataset.lang === l); });
    var s = $('district'), old = s.value; s.textContent = '';
    s.add(new Option(tr('choose'), ''));
    DIST.forEach(function (x) { s.add(new Option(l === 'bn' ? x[1] : x[0], x[0])); });
    s.value = old;
    each('.err', function (e) { if (!e.hidden && e.dataset.k) e.textContent = tr(e.dataset.k); });
    draw(); if (!$('thanks').hidden) thanks();
    try { localStorage.setItem(KEY + '-lang', l); } catch (e) {}
  }
  each('[data-lang]', function (b) { b.addEventListener('click', function () { setLang(b.dataset.lang); }); });

  /* Steps */
  function draw() {
    var last = cur === 3;
    steps.forEach(function (s, i) { s.hidden = i !== cur; });
    $('back').hidden = !cur; $('mail').hidden = !last || (!!endpoint && $('senderr').hidden);
    $('next').textContent = tr(!last ? 'next' : endpoint ? 'send' : 'wa');
    $('how').hidden = !last || (!!endpoint && !preview); $('how').textContent = tr(preview ? 'pre' : 'how');
    $('guard').hidden = !minor();
    $('bridge').setAttribute('aria-label', tr('step').replace('{n}', cur + 1));
    if (last) review();
  }
  function go(n) {
    cur = n; $('senderr').hidden = true; draw(); walk(.125 + n * .25);
    $('s' + n).focus({ preventScroll: true });
    scrollTo({ top: Math.max(0, $('bridge').getBoundingClientRect().top + scrollY - 110) });
    save();
  }
  function review() {
    var r = $('review'); r.textContent = '';
    var sel = $('district').selectedOptions[0];
    [[0, [v('name'), v('phone'), v('email')]], [1, [sel ? sel.textContent : '', v('area'), shown('work'), v('org')]], [2, [shown('team'), shown('days'), v('skills')]]].forEach(function (x) {
      var row = d.createElement('div'), dt = d.createElement('dt'), dd = d.createElement('dd'), b = d.createElement('button');
      dt.textContent = $('s' + x[0]).textContent;
      x[1].filter(Boolean).forEach(function (s) { var p = d.createElement('span'); p.textContent = s; dd.appendChild(p); });
      b.type = 'button'; b.className = 'again'; b.textContent = tr('edit'); b.setAttribute('aria-label', tr('edit') + ': ' + dt.textContent);
      b.addEventListener('click', function () { go(x[0]); }); dd.appendChild(b);
      row.appendChild(dt); row.appendChild(dd); r.appendChild(row);
    });
  }

  /* Checks */
  function mark(id, k) {
    var e = $(id + '-e'), c = $(id); e.hidden = !k; e.dataset.k = k || ''; e.textContent = k ? tr(k) : '';
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(c.tagName)) c.setAttribute('aria-invalid', !!k);
    return !k;
  }
  function telErr(i) { return !v(i) ? 'need' : tel(v(i)) ? '' : 'tel'; }
  var CHECK = [
    function () { return [['name', v('name') ? '' : 'need'], ['phone', telErr('phone')], ['email', !v('email') || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('email')) ? '' : 'mail'], ['g-age', vals('age') ? '' : 'pick'], ['gname', !minor() || v('gname') ? '' : 'need'], ['gphone', minor() ? telErr('gphone') : '']]; },
    function () { return [['district', v('district') ? '' : 'pick'], ['area', v('area') ? '' : 'need'], ['g-work', vals('work') ? '' : 'pick']]; },
    function () { return [['g-team', vals('team') ? '' : 'picks'], ['g-days', vals('days') ? '' : 'picks']]; },
    function () { return [['consent', $('consent').checked ? '' : 'agree']]; }
  ];
  function ok(n) {
    var bad = CHECK[n]().filter(function (x) { return !mark(x[0], x[1]); });
    if (!bad.length) return true;
    var c = $(bad[0][0]); if (c.tagName === 'FIELDSET') c = c.querySelector('input');
    c.focus({ preventScroll: true }); $(bad[0][0]).scrollIntoView({ block: 'center' });
    return false;
  }

  /* Answers */
  function answers() {
    return { ref: ref, name: v('name'), phone: tel(v('phone')), email: v('email'), age: vals('age'), guardian: minor() ? v('gname') : '', guardianPhone: minor() ? tel(v('gphone')) : '',
      district: v('district'), area: v('area'), work: vals('work'), institution: v('org'), teams: vals('team'), days: vals('days'), skills: v('skills'), why: v('why'),
      consent: 'Yes', photos: $('photos').checked ? 'Yes' : 'No', language: lang, website: v('site2') };
  }
  function text() {
    var a = answers(), L = [['Reference', a.ref], ['Name', a.name], ['Mobile', a.phone], ['Email', a.email], ['Age', a.age], ['Guardian', a.guardian], ['Guardian mobile', a.guardianPhone], ['District', a.district], ['Area', a.area], ['Occupation', a.work], ['Institution', a.institution], ['Teams', a.teams], ['Free', a.days], ['Skills', a.skills], ['Why', a.why], ['May be contacted', a.consent], ['Photos allowed', a.photos]];
    return 'SETU volunteer sign-up\n' + L.filter(function (x) { return x[1]; }).map(function (x) { return x[0] + ': ' + x[1]; }).join('\n');
  }
  function newRef() { var s = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', b = crypto.getRandomValues(new Uint8Array(6)); return 'SV-' + [].map.call(b, function (x) { return s[x % s.length]; }).join(''); }
  function finish(by) { sentBy = by; cur = 4; walk(1); form.hidden = true; $('thanks').hidden = false; thanks(); $('ty').focus({ preventScroll: true }); scrollTo({ top: 0 }); try { sessionStorage.removeItem(KEY); } catch (e) {} }
  function sendApp(by) {
    if (!ok(3)) return; if (!ref) ref = newRef();
    if (!preview) {
      if (by === 'mail') location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Volunteer sign-up: ' + v('name')) + '&body=' + encodeURIComponent(text());
      else window.open('https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text()), '_blank', 'noopener');
    }
    finish(by);
  }
  function sendSheet() {
    if (!ok(3)) return; if (!ref) ref = newRef();
    var b = $('next'), ctl = new AbortController(), tm = setTimeout(function () { ctl.abort(); }, 25000); b.disabled = true; b.textContent = tr('busy');
    fetch(endpoint, { method: 'POST', body: JSON.stringify(answers()), signal: ctl.signal }).then(function (r) { return r.json(); }).then(function (r) {
      if (!r.ok) throw new Error('rejected'); finish('sheet');
    }).catch(function () {
      $('senderr').hidden = false; $('senderr').dataset.k = 'fail'; $('senderr').textContent = tr('fail'); draw(); wa.hidden = false;
    }).then(function () { clearTimeout(tm); b.disabled = false; if (cur === 3) b.textContent = tr('send'); });
  }
  var wa = d.createElement('button'); wa.type = 'button'; wa.className = 'btn alt'; wa.hidden = true; wa.dataset.bn = T.wa[1]; wa.textContent = T.wa[0];
  wa.addEventListener('click', function () { sendApp('wa'); }); $('mail').before(wa);
  form.addEventListener('submit', function (e) {
    e.preventDefault(); if ($('next').disabled) return;
    if (cur < 3) { if (ok(cur)) go(cur + 1); } else if (endpoint && !preview) sendSheet(); else sendApp('wa');
  });
  $('mail').addEventListener('click', function () { sendApp('mail'); });
  $('back').addEventListener('click', function () { wa.hidden = true; go(cur - 1); });
  form.addEventListener('input', function (e) {
    if (e.target.name === 'age') $('guard').hidden = !minor();
    var f = e.target.closest('fieldset'), id = f ? f.id : e.target.id; if ($(id + '-e') && !$(id + '-e').hidden) mark(id, '');
    save();
  });

  /* Thank-you screen and share card */
  var blob = null, turn = 0;
  function thanks() {
    $('ty').textContent = tr('ty') + v('name') + (lang === 'bn' ? '!' : '');
    $('tymsg').textContent = tr(preview ? 'pre' : sentBy === 'sheet' ? 'got' : 'one'); $('tyref').textContent = tr('ref') + ref;
    makeCard();
  }
  function makeCard() {
    var mine = ++turn, c = d.createElement('canvas'), x = c.getContext('2d'), logo = d.querySelector('.fbrand img'), im = new Image();
    var name = v('name'), opt = $('district').selectedOptions[0], place = v('district') === 'Outside Bangladesh' ? '' : opt.textContent, team = shown('team').split(', '), all = name + tr('c1') + tr('c2') + tr('join') + place + team.join('');
    c.width = 1080; c.height = 1350;
    var HB = '"Hind Siliguri",sans-serif', AB = '"Anek Bangla",' + HB;
    function fit(s, w, size, max) { do { x.font = w + ' ' + size + 'px ' + AB; size -= 4; } while (x.measureText(s).width > max && size > 34); }
    im.onload = im.onerror = function () {
      Promise.all(['700 80px "Anek Bangla"', '600 80px "Hind Siliguri"', '400 40px "Hind Siliguri"'].map(function (f) { return d.fonts.load(f, all); })).catch(function () {}).then(function () {
        if (mine !== turn) return;
        x.fillStyle = '#0f3d2a'; x.fillRect(0, 0, 1080, 1350);
        x.lineCap = 'round'; x.lineWidth = 64; x.strokeStyle = '#17603f'; x.beginPath(); x.arc(760, 1210, 560, Math.PI, 0); x.stroke();
        x.lineWidth = 34; x.strokeStyle = '#12b981'; x.beginPath(); x.arc(860, 1210, 380, Math.PI, 0); x.stroke();
        x.save(); x.translate(800, 650); x.rotate(.65); x.fillStyle = '#12b981'; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-130, -90, -120, -270, 30, -380); x.bezierCurveTo(150, -240, 130, -80, 0, 0); x.fill();
        x.strokeStyle = '#fff'; x.lineWidth = 10; x.beginPath(); x.moveTo(6, -50); x.lineTo(26, -300); x.stroke(); x.restore();
        x.fillStyle = '#ffc531'; x.fillRect(0, 1130, 1080, 220);
        if (im.naturalWidth) { x.save(); x.beginPath(); x.roundRect(80, 80, 170, 170, 36); x.clip(); x.drawImage(im, 80, 80, 170, 170); x.restore(); }
        x.fillStyle = '#fff'; x.font = '700 46px ' + AB; x.fillText('SETU Foundation', 280, 158); x.font = '400 38px ' + HB; x.fillText('সেতু ফাউন্ডেশন', 280, 212);
        fit(tr('c1'), 700, 68, 560); x.fillText(tr('c1'), 80, 420); fit(tr('c2'), 700, 68, 620); x.fillText(tr('c2'), 80, 500);
        x.fillStyle = '#ffc531'; fit(name, 700, 132, 920); x.fillText(name, 80, 790);
        x.fillStyle = '#fff'; x.font = '600 48px ' + HB; if (place) x.fillText(place, 80, 870);
        x.font = '400 40px ' + HB; team.slice(0, 3).forEach(function (s, i) { x.fillText(s, 80, 950 + i * 58); });
        x.fillStyle = '#12261b'; x.font = '700 58px ' + AB; x.fillText(tr('join'), 80, 1228); x.font = '600 42px ' + HB; x.fillText('setufoundation.me/volunteer.html', 80, 1292);
        $('card').src = $('save').href = c.toDataURL('image/png'); $('card').alt = tr('c1') + ' ' + tr('c2') + ': ' + name;
        c.toBlob(function (b) { blob = b; var f = b && new File([b], 'setu-volunteer.png', { type: 'image/png' }); $('share').hidden = !(f && navigator.canShare && navigator.canShare({ files: [f] })); });
      });
    };
    im.src = logo.src;
  }
  $('share').addEventListener('click', function () { if (blob) navigator.share({ files: [new File([blob], 'setu-volunteer.png', { type: 'image/png' })] }).catch(function () {}); });
  $('again').addEventListener('click', function () { form.reset(); ref = ''; wa.hidden = true; $('thanks').hidden = true; form.hidden = false; go(0); });

  /* Keep answers in this tab until they are sent */
  function save() { var o = { _step: cur }; [].forEach.call(form.elements, function (e) { if (e.id && e.name) o[e.id] = /checkbox|radio/.test(e.type) ? e.checked : e.value; }); try { sessionStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  var l0; try { l0 = localStorage.getItem(KEY + '-lang'); } catch (e) {}
  setLang(l0 || (/^bn/.test(navigator.language) ? 'bn' : 'en'));
  try {
    var o = JSON.parse(sessionStorage.getItem(KEY));
    if (o) { Object.keys(o).forEach(function (i) { var e = $(i); if (e && form.contains(e)) { if (typeof o[i] === 'boolean') e.checked = o[i]; else e.value = o[i]; } }); cur = Math.min(3, o._step || 0); }
  } catch (e) {}
  draw(); walk(.125 + cur * .25);
})();
