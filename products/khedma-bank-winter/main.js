/* ═══════════════════════════════════════════════════════
   main.js — Khedma Bank Winter Product Page
   ═══════════════════════════════════════════════════════ */

var WA_NUMBER = '201207737965';

/* ── HAMBURGER MENU ── */
function toggleMobileNav() {
  var nav = document.getElementById('mobile-nav');
  var btn = document.getElementById('hamburger-btn');
  if (!nav) return;
  nav.classList.toggle('open');
  btn && btn.classList.toggle('open');
}
function closeMobileNav() {
  var nav = document.getElementById('mobile-nav');
  var btn = document.getElementById('hamburger-btn');
  nav && nav.classList.remove('open');
  btn && btn.classList.remove('open');
}

/* ── HEADER SCROLL SHADOW ── */
(function() {
  var hdr = document.querySelector('.site-header');
  if (!hdr) return;
  window.addEventListener('scroll', function() {
    hdr.classList.toggle('scrolled', window.scrollY > 20);
  }, { passive: true });
})();

/* ── SUBTLE ROYAL WINTER SNOWFALL IN HERO ── */
(function() {
  var canvas = document.getElementById('winterHeroSnow');
  if (!canvas) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  var flakes = [];
  var count = window.innerWidth < 768 ? 28 : 52;
  var w = 0, h = 0;

  function resize() {
    var rect = canvas.parentElement.getBoundingClientRect();
    w = canvas.width = Math.max(1, Math.floor(rect.width));
    h = canvas.height = Math.max(1, Math.floor(rect.height));
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  for (var i = 0; i < count; i++) {
    flakes.push({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1 + Math.random() * 2.4,
      vy: 0.35 + Math.random() * 0.75,
      vx: (Math.random() - 0.5) * 0.35,
      a: 0.25 + Math.random() * 0.5,
      gold: i % 6 === 0
    });
  }

  function tick() {
    ctx.clearRect(0, 0, w, h);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.vy;
      f.x += f.vx + Math.sin(f.y * 0.015) * 0.25;
      if (f.y > h + 5) { f.y = -5; f.x = Math.random() * w; }
      if (f.x > w + 5) f.x = -5;
      if (f.x < -5) f.x = w + 5;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = f.gold
        ? 'rgba(212, 175, 55, ' + (f.a * 0.85) + ')'
        : 'rgba(224, 242, 254, ' + f.a + ')';
      ctx.fill();
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();

/* ── FAQ ACCORDION ── */
function toggleFaq(btn) {
  var item = btn.closest('.faq-item');
  var icon = btn.querySelector('.faq-icon');
  var open = item.classList.contains('open');
  document.querySelectorAll('.faq-item.open').forEach(function(i) {
    i.classList.remove('open');
    var ic = i.querySelector('.faq-icon');
    var ans = i.querySelector('.faq-a');
    if (ic) ic.textContent = '+';
    if (ans) ans.style.maxHeight = null;
  });
  if (!open) {
    item.classList.add('open');
    if (icon) icon.textContent = '−';
  }
}

/* ── WHATSAPP WIDGET ── */
var waOpen = false;
function toggleWaPanel() {
  waOpen = !waOpen;
  var panel = document.getElementById('waPanel');
  var badge = document.querySelector('.wa-badge');
  if (panel) panel.classList.toggle('open', waOpen);
  if (badge) badge.style.display = waOpen ? 'none' : '';
}
function waShowProducts() {
  var menu = document.getElementById('waMainMenu');
  if (!menu) return;
  menu.innerHTML = [
    { name: 'نسخة واحدة', price: '149 جنيه', devices: 'جهاز واحد · مدى الحياة' },
    { name: 'نسختين',     price: '249 جنيه', devices: 'جهازان · توفير 50 جنيه' },
    { name: '3 نسخ',      price: '349 جنيه', devices: '3 أجهزة · توفير 100 جنيه' }
  ].map(function(p) {
    return '<button class="wa-menu-btn" onclick="buyProduct(\'' + p.name + '\',\'' + p.price + '\',\'' + p.devices + '\'); event.stopPropagation()">' +
      '<span>❄️ ' + p.name + ' — ' + p.price + '</span><span class="wa-arrow">←</span></button>';
  }).join('');
}

/* ── ARABIC DATE/TIME HELPERS (for order message) ── */
var AR_MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
function toArabicDigits(input) {
  var map = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
  return String(input).replace(/[0-9]/g, function(d) { return map[+d]; });
}
function pad2(n) { return n < 10 ? '0' + n : '' + n; }
function formatArabicDateTime() {
  var now = new Date();
  var dateStr = toArabicDigits(now.getDate()) + ' ' + AR_MONTHS[now.getMonth()] + ' ' + toArabicDigits(now.getFullYear());
  var hours24 = now.getHours();
  var hours12 = hours24 % 12; if (hours12 === 0) hours12 = 12;
  var period = hours24 >= 12 ? 'م' : 'ص';
  var timeStr = toArabicDigits(pad2(hours12)) + ':' + toArabicDigits(pad2(now.getMinutes())) + ' ' + period;
  return { date: dateStr, time: timeStr };
}

function buyProduct(plan, price, details) {
  var dt = formatArabicDateTime();
  var msg =
    '✦ طلب شراء جديد — 4Khedma ✦\n' +
    '────────────────────\n' +
    'المنتج   :  Khedma Bank Winter\n' +
    'الباقة   :  ' + plan + '\n' +
    'السعر    :  ' + price + '\n' +
    (details ? 'التفاصيل :  ' + details + '\n' : '') +
    '────────────────────\n' +
    'التاريخ  :  ' + dt.date + '\n' +
    'الوقت    :  ' + dt.time + '\n' +
    '────────────────────';
  window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(msg), '_blank');
}

document.addEventListener('click', function(e) {
  var panel = document.getElementById('waPanel');
  var fab   = document.getElementById('waFab');
  if (waOpen && panel && !panel.contains(e.target) && fab && !fab.contains(e.target)) {
    waOpen = false;
    panel.classList.remove('open');
    var badge = document.querySelector('.wa-badge');
    if (badge) badge.style.display = '';
  }
});

/* ── CINEMATIC SHOWCASE STAGE + ISOLATED LIGHTBOX GROUPS ── */
var LB_GROUPS = {
  gallery: {
    title: 'معرض صور Khedma Bank Winter',
    items: [
      { src: '../../img/winter/winter_02.jpg', file: 'img/winter/winter_02.jpg', title: 'الواجهة الرئيسية بالثيم الشتوي', desc: 'شاشة البداية الشتوية الفخمة مع اختيار أوضاع اللعب وإدارة الصوت والخط بضغطة واحدة.' },
      { src: '../../img/winter/winter_03.jpg', file: 'img/winter/winter_03.jpg', title: 'عجلة الحظ الشتوية بلوجوهات الأقسام', desc: 'عجلة حظ تفاعلية تحمل لوجو مخصص لكل قسم مع إظهار عدد الأسئلة المتاحة بشكل واضح.' },
      { src: '../../img/winter/winter_04.jpg', file: 'img/winter/winter_04.jpg', title: 'شاشة الأسئلة واللعب التفاعلي', desc: 'واجهة عرض واضحة على البروجيكتور مع مؤقت ذكي وتحكم فوري بحجم الخط ولوحة النقاط.' },
      { src: '../../img/winter/winter_05.jpg', file: 'img/winter/winter_05.jpg', title: 'البطولة الإقصائية ولوحة النتائج', desc: 'تنظيم بطولات كاملة بجدول أدوار تلقائي وتكافؤ رياضي في الأسئلة ومنصة تتويج في النهاية.' }
    ]
  },
  activation: {
    title: 'خطوات تفعيل Khedma Bank Winter',
    items: [
      { src: '../../img/winter/winter_06.jpg', file: 'img/winter/winter_06.jpg', title: 'خطوة 1: فتح البرنامج والضغط على التفعيل', desc: 'شغّل الملف مباشرة بدون تسطيب وجرّب الأوضاع مجاناً ثم اضغط على زر التفعيل.' },
      { src: '../../img/winter/winter_07.jpg', file: 'img/winter/winter_07.jpg', title: 'خطوة 2: إرسال كود الجهاز عبر واتساب', desc: 'سيظهر كود جهازك تلقائياً؛ اضغط «شراء النسخة الكاملة» لإرساله مباشرة عبر واتساب.' },
      { src: '../../img/winter/winter_08.jpg', file: 'img/winter/winter_08.jpg', title: 'خطوة 3: لصق كود التفعيل المستلم', desc: 'الصق كود التفعيل في الخانة المخصصة واضغط «تفعيل وفتح جميع الأسئلة».' },
      { src: '../../img/winter/winter_09.jpg', file: 'img/winter/winter_09.jpg', title: 'خطوة 4: تفعيل النسخة الكاملة بنجاح', desc: 'تُفتح الـ 1000 سؤال فوراً ويبقى كود التفعيل محفوظاً وظاهراً لك للنسخ في أي وقت.' }
    ]
  }
};

/* Interactive Showcase Stage (Top Gallery) */
var wsgIdx = 0;
function wsgSelect(idx) {
  var items = LB_GROUPS.gallery.items;
  wsgIdx = ((idx % items.length) + items.length) % items.length;
  var item = items[wsgIdx];

  var mainImg  = document.getElementById('wsgMainImg');
  var counter  = document.getElementById('wsgCounter');
  var titleEl  = document.getElementById('wsgTitle');
  var descEl   = document.getElementById('wsgDesc');
  var fbFile   = document.getElementById('wsgFallbackFile');
  var fbLabel  = document.getElementById('wsgFallbackLabel');

  if (mainImg) {
    mainImg.classList.add('wsg-fading');
    setTimeout(function() {
      mainImg.classList.remove('img-broken');
      mainImg.src = item.src;
      mainImg.alt = item.title;
      requestAnimationFrame(function() { mainImg.classList.remove('wsg-fading'); });
    }, 150);
  }
  if (counter) counter.textContent = '0' + (wsgIdx + 1) + ' / 0' + items.length;
  if (titleEl) titleEl.textContent = item.title;
  if (descEl)  descEl.textContent  = item.desc;
  if (fbFile)  fbFile.textContent  = item.file;
  if (fbLabel) fbLabel.textContent = item.title;

  document.querySelectorAll('.wsg-thumb').forEach(function(btn, i) {
    btn.classList.toggle('active', i === wsgIdx);
  });
}
function wsgStep(dir) {
  wsgSelect(wsgIdx + dir);
}

/* Isolated Lightbox */
var lbGroup = 'gallery';
var lbIdx = 0;
function lbOpen(group, idx) {
  if (typeof group === 'number') {
    idx = group;
    group = 'gallery';
  }
  if (!LB_GROUPS[group]) group = 'gallery';
  lbGroup = group;
  lbIdx = idx || 0;

  var overlay = document.getElementById('lightbox');
  if (!overlay) return;

  var titleEl = document.getElementById('lb-title');
  if (titleEl) titleEl.textContent = LB_GROUPS[lbGroup].title;

  /* Rebuild thumbs strictly for the active group (never mixes gallery & activation) */
  var thumbsBar = document.getElementById('lb-thumbs');
  if (thumbsBar) {
    thumbsBar.innerHTML = '';
    LB_GROUPS[lbGroup].items.forEach(function(item, i) {
      var img = document.createElement('img');
      img.src = item.src;
      img.alt = item.title;
      img.className = 'lb-thumb' + (i === lbIdx ? ' lb-thumb-active' : '');
      img.onclick = function() { lbIdx = i; lbRender(); };
      thumbsBar.appendChild(img);
    });
  }

  overlay.classList.add('open');
  requestAnimationFrame(function() { overlay.classList.add('visible'); });
  document.body.style.overflow = 'hidden';
  lbRender();
}
function lbClose() {
  var overlay = document.getElementById('lightbox');
  if (overlay) {
    overlay.classList.remove('visible');
    setTimeout(function() { overlay.classList.remove('open'); }, 300);
  }
  document.body.style.overflow = '';
}
function lbNav(dir) {
  var len = LB_GROUPS[lbGroup].items.length;
  lbIdx = ((lbIdx + dir) + len) % len;
  lbRender();
}
function lbRender() {
  var items   = LB_GROUPS[lbGroup].items;
  var item    = items[lbIdx];
  var img     = document.getElementById('lb-img');
  var counter = document.getElementById('lb-counter');
  var caption = document.getElementById('lb-caption');
  if (img) {
    img.style.opacity = '';
    img.src = item.src;
    img.alt = item.title;
  }
  if (counter) counter.textContent = (lbIdx + 1) + ' / ' + items.length;
  if (caption) caption.textContent = item.title + ' — ' + item.desc;
  document.querySelectorAll('.lb-thumb').forEach(function(t, i) {
    t.classList.toggle('lb-thumb-active', i === lbIdx);
  });
}
document.addEventListener('keydown', function(e) {
  var lb = document.getElementById('lightbox');
  if (!lb || !lb.classList.contains('open')) return;
  if (e.key === 'Escape')     lbClose();
  if (e.key === 'ArrowRight') lbNav(-1);
  if (e.key === 'ArrowLeft')  lbNav(1);
});
