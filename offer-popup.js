/* ═══════════════════════════════════════════════════════════════════
   offer-popup.js — نافذة العرض الشتوي الترحيبية (4Khedma)
   - تظهر مرة واحدة فقط في كل زيارة (sessionStorage) بعد 1.2 ثانية
   - مرتبطة تلقائياً بـ offer-config.js وتختفي تلقائياً عند انتهاء الـ 50 طلباً
   - تعمل محلياً (file://) وعلى الموقع الرسمي (4khedma.com)
   ═══════════════════════════════════════════════════════════════════ */

(function() {
  /* لا تظهر داخل صفحة العرض الشتوي نفسها */
  if (/winter-offer\.html/i.test(window.location.pathname || '')) return;

  /* تحديد المسار النسبي للملفات ('' للرئيسية أو '../../' لصفحات المنتجات) */
  var base = '';
  var curScript = document.currentScript;
  if (curScript && curScript.getAttribute('data-base') !== null) {
    base = curScript.getAttribute('data-base');
  }

  /* مرة واحدة فقط لكل زيارة / جلسة */
  var STORAGE_KEY = 'kbw_winter_offer_popup_seen_v1';
  try {
    if (sessionStorage.getItem(STORAGE_KEY) === '1') return;
  } catch (e) {}

  function markSeen() {
    try { sessionStorage.setItem(STORAGE_KEY, '1'); } catch (e) {}
  }

  /* تحميل أحدث offer-config.js بدون كاش على الإنترنت (مع عمل فوري على file://) */
  function loadFreshConfig(cb) {
    if (!/^https?:$/i.test(window.location.protocol)) {
      cb();
      return;
    }
    var s = document.createElement('script');
    s.src = base + 'offer-config.js?t=' + Math.floor(Date.now() / 60000);
    s.onload = cb;
    s.onerror = cb;
    document.head.appendChild(s);
  }

  function injectPopup() {
    var cfg = window.KHEDMA_WINTER_OFFER || { totalSlots: 50, soldSlots: 0, forceEnded: false };
    var total = Math.max(1, parseInt(cfg.totalSlots, 10) || 50);
    var sold  = Math.max(0, Math.min(total, parseInt(cfg.soldSlots, 10) || 0));
    var remaining = Math.max(0, total - sold);
    if (cfg.forceEnded || remaining <= 0) return;

    if (document.getElementById('kbwOfferPopupOverlay')) return;

    var style = document.createElement('style');
    style.id = 'kbwOfferPopupStyle';
    style.textContent = [
      '#kbwOfferPopupOverlay {',
      '  position: fixed; inset: 0; z-index: 99999;',
      '  display: flex; align-items: center; justify-content: center; padding: 18px;',
      '  background: rgba(4, 13, 24, 0.72);',
      '  backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);',
      '  opacity: 0; pointer-events: none;',
      '  transition: opacity 0.35s ease;',
      '  direction: rtl; font-family: "Cairo", "Tajawal", sans-serif;',
      '}',
      '#kbwOfferPopupOverlay.kbw-open { opacity: 1; pointer-events: auto; }',
      '.kbw-op-card {',
      '  position: relative; width: 100%; max-width: 490px; border-radius: 26px;',
      '  padding: 32px 26px 26px; text-align: center; color: #ffffff;',
      '  background: radial-gradient(circle at 20% 15%, rgba(56,189,248,0.22) 0%, transparent 48%),',
      '              radial-gradient(circle at 85% 88%, rgba(212,175,55,0.2) 0%, transparent 50%),',
      '              linear-gradient(155deg, #061527 0%, #0b2948 55%, #07192c 100%);',
      '  border: 1.5px solid rgba(212, 175, 55, 0.55);',
      '  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.58), 0 0 40px rgba(56, 189, 248, 0.16);',
      '  transform: translateY(22px) scale(0.95);',
      '  transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);',
      '  overflow: hidden;',
      '}',
      '#kbwOfferPopupOverlay.kbw-open .kbw-op-card { transform: translateY(0) scale(1); }',
      '.kbw-op-close {',
      '  position: absolute; top: 14px; left: 14px; width: 34px; height: 34px;',
      '  border-radius: 50%; border: 1px solid rgba(255,255,255,0.2);',
      '  background: rgba(255,255,255,0.08); color: #e2e8f0; cursor: pointer;',
      '  font-size: 16px; line-height: 1; display: flex; align-items: center; justify-content: center;',
      '  transition: background 0.2s, color 0.2s, transform 0.2s;',
      '}',
      '.kbw-op-close:hover { background: rgba(239,68,68,0.28); color: #ffffff; transform: rotate(90deg); }',
      '.kbw-op-emblems {',
      '  display: inline-flex; align-items: center; justify-content: center; margin-bottom: 14px; position: relative;',
      '}',
      '.kbw-op-emblems img {',
      '  width: 68px; height: 68px; object-fit: contain; border-radius: 18px; padding: 7px;',
      '  background: rgba(7, 25, 44, 0.9); box-shadow: 0 10px 24px rgba(0,0,0,0.4);',
      '}',
      '.kbw-op-emblems img.em-winter { border: 1.5px solid rgba(125,211,252,0.6); transform: rotate(6deg); z-index: 2; }',
      '.kbw-op-emblems img.em-classic { border: 1.5px solid rgba(212,175,55,0.6); transform: rotate(-6deg); margin-inline-start: -14px; z-index: 1; }',
      '.kbw-op-plus {',
      '  position: absolute; z-index: 3; width: 26px; height: 26px; border-radius: 50%;',
      '  background: linear-gradient(135deg, #f5d878, #d4af37); color: #061424;',
      '  font-weight: 900; font-size: 16px; display: flex; align-items: center; justify-content: center;',
      '  border: 2px solid #07192c; box-shadow: 0 4px 12px rgba(0,0,0,0.4);',
      '}',
      '.kbw-op-badge {',
      '  display: inline-flex; align-items: center; gap: 7px;',
      '  padding: 5px 14px; border-radius: 999px; margin-bottom: 12px;',
      '  background: rgba(56, 189, 248, 0.14); border: 1px solid rgba(125, 211, 252, 0.45);',
      '  color: #7dd3fc; font-size: 12px; font-weight: 800;',
      '}',
      '.kbw-op-badge strong { color: #f5d878; }',
      '.kbw-op-title {',
      '  font-size: clamp(21px, 4.5vw, 27px); font-weight: 900; line-height: 1.3; margin: 0 0 10px; color: #ffffff;',
      '}',
      '.kbw-op-title span {',
      '  background: linear-gradient(135deg, #fbe492 0%, #d4af37 100%);',
      '  -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent;',
      '}',
      '.kbw-op-desc {',
      '  font-family: "Tajawal", sans-serif; font-size: 14.5px; line-height: 1.75;',
      '  color: rgba(224, 242, 254, 0.88); margin: 0 0 18px;',
      '}',
      '.kbw-op-chips {',
      '  display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 20px;',
      '}',
      '.kbw-op-chip {',
      '  padding: 9px 6px; border-radius: 12px;',
      '  background: rgba(255,255,255,0.06); border: 1px solid rgba(186,230,253,0.2);',
      '}',
      '.kbw-op-chip b { display: block; font-size: 14.5px; font-weight: 900; color: #f5d878; }',
      '.kbw-op-chip small { display: block; font-family: "Tajawal", sans-serif; font-size: 11px; color: #dbeafe; margin-top: 2px; }',
      '.kbw-op-cta {',
      '  display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%;',
      '  padding: 14px 20px; border-radius: 14px; text-decoration: none;',
      '  background: linear-gradient(135deg, #f5d878 0%, #d4af37 100%); color: #061424;',
      '  font-weight: 900; font-size: 15.5px; box-shadow: 0 12px 28px rgba(212,175,55,0.36);',
      '  transition: transform 0.2s, box-shadow 0.2s;',
      '}',
      '.kbw-op-cta:hover { transform: translateY(-2px); box-shadow: 0 16px 34px rgba(212,175,55,0.52); }',
      '.kbw-op-dismiss {',
      '  display: inline-block; margin-top: 12px; background: none; border: none; cursor: pointer;',
      '  font-family: "Tajawal", sans-serif; font-size: 13px; font-weight: 700;',
      '  color: rgba(224, 242, 254, 0.65); padding: 4px 10px; transition: color 0.2s;',
      '}',
      '.kbw-op-dismiss:hover { color: #ffffff; }',
      '@media (max-width: 480px) {',
      '  .kbw-op-card { padding: 26px 18px 20px; }',
      '  .kbw-op-chips { grid-template-columns: 1fr; gap: 6px; }',
      '  .kbw-op-chip { display: flex; align-items: center; justify-content: space-between; padding: 8px 12px; }',
      '}'
    ].join('\n');
    document.head.appendChild(style);

    var overlay = document.createElement('div');
    overlay.id = 'kbwOfferPopupOverlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'العرض الشتوي من 4Khedma');

    var offerHref = base + 'winter-offer.html';
    overlay.innerHTML =
      '<div class="kbw-op-card">' +
        '<button type="button" class="kbw-op-close" id="kbwOpClose" aria-label="إغلاق">✕</button>' +
        '<div class="kbw-op-emblems">' +
          '<img class="em-winter" src="' + base + 'img/winter/khedma-bank-winter-emblem.png" alt="Khedma Bank Winter">' +
          '<span class="kbw-op-plus">+</span>' +
          '<img class="em-classic" src="' + base + 'img/img_02.png" alt="Khedma Bank v1.1">' +
        '</div>' +
        '<div><span class="kbw-op-badge">❄️ العرض الشتوي الحصري · <strong>متبقي ' + remaining + ' من ' + total + ' طلباً</strong></span></div>' +
        '<h2 class="kbw-op-title">خصومات الشتاء وصلت — <span>وفّر حتى 299 جنيه!</span></h2>' +
        '<p class="kbw-op-desc">عروض حصرية لفترة محدودة على كل إصدار منفرداً، أو احصل على <strong>باكدج الإصدارَين معاً (+3550 سؤال)</strong> بأوفر سعر لخدمتك.</p>' +
        '<div class="kbw-op-chips">' +
          '<div class="kbw-op-chip"><b>119 ج</b><small>Winter يبدأ من</small></div>' +
          '<div class="kbw-op-chip"><b>159 ج</b><small>v1.1 يبدأ من</small></div>' +
          '<div class="kbw-op-chip"><b>229 ج</b><small>باكدج الإصدارَين</small></div>' +
        '</div>' +
        '<a class="kbw-op-cta" id="kbwOpCta" href="' + offerHref + '">❄️ استكشف العرض الشتوي الآن ←</a>' +
        '<button type="button" class="kbw-op-dismiss" id="kbwOpLater">تصفّح الموقع أولاً</button>' +
      '</div>';

    document.body.appendChild(overlay);

    function closePopup() {
      markSeen();
      overlay.classList.remove('kbw-open');
      setTimeout(function() { if (overlay.parentNode) overlay.parentNode.removeChild(overlay); }, 360);
    }

    document.getElementById('kbwOpClose').addEventListener('click', closePopup);
    document.getElementById('kbwOpLater').addEventListener('click', closePopup);
    document.getElementById('kbwOpCta').addEventListener('click', function() { markSeen(); });
    overlay.addEventListener('click', function(e) { if (e.target === overlay) closePopup(); });
    document.addEventListener('keydown', function onEsc(e) {
      if (e.key === 'Escape') {
        closePopup();
        document.removeEventListener('keydown', onEsc);
      }
    });

    requestAnimationFrame(function() {
      overlay.classList.add('kbw-open');
    });
  }

  function schedulePopup() {
    setTimeout(function() {
      loadFreshConfig(injectPopup);
    }, 1200);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', schedulePopup);
  } else {
    schedulePopup();
  }
})();
