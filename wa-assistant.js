/* ═══════════════════════════════════════════════════════════════════
   wa-assistant.js — مساعد 4Khedma التفاعلي الذكي عبر واتساب
   يعمل تلقائياً على جميع صفحات الموقع الـ 5:
   - محادثة تفاعلية حقيقية بفقاعات رد ذكية (Context-Aware حسب الصفحة)
   - مرتبط تلقائياً بـ offer-config.js (يعرض المتبقي من الـ 50 طلباً)
   - تحميل مجاني مباشر + أسعار العرض + الأسعار الرسمية + إجابات فورية + كتابة رسالة حرة
   ═══════════════════════════════════════════════════════════════════ */

(function() {
  var WA_NUMBER = '201207737965';
  var DL_WINTER_64 = 'https://github.com/famdswood/4khedma-shop/releases/download/winter-v1.0/KhedmaBankWinter.exe';
  var DL_WINTER_32 = 'https://github.com/famdswood/4khedma-shop/releases/download/winter-v1.0/KhedmaBankWinter_32bit.exe';
  var DL_CLASSIC_DEMO = 'https://github.com/famdswood/4khedma-shop/releases/download/v1.1/Khedma_Bank_Demo_v1.1_Setup.exe';

  var base = '';
  var curScript = document.currentScript;
  if (curScript && curScript.getAttribute('data-base') !== null) {
    base = curScript.getAttribute('data-base');
  }

  var pathLower = (window.location.pathname || '').toLowerCase();
  var pageContext = 'home';
  if (pathLower.indexOf('winter-offer') !== -1) pageContext = 'offer';
  else if (pathLower.indexOf('khedma-bank-winter') !== -1) pageContext = 'winter';
  else if (pathLower.indexOf('khedma-bank') !== -1) pageContext = 'classic';
  else if (pathLower.indexOf('about') !== -1) pageContext = 'about';

  function getOfferState() {
    var cfg = window.KHEDMA_WINTER_OFFER || { totalSlots: 50, soldSlots: 0, forceEnded: false };
    var total = Math.max(1, parseInt(cfg.totalSlots, 10) || 50);
    var sold  = Math.max(0, Math.min(total, parseInt(cfg.soldSlots, 10) || 0));
    var remaining = Math.max(0, total - sold);
    return { total: total, sold: sold, remaining: remaining, active: !cfg.forceEnded && remaining > 0 };
  }

  var AR_MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  function toArDigits(s) {
    var m = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
    return String(s).replace(/[0-9]/g, function(d) { return m[+d]; });
  }
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function getArNow() {
    var now = new Date();
    var h24 = now.getHours(), h12 = h24 % 12 || 12;
    return {
      date: toArDigits(now.getDate()) + ' ' + AR_MONTHS[now.getMonth()] + ' ' + toArDigits(now.getFullYear()),
      time: toArDigits(pad2(h12)) + ':' + toArDigits(pad2(now.getMinutes())) + ' ' + (h24 >= 12 ? 'م' : 'ص')
    };
  }

  function openWaText(text) {
    window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text), '_blank', 'noopener,noreferrer');
  }

  function openOrderWa(title, price, details) {
    var dt = getArNow();
    var msg =
      '✦ طلب شراء جديد — 4Khedma ✦\n' +
      '────────────────────\n' +
      'الطلب    :  ' + title + '\n' +
      'السعر    :  ' + price + '\n' +
      (details ? 'التفاصيل :  ' + details + '\n' : '') +
      '────────────────────\n' +
      'التاريخ  :  ' + dt.date + '\n' +
      'الوقت    :  ' + dt.time + '\n' +
      '────────────────────';
    openWaText(msg);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function initAssistant() {
    /* إزالة أي ويدجت واتساب قديم لتفادي التكرار */
    var oldFab = document.getElementById('waFab');
    var oldPanel = document.getElementById('waPanel');
    if (oldFab && oldFab.parentNode) oldFab.parentNode.removeChild(oldFab);
    if (oldPanel && oldPanel.parentNode) oldPanel.parentNode.removeChild(oldPanel);
    if (document.getElementById('waAssistFab')) return;

    var hasStickyBar = !!document.getElementById('stickyCtaBar');

    var style = document.createElement('style');
    style.id = 'waAssistStyle';
    style.textContent = [
      '#waAssistFab {',
      '  position: fixed; left: 22px; bottom: 22px; z-index: 9500;',
      '  width: 60px; height: 60px; border-radius: 50%; border: none; cursor: pointer;',
      '  background: linear-gradient(135deg, #25D366 0%, #128C7E 100%);',
      '  color: #ffffff; display: flex; align-items: center; justify-content: center;',
      '  box-shadow: 0 10px 28px rgba(18, 140, 126, 0.45), 0 0 0 0 rgba(37, 211, 102, 0.45);',
      '  transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.25s ease;',
      '  animation: waFabPulse 2.8s ease-in-out infinite;',
      '}',
      '#waAssistFab:hover { transform: scale(1.08); box-shadow: 0 14px 34px rgba(18, 140, 126, 0.58); }',
      '@keyframes waFabPulse {',
      '  0%, 100% { box-shadow: 0 10px 28px rgba(18, 140, 126, 0.45), 0 0 0 0 rgba(37, 211, 102, 0.4); }',
      '  50%      { box-shadow: 0 10px 28px rgba(18, 140, 126, 0.45), 0 0 0 10px rgba(37, 211, 102, 0); }',
      '}',
      '.wa-a-badge {',
      '  position: absolute; top: -3px; right: -3px; min-width: 21px; height: 21px;',
      '  padding: 0 5px; border-radius: 999px; background: #ef4444; color: #ffffff;',
      '  font-family: "Cairo", sans-serif; font-size: 11px; font-weight: 900;',
      '  display: flex; align-items: center; justify-content: center;',
      '  border: 2px solid #ffffff; box-shadow: 0 2px 6px rgba(0,0,0,0.25);',
      '}',
      '#waAssistTip {',
      '  position: fixed; left: 92px; bottom: 32px; z-index: 9499;',
      '  padding: 9px 15px; border-radius: 14px;',
      '  background: linear-gradient(135deg, #07192c 0%, #0e3558 100%);',
      '  color: #ffffff; border: 1px solid rgba(212, 175, 55, 0.48);',
      '  font-family: "Cairo", sans-serif; font-size: 12.5px; font-weight: 800;',
      '  box-shadow: 0 10px 26px rgba(7, 25, 44, 0.28);',
      '  opacity: 0; transform: translateX(-8px); pointer-events: none;',
      '  transition: opacity 0.35s ease, transform 0.35s ease; direction: rtl;',
      '}',
      '#waAssistTip.show { opacity: 1; transform: translateX(0); pointer-events: auto; cursor: pointer; }',

      /* Chat Panel */
      '#waAssistPanel {',
      '  position: fixed; left: 22px; bottom: 94px; z-index: 9501;',
      '  width: 375px; max-width: calc(100vw - 28px); height: 540px; max-height: calc(100vh - 125px);',
      '  border-radius: 24px; overflow: hidden; direction: rtl;',
      '  display: flex; flex-direction: column;',
      '  background: #f4f8fc; border: 1.5px solid rgba(11, 59, 96, 0.16);',
      '  box-shadow: 0 26px 70px rgba(4, 13, 24, 0.36), 0 0 0 1px rgba(212, 175, 55, 0.16);',
      '  font-family: "Cairo", "Tajawal", sans-serif;',
      '  opacity: 0; transform: translateY(18px) scale(0.95); pointer-events: none;',
      '  transition: opacity 0.28s ease, transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);',
      '}',
      '#waAssistPanel.open { opacity: 1; transform: translateY(0) scale(1); pointer-events: auto; }',

      '.wa-a-head {',
      '  background: linear-gradient(135deg, #061424 0%, #0d2f52 60%, #114069 100%);',
      '  border-bottom: 1.5px solid rgba(212, 175, 55, 0.35);',
      '  padding: 14px 16px; display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-shrink: 0;',
      '}',
      '.wa-a-brand { display: flex; align-items: center; gap: 10px; min-width: 0; }',
      '.wa-a-avatar {',
      '  width: 40px; height: 40px; border-radius: 13px; flex-shrink: 0;',
      '  background: linear-gradient(135deg, #25D366 0%, #128C7E 100%);',
      '  display: flex; align-items: center; justify-content: center; color: #ffffff;',
      '  box-shadow: 0 6px 14px rgba(18, 140, 126, 0.38); position: relative;',
      '}',
      '.wa-a-avatar::after {',
      '  content: ""; position: absolute; bottom: -2px; right: -2px; width: 11px; height: 11px;',
      '  border-radius: 50%; background: #4ade80; border: 2px solid #061424;',
      '}',
      '.wa-a-title { font-weight: 900; font-size: 14.5px; color: #ffffff; line-height: 1.25; }',
      '.wa-a-status { font-family: "Tajawal", sans-serif; font-size: 11.5px; color: #bae6fd; }',
      '.wa-a-head-btns { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }',
      '.wa-a-icon-btn {',
      '  width: 32px; height: 32px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.16);',
      '  background: rgba(255,255,255,0.08); color: #e2e8f0; cursor: pointer;',
      '  display: flex; align-items: center; justify-content: center; font-size: 14px;',
      '  transition: background 0.2s, color 0.2s;',
      '}',
      '.wa-a-icon-btn:hover { background: rgba(212, 175, 55, 0.25); color: #f5d878; }',

      /* Chat Stream */
      '.wa-a-stream {',
      '  flex: 1; overflow-y: auto; padding: 14px 14px 10px;',
      '  display: flex; flex-direction: column; gap: 10px;',
      '  background: radial-gradient(circle at 80% 10%, rgba(56,189,248,0.07) 0%, transparent 45%), #f2f6fb;',
      '}',
      '.wa-a-stream::-webkit-scrollbar { width: 5px; }',
      '.wa-a-stream::-webkit-scrollbar-thumb { background: rgba(11,59,96,0.2); border-radius: 10px; }',

      '.wa-msg {',
      '  max-width: 90%; padding: 11px 14px; border-radius: 16px;',
      '  font-family: "Tajawal", sans-serif; font-size: 13.5px; line-height: 1.72;',
      '  animation: waMsgIn 0.24s ease both;',
      '}',
      '@keyframes waMsgIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }',
      '.wa-msg.bot {',
      '  align-self: flex-start; background: #ffffff; color: #1e293b;',
      '  border: 1px solid rgba(11, 59, 96, 0.09); border-top-right-radius: 4px;',
      '  box-shadow: 0 3px 10px rgba(11, 59, 96, 0.05);',
      '}',
      '.wa-msg.bot strong { color: #0b3b60; font-family: "Cairo", sans-serif; }',
      '.wa-msg.user {',
      '  align-self: flex-end; background: linear-gradient(135deg, #0b3b60 0%, #154f80 100%);',
      '  color: #ffffff; border-top-left-radius: 4px; font-weight: 700;',
      '  box-shadow: 0 4px 12px rgba(11, 59, 96, 0.18);',
      '}',

      /* Quick Action Buttons inside Stream */
      '.wa-choices { display: flex; flex-direction: column; gap: 7px; margin-top: 2px; width: 100%; }',
      '.wa-choice-btn {',
      '  width: 100%; text-align: right; padding: 10px 13px; border-radius: 13px; cursor: pointer;',
      '  background: #ffffff; border: 1.5px solid rgba(11, 59, 96, 0.12); color: #0b3b60;',
      '  font-family: "Cairo", sans-serif; font-weight: 800; font-size: 12.8px;',
      '  display: flex; align-items: center; justify-content: space-between; gap: 8px;',
      '  text-decoration: none; transition: all 0.18s ease;',
      '  box-shadow: 0 2px 6px rgba(11, 59, 96, 0.04);',
      '}',
      '.wa-choice-btn:hover { border-color: #0b3b60; background: #eef5fc; transform: translateX(-2px); }',
      '.wa-choice-btn.highlight {',
      '  background: linear-gradient(135deg, #07192c 0%, #0e3558 100%);',
      '  border-color: rgba(212, 175, 55, 0.65); color: #f5d878;',
      '}',
      '.wa-choice-btn.highlight:hover { filter: brightness(1.12); }',
      '.wa-choice-btn.wa-go {',
      '  background: linear-gradient(135deg, #25D366 0%, #128C7E 100%);',
      '  border-color: #128C7E; color: #ffffff;',
      '}',
      '.wa-choice-btn.wa-go:hover { filter: brightness(1.06); }',
      '.wa-choice-btn.back-btn {',
      '  background: transparent; border-style: dashed; color: #64748b; font-size: 12px; padding: 8px 12px;',
      '}',
      '.wa-choice-sub { display: block; font-family: "Tajawal", sans-serif; font-size: 11px; font-weight: 700; opacity: 0.78; }',

      /* Bottom Free-Text Composer */
      '.wa-a-composer {',
      '  padding: 10px 12px; background: #ffffff; border-top: 1px solid rgba(11, 59, 96, 0.1);',
      '  display: flex; align-items: center; gap: 8px; flex-shrink: 0;',
      '}',
      '.wa-a-input {',
      '  flex: 1; border: 1.5px solid rgba(11, 59, 96, 0.15); border-radius: 12px;',
      '  padding: 9px 12px; font-family: "Tajawal", sans-serif; font-size: 13px; color: #0f172a;',
      '  outline: none; background: #f8fbfe; transition: border-color 0.2s;',
      '}',
      '.wa-a-input:focus { border-color: #128C7E; background: #ffffff; }',
      '.wa-a-send {',
      '  padding: 9px 14px; border-radius: 12px; border: none; cursor: pointer;',
      '  background: linear-gradient(135deg, #25D366 0%, #128C7E 100%); color: #ffffff;',
      '  font-family: "Cairo", sans-serif; font-weight: 800; font-size: 12.5px; white-space: nowrap;',
      '  transition: filter 0.2s, transform 0.15s;',
      '}',
      '.wa-a-send:hover { filter: brightness(1.06); transform: translateY(-1px); }',

      '@media (max-width: 768px) {',
      hasStickyBar
        ? '  #waAssistFab { left: 16px; bottom: 82px; width: 54px; height: 54px; } #waAssistTip { left: 78px; bottom: 90px; } #waAssistPanel { left: 14px; bottom: 146px; height: 470px; max-height: calc(100vh - 170px); }'
        : '  #waAssistFab { left: 16px; bottom: 18px; width: 54px; height: 54px; } #waAssistTip { left: 78px; bottom: 26px; } #waAssistPanel { left: 14px; bottom: 84px; height: 490px; max-height: calc(100vh - 110px); }',
      '}'
    ].join('\n');
    document.head.appendChild(style);

    /* Create FAB + Tooltip + Panel */
    var waSvg = '<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.124.558 4.17 1.558 5.943L.057 23.25a.75.75 0 0 0 .918.919l5.453-1.49A11.943 11.943 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22a9.944 9.944 0 0 1-5.19-1.453l-.36-.216-3.828 1.045 1.02-3.724-.236-.375A9.944 9.944 0 0 1 2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/></svg>';

    var fab = document.createElement('button');
    fab.id = 'waAssistFab';
    fab.type = 'button';
    fab.setAttribute('aria-label', 'مساعد 4Khedma التفاعلي عبر واتساب');
    fab.innerHTML = waSvg + '<span class="wa-a-badge" id="waAssistBadge">1</span>';

    var tip = document.createElement('div');
    tip.id = 'waAssistTip';
    tip.textContent = 'محتاج مساعدة أو استفسار؟ 💬';

    var panel = document.createElement('div');
    panel.id = 'waAssistPanel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'مساعد 4Khedma التفاعلي');
    panel.innerHTML =
      '<div class="wa-a-head">' +
        '<div class="wa-a-brand">' +
          '<div class="wa-a-avatar">' + waSvg.replace('width="28" height="28"', 'width="22" height="22"') + '</div>' +
          '<div><div class="wa-a-title">مساعد 4Khedma التفاعلي</div><div class="wa-a-status">رد فوري · دعم ومبيعات واتساب</div></div>' +
        '</div>' +
        '<div class="wa-a-head-btns">' +
          '<button type="button" class="wa-a-icon-btn" id="waAssistHomeBtn" title="القائمة الرئيسية">🏠</button>' +
          '<button type="button" class="wa-a-icon-btn" id="waAssistCloseBtn" title="إغلاق">✕</button>' +
        '</div>' +
      '</div>' +
      '<div class="wa-a-stream" id="waAssistStream"></div>' +
      '<form class="wa-a-composer" id="waAssistForm">' +
        '<input type="text" class="wa-a-input" id="waAssistInput" placeholder="اكتب رسالتك أو سؤالك لواتساب..." autocomplete="off">' +
        '<button type="submit" class="wa-a-send">إرسال ↗</button>' +
      '</form>';

    document.body.appendChild(tip);
    document.body.appendChild(fab);
    document.body.appendChild(panel);

    var stream = document.getElementById('waAssistStream');
    var inputEl = document.getElementById('waAssistInput');
    var badgeEl = document.getElementById('waAssistBadge');
    var isOpen = false;

    function scrollBottom() {
      setTimeout(function() { stream.scrollTop = stream.scrollHeight; }, 30);
    }

    function clearChoices() {
      var prev = stream.querySelectorAll('.wa-choices');
      prev.forEach(function(n) { n.remove(); });
    }

    function addUserBubble(text) {
      var d = document.createElement('div');
      d.className = 'wa-msg user';
      d.textContent = text;
      stream.appendChild(d);
      scrollBottom();
    }

    function addBotBubble(html) {
      var d = document.createElement('div');
      d.className = 'wa-msg bot';
      d.innerHTML = html;
      stream.appendChild(d);
      scrollBottom();
    }

    function renderChoices(list) {
      clearChoices();
      var wrap = document.createElement('div');
      wrap.className = 'wa-choices';
      list.forEach(function(item) {
        var el;
        if (item.href) {
          el = document.createElement('a');
          el.href = item.href;
          if (item.download) el.setAttribute('download', item.download);
          if (item.external) { el.target = '_blank'; el.rel = 'noopener noreferrer'; }
        } else {
          el = document.createElement('button');
          el.type = 'button';
          el.addEventListener('click', function(e) {
            e.stopPropagation();
            if (item.onClick) item.onClick();
          });
        }
        el.className = 'wa-choice-btn' + (item.cls ? ' ' + item.cls : '');
        el.innerHTML =
          '<span>' + item.label + (item.sub ? '<span class="wa-choice-sub">' + item.sub + '</span>' : '') + '</span>' +
          '<span>' + (item.arrow || '←') + '</span>';
        wrap.appendChild(el);
      });
      stream.appendChild(wrap);
      scrollBottom();
    }

    /* ── FLOWS ── */
    function showMainMenu(resetStream) {
      if (resetStream) stream.innerHTML = '';
      var offer = getOfferState();

      var greeting = 'سلام ونعمة 👋 أهلاً بك في <strong>4Khedma</strong>!<br>اختر كيف يمكنني مساعدتك فوراً:';
      if (pageContext === 'winter') {
        greeting = 'سلام ونعمة ❄️ أهلاً بك في <strong>Khedma Bank Winter v1.0</strong>!<br>تقدر تحمّل النسخة المجانية أو تطلب التفعيل أو تسأل أي سؤال من هنا:';
      } else if (pageContext === 'offer') {
        greeting = 'سلام ونعمة ❄️ أهلاً بك في <strong>العرض الشتوي من 4Khedma</strong>!<br>' +
          (offer.active ? 'متبقي الآن <strong>' + offer.remaining + ' من ' + offer.total + ' طلباً</strong> فقط بسعر الخصم.' : 'اكتمل عدد طلبات العرض — يمكنك تصفح الأسعار الرسمية.');
      } else if (pageContext === 'classic') {
        greeting = 'سلام ونعمة 👋 أهلاً بك في <strong>Khedma Bank v1.1</strong>!<br>كيف يمكنني مساعدتك اليوم؟';
      }

      addBotBubble(greeting);

      var menu = [];
      if (offer.active) {
        menu.push({
          label: '🔥 العرض الشتوي وباكدج الإصدارَين',
          sub: 'توفير حتى 299 ج · متبقي ' + offer.remaining + ' / ' + offer.total + ' طلباً',
          cls: 'highlight',
          onClick: function() { addUserBubble('🔥 العرض الشتوي وباكدج الإصدارَين'); showWinterOfferFlow(); }
        });
      }
      menu.push({
        label: '📦 الإصدارات والأسعار الرسمية',
        sub: 'Khedma Bank Winter · Khedma Bank v1.1',
        onClick: function() { addUserBubble('📦 الإصدارات والأسعار الرسمية'); showOfficialPricingFlow(); }
      });
      menu.push({
        label: '⬇️ تحميل وتجربة مجانية مباشرة',
        sub: 'روابط مباشرة لنسخ 64-bit و 32-bit والديمو',
        onClick: function() { addUserBubble('⬇️ تحميل وتجربة مجانية'); showDownloadsFlow(); }
      });
      menu.push({
        label: '❓ إجابات سريعة (الدفع · التفعيل · أوفلاين)',
        sub: 'إجابات فورية لأكثر الأسئلة شيوعاً',
        onClick: function() { addUserBubble('❓ إجابات سريعة'); showFaqFlow(); }
      });
      menu.push({
        label: '⛪ باقة مخصصة لكنيسة (+3 أجهزة)',
        sub: 'تواصل مباشر لتجهيز عرض خاص لخدمتكم',
        onClick: function() {
          addUserBubble('⛪ باقة مخصصة لكنيسة');
          addBotBubble('ممتاز! اضغط بالأسفل لفتح محادثة واتساب مباشرة وسنجهّز لك عرضاً مناسباً لعدد الأجهزة في كنيستكم.');
          renderChoices([
            { label: '💬 طلب باقة كنيسة عبر واتساب', cls: 'wa-go', arrow: '↗', onClick: function() { openOrderWa('باقة مخصصة لكنيسة (+3 أجهزة)', 'حسب عدد الأجهزة', 'طلب تجهيز عرض خاص للكنيسة'); } },
            { label: '↩ القائمة الرئيسية', cls: 'back-btn', arrow: '🏠', onClick: function() { showMainMenu(false); } }
          ]);
        }
      });
      menu.push({
        label: '🛠️ دعم فني أو مساعدة في التفعيل',
        sub: 'متابعة خطوة بخطوة مع فريق 4Khedma',
        onClick: function() {
          addUserBubble('🛠️ دعم فني ومساعدة في التفعيل');
          addBotBubble('احنا معاك خطوة بخطوة! اضغط الزر بالأسفل أو اكتب مشكلتك في خانة الرسالة أسفل الشات.');
          renderChoices([
            { label: '💬 فتح دعم فني عبر واتساب', cls: 'wa-go', arrow: '↗', onClick: function() { openWaText('سلام ونعمة 👋 محتاج مساعدة تقنية / تفعيل بخصوص برامج 4Khedma'); } },
            { label: '↩ القائمة الرئيسية', cls: 'back-btn', arrow: '🏠', onClick: function() { showMainMenu(false); } }
          ]);
        }
      });

      renderChoices(menu);
    }

    function showWinterOfferFlow() {
      var offer = getOfferState();
      addBotBubble('❄️ <strong>عروض الشتاء الحصرية</strong> (متبقي <strong>' + offer.remaining + '</strong> طلباً فقط):<br>اختر الفئة اللي تناسبك:');
      var list = [
        { label: '🏆 باكدج الإصدارَين معاً (+3550 سؤال)', sub: '229 ج (جهاز) · 399 ج (جهازان) · 499 ج (3 أجهزة)', cls: 'highlight', onClick: function() { addUserBubble('🏆 باكدج الإصدارَين معاً'); showBundleTiersFlow(); } },
        { label: '❄️ خصم Khedma Bank Winter منفرداً', sub: '119 ج · 199 ج · 279 ج (3 أجهزة)', onClick: function() { addUserBubble('❄️ خصم Winter منفرداً'); showWinterOfferSingles(); } },
        { label: '📦 خصم Khedma Bank v1.1 منفرداً', sub: '159 ج · 349 ج (3 أجهزة) · 549 ج (VIP)', onClick: function() { addUserBubble('📦 خصم v1.1 منفرداً'); showClassicOfferSingles(); } }
      ];
      if (pageContext !== 'offer') {
        list.push({ label: '🔗 فتح صفحة العرض الشتوي كاملة', href: base + 'winter-offer.html', arrow: '↗' });
      }
      list.push({ label: '↩ القائمة الرئيسية', cls: 'back-btn', arrow: '🏠', onClick: function() { showMainMenu(false); } });
      renderChoices(list);
    }

    function showBundleTiersFlow() {
      addBotBubble('🏆 <strong>باكدج الإصدارَين معاً</strong> (Khedma Bank v1.1 + Winter — أكثر من 3550 سؤال مدى الحياة):');
      renderChoices([
        { label: 'جهاز واحد — 229 جنيه', sub: 'بدلاً من 348 ج · توفير 119 ج', cls: 'wa-go', arrow: '↗', onClick: function() { openOrderWa('العرض الشتوي: باكدج الإصدارَين (جهاز واحد)', '229 جنيه (بدلاً من 348 ج)', 'Khedma Bank v1.1 + Winter · توفير 119 ج'); } },
        { label: 'جهازان — 399 جنيه', sub: 'بدلاً من 647 ج · توفير 248 ج (199.5 ج/جهاز)', cls: 'wa-go', arrow: '↗', onClick: function() { openOrderWa('العرض الشتوي: باكدج الإصدارَين (جهازان)', '399 جنيه (بدلاً من 647 ج)', 'Khedma Bank v1.1 + Winter · توفير 248 ج'); } },
        { label: '★ 3 أجهزة — 499 جنيه (الأكثر طلباً)', sub: 'بدلاً من 798 ج · توفير 299 ج (166 ج/جهاز!)', cls: 'highlight', arrow: '↗', onClick: function() { openOrderWa('العرض الشتوي: باكدج الإصدارَين (3 أجهزة)', '499 جنيه (بدلاً من 798 ج)', 'Khedma Bank v1.1 + Winter · توفير 299 ج'); } },
        { label: '↩ رجوع لعروض الشتاء', cls: 'back-btn', arrow: '→', onClick: function() { showWinterOfferFlow(); } }
      ]);
    }

    function showWinterOfferSingles() {
      addBotBubble('❄️ <strong>خصم Khedma Bank Winter v1.0</strong> (1000 سؤال شتوي · 17 MB بدون تسطيب):');
      renderChoices([
        { label: 'نسخة واحدة — 119 جنيه', sub: 'بدلاً من 149 ج · خصم 30 ج', cls: 'wa-go', arrow: '↗', onClick: function() { openOrderWa('العرض الشتوي: Khedma Bank Winter — نسخة واحدة', '119 جنيه (بدلاً من 149 ج)', 'جهاز واحد · مدى الحياة'); } },
        { label: 'نسختين — 199 جنيه', sub: 'بدلاً من 249 ج · خصم 50 ج (99.5 ج/جهاز)', cls: 'wa-go', arrow: '↗', onClick: function() { openOrderWa('العرض الشتوي: Khedma Bank Winter — نسختين', '199 جنيه (بدلاً من 249 ج)', 'جهازان · مدى الحياة'); } },
        { label: '★ 3 نسخ — 279 جنيه (الأكثر طلباً)', sub: 'بدلاً من 349 ج · خصم 70 ج (93 ج فقط للجهاز!)', cls: 'highlight', arrow: '↗', onClick: function() { openOrderWa('العرض الشتوي: Khedma Bank Winter — 3 نسخ', '279 جنيه (بدلاً من 349 ج)', '3 أجهزة · مدى الحياة'); } },
        { label: '↩ رجوع لعروض الشتاء', cls: 'back-btn', arrow: '→', onClick: function() { showWinterOfferFlow(); } }
      ]);
    }

    function showClassicOfferSingles() {
      addBotBubble('📦 <strong>خصم Khedma Bank v1.1</strong> (+2550 سؤال عام في 9 تصنيفات):');
      renderChoices([
        { label: 'الخادم (جهاز) — 159 جنيه', sub: 'بدلاً من 199 ج · خصم 40 ج', cls: 'wa-go', arrow: '↗', onClick: function() { openOrderWa('العرض الشتوي: Khedma Bank v1.1 — الخادم', '159 جنيه (بدلاً من 199 ج)', 'جهاز واحد · مدى الحياة'); } },
        { label: '★ الذهبية (3 أجهزة) — 349 جنيه', sub: 'بدلاً من 449 ج · خصم 100 ج (116 ج/جهاز)', cls: 'highlight', arrow: '↗', onClick: function() { openOrderWa('العرض الشتوي: Khedma Bank v1.1 — الذهبية', '349 جنيه (بدلاً من 449 ج)', '3 أجهزة · مدى الحياة'); } },
        { label: 'VIP (3 أجهزة + تخصيص) — 549 جنيه', sub: 'بدلاً من 699 ج · خصم 150 ج', cls: 'wa-go', arrow: '↗', onClick: function() { openOrderWa('العرض الشتوي: Khedma Bank v1.1 — VIP', '549 جنيه (بدلاً من 699 ج)', '3 أجهزة + تخصيص باسم الكنيسة'); } },
        { label: '↩ رجوع لعروض الشتاء', cls: 'back-btn', arrow: '→', onClick: function() { showWinterOfferFlow(); } }
      ]);
    }

    function showOfficialPricingFlow() {
      addBotBubble('اختر الإصدار لعرض باقاته الرسمية:');
      renderChoices([
        { label: '❄️ Khedma Bank Winter v1.0', sub: 'يبدأ من 149 ج · 1000 سؤال شتوي · 17 MB', onClick: function() {
          addUserBubble('❄️ Khedma Bank Winter v1.0');
          addBotBubble('❄️ <strong>باقات Khedma Bank Winter الرسمية:</strong>');
          renderChoices([
            { label: 'نسخة واحدة — 149 جنيه', sub: 'جهاز واحد · مدى الحياة', cls: 'wa-go', arrow: '↗', onClick: function() { openOrderWa('Khedma Bank Winter — نسخة واحدة', '149 جنيه', 'جهاز واحد · مدى الحياة'); } },
            { label: 'نسختين — 249 جنيه', sub: 'جهازان · توفير 50 ج', cls: 'wa-go', arrow: '↗', onClick: function() { openOrderWa('Khedma Bank Winter — نسختين', '249 جنيه', 'جهازان · توفير 50 ج'); } },
            { label: '★ 3 نسخ — 349 جنيه (الأكثر طلباً)', sub: '3 أجهزة · توفير 100 ج (116 ج/جهاز)', cls: 'highlight', arrow: '↗', onClick: function() { openOrderWa('Khedma Bank Winter — 3 نسخ', '349 جنيه', '3 أجهزة · توفير 100 ج'); } },
            { label: '↩ القائمة الرئيسية', cls: 'back-btn', arrow: '🏠', onClick: function() { showMainMenu(false); } }
          ]);
        }},
        { label: '📦 Khedma Bank v1.1', sub: 'يبدأ من 199 ج · +2550 سؤال عام', onClick: function() {
          addUserBubble('📦 Khedma Bank v1.1');
          addBotBubble('📦 <strong>باقات Khedma Bank v1.1 الرسمية:</strong>');
          renderChoices([
            { label: 'الخادم (جهاز) — 199 جنيه', cls: 'wa-go', arrow: '↗', onClick: function() { openOrderWa('Khedma Bank v1.1 — الخادم', '199 جنيه', 'جهاز واحد · مدى الحياة'); } },
            { label: '★ الذهبية (3 أجهزة) — 449 جنيه', sub: 'توفير 150 ج', cls: 'highlight', arrow: '↗', onClick: function() { openOrderWa('Khedma Bank v1.1 — الذهبية', '449 جنيه', '3 أجهزة · توفير 150 ج'); } },
            { label: 'VIP (3 أجهزة + تخصيص) — 699 جنيه', sub: 'توفير 300 ج + باسم الكنيسة', cls: 'wa-go', arrow: '↗', onClick: function() { openOrderWa('Khedma Bank v1.1 — VIP', '699 جنيه', '3 أجهزة + تخصيص باسم الكنيسة'); } },
            { label: '↩ القائمة الرئيسية', cls: 'back-btn', arrow: '🏠', onClick: function() { showMainMenu(false); } }
          ]);
        }},
        { label: '↩ القائمة الرئيسية', cls: 'back-btn', arrow: '🏠', onClick: function() { showMainMenu(false); } }
      ]);
    }

    function showDownloadsFlow() {
      addBotBubble('⬇️ <strong>روابط التحميل التجريبي المباشرة:</strong><br>في الإصدار الشتوي نفس الملف يعمل كتجربة مجانية (45 سؤالاً) ويُفعّل من داخله مباشرة بدون إعادة تحميل!');
      renderChoices([
        { label: '❄️ تحميل Khedma Bank Winter (64-bit)', sub: 'موصى به · 17.1 MB بدون تسطيب', cls: 'highlight', href: DL_WINTER_64, download: 'KhedmaBankWinter.exe', arrow: '⬇️' },
        { label: '❄️ نسخة الأجهزة القديمة (32-bit)', sub: '16.9 MB · Windows 7 / 8 / 10 (32-bit)', href: DL_WINTER_32, download: 'KhedmaBankWinter_32bit.exe', arrow: '⬇️' },
        { label: '📦 تحميل Khedma Bank v1.1 (Demo)', sub: '122 MB · نسخة تجريبية مجانية', href: DL_CLASSIC_DEMO, download: 'Khedma_Bank_Demo_v1.1_Setup.exe', arrow: '⬇️' },
        { label: '↩ القائمة الرئيسية', cls: 'back-btn', arrow: '🏠', onClick: function() { showMainMenu(false); } }
      ]);
    }

    function showFaqFlow() {
      addBotBubble('❓ اختر السؤال وسأجيبك فوراً:');
      renderChoices([
        { label: '💳 ما هي طرق الدفع المتاحة؟', onClick: function() {
          addUserBubble('ما هي طرق الدفع المتاحة؟');
          addBotBubble('الدفع متاح بسهولة عبر <strong>فودافون كاش</strong> أو <strong>إنستا باي (InstaPay)</strong> أو <strong>تحويل بنكي</strong> عبر واتساب مباشرة، وتستلم كود التفعيل خلال دقائق معدودة ⚡.');
          showFaqBack();
        }},
        { label: '🔑 كيف أفعّل البرنامج بعد الشراء؟', onClick: function() {
          addUserBubble('كيف أفعّل البرنامج بعد الشراء؟');
          addBotBubble('<strong>في 3 خطوات فقط:</strong><br>1) افتح البرنامج واضغط زر التفعيل.<br>2) انسخ <strong>كود الجهاز</strong> وأرسله لنا عبر واتساب.<br>3) استلم كود التفعيل والصقه بالداخل فتفتح كل الأسئلة فوراً!');
          showFaqBack();
        }},
        { label: '💻 هل يعمل بدون إنترنت وعلى ويندوز 7؟', onClick: function() {
          addUserBubble('هل يعمل بدون إنترنت وعلى ويندوز 7؟');
          addBotBubble('<strong>نعم 100%!</strong> يعمل أوفلاين بالكامل بدون أي اتصال إنترنت أثناء الاجتماعات والمؤتمرات، ومتوافق مع <strong>Windows 7 SP1 و 8 و 8.1 و 10 و 11</strong> (نسخ 64-bit و 32-bit).');
          showFaqBack();
        }},
        { label: '🔄 لو غيّرت الويندوز هل التفعيل يضيع؟', onClick: function() {
          addUserBubble('لو غيّرت الويندوز هل التفعيل يضيع؟');
          addBotBubble('<strong>لا أبداً!</strong> في Khedma Bank Winter كود التفعيل مرتبط ببصمة الهاردوير الفعلية للجهاز، احتفظ بالكود فقط وأعد لصقه بعد تثبيت الويندوز الجديد ويعمل فوراً مجاناً.');
          showFaqBack();
        }},
        { label: '↩ القائمة الرئيسية', cls: 'back-btn', arrow: '🏠', onClick: function() { showMainMenu(false); } }
      ]);
    }

    function showFaqBack() {
      renderChoices([
        { label: '❓ سؤال آخر من الأسئلة الشائعة', onClick: function() { showFaqFlow(); } },
        { label: '💬 تواصل مباشر مع الدعم عبر واتساب', cls: 'wa-go', arrow: '↗', onClick: function() { openWaText('سلام ونعمة 👋 عندي استفسار بخصوص برامج 4Khedma'); } },
        { label: '↩ القائمة الرئيسية', cls: 'back-btn', arrow: '🏠', onClick: function() { showMainMenu(false); } }
      ]);
    }

    /* ── OPEN / CLOSE / COMPOSER ── */
    function openAssistant() {
      isOpen = true;
      panel.classList.add('open');
      tip.classList.remove('show');
      if (badgeEl) badgeEl.style.display = 'none';
      if (!stream.children.length) showMainMenu(true);
    }
    function closeAssistant() {
      isOpen = false;
      panel.classList.remove('open');
    }
    function toggleAssistant() {
      if (isOpen) closeAssistant(); else openAssistant();
    }

    fab.addEventListener('click', function(e) { e.stopPropagation(); toggleAssistant(); });
    tip.addEventListener('click', function(e) { e.stopPropagation(); openAssistant(); });
    document.getElementById('waAssistCloseBtn').addEventListener('click', closeAssistant);
    document.getElementById('waAssistHomeBtn').addEventListener('click', function() { showMainMenu(true); });

    document.getElementById('waAssistForm').addEventListener('submit', function(e) {
      e.preventDefault();
      var txt = (inputEl.value || '').trim();
      if (!txt) { inputEl.focus(); return; }
      addUserBubble(txt);
      inputEl.value = '';
      addBotBubble('تم تجهيز رسالتك! جاري تحويلك الآن لمحادثة واتساب المباشرة مع فريق <strong>4Khedma</strong> ↗');
      openWaText('سلام ونعمة 👋\n' + txt);
    });

    document.addEventListener('click', function(e) {
      if (isOpen && !panel.contains(e.target) && !fab.contains(e.target)) {
        closeAssistant();
      }
    });
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && isOpen) closeAssistant();
    });

    /* Subtle non-intrusive tooltip once per session after 4s */
    try {
      if (sessionStorage.getItem('kbw_wa_tip_seen') !== '1') {
        setTimeout(function() {
          if (!isOpen) {
            tip.classList.add('show');
            try { sessionStorage.setItem('kbw_wa_tip_seen', '1'); } catch (e) {}
            setTimeout(function() { tip.classList.remove('show'); }, 5500);
          }
        }, 4200);
      }
    } catch (e) {}

    /* Expose global opener so any button can open the assistant if desired */
    window.open4KhedmaAssistant = openAssistant;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAssistant);
  } else {
    initAssistant();
  }
})();
