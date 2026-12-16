/* 共用密碼閘：直接入任何一頁都要密碼；喺本站由一頁去另一頁，或 7 日內已解鎖，就唔再問。
   放在 <body> 之後載入：未解鎖時先inject遮罩，避免內容先閃出嚟。 */
(function () {
  'use strict';

  var KEY = 'au-gate-ok-v1';      // 與原本 index.html 同一把鎖：記住 7 日
  var SKEY = 'au-gate-tab-v1';    // 同一分頁／視窗內已解鎖（即使無撳「記住我」）
  var DAYS = 7;

  function stored() {
    try {
      if (sessionStorage.getItem(SKEY) === '1') return true;
      var t = parseInt(localStorage.getItem(KEY), 10);
      return t > 0 && (Date.now() - t) < DAYS * 864e5;
    } catch (e) { return false; }
  }

  /* 由本站另一頁過嚟（相同 host，或本機檔案互開）都當已入場 */
  function linkedHere() {
    try {
      if (!document.referrer) return false;
      var a = document.createElement('a');
      a.href = document.referrer;
      return (a.host || '') === (location.host || '') && /\.html?$/i.test(a.pathname || '');
    } catch (e) { return false; }
  }

  if (stored() || linkedHere()) return;

  var css = document.createElement('style');
  css.textContent = [
    '.gate{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(18,20,17,.9);backdrop-filter:blur(6px)}',
    '.gate[hidden]{display:none}',
    '.gate__card{background:#fffdf8;border-radius:14px;max-width:380px;width:100%;box-shadow:0 40px 80px -30px rgba(0,0,0,.6);padding:26px 26px 22px;font-family:"Noto Sans TC","Noto Sans CJK TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif;color:#23261f;line-height:1.75}',
    '.gate__card:focus{outline:none}',
    '.gate__card h3{margin:0;font-size:1.1rem;font-weight:500;color:#23261f}',
    '.gate__sub{margin:5px 0 0;font-size:.79rem;color:#78746a}',
    '.gate__pw{width:100%;margin-top:16px;font:inherit;font-size:.92rem;padding:10px 14px;border:1px solid #cfc6b3;border-radius:8px;background:#f2efe8;color:#23261f}',
    '.gate__pw:focus{outline:2px solid #ad8956;outline-offset:1px}',
    '.gate__err{display:none;margin-top:10px;font-size:.8rem;color:#a2442f}',
    '.gate__err.is-on{display:block}',
    '.gate__rm{margin-top:14px;display:flex;align-items:center;gap:8px;font-size:.82rem;color:#5d594f;cursor:pointer;user-select:none}',
    '.gate__rm input{accent-color:#ad8956;width:15px;height:15px;cursor:pointer;margin:0}',
    '.gate__btn{margin-top:16px;width:100%;background:#171915;color:#fff;border:0;border-radius:999px;padding:10px 22px;font:inherit;font-size:.9rem;cursor:pointer}',
    '.gate__btn:hover{background:#2b3026}',
    '@keyframes gateShake{0%,100%{transform:none}20%{transform:translateX(-6px)}40%{transform:translateX(6px)}60%{transform:translateX(-4px)}80%{transform:translateX(4px)}}',
    '.gate__card.is-shake{animation:gateShake .32s cubic-bezier(.22,.61,.36,1)}',
    '@media print{.gate{display:none!important}}'
  ].join('');
  document.head.appendChild(css);

  var gate = document.createElement('div');
  gate.className = 'gate';
  gate.id = 'gate';
  gate.setAttribute('role', 'dialog');
  gate.setAttribute('aria-modal', 'true');
  gate.setAttribute('aria-labelledby', 'gateTitle');
  gate.setAttribute('aria-describedby', 'gateSub');
  gate.innerHTML =
    '<div class="gate__card" tabindex="-1">' +
      '<h3 id="gateTitle">私人行程頁</h3>' +
      '<p class="gate__sub" id="gateSub">呢頁只開畀屋企人，輸入密碼繼續。</p>' +
      '<form id="gateForm" novalidate>' +
        '<input class="gate__pw" type="password" id="gatePw" autocomplete="current-password" placeholder="密碼" aria-label="密碼">' +
        '<p class="gate__err" id="gateErr" role="alert">密碼唔啱，再試一次。</p>' +
        '<label class="gate__rm"><input type="checkbox" id="gateRemember" checked> 記住我 7 日</label>' +
        '<button class="gate__btn" type="submit">進入</button>' +
      '</form>' +
    '</div>';
  document.body.insertBefore(gate, document.body.firstChild);
  document.body.style.overflow = 'hidden';

  var form = document.getElementById('gateForm');
  var pw = document.getElementById('gatePw');
  var remember = document.getElementById('gateRemember');
  var err = document.getElementById('gateErr');
  var card = gate.querySelector('.gate__card');
  if (pw) pw.focus();

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if ((pw.value || '').trim().toLowerCase() === 'andy') {
      try {
        sessionStorage.setItem(SKEY, '1');
        if (remember.checked) localStorage.setItem(KEY, String(Date.now()));
      } catch (errStorage) {}
      gate.hidden = true;
      document.body.style.overflow = '';
      return;
    }
    err.classList.add('is-on');
    card.classList.remove('is-shake');
    void card.offsetWidth;
    card.classList.add('is-shake');
    pw.value = '';
    pw.focus();
  });
})();
