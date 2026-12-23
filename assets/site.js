(function () {
  'use strict';
  var d = document, root = d.documentElement, WA = 'https://wa.me/8801739778059?text=';
  root.classList.add('js');
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function el(tag, cls, text) { var e = d.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }

  /* Menu */
  var mb = $('.menu'), nav = $('#nav');
  if (mb) mb.addEventListener('click', function () {
    var o = nav.classList.toggle('open'); mb.setAttribute('aria-expanded', o); mb.textContent = o ? 'Close' : 'Menu';
  });

  /* Hero: small cards grow into the full scene */
  $$('.hs').forEach(function (hs) {
    var s = $$('.slide', hs), caps = $$('.cap', hs), bar = $('.prog i', hs), pb = $('[data-pause]', hs), cur = 0, busy = false, paused = calm;
    function label() { pb.setAttribute('aria-label', paused ? 'Play slides' : 'Pause slides'); $('path', pb).setAttribute('d', paused ? 'M7 4l13 8-13 8z' : 'M8 5v14M16 5v14'); hs.classList.toggle('paused', paused); }
    function run() { bar.classList.remove('run'); void bar.offsetWidth; if (!calm) bar.classList.add('run'); }
    function go(n) {
      if (busy || n === cur) return;
      busy = true; var old = cur, rest = 3 - n - old; cur = n;
      s[n].className = 'slide full new'; s[rest].className = 'slide a';
      caps.forEach(function (c, i) { c.classList.toggle('on', i === n); });
      run();
      setTimeout(function () { s[old].style.transition = 'none'; s[old].className = 'slide b pop'; s[n].classList.remove('new'); void s[old].offsetWidth; s[old].style.transition = ''; busy = false; }, calm ? 0 : 960);
    }
    s.forEach(function (x, i) { $('.pick', x).addEventListener('click', function () { go(i); }); });
    $('[data-next]', hs).addEventListener('click', function () { go((cur + 1) % 3); });
    $('[data-prev]', hs).addEventListener('click', function () { go((cur + 2) % 3); });
    pb.addEventListener('click', function () { paused = !paused; label(); });
    bar.addEventListener('animationend', function () { go((cur + 1) % 3); });
    var x0 = null;
    hs.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    hs.addEventListener('touchend', function (e) { var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) go((cur + (dx < 0 ? 1 : 2)) % 3); });
    label(); run();
  });

  /* Scroll-linked motion */
  var br = $('.bridge'), stories = $$('.story'), banner = $('.banner>img'), draw = [], arch, words = [];
  if (br) {
    draw = $$('[data-a]', br); arch = $('#arch', br);
    var say = $('.say', br);
    if (!calm) {
      $$('.say>*', br); var nodes = Array.prototype.slice.call(say.childNodes); say.textContent = '';
      nodes.forEach(function (n) { n.textContent.split(/(\s+)/).forEach(function (w) { if (!w) return; if (/^\s+$/.test(w)) { say.appendChild(d.createTextNode(' ')); return; } var sp = el('span', '', w); if (n.lang) sp.lang = n.lang; words.push(sp); say.appendChild(sp); }); });
      draw.forEach(function (p) { if (p.tagName === 'path' && !p.hasAttribute('data-pop')) { p.setAttribute('pathLength', 1); p.style.strokeDasharray = '1 2'; } });
    }
  }
  var queued = false;
  function frame() {
    queued = false; var vh = innerHeight;
    if (br && !calm) {
      var r = br.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) {
        var p = clamp((vh * .35 - r.top) / (r.height - vh * .75), 0, 1);
        draw.forEach(function (e) {
          var t = clamp((p - +e.dataset.a) / (+e.dataset.b - +e.dataset.a), 0, 1);
          if (e.hasAttribute('data-pop')) { e.style.transform = 'scale(' + t + ')'; } else { e.style.strokeDashoffset = 1.02 * (1 - t); e.style.opacity = t ? 1 : 0; }
        });
        var pt = arch.getPointAtLength(arch.getTotalLength() * clamp((p - .12) / .8, 0, 1));
        $('#walker', br).setAttribute('transform', 'translate(' + pt.x + ' ' + (pt.y - 14) + ')');
        words.forEach(function (w, i) { w.style.opacity = p * 1.15 * words.length > i ? 1 : .22; });
      }
    }
    if (!calm) {
      stories.forEach(function (c, i) {
        var n = stories[i + 1]; if (!n) return;
        var g = (n.getBoundingClientRect().top - c.getBoundingClientRect().top) / c.offsetHeight;
        c.style.transform = 'scale(' + (1 - .07 * clamp(1 - g, 0, 1)) + ')';
      });
      if (banner && scrollY < vh) banner.style.transform = 'translateY(' + -scrollY * .1 + 'px)';
    }
  }
  function ask() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); frame();

  /* Things arrive as you reach them */
  if ('IntersectionObserver' in window && !calm) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    $$('.sec .wrap>*:not(.story):not(.panels),.event .wrap>*,.impact .stack,.impact li,.gal>*,.saps>li,.roster>li,.rows>div,.facts>div,.join .wrap>*,.ptxt>*').forEach(function (e) {
      if (e.querySelector('.gal>*,.saps>li') || e.matches('.gal,.saps,.split.part,.rows,.facts,.roster')) return;
      var i = Array.prototype.indexOf.call(e.parentNode.children, e);
      if (e.matches('li,.gal>*')) e.style.setProperty('--dl', (i % 3) * .1 + 's');
      e.classList.add('rv'); io.observe(e);
    });
    var cn = new IntersectionObserver(function (es) { es.forEach(function (e) {
      if (!e.isIntersecting) return; cn.unobserve(e.target); var to = +e.target.dataset.count, t0 = performance.now();
      (function tick(t) { var k = clamp((t - t0) / 1600, 0, 1); e.target.textContent = Math.round(to * (1 - Math.pow(1 - k, 4))).toLocaleString('en-US'); if (k < 1) requestAnimationFrame(tick); })(t0);
    }); }, { threshold: .5 });
    $$('[data-count]').forEach(function (e) { cn.observe(e); });
  }
  var pl = $$('.parts a');
  if (pl.length && 'IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) pl.forEach(function (a) { a.classList.toggle('on', a.hash === '#' + e.target.id); }); }); }, { rootMargin: '-45% 0px -50% 0px' });
    $$('.event,.pro').forEach(function (e) { so.observe(e); });
  }

  /* Game: 13 taps stand for our 1,300 trees */
  var ART = {
    almond: '<rect x="46" y="50" width="8" height="90" rx="3" fill="#7a5230"/><ellipse cx="50" cy="96" rx="46" ry="15" fill="#2f9e58"/><ellipse cx="50" cy="68" rx="37" ry="14" fill="#3bb568"/><ellipse cx="50" cy="42" rx="26" ry="13" fill="#57cb80"/>',
    mango: '<rect x="44" y="80" width="12" height="60" rx="4" fill="#6b4528"/><circle cx="28" cy="70" r="25" fill="#14784a"/><circle cx="72" cy="70" r="25" fill="#14784a"/><circle cx="50" cy="48" r="33" fill="#1b935b"/><g fill="#ffc531"><ellipse cx="30" cy="76" rx="5" ry="7"/><ellipse cx="68" cy="82" rx="5" ry="7"/><ellipse cx="50" cy="60" rx="5" ry="7"/><ellipse cx="66" cy="46" rx="5" ry="7"/></g>',
    plum: '<rect x="46" y="90" width="8" height="50" rx="3" fill="#5d4030"/><ellipse cx="50" cy="58" rx="29" ry="52" fill="#0f6b45"/><ellipse cx="42" cy="48" rx="15" ry="32" fill="#1b8a5a"/><g fill="#5b2a78"><circle cx="38" cy="84" r="4"/><circle cx="46" cy="89" r="4"/><circle cx="62" cy="74" r="4"/><circle cx="56" cy="80" r="4"/><circle cx="60" cy="44" r="4"/></g>'
  };
  $$('.field').forEach(function (f) {
    var kind = 'mango', n = 0, out = $('[data-n]', f), live = $('#treelive'), seeds = $$('.seeds button', f);
    seeds.forEach(function (b) { b.addEventListener('click', function () { kind = b.dataset.k; seeds.forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); }); });
    function plant(x, y) {
      if (n >= 13) return;
      y = clamp(y, .5, .96); var t = el('div', 'tree'); t.style.cssText = 'left:' + x * 100 + '%;top:' + y * 100 + '%;z-index:' + Math.round(y * 100) + ';--w:' + (3.2 + (y - .5) * 13).toFixed(2) + 'rem';
      t.innerHTML = '<svg viewBox="0 0 100 140" aria-hidden="true">' + ART[kind] + '</svg>'; f.appendChild(t); n++;
      out.textContent = (n * 100).toLocaleString('en-US') + ' trees'; live.textContent = n + ' of 13 planted';
      if (n % 4 === 0 && !calm) { var b = el('div', 'bird'); b.style.top = 12 + Math.random() * 22 + '%'; b.innerHTML = '<svg viewBox="0 0 40 20"><path d="M2 12Q11 2 20 12Q29 2 38 12" fill="none" stroke="#12261b" stroke-width="3" stroke-linecap="round"/></svg>'; b.addEventListener('animationend', function () { b.remove(); }); f.appendChild(b); }
      if (n === 13) setTimeout(function () { $('.win', f).hidden = false; live.textContent = 'You planted all 13. That stands for our 1,300 trees.'; }, calm ? 0 : 900);
    }
    f.addEventListener('click', function (e) { if (e.target.closest('button,a,.win')) return; var r = f.getBoundingClientRect(); plant((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); });
    $('[data-plant]').addEventListener('click', function () { plant(.06 + Math.random() * .88, .54 + Math.random() * .4); });
    $('[data-again]', f).addEventListener('click', function () { n = 0; $$('.tree', f).forEach(function (t) { t.remove(); }); $('.win', f).hidden = true; out.textContent = '0 trees'; live.textContent = ''; });
  });

  /* Game: empty the standing water */
  $$('.yard').forEach(function (y) {
    var its = $$('.item', y), out = $('[data-n]', y), tip = $('#yardtip'), left = its.length;
    its.forEach(function (b) { b.addEventListener('click', function () {
      if (b.classList.contains('done')) return; b.classList.add('done'); $('b', b).textContent = b.dataset.done; left--;
      out.textContent = left ? left + (left === 1 ? ' breeding place left' : ' breeding places left') : 'Home is safe'; tip.textContent = b.dataset.tip;
      if (!left) setTimeout(function () { $('.win', y).hidden = false; }, calm ? 0 : 1000);
    }); });
    $('[data-again]', y).addEventListener('click', function () { left = its.length; its.forEach(function (b) { b.classList.remove('done'); $('b', b).textContent = b.dataset.name; }); $('.win', y).hidden = true; out.textContent = left + ' breeding places left'; tip.textContent = ''; });
  });

  /* Photo viewer */
  var shots = $$('.gal img,.wide img,.saps img');
  if (shots.length && window.HTMLDialogElement) {
    var lb = el('dialog', 'lb'), at = 0; lb.setAttribute('aria-label', 'Photo viewer');
    lb.innerHTML = '<img alt=""><p></p><div class="ctl"><button type="button" aria-label="Previous photo"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><button type="button" aria-label="Next photo"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div>';
    d.body.appendChild(lb); var bs = $$('button', lb), sx = 0;
    var show = function (i) { at = (i + shots.length) % shots.length; var o = $('img', lb), c = o.cloneNode(); c.src = shots[at].src; c.alt = shots[at].alt; o.replaceWith(c); $('p', lb).textContent = shots[at].alt; };
    bs[0].onclick = function () { show(at - 1); }; bs[1].onclick = function () { lb.close(); }; bs[2].onclick = function () { show(at + 1); };
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
    lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); });
    lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) { var x = e.changedTouches[0].clientX - sx; if (Math.abs(x) > 50) show(at + (x < 0 ? 1 : -1)); });
    shots.forEach(function (im, i) { var b = el('button', 'zoom'); b.type = 'button'; b.setAttribute('aria-label', 'Open photo: ' + im.alt); im.replaceWith(b); b.appendChild(im); b.addEventListener('click', function () { show(i); lb.showModal(); }); });
  }

  /* Copy buttons */
  $$('[data-copy]').forEach(function (b) { b.addEventListener('click', function () {
    var t = d.getElementById(b.dataset.copy); function pick() { getSelection().selectAllChildren(t); b.textContent = 'Selected'; }
    if (navigator.clipboard) navigator.clipboard.writeText(t.textContent).then(function () { b.textContent = 'Copied'; }, pick); else pick();
  }); });

  /* Forms prepare a message in the visitor's own WhatsApp or email app */
  $$('form[data-subject]').forEach(function (f) { f.addEventListener('submit', function (e) {
    e.preventDefault(); var L = [f.dataset.subject, ''];
    $$('[name]', f).forEach(function (i) { if ((i.type === 'radio' && !i.checked) || !i.value.trim()) return; L.push(i.dataset.label + ': ' + i.value.trim()); });
    var t = L.join('\n');
    if (e.submitter && e.submitter.value === 'email') location.href = 'mailto:info@setufoundation.orgs.bd?subject=' + encodeURIComponent(f.dataset.subject) + '&body=' + encodeURIComponent(t.replace(/\n/g, '\r\n'));
    else window.open(WA + encodeURIComponent(t), '_blank', 'noopener');
  }); });

  /* SETU Mitra: automatic answers written by SETU. It runs in the browser and sends nothing anywhere. */
  var KB = [
    { k: 'fever symptom sick ill hospital doctor জ্বর লক্ষণ অসুস্থ ডাক্তার হাসপাতাল jor jhor', en: 'I cannot give medical advice. If you or someone near you has a fever, see a doctor quickly and ask about a dengue test. Call 16263 for health advice or 999 in an emergency.', bn: 'আমি চিকিৎসা পরামর্শ দিতে পারি না। জ্বর হলে দ্রুত চিকিৎসকের কাছে যান এবং ডেঙ্গু পরীক্ষার কথা জিজ্ঞেস করুন। স্বাস্থ্য পরামর্শের জন্য ১৬২৬৩, জরুরি প্রয়োজনে ৯৯৯ নম্বরে কল করুন।', u: 'tel:16263', l: ['Call 16263', '১৬২৬৩ নম্বরে কল করুন'] },
    { k: 'volunteer join member help কাজ স্বেচ্ছাসেবক যোগ সদস্য জয়েন jog shecchasebok', en: 'You are welcome! Fill in the short volunteer form with your name, phone and district. No experience is needed.', bn: 'আপনাকে স্বাগতম! নাম, ফোন নম্বর ও জেলা দিয়ে ছোট ফর্মটি পূরণ করুন। কোনো অভিজ্ঞতার প্রয়োজন নেই।', u: 'contact.html#volunteer', l: ['Open the volunteer form', 'ফর্মটি খুলুন'] },
    { k: 'donate donation money bank account bkash nagad rocket pay support give দান অনুদান টাকা ব্যাংক বিকাশ নগদ taka dan', en: 'You can donate by bank transfer to SETU Foundation’s official Dutch-Bangla Bank account. Please use only the account shown on our Support page.', bn: 'সেতু ফাউন্ডেশনের ডাচ্-বাংলা ব্যাংক অ্যাকাউন্টে অনুদান পাঠাতে পারেন। শুধু আমাদের Support পেজে দেওয়া অ্যাকাউন্টটি ব্যবহার করুন।', u: 'donate.html#bank', l: ['See the bank details', 'ব্যাংকের তথ্য দেখুন'] },
    { k: 'tree trees plant planting sapling mango environment green গাছ বৃক্ষ চারা রোপণ পরিবেশ gach', en: 'Our volunteers planted 1,300 fruit and shade trees: Indian almond, mango and Java plum.', bn: 'আমাদের স্বেচ্ছাসেবকেরা কাঠবাদাম, আম ও কালো জামের ১,৩০০টি চারা রোপণ করেছেন।', u: 'impact.html#trees', l: ['See the trees', 'গাছগুলো দেখুন'] },
    { k: 'dengue mosquito water ডেঙ্গু মশা পানি mosha', en: 'Throw out standing water at least every three days, cover water containers and sleep under a mosquito net, even in the daytime. You can practise in our dengue game.', bn: 'জমা পানি অন্তত প্রতি তিন দিনে ফেলে দিন, পানির পাত্র ঢেকে রাখুন এবং দিনেও মশারি টানিয়ে ঘুমান।', u: 'impact.html#yard', l: ['Play the dengue game', 'ডেঙ্গু গেমটি খেলুন'] },
    { k: 'seminar student university climate technology video সেমিনার শিক্ষার্থী ছাত্র বিশ্ববিদ্যালয় জলবায়ু প্রযুক্তি', en: 'We held “Our Planet, Our Move”, a seminar with university students on climate change and the technology that can help. There is a short video too.', bn: 'আমরা বিশ্ববিদ্যালয়ের শিক্ষার্থীদের সঙ্গে জলবায়ু পরিবর্তন ও প্রযুক্তি নিয়ে “Our Planet, Our Move” সেমিনার করেছি। একটি ছোট ভিডিও আছে।', u: 'impact.html#seminar', l: ['See the seminar', 'সেমিনারটি দেখুন'] },
    { k: 'register registered registration legal real fake government trust নিবন্ধন নিবন্ধিত রেজিস্ট্রেশন আসল সরকারি', en: 'Yes. SETU Foundation is a registered non-profit society. Registration no. S-15386/2026, RJSC Dhaka.', bn: 'হ্যাঁ, সেতু ফাউন্ডেশন একটি নিবন্ধিত অলাভজনক সংগঠন। নিবন্ধন নং S-15386/2026, আরজেএসসি, ঢাকা।', u: 'about.html#legal', l: ['See the registration', 'নিবন্ধনের তথ্য দেখুন'] },
    { k: 'contact phone email address office location number hours যোগাযোগ ফোন ঠিকানা অফিস কোথায় নম্বর thikana', en: 'Office: G-26, RH Home Centre, Farmgate, Tejgaon, Dhaka. Phone and WhatsApp: +880 1739-778059. Open Sunday to Thursday, 9:30 am to 6:00 pm.', bn: 'অফিস: জি-২৬, আরএইচ হোম সেন্টার, ফার্মগেট, তেজগাঁও, ঢাকা। ফোন ও হোয়াটসঅ্যাপ: ০১৭৩৯-৭৭৮০৫৯। রবি থেকে বৃহস্পতি, সকাল ৯:৩০ থেকে সন্ধ্যা ৬টা।', u: 'contact.html', l: ['Contact us', 'যোগাযোগ করুন'] },
    { k: 'committee president secretary treasurer leader leaders runs কমিটি সভাপতি সম্পাদক', en: 'SETU is run by a seven-member Executive Committee. Md. Rezaul Karim is President and Md. Jubayer Islam Fahad is General Secretary.', bn: 'সাত সদস্যের কার্যনির্বাহী কমিটি সেতু পরিচালনা করে। সভাপতি মোঃ রেজাউল করিম এবং সাধারণ সম্পাদক মোঃ জুবায়ের ইসলাম ফাহাদ।', u: 'governance.html', l: ['Meet the team', 'কমিটি দেখুন'] },
    { k: 'ecosetu techsetu reliefsetu programme programmes program programs project projects কর্মসূচি প্রকল্প ইকোসেতু টেকসেতু রিলিফসেতু', en: 'SETU has three programmes. EcoSETU works on trees and climate, TechSETU on digital skills, and ReliefSETU on health information and emergencies.', bn: 'সেতুর তিনটি কর্মসূচি আছে। EcoSETU গাছ ও জলবায়ু নিয়ে, TechSETU ডিজিটাল দক্ষতা নিয়ে এবং ReliefSETU স্বাস্থ্য তথ্য ও জরুরি সহায়তা নিয়ে কাজ করে।', u: 'programs.html', l: ['See the programmes', 'কর্মসূচিগুলো দেখুন'] },
    { k: 'setu mission about purpose goal meaning সেতু লক্ষ্য উদ্দেশ্য মানে', en: 'SETU means bridge. We connect volunteers with communities through three programmes: environment, digital skills, and health and relief.', bn: 'সেতু মানে সংযোগ। পরিবেশ, ডিজিটাল দক্ষতা এবং স্বাস্থ্য ও ত্রাণ—এই তিন কর্মসূচির মাধ্যমে আমরা স্বেচ্ছাসেবকদের মানুষের সঙ্গে যুক্ত করি।', u: 'about.html', l: ['About SETU', 'সেতু সম্পর্কে'] }
  ];
  function find(q) {
    var w = q.toLowerCase().split(/[\s,.?!।;:'"()]+/).filter(function (x) { return x.length > 1 && !/^(the|is|are|was|do|does|did|what|whats|how|can|could|you|your|me|my|we|it|to|of|for|in|on|and|or|with|this|that|who|why|when|which|want|need|tell|please|have|has|be|at|an|কি|কী|আমি|আপনি|আপনারা|কীভাবে|কিভাবে|করব|করতে|চাই|আছে|হলে|থেকে|এবং)$/.test(x); }), best = null, top = 0;
    KB.forEach(function (e, i) { var ks = e.k.split(' '), sc = 0; w.forEach(function (x) { ks.forEach(function (k) { if (x === k) sc += 3; else if (k.length > 2 && x.length > 3 && (x.indexOf(k) === 0 || k.indexOf(x) === 0)) sc += 2; }); }); if (i === 0 && sc) sc += 2; if (sc > top) { top = sc; best = e; } });
    return best;
  }
  var chat = $('.chat'), log = $('.log'), opener = null;
  if (chat) {
    var say2 = function (t, me, u, l) { var m = el('div', 'msg' + (me ? ' me' : '')); m.appendChild(el('span', '', t)); if (u) { m.appendChild(el('br')); var a = el('a', '', l); a.href = u; if (/^https/.test(u)) { a.target = '_blank'; a.rel = 'noopener'; } else a.addEventListener('click', function () { if (/^[a-z]+\.html/.test(u)) close(); }); m.appendChild(a); } log.appendChild(m); log.scrollTop = log.scrollHeight; return m; };
    var reply = function (q) {
      q = q.trim(); if (!q) return; say2(q, true); var b = /[\u0980-\u09ff]/.test(q), e = find(q), w = say2('', false); w.innerHTML = '<span class="dots"><i></i><i></i><i></i></span>';
      setTimeout(function () { w.remove(); if (e) say2(b ? e.bn : e.en, false, e.u, e.l[b ? 1 : 0]);
        else if (/^(hi|hello|hey|salam|assalam|হ্যালো|হাই|সালাম|আসসালাম)/i.test(q)) say2(b ? 'আসসালামু আলাইকুম! গাছ, ডেঙ্গু, স্বেচ্ছাসেবক বা অনুদান নিয়ে জিজ্ঞেস করুন।' : 'Hello! Ask me about our trees, dengue, volunteering or donations.', false);
        else say2(b ? 'এই প্রশ্নের উত্তর আমার কাছে নেই। আমাদের টিমকে হোয়াটসঅ্যাপে পাঠাতে পারেন।' : 'I do not have an answer to that. You can send it to our team on WhatsApp.', false, WA + encodeURIComponent(q), b ? 'হোয়াটসঅ্যাপে পাঠান' : 'Send on WhatsApp'); }, calm ? 0 : 650);
    };
    var close = function () { chat.hidden = true; if (opener) opener.focus({ preventScroll: true }); };
    $$('[data-chat]').forEach(function (b) { b.addEventListener('click', function () { opener = b; chat.hidden = false; if (!log.children.length) { say2('আসসালামু আলাইকুম! I am SETU Mitra. Ask me in English or বাংলা.'); } $('.chat [data-x]').focus({ preventScroll: true }); }); });
    $('[data-x]', chat).addEventListener('click', close);
    chat.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    $$('.quick button', chat).forEach(function (b) { b.addEventListener('click', function () { reply(b.textContent); }); });
    $('form', chat).addEventListener('submit', function (e) { e.preventDefault(); var i = $('input', this); reply(i.value); i.value = ''; });
  }
})();
