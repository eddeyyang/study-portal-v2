/* GESP C++ 一级 · 讲透巧背与八段冲刺舱 主交互引擎（Study Portal V2）
   核心闭环：
   1. 动手讲透台（4拍微课：生活图解 + 大白话 + 半步小问 + 互动实验 + 小老师复述）
   2. 巧背闪卡舱（6大抽屉24卡 + 三阶遮字抽背 + Leitner卡壳3张后重考队列 + 12组双胞胎闪电防混）
   3. 8段冲刺题库（段前90秒微课与速背热身 → ①首刷[含半步线索/巧背口诀/大白话拆解/同型遮答案追问] → ②错题开口讲 → ③ABCD选项乱序混刷）
   4. 冲刺日历与评估（联动 data/v2-daily-plan.js 每日规划与待补漏空位 + 报名前客观评估 + V2Records 自动上报）
*/
(function () {
  'use strict';

  var MEM = window.GESP_MEMORY_DATA;
  var BANK = window.GESP_BANK_DATA;
  if (!MEM || !BANK) return;

  /* ==================== 1. 路由参数、双孩隔离与正式/测试模式 ==================== */
  var QS = new URLSearchParams(location.search);
  var rawWho = String(QS.get('who') || QS.get('child') || '').toLowerCase();
  var WHO = (rawWho === 'eddey' || rawWho === 'track_b') ? 'eddey' : 'kenton';

  var initTab = String(QS.get('tab') || '').toLowerCase();
  var initSeg = Number(QS.get('seg') || 0);
  var initDrawer = String(QS.get('drawer') || '');

  var isTestParam = (
    QS.get('test') === '1' ||
    QS.get('test') === 'true' ||
    QS.get('mode') === 'test' ||
    QS.get('parentTest') === '1'
  );
  var PARENT_TOGGLE_KEY = 'sp2.gesp-lab:parentTestToggle';
  var THEME_KEY = 'sp2.gesp-lab:theme';
  var parentTestToggle = false;
  try {
    parentTestToggle = sessionStorage.getItem(PARENT_TOGGLE_KEY) === '1';
  } catch (e) {}

  function computeMode() {
    var globalParentTest = false;
    try {
      globalParentTest = localStorage.getItem('dd:system:parent-test-mode:v1') === '1';
    } catch (e) {}
    return (location.hostname === 'eddeyyang.github.io' && !isTestParam && !parentTestToggle && !globalParentTest)
      ? 'formal'
      : 'test';
  }

  var MODE = computeMode();
  var THEMES = [
    { id: 'xuan', label: '米宣' },
    { id: 'sky', label: '晴空' },
    { id: 'apricot', label: '暖杏' }
  ];
  var currentTheme = 'xuan';
  try {
    var savedTheme = localStorage.getItem(THEME_KEY);
    if (THEMES.some(function (t) { return t.id === savedTheme; })) currentTheme = savedTheme;
  } catch (e) {}

  function storageKey(who, mode) {
    return 'sp2.gesp-lab:' + who + ':' + mode;
  }

  function defaultProfile(who) {
    return {
      v: 2,
      who: who,
      mode: MODE,
      labsDone: {},        // { a1: true, ... }
      miniChecksDone: {},  // { a1: 1, ... }
      cardsStatus: {},     // { m1: 'mastered' | 'shaky' }
      twinDone: {},        // { t1: true }
      segResults: {},      // { 1: { firstScore, firstTotal, hintedIds:[], wrongIds:[], explainedIds:[], retestScore, retestTotal, updatedAt } }
      history: [],         // [{ date, kind, detail, score, total }]
      updatedAt: new Date().toISOString()
    };
  }

  function loadProfile(who) {
    var key = storageKey(who, MODE);
    try {
      var raw = localStorage.getItem(key);
      if (raw) {
        var p = JSON.parse(raw);
        return Object.assign(defaultProfile(who), p, { who: who, mode: MODE });
      }
      // 兼容迁移早期 Canvas 测试键
      var legacyTrack = who === 'kenton' ? 'track_a' : 'track_b';
      var legacyRaw = localStorage.getItem('sp2.cpp_gesp_lab:' + legacyTrack + ':v1');
      if (legacyRaw) {
        var lp = JSON.parse(legacyRaw);
        var migrated = defaultProfile(who);
        migrated.labsDone = lp.labsDone || {};
        migrated.segResults = lp.segResults || {};
        migrated.history = lp.history || [];
        return migrated;
      }
    } catch (e) {}
    return defaultProfile(who);
  }

  var dirtyForReport = false;
  function saveProfile() {
    profile.who = WHO;
    profile.mode = MODE;
    profile.updatedAt = new Date().toISOString();
    dirtyForReport = true;
    try {
      localStorage.setItem(storageKey(WHO, MODE), JSON.stringify(profile));
    } catch (e) {}
  }

  function reportProgress(eventKind, extra) {
    if (!window.V2Records || typeof window.V2Records.enqueue !== 'function') return;
    try {
      var labsCount = Object.keys(profile.labsDone || {}).filter(function (k) { return profile.labsDone[k]; }).length;
      var masteredCards = Object.keys(profile.cardsStatus || {}).filter(function (k) { return profile.cardsStatus[k] === 'mastered'; }).length;
      var segDone = Object.keys(profile.segResults || {}).length;
      window.V2Records.enqueue({
        app: 'gesp-lab',
        who: WHO,
        mode: MODE,
        event: eventKind,
        labsDone: labsCount,
        masteredCards: masteredCards,
        segmentsAttempted: segDone,
        detail: extra || {},
        ts: new Date().toISOString()
      });
      dirtyForReport = false;
    } catch (e) {}
  }

  /* ==================== 2. 双通道真人神经网络语音 + 轻叩音效（禁用浏览器自带机械朗读） ==================== */
  var audioCtx = null;
  var soundOn = true;
  var activeAudioKey = '';
  var currentBufferSource = null;
  var audioStateLog = { playedCount: 0, lastKey: '', channel: 'idle', lastError: '' };

  function ensureAudioCtx() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(function () {});
    return audioCtx;
  }

  function playTone(type) {
    if (!soundOn) return;
    try {
      var ctx = ensureAudioCtx();
      if (!ctx) return;
      var now = ctx.currentTime;
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      if (type === 'ok') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(780, now + 0.12);
        gain.gain.setValueAtTime(0.07, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.start(now);
        osc.stop(now + 0.17);
      } else if (type === 'err') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(250, now);
        osc.frequency.exponentialRampToValueAtTime(165, now + 0.14);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.start(now);
        osc.stop(now + 0.19);
      } else {
        osc.type = 'sine';
        var jitter = 0.97 + Math.random() * 0.06;
        osc.frequency.setValueAtTime(430 * jitter, now);
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
        osc.start(now);
        osc.stop(now + 0.06);
      }
    } catch (e) {}
  }

  function stopTeacherVoice() {
    var el = document.getElementById('teacherAudio');
    if (el) {
      try { el.pause(); el.currentTime = 0; } catch (e) {}
    }
    if (currentBufferSource) {
      try { currentBufferSource.stop(); } catch (e) {}
      currentBufferSource = null;
    }
    var dock = document.getElementById('audioDock');
    if (dock) dock.classList.add('hide');
  }

  function fallbackWebAudioPlay(url, key) {
    var ctx = ensureAudioCtx();
    if (!ctx) return;
    fetch(url)
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
      .then(function (buf) { return ctx.decodeAudioData(buf); })
      .then(function (audioBuf) {
        stopTeacherVoice();
        var dock = document.getElementById('audioDock');
        if (dock) dock.classList.remove('hide');
        var src = ctx.createBufferSource();
        src.buffer = audioBuf;
        src.connect(ctx.destination);
        currentBufferSource = src;
        audioStateLog.playedCount++;
        audioStateLog.lastKey = key;
        audioStateLog.channel = 'webaudio';
        src.onended = function () {
          if (currentBufferSource === src) {
            currentBufferSource = null;
            if (dock) dock.classList.add('hide');
          }
        };
        src.start(0);
      })
      .catch(function (err) {
        audioStateLog.lastError = String(err);
        showToast('语音包暂未加载成功，可直接阅读下方大白话图解');
      });
  }

  function playTeacherVoice(key, titleText) {
    if (!key) return;
    if (!soundOn) {
      soundOn = true;
      var sl = document.getElementById('soundLabel');
      if (sl) sl.textContent = '开';
    }
    stopTeacherVoice();
    activeAudioKey = key;
    var url = '../../audio/v2-gesp-lab/' + encodeURIComponent(key) + '.mp3';
    var dock = document.getElementById('audioDock');
    var dockTitle = document.getElementById('audioDockTitle');
    if (dockTitle) dockTitle.textContent = titleText || '老师大白话导讲中';
    if (dock) dock.classList.remove('hide');

    var el = document.getElementById('teacherAudio');
    if (!el) {
      fallbackWebAudioPlay(url, key);
      return;
    }
    var settled = false;
    var watchdog = setTimeout(function () {
      if (!settled && el.paused) {
        settled = true;
        fallbackWebAudioPlay(url, key);
      }
    }, 1800);

    el.onended = function () {
      if (dock) dock.classList.add('hide');
    };
    el.onerror = function () {
      if (!settled) {
        settled = true;
        clearTimeout(watchdog);
        fallbackWebAudioPlay(url, key);
      }
    };
    el.src = url;
    var p = el.play();
    if (p && typeof p.then === 'function') {
      p.then(function () {
        settled = true;
        clearTimeout(watchdog);
        audioStateLog.playedCount++;
        audioStateLog.lastKey = key;
        audioStateLog.channel = 'html5-audio';
      }).catch(function () {
        if (!settled) {
          settled = true;
          clearTimeout(watchdog);
          fallbackWebAudioPlay(url, key);
        }
      });
    }
  }

  window.__QA_AUDIO_STATE__ = function () {
    var el = document.getElementById('teacherAudio');
    return {
      soundOn: soundOn,
      playedCount: audioStateLog.playedCount,
      lastKey: audioStateLog.lastKey,
      channel: audioStateLog.channel,
      currentTime: el ? el.currentTime : 0,
      paused: el ? el.paused : true,
      lastError: audioStateLog.lastError
    };
  };

  function showToast(msg) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () { el.classList.remove('show'); }, 2400);
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ==================== 3. 运行时界面状态 ==================== */
  var profile = loadProfile(WHO);

  var state = {
    tab: (['labs', 'memory', 'bank', 'dashboard'].indexOf(initTab) >= 0) ? initTab : (initSeg >= 1 && initSeg <= 8 ? 'bank' : (initDrawer ? 'memory' : 'labs')),
    activeLab: WHO === 'kenton' ? 'a1' : 'b1',
    miniCheckAns: {},      // { labId: pickedIdx }

    // 哥哥 A1-A4 互动状态
    a1Case: 0, a1Step: 0, a1Guess: null,
    a2Sub: 'mod', a2A: -99, a2B: 10, a2ModFloat: false, a2X: 10, a2Scanf: '3.6', a2CnPunct: true,
    a3Reveal: false, a3DrillIdx: 0, a3DrillAns: {},
    a4Case: 0, a4Choice: {},

    // 弟弟 B1-B4 互动状态
    b1Fixed: false, b1Compiled: false, b1DrillAns: {},
    b2Mode: 'bug', b2SumInside: false,
    b3Mode: 'le', b3N: 4, b3Step: 0,
    b4HasSecondLine: false, b4Checked: false, b4WhileStep: 0,

    // Tab 2: 巧背闪卡舱状态
    memMode: 'drawers',    // 'drawers' | 'queue' | 'twins'
    activeDrawer: initDrawer && MEM.MEMORY_DRAWERS.some(function (d) { return d.id === initDrawer; }) ? initDrawer : 'drawer1',
    clozeLevel: 1,         // 0: 看全貌, 1: 遮关键数词, 2: 仅留首字, 3: 全遮盲背
    revealedBlanks: {},    // { 'm1-0-1': true }
    leitnerQueue: [],      // [cardId, ...]
    leitnerShowAll: false,
    twinAnswers: {},       // { t1: 0|1 }

    // Tab 3: 8段冲刺题库状态
    bankView: (initSeg >= 1 && initSeg <= 8) ? 'warmup' : 'grid', // 'grid' | 'warmup' | 'quiz' | 'explain' | 'preview'
    activeSeg: (initSeg >= 1 && initSeg <= 8) ? initSeg : 1,
    warmupCloze: 1,
    quizMode: 'first',     // 'first' | 'retest'
    quizList: [],          // [{ q, optOrder:[0,1,2,3] }]
    quizIdx: 0,
    quizPicked: null,      // index in displayed optOrder
    quizHintShown: false,
    quizKidOpen: false,
    quizVariantOpen: false,
    quizAnswers: {},       // { qid: { correct, usedHint } }
    explainIdx: 0,
    explainUnlocked: false,
    explainVariantOpen: false,
    previewSeg: 1
  };

  /* ==================== 4. 顶部导航与徽章同步 ==================== */
  function syncShell() {
    document.body.setAttribute('data-who', WHO);
    document.body.setAttribute('data-theme', currentTheme);

    var backLink = document.getElementById('backLink');
    if (backLink) backLink.href = '../../../subject.html?subject=coding&who=' + WHO;

    var themeObj = THEMES.find(function (t) { return t.id === currentTheme; }) || THEMES[0];
    var tl = document.getElementById('themeLabel');
    if (tl) tl.textContent = themeObj.label;

    var sl = document.getElementById('soundLabel');
    if (sl) sl.textContent = soundOn ? '开' : '关';

    var testBtn = document.getElementById('testToggleBtn');
    var testTag = document.getElementById('testTag');
    if (testBtn) {
      testBtn.classList.toggle('on', MODE === 'test');
      testBtn.setAttribute('aria-pressed', MODE === 'test' ? 'true' : 'false');
    }
    if (testTag) testTag.classList.toggle('hide', MODE !== 'test');

    var kBtn = document.getElementById('whoKentonBtn');
    var eBtn = document.getElementById('whoEddeyBtn');
    if (kBtn) {
      kBtn.classList.toggle('active', WHO === 'kenton');
      kBtn.setAttribute('aria-selected', WHO === 'kenton' ? 'true' : 'false');
    }
    if (eBtn) {
      eBtn.classList.toggle('active', WHO === 'eddey');
      eBtn.setAttribute('aria-selected', WHO === 'eddey' ? 'true' : 'false');
    }

    document.querySelectorAll('.main-tab').forEach(function (btn) {
      btn.classList.toggle('active', btn.dataset.go === state.tab);
    });

    var childLabs = MEM.CHILD_LAB_META[WHO].labs;
    var labsDoneCount = childLabs.filter(function (l) { return profile.labsDone && profile.labsDone[l.id]; }).length;
    var masteredCount = Object.keys(profile.cardsStatus || {}).filter(function (k) { return profile.cardsStatus[k] === 'mastered'; }).length;
    var segDoneCount = Object.keys(profile.segResults || {}).length;

    var bL = document.getElementById('badgeLabs');
    var bM = document.getElementById('badgeMem');
    var bB = document.getElementById('badgeBank');
    var bD = document.getElementById('badgeDash');
    if (bL) bL.textContent = labsDoneCount + '/4';
    if (bM) bM.textContent = masteredCount + '/24卡';
    if (bB) bB.textContent = segDoneCount + '/8段';
    if (bD) bD.textContent = segDoneCount >= 6 ? '可拍板' : '12月日历';
  }

  function syncUrl() {
    try {
      var u = new URL(location.href);
      u.searchParams.set('who', WHO);
      u.searchParams.set('tab', state.tab);
      if (state.tab === 'bank' && state.activeSeg) u.searchParams.set('seg', String(state.activeSeg));
      else u.searchParams.delete('seg');
      history.replaceState(null, '', u.pathname + u.search + u.hash);
    } catch (e) {}
  }

  /* ==================== 5. 三阶遮字渲染辅助（Fading Cloze Engine） ==================== */
  function fmtInline(s) {
    return esc(s).replace(/`([^`\n]+)`/g, '<code>$1</code>');
  }

  function formatClozeText(rawText, cardId, lineIdx, level) {
    var blankIdx = 0;
    var cleaned = String(rawText == null ? '' : rawText).replace(/`\{\{([^}]+)\}\}`/g, '{{$1}}');
    return fmtInline(cleaned).replace(/\{\{([^}]+)\}\}/g, function (_, inner) {
      var bid = cardId + '-' + lineIdx + '-' + (blankIdx++);
      if (level === 0) {
        return '<b>' + inner + '</b>';
      }
      if (state.revealedBlanks[bid]) {
        return '<span class="cloze-blank revealed" data-action="toggle-blank" data-bid="' + bid + '" title="再点一下重新遮住">' + inner + '</span>';
      }
      var maskLabel = '点开自查';
      if (level === 1) {
        maskLabel = '遮 ' + Math.max(2, inner.length) + ' 字 · 点看';
      } else if (level === 2) {
        var firstChar = inner.trim().charAt(0);
        maskLabel = firstChar + '……（留首字）';
      } else {
        maskLabel = '？？？全盲背';
      }
      return '<span class="cloze-blank" data-action="toggle-blank" data-bid="' + bid + '">' + maskLabel + '</span>';
    });
  }

  /* ==================== 6. Tab 1: 动手讲透台（4拍微课 + 8站互动实验） ==================== */
  var A1_CASES = [
    {
      name: '关卡①：continue 后面的语句执行吗？',
      lines: [
        'int tnt = 0;',
        'for (int i = 1; i <= 4; i++) {',
        '    if (i == 2) continue;',
        '    tnt += 1;',
        '    cout << i << " ";',
        '}'
      ],
      steps: [
        { ln: 0, i: '-', tnt: 0, out: '', note: '初始化计数器 tnt = 0，准备进循环跳绳 4 圈。' },
        { ln: 2, i: 1, tnt: 0, out: '', note: '第1圈 i=1：判断 i==2 为假，不触发 continue。' },
        { ln: 4, i: 1, tnt: 1, out: '1 ', note: '顺着执行 tnt+=1（变1），屏幕打印 1。' },
        { ln: 2, i: 2, tnt: 1, out: '1 ', note: '第2圈 i=2：踩中 continue！第4、5行被直接跳过！马上进入 i=3！', skip: [3, 4] },
        { ln: 4, i: 3, tnt: 2, out: '1 3 ', note: '第3圈 i=3：不触发 continue，tnt 变 2，打印 3。' },
        { ln: 4, i: 4, tnt: 3, out: '1 3 4 ', note: '第4圈 i=4：tnt 变 3，打印 4。4圈跑完收工！' }
      ],
      predictQ: '先盲猜 10 秒：当 i == 2 踩中 continue 时，第4行 tnt += 1 和第5行 cout 还会执行吗？',
      predictOpts: ['还会执行', '本圈后面全跳过，直接去下一圈 i=3'],
      predictAns: 1
    },
    {
      name: '关卡②：if-else 删掉 continue 会串进 else 吗？',
      lines: [
        'for (int i = 1; i <= 3; i++) {',
        '    if (i == 2) { /* 删掉 continue 留空 */ }',
        '    else cout << i << " ";',
        '}'
      ],
      steps: [
        { ln: 0, i: '-', tnt: '-', out: '', note: '看清结构：cout 被包在 else 房间里面！' },
        { ln: 2, i: 1, tnt: '-', out: '1 ', note: 'i=1：if(1==2)为假，走 else 输出 1。' },
        { ln: 1, i: 2, tnt: '-', out: '1 ', note: 'i=2：进了 if 门！if 与 else 水火不容，绝不会串进 else！', skip: [2] },
        { ln: 2, i: 3, tnt: '-', out: '1 3 ', note: 'i=3：走 else 输出 3。删掉 continue 结果照样是 1 3！' }
      ],
      predictQ: '先盲猜 10 秒：把上面代码里的 continue 删掉后，i == 2 时会串进 else 输出 2 吗？',
      predictOpts: ['会串进 else 输出 2', '不会！进了 if 就绝不可能进 else'],
      predictAns: 1
    },
    {
      name: '关卡③：哨兵初值 -999 撞上门锁',
      lines: [
        'int x = -999; // 危险初值！',
        'int cnt = 0;',
        'while (x != -999) {',
        '    cin >> x;',
        '    cnt++;',
        '}'
      ],
      steps: [
        { ln: 0, i: 'x=-999', tnt: 0, out: '', note: '进门前先把 x 设成了哨兵值 -999。' },
        { ln: 2, i: 'x=-999', tnt: 0, out: '', note: 'while 先查票：(-999 != -999) 当场为假！大门锁死！', skip: [3, 4] },
        { ln: 5, i: 'x=-999', tnt: 0, out: 'cnt=0', note: '循环体 0 次都没跑就直接结束！所以初值绝不能设成哨兵值。' }
      ],
      predictQ: '先盲猜 10 秒：x 初值设为 -999 后，这个 while 循环会读入用户输入吗？',
      predictOpts: ['会先读入一次再判断', '0 次！在 while 门口第一次检查就被拦住了'],
      predictAns: 1
    }
  ];

  var A3_DRILLS = [
    {
      stem: '反选快练①：关于算术与输出，以下哪项表述【最不合适】？',
      opts: ['A. int + double 会自动升级成 double 计算', 'B. cout 输出 bool 默认打印数字 1 或 0', 'C. 10 % 0.5 可以正常算出余数 0'],
      ans: 2,
      why: '抓虫成功！% 左右两边严禁出现小数 0.5，会直接编译报错，所以 C 最不合适！'
    },
    {
      stem: '反选快练②：以下四个名字中，哪一个【不能】作为 C++ 变量名？',
      opts: ['A. _ans_2', 'B. Double', 'C. my-sum'],
      ans: 2,
      why: '抓虫成功！my-sum 中间是减号 -，不是下划线 _，不能做变量名！'
    },
    {
      stem: '反选快练③：要让循环恰好执行 n 次（n>0），以下写法【错误】的是？',
      opts: ['A. for(int i=0; i<n; i++)', 'B. for(int i=0; i<=n; i++)', 'C. for(int i=1; i<=n; i++)'],
      ans: 1,
      why: '抓虫成功！0 配 <= n 会从 0 数到 n，一共跑 n+1 次，多跑了 1 次！'
    }
  ];

  var A4_CASES = [
    {
      title: '抓虫①：取模运算符 % 的类型铁律',
      q: '下面左右两份代码，哪一份一定【不会】编译报错？',
      left: ['double a = 10.0, b = 3.0;', 'cout << a % b;'],
      right: ['int a = -10, b = 3;', 'cout << a % b; // 输出 -1'],
      ans: 1,
      why: '左边用了 double 浮点数做 % 取模，直接编译报错；右边两边都是 int 整数，合法且符号跟左边 -10 一致输出 -1！'
    },
    {
      title: '抓虫②：if 括号里的单等号 = vs 双等号 ==',
      q: '想在 x 等于 0 时打印 ZERO，哪一份代码写对了？',
      left: ['int x = 5;', 'if (x = 0) cout << "ZERO";'],
      right: ['int x = 5;', 'if (x == 0) cout << "ZERO";'],
      ans: 1,
      why: '左边写了单等号 x = 0，把 x 强行改成了 0 且条件恒为假；右边双等号 x == 0 才是真正的比较相等！'
    },
    {
      title: '抓虫③：if 圆括号后面的“幽灵分号”',
      q: '当 score = 40（不及格）时，哪一份代码【不会】误打印出 PASS？',
      left: ['int score = 40;', 'if (score >= 60);', '    cout << "PASS";'],
      right: ['int score = 40;', 'if (score >= 60)', '    cout << "PASS";'],
      ans: 1,
      why: '左边 if(score>=60); 末尾多了个幽灵分号，导致 if 当场结束，40 分也会打印 PASS；右边没有多余分号才正常控制！'
    },
    {
      title: '抓虫④：switch 多分支滑梯挡板',
      q: '当 day = 1 时只想输出 Mon，哪一份代码不会连 Tue 一起打出来？',
      left: ['switch(day) {', '  case 1: cout << "Mon"; break;', '  case 2: cout << "Tue"; break;', '}'],
      right: ['switch(day) {', '  case 1: cout << "Mon";', '  case 2: cout << "Tue";', '}'],
      ans: 0,
      why: '左边每个 case 末尾都插了 break 挡板，打完 Mon 立刻跳出；右边漏了 break，会一路穿透打出 MonTue！'
    }
  ];

  var B1_DRILLS = [
    { q: '翻译①：长方形面积 S = ab', opts: ['S = ab;', 'S = a * b;'], ans: 1 },
    { q: '翻译②：长方形周长 C = 2(a + b)', opts: ['C = 2 * (a + b);', 'C = 2(a + b);'], ans: 0 },
    { q: '翻译③：代数式 3x + 5y', opts: ['3x + 5y', '3 * x + 5 * y'], ans: 1 }
  ];

  function renderTutorRibbon(lab) {
    var svgHtml = MEM.SVG_DIAGRAMS[lab.svgKey] || '';
    var picked = state.miniCheckAns[lab.id];
    var isDone = picked !== undefined;
    var mc = lab.miniCheck;
    return (
      '<div class="tutor-ribbon">' +
        '<div class="tutor-head">' +
          '<span class="tutor-eyebrow">📖 第一步 · 先看生活图解与大白话（看不懂先听老师讲）</span>' +
          '<button type="button" class="btn sm voice-btn" data-action="play-voice" data-key="' + lab.audioKey + '" data-title="' + esc(lab.title) + '">🔊 听老师用大白话讲一遍</button>' +
        '</div>' +
        '<div class="tutor-grid">' +
          '<div class="svg-stage">' + svgHtml + '</div>' +
          '<div>' +
            '<div class="metaphor-box">' + lab.metaphor + '</div>' +
            '<div class="one-liner">' + esc(lab.oneLiner) + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="mini-check-box">' +
          '<div><b>💡 第二步 · ' + esc(mc.q) + '</b></div>' +
          '<div class="btn-row" style="margin-top:8px;">' +
            mc.opts.map(function (op, idx) {
              var cls = 'btn sm';
              if (isDone) {
                if (idx === mc.ans) cls += ' ok';
                else if (idx === picked) cls += ' danger';
              }
              return '<button type="button" class="' + cls + '" data-action="lab-minicheck" data-lab="' + lab.id + '" data-val="' + idx + '">' + esc(op) + '</button>';
            }).join('') +
          '</div>' +
          (isDone ? '<div style="margin-top:8px;font-weight:700;color:' + (picked === mc.ans ? 'var(--ok)' : 'var(--err)') + ';">' + (picked === mc.ans ? '✓ ' + esc(mc.okMsg) : '再想一下：正确答案是「' + esc(mc.opts[mc.ans]) + '」—— ' + esc(mc.okMsg)) + '</div>' : '') +
        '</div>' +
      '</div>'
    );
  }

  function renderTeachback(labId, promptText) {
    var checked = !!(profile.labsDone && profile.labsDone[labId]);
    return (
      '<div class="teachback-box">' +
        '<div class="teachback-title">🎤 第四步 · 小老师开口复述过关（防“眼睛看懂、上考场又忘”）</div>' +
        '<label>' +
          '<input type="checkbox" data-action="toggle-lab-done" data-lab="' + labId + '" ' + (checked ? 'checked' : '') + '>' +
          '<span>' + esc(promptText) + '</span>' +
        '</label>' +
      '</div>'
    );
  }

  function renderLabA1() {
    var c = A1_CASES[state.a1Case];
    var st = c.steps[Math.min(state.a1Step, c.steps.length - 1)];
    var skipSet = {};
    (st.skip || []).forEach(function (k) { skipSet[k] = true; });
    var codeHtml = c.lines.map(function (line, idx) {
      var cls = 'code-line';
      if (idx === st.ln) cls += ' active';
      if (skipSet[idx]) cls += ' skipped';
      return '<div class="' + cls + '"><span class="ln">' + (idx + 1) + '</span><span>' + esc(line) + '</span></div>';
    }).join('');
    var rows = c.steps.slice(0, state.a1Step + 1).map(function (s, idx) {
      return '<tr><td>第 ' + (idx + 1) + ' 步</td><td><code>' + esc(s.i) + '</code></td><td><code>' + esc(s.tnt) + '</code></td><td><code>' + esc(s.out || '（无）') + '</code></td></tr>';
    }).join('');

    return (
      '<div class="btn-row" style="margin-top:0;margin-bottom:14px;">' +
        A1_CASES.map(function (item, idx) {
          return '<button type="button" class="btn sm ' + (state.a1Case === idx ? 'primary' : '') + '" data-action="a1-case" data-val="' + idx + '">' + esc(item.name) + '</button>';
        }).join('') +
      '</div>' +
      '<div class="callout warn" style="margin-top:0;margin-bottom:16px;">' +
        '<b>' + esc(c.predictQ) + '</b>' +
        '<div class="btn-row" style="margin-top:8px;">' +
          c.predictOpts.map(function (op, i) {
            var cls = 'btn sm';
            if (state.a1Guess !== null) {
              if (i === c.predictAns) cls += ' ok';
              else if (i === state.a1Guess) cls += ' danger';
            }
            return '<button type="button" class="' + cls + '" data-action="a1-guess" data-val="' + i + '">' + esc(op) + '</button>';
          }).join('') +
        '</div>' +
      '</div>' +
      '<div class="stage-grid">' +
        '<div>' +
          '<div class="code-box">' + codeHtml + '</div>' +
          '<div class="btn-row">' +
            '<button type="button" class="btn primary" data-action="a1-step" data-val="next">单步执行下一步 ▶ (' + (state.a1Step + 1) + '/' + c.steps.length + ')</button>' +
            '<button type="button" class="btn" data-action="a1-step" data-val="reset">重置走表</button>' +
          '</div>' +
          '<div class="callout ok"><b>当前步慢动作解说：</b>' + esc(st.note) + '</div>' +
        '</div>' +
        '<div>' +
          '<div style="font-weight:800;margin-bottom:6px;">📝 草稿纸变量追踪表（考场照这样列 3 列）</div>' +
          '<table class="trace-table">' +
            '<thead><tr><th>步骤</th><th>循环变量</th><th>计数器</th><th>屏幕输出</th></tr></thead>' +
            '<tbody>' + rows + '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>' +
      renderTeachback('a1', '我能不看屏幕当小老师讲清：continue 跳过哪几行、和 break 有什么区别、为什么哨兵初值不能设 -999。')
    );
  }

  function renderLabA2() {
    var subs = [
      { id: 'mod', label: '① 负数取模与%禁小数' },
      { id: 'chain', label: '② 连不等式 3<X<5 骗局' },
      { id: 'io', label: '③ scanf 截断 & bool 打 1/0' },
      { id: 'punct', label: '④ 中文胖标点报错' }
    ];
    var body = '';
    if (state.a2Sub === 'mod') {
      var a = state.a2A, b = state.a2B;
      var rem = a % b;
      var oppRem = (-a) % b;
      body =
        '<div class="stage-grid">' +
          '<div>' +
            '<div style="font-weight:800;margin-bottom:8px;">亲手拖动滑块，验证“余数正负永远认左脸”</div>' +
            '<div class="slider-row"><span>左边被除数 a = <b>' + a + '</b></span><input type="range" min="-99" max="99" value="' + a + '" data-action="a2-a"></div>' +
            '<div class="slider-row"><span>右边除数 b = <b>' + b + '</b></span><input type="range" min="2" max="15" value="' + b + '" data-action="a2-b"></div>' +
            '<div class="btn-row">' +
              '<button type="button" class="btn sm ' + (!state.a2ModFloat ? 'primary' : '') + '" data-action="a2-float" data-val="0">除数用整数 ' + b + '</button>' +
              '<button type="button" class="btn sm ' + (state.a2ModFloat ? 'danger' : '') + '" data-action="a2-float" data-val="1">试着把除数改成小数 0.5</button>' +
            '</div>' +
          '</div>' +
          '<div>' +
            (state.a2ModFloat
              ? '<div class="code-box"><div class="code-line error-line"><span class="ln">1</span><span>cout &lt;&lt; ' + a + ' % 0.5; // 红灯编译报错！</span></div></div>' +
                '<div class="callout err"><b>编译器红牌：</b><code>%</code> 左右必须全是整数！碰上 <code>0.5</code> 直接编译失败。但 <code>' + a + ' + 0.5</code> 会自动升级算出 <code>' + (a + 0.5) + '</code>，不会报错！</div>'
              : '<div class="code-box">' +
                  '<div class="code-line ok-line"><span class="ln">1</span><span>(' + a + ') % ' + b + '   ==&gt;  ' + rem + '</span></div>' +
                  '<div class="code-line"><span class="ln">2</span><span>(' + (-a) + ') % ' + b + '  ==&gt;  ' + oppRem + '</span></div>' +
                  '<div class="code-line"><span class="ln">3</span><span>正负对称相加：(' + rem + ') + (' + oppRem + ') = ' + (rem + oppRem) + '</span></div>' +
                '</div>' +
                '<div class="callout ok"><b>巧背口诀：</b>先算正数余几，正负号<b>永远照抄左边被除数 a</b>！一正一负对称取模相加必抵消为 0！</div>') +
          '</div>' +
        '</div>';
    } else if (state.a2Sub === 'chain') {
      var x = state.a2X;
      var s1 = (3 < x) ? 1 : 0;
      var s2 = (s1 < 5) ? 1 : 0;
      var realOk = (3 < x && x < 5) ? 1 : 0;
      body =
        '<div class="stage-grid">' +
          '<div>' +
            '<div style="font-weight:800;margin-bottom:8px;">拖动 X 的值（哪怕拖到 15 或 0），看连写为什么永远得 1</div>' +
            '<div class="slider-row"><span>当前 X = <b>' + x + '</b></span><input type="range" min="0" max="15" value="' + x + '" data-action="a2-x"></div>' +
            '<div class="callout warn">当前 X = <b>' + x + '</b>（' + (realOk ? '确实在3和5之间' : '明明不在3和5之间！') + '），看右边第一行错误连写算出了几？</div>' +
          '</div>' +
          '<div>' +
            '<div class="code-box">' +
              '<div class="code-line error-line"><span class="ln">错</span><span>(3 &lt; ' + x + ') &lt; 5  ==&gt;  ' + s1 + ' &lt; 5  ==&gt;  恒等于 ' + s2 + '！</span></div>' +
              '<div class="code-line ok-line"><span class="ln">对</span><span>3 &lt; ' + x + ' &amp;&amp; ' + x + ' &lt; 5  ==&gt;  真实结果 = ' + realOk + '</span></div>' +
            '</div>' +
            '<div class="callout ok"><b>一眼看穿：</b>第一步 <code>3 &lt; X</code> 只能变成 <code>0</code> 或 <code>1</code>，拿 0 或 1 跟 5 比永远小于 5！所以区间判断必须用 <code>&amp;&amp;</code> 拆开！</div>' +
          '</div>' +
        '</div>';
    } else if (state.a2Sub === 'io') {
      var raw = state.a2Scanf;
      var parsedInt = parseInt(raw, 10);
      body =
        '<div class="stage-grid">' +
          '<div>' +
            '<div style="font-weight:800;margin-bottom:8px;">切换键盘输入的小数，看 scanf("%d") 当场急刹车</div>' +
            '<div class="btn-row">' +
              ['3.6', '9.99', '12.8', '-5.9'].map(function (v) {
                return '<button type="button" class="btn sm ' + (raw === v ? 'primary' : '') + '" data-action="a2-scanf" data-val="' + v + '">输入 ' + v + '</button>';
              }).join('') +
            '</div>' +
            '<div class="callout me"><b>顺手锁死 cout 打 bool：</b><br><code>bool ok = (-5); cout &lt;&lt; ok;</code><br>非零都是真，屏幕输出数字 <b><code>1</code></b>，绝不是英文 <code>true</code>！</div>' +
          '</div>' +
          '<div>' +
            '<div class="code-box">' +
              '<div class="code-line"><span class="ln">1</span><span>键盘输入字符流："' + raw + '"</span></div>' +
              '<div class="code-line active"><span class="ln">2</span><span>scanf("%d", &amp;a); // 撞见小数点 . 立刻刹车！</span></div>' +
              '<div class="code-line ok-line"><span class="ln">3</span><span>变量 a 实际存入 ==&gt; ' + parsedInt + '（绝不四舍五入！）</span></div>' +
            '</div>' +
          '</div>' +
        '</div>';
    } else {
      body =
        '<div class="stage-grid">' +
          '<div>' +
            '<div style="font-weight:800;margin-bottom:8px;">对比中文胖分号 vs 英文瘦分号</div>' +
            '<div class="btn-row">' +
              '<button type="button" class="btn sm ' + (state.a2CnPunct ? 'danger' : '') + '" data-action="a2-punct" data-val="1">混入中文胖分号 ；</button>' +
              '<button type="button" class="btn sm ' + (!state.a2CnPunct ? 'ok' : '') + '" data-action="a2-punct" data-val="0">换成标准英文分号 ;</button>' +
            '</div>' +
          '</div>' +
          '<div>' +
            '<div class="code-box">' +
              '<div class="code-line ' + (state.a2CnPunct ? 'error-line' : 'ok-line') + '"><span class="ln">1</span><span>int a = 10' + (state.a2CnPunct ? '；  // ← 中文全角分号报错！' : ';   // ← 英文半角分号通过！') + '</span></div>' +
            '</div>' +
            '<div class="callout ' + (state.a2CnPunct ? 'err' : 'ok') + '">' +
              (state.a2CnPunct ? '<b>编译报错：Invalid Character（非法字符）！</b> 选择题一问 Invalid Character，十拿九稳选“中文标点符号”。' : '<b>编译绿灯通过！</b> 考场写代码全程锁死英文输入法。') +
            '</div>' +
          '</div>' +
        '</div>';
    }

    return (
      '<div class="btn-row" style="margin-top:0;margin-bottom:16px;">' +
        subs.map(function (s) {
          return '<button type="button" class="btn sm ' + (state.a2Sub === s.id ? 'primary' : '') + '" data-action="a2-sub" data-val="' + s.id + '">' + esc(s.label) + '</button>';
        }).join('') +
      '</div>' +
      body +
      renderTeachback('a2', '我能一口气背出 4 条冷规则：%禁小数且认左脸、3<X<5恒为1、scanf("%d")撞点截断、中文标点报 Invalid Character。')
    );
  }

  function renderLabA3() {
    var rev = state.a3Reveal;
    var dIdx = state.a3DrillIdx;
    var drill = A3_DRILLS[dIdx];
    var picked = state.a3DrillAns[dIdx];
    return (
      '<div class="stage-grid">' +
        '<div>' +
          '<div style="font-weight:800;margin-bottom:8px;">左半场：开启编译器 X 光镜，划掉 // 吃字陷阱</div>' +
          '<div class="code-box">' +
            '<div class="code-line"><span class="ln">1</span><span>int a = 5, b = 2;</span></div>' +
            '<div class="code-line ' + (rev ? 'active' : '') + '"><span class="ln">2</span><span>cout &lt;&lt; a %' + (rev ? '<span class="comment-eat">// b + 1</span>' : '// b + 1') + '</span></div>' +
            '<div class="code-line ' + (rev ? 'active' : '') + '"><span class="ln">3</span><span>        a * b;</span></div>' +
          '</div>' +
          '<div class="btn-row">' +
            '<button type="button" class="btn primary" data-action="a3-toggle">' + (rev ? '恢复考卷伪装原貌' : '🔦 开启编译器 X 光（划掉 // 到行末）') + '</button>' +
          '</div>' +
          (rev
            ? '<div class="callout ok"><b>真相大白：</b><code>// b + 1</code> 整段消失，上下两行直接拼成 <code>cout &lt;&lt; a % a * b;</code> → <code>5 % 5 * 2 = 0 * 2 = 0</code>！</div>'
            : '<div class="callout warn">先眯眼找第 2 行百分号后面藏着什么？自己心算输出几，再点 X 光按钮核对！</div>') +
        '</div>' +
        '<div>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px;">' +
            '<b>右半场：反选题圈词三连练 (' + (dIdx + 1) + '/3)</b>' +
            '<div class="pill-row">' +
              A3_DRILLS.map(function (_, i) {
                return '<button type="button" class="btn sm ' + (i === dIdx ? 'primary' : '') + '" data-action="a3-drill-tab" data-val="' + i + '">第' + (i + 1) + '题</button>';
              }).join('') +
            '</div>' +
          '</div>' +
          '<div class="callout" style="margin-top:0;">' +
            '<div style="font-weight:800;margin-bottom:8px;">' + esc(drill.stem) + '</div>' +
            '<div class="opt-list">' +
              drill.opts.map(function (t, i) {
                var cls = 'opt-btn';
                if (picked !== undefined) {
                  if (i === drill.ans) cls += ' correct';
                  else if (i === picked) cls += ' wrong';
                }
                return '<button type="button" class="' + cls + '" data-action="a3-quiz" data-val="' + i + '"><span>' + esc(t) + '</span></button>';
              }).join('') +
            '</div>' +
            (picked !== undefined ? '<div style="margin-top:10px;font-weight:700;color:' + (picked === drill.ans ? 'var(--ok)' : 'var(--err)') + ';">' + esc(drill.why) + '</div>' : '') +
          '</div>' +
        '</div>' +
      '</div>' +
      renderTeachback('a3', '我养成了两个考场条件反射：读文字题先圈“错误/不能/最不合适”，读代码题先拿笔划掉 // 到行尾。')
    );
  }

  function renderLabA4() {
    var idx = state.a4Case;
    var item = A4_CASES[idx];
    var picked = state.a4Choice[idx];
    return (
      '<div class="btn-row" style="margin-top:0;margin-bottom:14px;">' +
        A4_CASES.map(function (c, i) {
          var doneMark = state.a4Choice[i] === c.ans ? ' ✓' : '';
          return '<button type="button" class="btn sm ' + (idx === i ? 'primary' : '') + '" data-action="a4-case" data-val="' + i + '">' + esc(c.title) + doneMark + '</button>';
        }).join('') +
      '</div>' +
      '<div style="font-weight:800;font-size:18px;margin-bottom:12px;">⚖️ ' + esc(item.q) + '</div>' +
      '<div class="stage-grid">' +
        '<div>' +
          '<div class="code-box">' +
            item.left.map(function (l, li) {
              var cls = 'code-line';
              if (picked !== undefined) cls += (item.ans === 0 ? ' ok-line' : ' error-line');
              return '<div class="' + cls + '"><span class="ln">左' + (li + 1) + '</span><span>' + esc(l) + '</span></div>';
            }).join('') +
          '</div>' +
          '<div class="btn-row"><button type="button" class="btn ' + (picked === 0 ? (item.ans === 0 ? 'ok' : 'danger') : '') + '" style="width:100%;" data-action="a4-pick" data-val="0">我判【左边代码】正确</button></div>' +
        '</div>' +
        '<div>' +
          '<div class="code-box">' +
            item.right.map(function (l, li) {
              var cls = 'code-line';
              if (picked !== undefined) cls += (item.ans === 1 ? ' ok-line' : ' error-line');
              return '<div class="' + cls + '"><span class="ln">右' + (li + 1) + '</span><span>' + esc(l) + '</span></div>';
            }).join('') +
          '</div>' +
          '<div class="btn-row"><button type="button" class="btn ' + (picked === 1 ? (item.ans === 1 ? 'ok' : 'danger') : '') + '" style="width:100%;" data-action="a4-pick" data-val="1">我判【右边代码】正确</button></div>' +
        '</div>' +
      '</div>' +
      (picked !== undefined
        ? '<div class="callout ' + (picked === item.ans ? 'ok' : 'err') + '"><b>' + (picked === item.ans ? '裁判判罚精准！' : '掉进双胞胎陷阱啦！') + '</b> ' + esc(item.why) + '</div>'
        : '') +
      renderTeachback('a4', '4 组双胞胎陷阱（double取模、if单等号、if幽灵分号、switch漏break）我全都能一眼揪出并讲清原因。')
    );
  }

  function renderLabB1() {
    var fixed = state.b1Fixed;
    var comp = state.b1Compiled;
    return (
      '<div class="stage-grid">' +
        '<div>' +
          '<div style="font-weight:800;margin-bottom:8px;">亲手排雷：把数学连写改成 C++ 星号乘法</div>' +
          '<div class="code-box">' +
            '<div class="code-line"><span class="ln">1</span><span>int a = 3, b = 4, c = 2, d = 5;</span></div>' +
            '<div class="code-line ' + (comp ? (fixed ? 'ok-line' : 'error-line') : 'active') + '"><span class="ln">2</span><span>int ans = ' + (fixed ? 'a * b + c * d;' : 'ab + cd;') + '</span></div>' +
            '<div class="code-line"><span class="ln">3</span><span>cout &lt;&lt; ans &lt;&lt; endl;</span></div>' +
          '</div>' +
          '<div class="btn-row">' +
            '<button type="button" class="btn ' + (fixed ? 'ok' : 'warn') + '" data-action="b1-fix">' + (fixed ? '✓ 已补齐星号乘号 *' : '🔧 点我亲手补上乘号 *') + '</button>' +
            '<button type="button" class="btn primary" data-action="b1-compile">▶ 点击本地编译测试</button>' +
          '</div>' +
          (comp
            ? '<div class="callout ' + (fixed ? 'ok' : 'err') + '">' +
                (fixed ? '<b>编译绿灯通过！</b> 电脑算出 3*4 + 2*5 = <b>22</b>，25 分稳稳到手！' : '<b>编译失败（CE = 0分）：</b><code>error: \'ab\' was not declared in this scope</code>（电脑找不到叫 ab 的盒子！）') +
              '</div>'
            : '') +
        '</div>' +
        '<div>' +
          '<div style="font-weight:800;margin-bottom:8px;">三道数学式改 C++ 闪电快练</div>' +
          B1_DRILLS.map(function (d, idx) {
            var p = state.b1DrillAns[idx];
            return (
              '<div class="callout" style="margin-top:0;margin-bottom:10px;padding:12px 14px;">' +
                '<div style="font-weight:700;margin-bottom:6px;">' + esc(d.q) + '</div>' +
                '<div class="btn-row" style="margin-top:4px;">' +
                  d.opts.map(function (op, oi) {
                    var cls = 'btn sm';
                    if (p !== undefined) {
                      if (oi === d.ans) cls += ' ok';
                      else if (oi === p) cls += ' danger';
                    }
                    return '<button type="button" class="' + cls + '" data-action="b1-drill" data-idx="' + idx + '" data-val="' + oi + '"><code>' + esc(op) + '</code></button>';
                  }).join('') +
                '</div>' +
              '</div>'
            );
          }).join('') +
        '</div>' +
      '</div>' +
      renderTeachback('b1', '我记住写 C++ 乘法（字母乘字母、数字乘括号）一颗 * 也不能省，写完必点本地编译核对！')
    );
  }

  function renderLabB2() {
    var m = state.b2Mode;
    return (
      '<div class="btn-row" style="margin-top:0;margin-bottom:14px;">' +
        '<button type="button" class="btn sm ' + (m === 'bug' ? 'danger' : '') + '" data-action="b2-mode" data-val="bug">❌ 原错写法（墙外用墙内 b）</button>' +
        '<button type="button" class="btn sm ' + (m === 'inside' ? 'ok' : '') + '" data-action="b2-mode" data-val="inside">✓ 修法①：把 if 搬进玻璃房内</button>' +
        '<button type="button" class="btn sm ' + (m === 'outside' ? 'ok' : '') + '" data-action="b2-mode" data-val="outside">✓ 修法②：把 int b 造在玻璃房外</button>' +
      '</div>' +
      '<div class="stage-grid">' +
        '<div>' +
          '<div class="code-box">' +
            '<div class="code-line ok-line"><span class="ln">1</span><span>int cnt = 0; // 计数器提前造在门外！</span></div>' +
            (m === 'outside' ? '<div class="code-line ok-line"><span class="ln">2</span><span>int b = 0;   // b 也造在大房间外面！</span></div>' : '') +
            '<div class="code-line"><span class="ln">3</span><span>for (int i = 1; i &lt;= n; i++) {</span></div>' +
            '<div class="code-line"><span class="ln">4</span><span>    ' + (m === 'outside' ? 'cin &gt;&gt; b;' : 'int b; cin &gt;&gt; b; // 房内新建 b') + '</span></div>' +
            (m === 'inside' ? '<div class="code-line ok-line"><span class="ln">5</span><span>    if (b % 10 == 1) cnt++; // 趁 b 还活着在房内判断！</span></div>' : '') +
            '<div class="code-line"><span class="ln">6</span><span>} // ← 右大括号自动销毁门</span></div>' +
            (m !== 'inside' ? '<div class="code-line ' + (m === 'bug' ? 'error-line' : 'ok-line') + '"><span class="ln">7</span><span>if (b % 10 == 1) cnt++; // 在门外用 b</span></div>' : '') +
            '<div class="code-line"><span class="ln">8</span><span>cout &lt;&lt; cnt;</span></div>' +
          '</div>' +
        '</div>' +
        '<div>' +
          '<div class="scope-room">' +
            '<div style="font-size:15px;font-weight:800;color:var(--me-d);margin-bottom:8px;">🏠 for { ... } 玻璃围墙内部</div>' +
            '<span class="var-chip">' + (m === 'outside' ? '借用门外的 b（安全✓）' : 'int b（只活在玻璃房里）') + '</span>' +
          '</div>' +
          '<div class="scope-outside">' +
            '<div style="font-size:15px;font-weight:800;color:var(--ink2);margin-bottom:8px;">🌳 跨出右大括号 } 后的墙外世界</div>' +
            (m === 'bug'
              ? '<span class="var-chip ghost">💥 b 已经销毁消失！墙外写 b 当场编译报错 0 分！</span>'
              : '<span class="var-chip" style="border-color:var(--ok);color:var(--ok);">✓ 作用域完全合法，编译绿灯通过！</span>') +
          '</div>' +
        '</div>' +
      '</div>' +
      renderTeachback('b2', '我能讲清楚：{ } 里面新建的变量一出门就销毁，要在循环外打印的 sum/cnt 必须造在 { } 外面！')
    );
  }

  function renderLabB3() {
    var n = state.b3N;
    var mode = state.b3Mode;
    var vals = [];
    var i;
    if (mode === 'le') { for (i = 0; i <= n; i++) vals.push(i); }
    else if (mode === 'lt') { for (i = 0; i < n; i++) vals.push(i); }
    else { for (i = 1; i <= n; i++) vals.push(i); }

    var activeCount = Math.min(state.b3Step, vals.length);
    var isBug = mode === 'le';
    var headerCode = mode === 'le'
      ? ('for (int i = 0; i <= ' + n + '; i++)')
      : (mode === 'lt' ? ('for (int i = 0; i < ' + n + '; i++)') : ('for (int i = 1; i <= ' + n + '; i++)'));

    return (
      '<div class="btn-row" style="margin-top:0;margin-bottom:14px;">' +
        '<button type="button" class="btn sm ' + (mode === 'le' ? 'danger' : '') + '" data-action="b3-mode" data-val="le">❌ 混搭易错：i=0; i&lt;=n</button>' +
        '<button type="button" class="btn sm ' + (mode === 'lt' ? 'ok' : '') + '" data-action="b3-mode" data-val="lt">✓ 黄金配对①：0 配 &lt; n</button>' +
        '<button type="button" class="btn sm ' + (mode === 'one' ? 'ok' : '') + '" data-action="b3-mode" data-val="one">✓ 黄金配对②：1 配 &lt;= n</button>' +
      '</div>' +
      '<div class="slider-row">' +
        '<span>题目要求恰好执行 n = <b>' + n + ' 次</b></span>' +
        '<input type="range" min="3" max="7" value="' + n + '" data-action="b3-n">' +
      '</div>' +
      '<div class="code-box"><div class="code-line ' + (isBug ? 'error-line' : 'ok-line') + '"><span class="ln">1</span><span>' + esc(headerCode) + '   // 实际会亮 ' + vals.length + ' 盏灯！</span></div></div>' +
      '<div class="lantern-row">' +
        vals.map(function (v, idx) {
          var lit = idx < activeCount;
          var extra = lit && idx >= n;
          return '<div class="lantern ' + (extra ? 'extra' : (lit ? 'lit' : '')) + '"><span>i=' + v + '</span><small>第' + (idx + 1) + '次</small></div>';
        }).join('') +
      '</div>' +
      '<div class="btn-row">' +
        '<button type="button" class="btn primary" data-action="b3-step" data-val="next">点亮下一盏 ▶ (' + activeCount + '/' + vals.length + ')</button>' +
        '<button type="button" class="btn" data-action="b3-step" data-val="all">一口气亮完数一数</button>' +
        '<button type="button" class="btn" data-action="b3-step" data-val="reset">熄灯重置</button>' +
      '</div>' +
      '<div class="callout ' + (isBug ? 'err' : 'ok') + '">' +
        (isBug
          ? '<b>警报！多亮了一盏红灯！</b> 要求跑 ' + n + ' 次，但从 0 数到 ' + n + ' 一共跑了 <b>' + vals.length + ' 次</b>！'
          : '<b>严丝合缝！</b> 从 ' + vals[0] + ' 数到 ' + vals[vals.length - 1] + '，不多不少正好 <b>' + n + ' 次</b>！') +
      '</div>' +
      renderTeachback('b3', '我锁死了两套循环配对口诀：“0 配尖角 < n，1 配等号 <= n，0 配等号必多 1”！')
    );
  }

  function renderLabB4() {
    var has2 = state.b4HasSecondLine;
    var chk = state.b4Checked;
    var wSteps = [
      { ln: 0, n: 10, msg: '开始：n = 10。' },
      { ln: 2, n: 7, msg: '第1轮：10 > 3 成立，n 减去 3 变成 7。' },
      { ln: 2, n: 4, msg: '第2轮：7 > 3 成立，n 减去 3 变成 4（还没完，4 依然大于 3！）。' },
      { ln: 2, n: 1, msg: '第3轮：4 > 3 成立，n 减去 3 变成 1；再查 1 > 3 为假，跳出 while！' },
      { ln: 4, n: 1, msg: '🔦 聚光灯照亮最底下一行：循环门外还有 cout << n;，最终输出 1！' }
    ];
    var ws = wSteps[Math.min(state.b4WhileStep, wSteps.length - 1)];

    return (
      '<div class="stage-grid">' +
        '<div>' +
          '<div style="font-weight:800;margin-bottom:8px;">① 模拟考场黑盒评测机：双指令漏一行直接 0 分</div>' +
          '<div class="callout warn" style="margin-top:0;margin-bottom:10px;">题目要求：① 第一行输出总分 <code>sum</code>；② <b>第二行输出 <code>YES</code> 或 <code>NO</code></b>。</div>' +
          '<div class="code-box">' +
            '<div class="code-line"><span class="ln">1</span><span>cout &lt;&lt; sum &lt;&lt; endl;</span></div>' +
            (has2
              ? '<div class="code-line ok-line"><span class="ln">2</span><span>if (sum &gt;= 60) cout &lt;&lt; "YES"; else cout &lt;&lt; "NO";</span></div>'
              : '<div class="code-line error-line"><span class="ln">2</span><span>// 算完总分开心太早，漏写了第二行！</span></div>') +
          '</div>' +
          '<div class="btn-row">' +
            '<button type="button" class="btn ' + (has2 ? 'ok' : 'warn') + '" data-action="b4-toggle2">' + (has2 ? '✓ 已补齐第2行输出' : '🔧 补上第2行 YES/NO') + '</button>' +
            '<button type="button" class="btn primary" data-action="b4-judge">▶ 提交黑盒评测机判分</button>' +
          '</div>' +
          (chk
            ? '<div class="callout ' + (has2 ? 'ok' : 'err') + '">' +
                (has2 ? '<b>AC 满分（25/25分）！</b> 输出 2 行与标准答案逐行吻合！' : '<b>WA 零分（0/25分）！</b> 标准答案有 2 行，你只输出 1 行，机器不给半分辛苦分！') +
              '</div>'
            : '') +
        '</div>' +
        '<div>' +
          '<div style="font-weight:800;margin-bottom:8px;">② 聚光灯追踪：永远追到代码最底下最后一行</div>' +
          '<div class="code-box">' +
            ['int n = 10;', 'while (n > 3) {', '    n -= 3;', '}', 'cout << n; // ← 千万别漏看门外末行！'].map(function (l, i) {
              return '<div class="code-line ' + (ws.ln === i ? 'active' : '') + '"><span class="ln">' + (i + 1) + '</span><span>' + esc(l) + '</span></div>';
            }).join('') +
          '</div>' +
          '<div class="btn-row">' +
            '<button type="button" class="btn primary" data-action="b4-wstep">单步聚光灯追踪 ▶ (当前 n=' + ws.n + ')</button>' +
          '</div>' +
          '<div class="callout ok">' + esc(ws.msg) + '</div>' +
        '</div>' +
      '</div>' +
      renderTeachback('b4', '我记住读题先圈①②双指令、交卷前数输出行数，读代码一定要追到最底下最后一行！')
    );
  }

  function renderLabsTab() {
    var meta = MEM.CHILD_LAB_META[WHO];
    var labs = meta.labs;
    if (!labs.some(function (l) { return l.id === state.activeLab; })) state.activeLab = labs[0].id;
    var curLab = labs.find(function (l) { return l.id === state.activeLab; }) || labs[0];

    var stageBody = '';
    if (curLab.id === 'a1') stageBody = renderLabA1();
    else if (curLab.id === 'a2') stageBody = renderLabA2();
    else if (curLab.id === 'a3') stageBody = renderLabA3();
    else if (curLab.id === 'a4') stageBody = renderLabA4();
    else if (curLab.id === 'b1') stageBody = renderLabB1();
    else if (curLab.id === 'b2') stageBody = renderLabB2();
    else if (curLab.id === 'b3') stageBody = renderLabB3();
    else stageBody = renderLabB4();

    return (
      '<section class="card hero-card">' +
        '<div class="hero-copy">' +
          '<div class="pill-row" style="margin-bottom:8px;">' +
            '<span class="pill">' + esc(meta.tag) + '</span>' +
            '<span class="pill ok">双孩档案 100% 物理隔离</span>' +
          '</div>' +
          '<h1>' + esc(meta.name) + ' · C++ 深入浅出互动讲透台</h1>' +
          '<p>' + esc(meta.baseline) + '</p>' +
        '</div>' +
        '<div class="hero-side">' +
          '<a class="twin-bridge" href="../gesp-mock/index.html?who=' + WHO + '">去隔壁「官方真题全真模考舱」实测 →</a>' +
          '<a class="btn sm" href="../../../materials/gesp-cpp-level1-memory-guide.pdf" target="_blank" rel="noopener">🖨 打开 A4 大字巧背手卡 PDF</a>' +
        '</div>' +
      '</section>' +

      '<div class="lab-grid">' +
        labs.map(function (l) {
          var done = !!(profile.labsDone && profile.labsDone[l.id]);
          return (
            '<button type="button" class="lab-pick ' + (curLab.id === l.id ? 'active' : '') + '" data-action="select-lab" data-lab="' + l.id + '">' +
              '<div>' +
                '<div class="lab-pick-top">' +
                  '<span class="lab-pick-title">' + esc(l.title) + '</span>' +
                  (done ? '<span class="pill ok" style="padding:1px 8px;">已通关</span>' : '') +
                '</div>' +
                '<div class="lab-pick-sub" style="margin-top:4px;">' + esc(l.sub) + '</div>' +
              '</div>' +
            '</button>'
          );
        }).join('') +
      '</div>' +

      '<div class="card">' +
        renderTutorRibbon(curLab) +
        '<div style="font-weight:800;font-size:17px;color:var(--me-d);margin-bottom:12px;">🔬 第三步 · 亲手调参操作实验（眼见为实）</div>' +
        stageBody +
      '</div>'
    );
  }

  /* ==================== 7. Tab 2: 巧背闪卡舱（怎么背 + 三阶遮字 + Leitner抽背 + 双胞胎快判） ==================== */
  function initLeitnerQueue(filterShakyOnly) {
    var list = MEM.MEMORY_CARDS.map(function (c) { return c.id; });
    if (filterShakyOnly) {
      var shaky = list.filter(function (id) { return profile.cardsStatus[id] !== 'mastered'; });
      if (shaky.length > 0) list = shaky;
    }
    state.leitnerQueue = list;
    state.leitnerShowAll = false;
  }

  function renderMemoryCard(card, clozeLevel) {
    var st = profile.cardsStatus[card.id] || '';
    return (
      '<article class="mem-card ' + st + '">' +
        '<div>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">' +
            '<b>' + esc(card.title) + '</b>' +
            '<span class="pill neutral">关联第 ' + card.segIds.join('、') + ' 段</span>' +
          '</div>' +
          '<div style="font-size:14.5px;color:var(--warn);margin-bottom:8px;"><b>⚠️ 平时易背混：</b>' + esc(card.painPoint) + '</div>' +
          '<div class="mem-mnemonic">🧠 巧背口诀：' + esc(card.mnemonic) + '</div>' +
          '<ul class="mem-facts" style="margin-top:12px;">' +
            card.facts.map(function (f, li) {
              return '<li>' + formatClozeText(f, card.id, li, clozeLevel) + '</li>';
            }).join('') +
          '</ul>' +
        '</div>' +
        '<div>' +
          '<div class="twin-trap">' +
            '<div class="twin-bad">' + esc(card.twin.bad) + '</div>' +
            '<div class="twin-good">' + esc(card.twin.good) + '</div>' +
          '</div>' +
          '<div class="btn-row" style="margin-top:12px;">' +
            '<button type="button" class="btn sm ' + (st === 'mastered' ? 'ok' : '') + '" data-action="mark-card" data-cid="' + card.id + '" data-st="mastered">' + (st === 'mastered' ? '✓ 已背熟过关' : '我能脱口背出 ✓') + '</button>' +
            '<button type="button" class="btn sm ' + (st === 'shaky' ? 'warn' : '') + '" data-action="mark-card" data-cid="' + card.id + '" data-st="shaky">有点易混 · 待回炉 ↻</button>' +
            '<button type="button" class="btn sm" data-action="jump-seg-from-card" data-seg="' + card.segIds[0] + '">去刷第' + card.segIds[0] + '段题 →</button>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function renderMemoryTab() {
    var masteredCount = Object.keys(profile.cardsStatus || {}).filter(function (k) { return profile.cardsStatus[k] === 'mastered'; }).length;
    var shakyCount = Object.keys(profile.cardsStatus || {}).filter(function (k) { return profile.cardsStatus[k] === 'shaky'; }).length;

    var topHero =
      '<section class="card hero-card">' +
        '<div class="hero-copy">' +
          '<div class="pill-row" style="margin-bottom:8px;">' +
            '<span class="pill ok">已背熟 ' + masteredCount + ' / 24 张</span>' +
            (shakyCount > 0 ? '<span class="pill warn">待回炉 ' + shakyCount + ' 张</span>' : '') +
            '<span class="pill">先画面挂钩 → 再遮字提取 → 再双胞胎防混</span>' +
          '</div>' +
          '<h1>GESP 一级必背六大抽屉 · 巧背方法与抽背训练舱</h1>' +
          '<p>硬背条文转头就忘！这里把所有要背的硬件、ASCII、格式符、取模、逻辑和防坑点理成 <b>6 个画面抽屉</b>，配好<b>巧背口诀、三阶遮字抽背和双胞胎找茬</b>，背的时候和做题训练一条线打通。</p>' +
        '</div>' +
        '<div class="hero-side">' +
          '<div class="btn-row" style="margin-top:0;">' +
            '<button type="button" class="btn sm ' + (state.memMode === 'drawers' ? 'primary' : '') + '" data-action="mem-mode" data-val="drawers">📂 6大抽屉巧背卡</button>' +
            '<button type="button" class="btn sm ' + (state.memMode === 'queue' ? 'primary' : '') + '" data-action="mem-mode" data-val="queue">🔥 卡壳循环抽背</button>' +
            '<button type="button" class="btn sm ' + (state.memMode === 'twins' ? 'primary' : '') + '" data-action="mem-mode" data-val="twins">⚡ 12组双胞胎快判</button>' +
          '</div>' +
          '<a class="btn sm" href="../../../materials/gesp-cpp-level1-memory-guide.pdf" target="_blank" rel="noopener">🖨 打印 2 页大字巧背口诀手卡 PDF</a>' +
        '</div>' +
      '</section>';

    if (state.memMode === 'queue') {
      if (!state.leitnerQueue.length) {
        return topHero +
          '<div class="card" style="text-align:center;padding:36px 24px;">' +
            '<h2>🎉 本轮抽背队列已全部脱口而出过关！</h2>' +
            '<p style="color:var(--ink2);margin:10px 0 18px;">凡是刚才点过“有点混”的卡都已经排到后面反复考到你会为止。</p>' +
            '<div class="btn-row" style="justify-content:center;">' +
              '<button type="button" class="btn primary" data-action="restart-queue" data-shaky="0">重抽全部 24 张卡</button>' +
              '<button type="button" class="btn" data-action="mem-mode" data-val="twins">去测 12 组双胞胎闪电快判 →</button>' +
            '</div>' +
          '</div>';
      }
      var curCid = state.leitnerQueue[0];
      var qCard = MEM.MEMORY_CARDS.find(function (c) { return c.id === curCid; }) || MEM.MEMORY_CARDS[0];
      return topHero +
        '<div class="card">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">' +
            '<span class="pill warn">队列剩余 ' + state.leitnerQueue.length + ' 张 · 卡壳卡会自动插回 3 张之后再考你！</span>' +
            '<button type="button" class="btn sm" data-action="restart-queue" data-shaky="1">只抽未背熟的卡</button>' +
          '</div>' +
          '<h2 style="margin-bottom:8px;">' + esc(qCard.title) + '</h2>' +
          '<div class="callout warn" style="margin-top:0;"><b>先闭麦回想口诀与关键数字：</b>（' + esc(qCard.painPoint) + '）</div>' +
          '<ul class="mem-facts" style="margin:16px 0;">' +
            qCard.facts.map(function (f, li) {
              return '<li>' + formatClozeText(f, qCard.id, li, state.leitnerShowAll ? 0 : 3) + '</li>';
            }).join('') +
          '</ul>' +
          (state.leitnerShowAll
            ? '<div class="mem-mnemonic" style="margin-bottom:12px;">🧠 核对口诀：' + esc(qCard.mnemonic) + '</div>' +
              '<div class="twin-trap" style="margin-bottom:14px;"><div class="twin-bad">' + esc(qCard.twin.bad) + '</div><div class="twin-good">' + esc(qCard.twin.good) + '</div></div>' +
              '<div class="btn-row">' +
                '<button type="button" class="btn ok" data-action="queue-verdict" data-ok="1">✓ 全说对了，移出队列！</button>' +
                '<button type="button" class="btn warn" data-action="queue-verdict" data-ok="0">↻ 刚才卡壳/背漏了，塞回 3 张后再考我</button>' +
              '</div>'
            : '<div class="btn-row">' +
                '<button type="button" class="btn primary" data-action="queue-reveal">我已经开口背了一遍 → 揭晓答案核对</button>' +
              '</div>') +
        '</div>';
    }

    if (state.memMode === 'twins') {
      var twinRight = MEM.TWIN_DRILLS.filter(function (t) { return state.twinAnswers[t.id] === t.ans; }).length;
      return topHero +
        '<div class="card">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:16px;">' +
            '<h2>⚡ 12 组最高频易混双胞胎闪电快判（专治背串了！）</h2>' +
            '<span class="pill ok">当前命中 ' + twinRight + ' / ' + MEM.TWIN_DRILLS.length + '</span>' +
          '</div>' +
          '<div style="display:grid;gap:14px;">' +
            MEM.TWIN_DRILLS.map(function (t, idx) {
              var p = state.twinAnswers[t.id];
              return (
                '<div class="callout" style="margin-top:0;background:var(--paper);">' +
                  '<div style="font-weight:800;margin-bottom:10px;">' + (idx + 1) + '. ' + esc(t.q) + '</div>' +
                  '<div class="stage-grid" style="gap:10px;">' +
                    '<button type="button" class="opt-btn ' + (p !== undefined ? (t.ans === 0 ? 'correct' : (p === 0 ? 'wrong' : '')) : '') + '" data-action="pick-twin" data-tid="' + t.id + '" data-val="0"><span class="opt-key">左</span><span>' + esc(t.left) + '</span></button>' +
                    '<button type="button" class="opt-btn ' + (p !== undefined ? (t.ans === 1 ? 'correct' : (p === 1 ? 'wrong' : '')) : '') + '" data-action="pick-twin" data-tid="' + t.id + '" data-val="1"><span class="opt-key">右</span><span>' + esc(t.right) + '</span></button>' +
                  '</div>' +
                  (p !== undefined ? '<div style="margin-top:8px;font-size:15px;font-weight:700;color:' + (p === t.ans ? 'var(--ok)' : 'var(--err)') + ';">' + (p === t.ans ? '✓ 稳准狠！' : '✗ 记混啦！') + ' ' + esc(t.why) + '</div>' : '') +
                '</div>'
              );
            }).join('') +
          '</div>' +
        '</div>';
    }

    // Default: 6 Drawers view
    var curDrawer = MEM.MEMORY_DRAWERS.find(function (d) { return d.id === state.activeDrawer; }) || MEM.MEMORY_DRAWERS[0];
    var dCards = MEM.MEMORY_CARDS.filter(function (c) { return c.drawerId === curDrawer.id; });

    return topHero +
      '<div class="drawer-tabs">' +
        MEM.MEMORY_DRAWERS.map(function (d) {
          var dc = MEM.MEMORY_CARDS.filter(function (c) { return c.drawerId === d.id; });
          var dm = dc.filter(function (c) { return profile.cardsStatus[c.id] === 'mastered'; }).length;
          return (
            '<button type="button" class="drawer-btn ' + (d.id === curDrawer.id ? 'active' : '') + '" data-action="select-drawer" data-did="' + d.id + '">' +
              '<b>' + esc(d.num + ' · ' + d.title) + '</b>' +
              '<small>' + esc(d.segHint) + ' · 已熟 ' + dm + '/' + dc.length + '</small>' +
            '</button>'
          );
        }).join('') +
      '</div>' +

      '<div class="tutor-ribbon">' +
        '<div class="tutor-head">' +
          '<span class="tutor-eyebrow">🧭 ' + esc(curDrawer.num + '怎么背：' + curDrawer.tipTitle) + '</span>' +
          '<button type="button" class="btn sm voice-btn" data-action="play-voice" data-key="' + curDrawer.audioKey + '" data-title="' + esc(curDrawer.num + ' · ' + curDrawer.title) + '">🔊 听老师带背本抽屉口诀</button>' +
        '</div>' +
        '<div class="metaphor-box">' + esc(curDrawer.tipBody) + '</div>' +
      '</div>' +

      '<div class="cloze-toolbar">' +
        '<span style="font-weight:800;font-size:15.5px;">三阶遮字训练开关（点虚线框可单个揭晓）：</span>' +
        '<div class="cloze-modes">' +
          [
            { lv: 0, label: '0 看全貌先理清' },
            { lv: 1, label: '① 一阶遮关键数/词' },
            { lv: 2, label: '② 二阶仅留首字' },
            { lv: 3, label: '③ 三阶全遮盲背' }
          ].map(function (m) {
            return '<button type="button" class="btn sm ' + (state.clozeLevel === m.lv ? 'primary' : '') + '" data-action="set-cloze" data-lv="' + m.lv + '">' + esc(m.label) + '</button>';
          }).join('') +
        '</div>' +
      '</div>' +

      '<div class="mem-cards-grid">' +
        dCards.map(function (c) { return renderMemoryCard(c, state.clozeLevel); }).join('') +
      '</div>';
  }

  /* ==================== 8. Tab 3: 8段冲刺题库（段前微课速背 → 首刷 → 开口解释 → 乱序再刷） ==================== */
  function shuffleArray(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function openSegmentWarmup(segId) {
    state.activeSeg = segId;
    state.warmupCloze = 1;
    state.revealedBlanks = {};
    state.bankView = 'warmup';
    syncUrl();
    render();
  }

  function startSegmentQuiz(segId, mode) {
    var allSegQ = BANK.QUESTIONS.filter(function (q) { return q.seg === segId; });
    var rawList = allSegQ;
    if (mode === 'retest') {
      var rec = profile.segResults[segId];
      var targetIds = (rec && rec.wrongIds && rec.wrongIds.length > 0) ? rec.wrongIds : [];
      if (targetIds.length > 0) {
        var wrongQs = allSegQ.filter(function (q) { return targetIds.indexOf(q.id) >= 0; });
        var distractors = shuffleArray(allSegQ.filter(function (q) { return targetIds.indexOf(q.id) < 0; })).slice(0, Math.min(3, Math.max(2, 6 - wrongQs.length)));
        rawList = shuffleArray(wrongQs.concat(distractors));
      } else {
        rawList = shuffleArray(allSegQ);
      }
    }
    state.activeSeg = segId;
    state.quizMode = mode;
    state.quizList = rawList.map(function (q) {
      return {
        q: q,
        // 再刷时强制打乱 ABCD 选项顺序，严防背答案位置！
        optOrder: mode === 'retest' ? shuffleArray([0, 1, 2, 3]) : [0, 1, 2, 3]
      };
    });
    state.quizIdx = 0;
    state.quizPicked = null;
    state.quizHintShown = false;
    state.quizKidOpen = false;
    state.quizVariantOpen = false;
    state.quizAnswers = {};
    state.bankView = 'quiz';
    syncUrl();
    render();
  }

  function startExplainFlow(segId) {
    state.activeSeg = segId;
    state.explainIdx = 0;
    state.explainUnlocked = false;
    state.explainVariantOpen = false;
    state.bankView = 'explain';
    syncUrl();
    render();
  }

  function renderWarmupView() {
    var seg = BANK.SEGMENTS.find(function (s) { return s.id === state.activeSeg; }) || BANK.SEGMENTS[0];
    var svgHtml = MEM.SVG_DIAGRAMS[seg.svgKey] || '';
    var cards = MEM.MEMORY_CARDS.filter(function (c) { return seg.cardIds.indexOf(c.id) >= 0; });

    return (
      '<div class="card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">' +
          '<button type="button" class="btn sm" data-action="back-bank">← 返回 8 段总览</button>' +
          '<span class="pill">' + esc(seg.dayLabel + ' · 开刷前先理清原理与记忆口诀') + '</span>' +
        '</div>' +

        '<div class="tutor-ribbon">' +
          '<div class="tutor-head">' +
            '<span class="tutor-eyebrow">📖 ' + esc(seg.miniTitle) + '</span>' +
            '<button type="button" class="btn sm voice-btn" data-action="play-voice" data-key="' + seg.audioKey + '" data-title="' + esc(seg.title) + '">🔊 听老师 60 秒讲透本段重点</button>' +
          '</div>' +
          '<div class="tutor-grid">' +
            '<div class="svg-stage">' + svgHtml + '</div>' +
            '<div class="metaphor-box">' + esc(seg.miniTalk) + '</div>' +
          '</div>' +
        '</div>' +

        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">' +
          '<h2 style="font-size:19px;">🧠 本段配套必背口诀热身（先遮字过一眼，做题零卡壳）</h2>' +
          '<div class="pill-row">' +
            '<button type="button" class="btn sm ' + (state.warmupCloze === 0 ? 'primary' : '') + '" data-action="warmup-cloze" data-lv="0">看全貌</button>' +
            '<button type="button" class="btn sm ' + (state.warmupCloze === 1 ? 'primary' : '') + '" data-action="warmup-cloze" data-lv="1">遮关键词自测</button>' +
            '<button type="button" class="btn sm ' + (state.warmupCloze === 3 ? 'primary' : '') + '" data-action="warmup-cloze" data-lv="3">全遮盲背</button>' +
          '</div>' +
        '</div>' +

        '<div class="mem-cards-grid" style="margin-bottom:20px;">' +
          cards.map(function (c) {
            return (
              '<div class="mem-card" style="padding:16px;">' +
                '<div>' +
                  '<b>' + esc(c.title) + '</b>' +
                  '<div class="mem-mnemonic" style="margin-top:8px;font-size:16px;">' + esc(c.mnemonic) + '</div>' +
                  '<ul class="mem-facts" style="margin-top:10px;font-size:15.5px;">' +
                    c.facts.map(function (f, li) { return '<li>' + formatClozeText(f, 'w-' + c.id, li, state.warmupCloze) + '</li>'; }).join('') +
                  '</ul>' +
                '</div>' +
              '</div>'
            );
          }).join('') +
        '</div>' +

        '<div class="btn-row" style="justify-content:space-between;">' +
          '<button type="button" class="btn" data-action="back-bank">稍后再刷</button>' +
          '<button type="button" class="btn primary" data-action="start-seg" data-seg="' + seg.id + '" data-mode="first">理清背熟了 → 立刻开始本段 10 题首刷 ▶</button>' +
        '</div>' +
      '</div>'
    );
  }

  function renderQuizRunner() {
    var seg = BANK.SEGMENTS.find(function (s) { return s.id === state.activeSeg; }) || BANK.SEGMENTS[0];
    var entry = state.quizList[state.quizIdx];
    var q = entry.q;
    var optOrder = entry.optOrder;
    var total = state.quizList.length;
    var pct = Math.round((state.quizIdx / total) * 100);
    var pickedPos = state.quizPicked;
    var isAnswered = pickedPos !== null;
    var pickedOrigIdx = isAnswered ? optOrder[pickedPos] : -1;
    var isRight = isAnswered && (pickedOrigIdx === q.ans);

    return (
      '<div class="card">' +
        '<div class="quiz-header">' +
          '<span>' + esc(seg.title) + ' · ' + (state.quizMode === 'first' ? '步骤① 首刷测底' : '步骤③ 选项乱序混题再刷') + '</span>' +
          '<span>第 ' + (state.quizIdx + 1) + ' / ' + total + ' 题 · <span class="pill">' + esc(q.tag) + '</span></span>' +
        '</div>' +
        '<div class="progress-bar"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +

        '<div class="q-stem">' + q.id + '. ' + fmtInline(q.stem) + '</div>' +
        (q.code
          ? '<div class="code-box" style="margin-bottom:14px;">' +
              q.code.split('\n').map(function (l, i) {
                return '<div class="code-line"><span class="ln">' + (i + 1) + '</span><span>' + esc(l) + '</span></div>';
              }).join('') +
            '</div>'
          : '') +

        (!isAnswered
          ? '<div style="margin-bottom:10px;">' +
              (state.quizHintShown
                ? '<div class="callout warn" style="margin-top:0;"><b>💡 半步记忆线索：</b>' + fmtInline(q.hint) + '</div>'
                : '<button type="button" class="btn sm warn" data-action="show-quiz-hint">💡 看不懂题或有点拿不准？先点我看半步记忆线索</button>') +
            '</div>'
          : '') +

        '<div class="opt-list">' +
          optOrder.map(function (origIdx, pos) {
            var cls = 'opt-btn';
            if (isAnswered) {
              if (origIdx === q.ans) cls += ' correct';
              else if (pos === pickedPos) cls += ' wrong';
            }
            var letter = ['A', 'B', 'C', 'D'][pos];
            return (
              '<button type="button" class="' + cls + '" data-action="pick-opt" data-pos="' + pos + '" ' + (isAnswered ? 'disabled' : '') + '>' +
                '<span class="opt-key">' + letter + '</span>' +
                '<span>' + fmtInline(q.opts[origIdx]) + '</span>' +
              '</button>'
            );
          }).join('') +
        '</div>' +

        (isAnswered
          ? '<div class="callout ' + (isRight ? 'ok' : 'err') + '">' +
              '<b>' + (isRight ? (state.quizHintShown ? '✓ 看线索后想对了！（已记入待强化池，等下再独立讲一遍更稳）' : '✓ 独立一次答对！') : '✗ 这题踩坑啦（已自动收进本段错题讲练池）！') + '</b>' +
            '</div>' +
            '<div class="deep-explain-panel">' +
              '<div class="deep-explain-row hook">' +
                '<b>🧠 这题怎么背才不混：</b>' + fmtInline(q.hook) +
              '</div>' +
              '<div class="deep-explain-row kid">' +
                ((!isRight || state.quizKidOpen)
                  ? '<b>👶 大白话慢动作拆解：</b><div style="margin-top:6px;white-space:pre-line;">' + fmtInline(q.kidExplain) + '</div>'
                  : '<button type="button" class="btn sm" data-action="open-quiz-kid">👶 想看更详细的大白话比喻拆解？点我展开</button>') +
              '</div>' +
              (q.variant
                ? '<div class="deep-explain-row variant">' +
                    '<div><b>🎯 遮答案同型小追问（验真懂）：</b>' + fmtInline(q.variant.q) + '</div>' +
                    (state.quizVariantOpen
                      ? '<div style="margin-top:6px;font-weight:700;color:var(--ok);">揭晓：' + fmtInline(q.variant.a) + '</div>'
                      : '<button type="button" class="btn sm" style="margin-top:8px;" data-action="open-quiz-variant">心里想好了 → 点开核对追问答案</button>') +
                  '</div>'
                : '') +
            '</div>' +
            '<div class="btn-row">' +
              '<button type="button" class="btn primary" data-action="quiz-next">' + (state.quizIdx + 1 < total ? '下一题 ▶' : '完成本轮并记入档案 ✓') + '</button>' +
              '<button type="button" class="btn" data-action="back-bank">返回 8 段总览</button>' +
            '</div>'
          : '<div class="btn-row"><button type="button" class="btn" data-action="back-bank">暂退回总览</button></div>') +
      '</div>'
    );
  }

  function renderExplainRunner() {
    var rec = profile.segResults[state.activeSeg];
    var wrongIds = (rec && rec.wrongIds) ? rec.wrongIds : [];
    var qs = BANK.QUESTIONS.filter(function (q) { return wrongIds.indexOf(q.id) >= 0; });
    if (!qs.length) {
      return (
        '<div class="card">' +
          '<div class="callout ok" style="margin-top:0;">🎉 本段首刷全部独立一次做对，零错题！</div>' +
          '<div class="btn-row"><button type="button" class="btn primary" data-action="back-bank">返回 8 段总览</button></div>' +
        '</div>'
      );
    }
    var idx = Math.min(state.explainIdx, qs.length - 1);
    var q = qs[idx];
    var isDone = (rec.explainedIds || []).indexOf(q.id) >= 0;
    var showFull = state.explainUnlocked || isDone;

    return (
      '<div class="card">' +
        '<div class="quiz-header">' +
          '<span>步骤② 错题“当小老师”开口理清关（第 ' + (idx + 1) + ' / ' + qs.length + ' 道待讲题）</span>' +
          '<span class="pill warn">先看口诀与线索 → 开口讲出道理 → 过同型追问</span>' +
        '</div>' +
        '<div class="q-stem">' + q.id + '. ' + fmtInline(q.stem) + '</div>' +
        (q.code
          ? '<div class="code-box" style="margin-bottom:14px;">' +
              q.code.split('\n').map(function (l, i) { return '<div class="code-line"><span class="ln">' + (i + 1) + '</span><span>' + esc(l) + '</span></div>'; }).join('') +
            '</div>'
          : '') +
        '<div class="callout me"><b>🧠 先把这条巧背口诀读顺：</b>' + fmtInline(q.hook) + '</div>' +
        '<div class="callout warn"><b>💡 半步引导提示：</b>' + fmtInline(q.hint) + '</div>' +
        (showFull
          ? '<div class="callout ok">' +
              '<b>标准答案：' + ['A', 'B', 'C', 'D'][q.ans] + '. ' + fmtInline(q.opts[q.ans]) + '</b>' +
              '<div style="margin-top:8px;white-space:pre-line;">' + fmtInline(q.kidExplain) + '</div>' +
            '</div>' +
            (q.variant
              ? '<div class="callout warn">' +
                  '<div><b>🎯 顺手过一道同型追问：</b>' + fmtInline(q.variant.q) + '</div>' +
                  (state.explainVariantOpen
                    ? '<div style="margin-top:6px;font-weight:700;color:var(--ok);">答案：' + fmtInline(q.variant.a) + '</div>'
                    : '<button type="button" class="btn sm" style="margin-top:8px;" data-action="open-explain-variant">点开核对追问答案</button>') +
                '</div>'
              : '')
          : '<div class="btn-row">' +
              '<button type="button" class="btn primary" data-action="explain-unlock" data-qid="' + q.id + '">🎤 我已开口把原理和口诀讲清楚 → 解锁完整大白话解析</button>' +
            '</div>') +
        '<div class="btn-row">' +
          (idx > 0 ? '<button type="button" class="btn" data-action="explain-nav" data-val="-1">◀ 上一道</button>' : '') +
          (idx + 1 < qs.length
            ? '<button type="button" class="btn primary" data-action="explain-nav" data-val="1">下一道待讲错题 ▶</button>'
            : '<button type="button" class="btn ok" data-action="start-seg" data-seg="' + state.activeSeg + '" data-mode="retest">全部理清了 → 开启步骤③ 选项打乱混题再刷！</button>') +
          '<button type="button" class="btn" data-action="back-bank">返回总览</button>' +
        '</div>' +
      '</div>'
    );
  }

  function renderPreviewView() {
    var segQs = BANK.QUESTIONS.filter(function (q) { return q.seg === state.previewSeg; });
    return (
      '<div class="card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:16px;">' +
          '<h2>📋 全量 80 题巧背口诀与大白话拆解清单（家长抽背 / 速查版）</h2>' +
          '<div class="btn-row" style="margin-top:0;">' +
            '<button type="button" class="btn sm" data-action="copy-bank">复制本段 10 题与口诀</button>' +
            '<button type="button" class="btn sm primary" data-action="back-bank">返回 8 段训练卡</button>' +
          '</div>' +
        '</div>' +
        '<div class="btn-row" style="margin-top:0;margin-bottom:18px;">' +
          BANK.SEGMENTS.map(function (s) {
            return '<button type="button" class="btn sm ' + (state.previewSeg === s.id ? 'primary' : '') + '" data-action="preview-seg" data-val="' + s.id + '">第' + s.id + '段</button>';
          }).join('') +
        '</div>' +
        '<div style="display:grid;gap:14px;">' +
          segQs.map(function (q) {
            return (
              '<div style="border-bottom:1px solid var(--line);padding-bottom:14px;">' +
                '<div style="font-weight:800;margin-bottom:4px;">' + q.id + '. [' + esc(q.tag) + '] ' + fmtInline(q.stem) + '</div>' +
                (q.code ? '<div class="code-box" style="margin:8px 0;padding:10px 14px;font-size:14.5px;">' + q.code.split('\n').map(function (l, i) { return '<div class="code-line"><span class="ln">' + (i + 1) + '</span><span>' + esc(l) + '</span></div>'; }).join('') + '</div>' : '') +
                '<div style="font-size:15.5px;color:var(--ink2);margin:4px 0;">' +
                  q.opts.map(function (o, i) { return '<span style="margin-right:16px;"><b>' + ['A', 'B', 'C', 'D'][i] + '.</b> ' + fmtInline(o) + '</span>'; }).join('') +
                '</div>' +
                '<div style="font-size:15.5px;color:var(--ok);margin-top:4px;"><b>答案：' + ['A', 'B', 'C', 'D'][q.ans] + '</b> ｜ <b>' + fmtInline(q.hook) + '</b></div>' +
                '<div style="font-size:15px;color:var(--ink2);margin-top:4px;">大白话拆解：' + fmtInline(q.kidExplain) + '</div>' +
              '</div>'
            );
          }).join('') +
        '</div>' +
      '</div>'
    );
  }

  function renderBankTab() {
    if (state.bankView === 'warmup') return renderWarmupView();
    if (state.bankView === 'quiz') return renderQuizRunner();
    if (state.bankView === 'explain') return renderExplainRunner();
    if (state.bankView === 'preview') return renderPreviewView();

    var segCards = BANK.SEGMENTS.map(function (seg) {
      var rec = profile.segResults[seg.id];
      var hasFirst = !!rec;
      var wrongCount = (rec && rec.wrongIds) ? rec.wrongIds.length : 0;
      var expCount = (rec && rec.explainedIds) ? rec.explainedIds.length : 0;
      var hasRetest = rec && typeof rec.retestScore === 'number';
      var firstPct = hasFirst ? Math.round((rec.firstScore / rec.firstTotal) * 100) : null;
      var retestPct = hasRetest ? Math.round((rec.retestScore / rec.retestTotal) * 100) : null;
      var isFocus = seg.focus === WHO;

      return (
        '<div class="seg-card ' + ((hasRetest && retestPct >= 85) || (hasFirst && wrongCount === 0) ? 'done' : '') + '">' +
          '<div>' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">' +
              '<span class="pill">' + esc(seg.dayLabel) + ' · 10题</span>' +
              (isFocus ? '<span class="pill err">本轨靶向重点</span>' : '') +
            '</div>' +
            '<div class="seg-title">' + esc(seg.title) + '</div>' +
            '<p class="seg-desc">' + esc(seg.desc) + '</p>' +
          '</div>' +
          '<div>' +
            '<div class="pill-row" style="margin-bottom:10px;">' +
              (hasFirst ? '<span class="pill">首刷 ' + firstPct + '%</span>' : '<span class="pill neutral">待首刷</span>') +
              (hasFirst && wrongCount > 0 ? '<span class="pill warn">开口讲 ' + expCount + '/' + wrongCount + '</span>' : '') +
              (hasRetest ? '<span class="pill ok">乱序再刷 ' + retestPct + '%</span>' : '') +
            '</div>' +
            '<div class="btn-row" style="margin-top:0;">' +
              '<button type="button" class="btn sm" style="width:100%;" data-action="open-warmup" data-seg="' + seg.id + '">📖 先看段前90秒微课与速背口诀</button>' +
              '<button type="button" class="btn sm primary" style="flex:1;" data-action="start-seg" data-seg="' + seg.id + '" data-mode="first">' + (hasFirst ? '重测首刷' : '① 首刷10题') + '</button>' +
              (hasFirst && wrongCount > 0 ? '<button type="button" class="btn sm warn" data-action="start-explain" data-seg="' + seg.id + '">② 讲错题</button>' : '') +
              (hasFirst && wrongCount > 0 ? '<button type="button" class="btn sm ok" data-action="start-seg" data-seg="' + seg.id + '" data-mode="retest">③ 乱序再刷</button>' : '') +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    return (
      '<section class="card hero-card">' +
        '<div class="hero-copy">' +
          '<div class="pill-row" style="margin-bottom:8px;">' +
            '<span class="pill">80 道必背母题 × 逐题巧背口诀 + 大白话拆解 + 同型追问</span>' +
            '<span class="pill ok">再刷自动打乱 ABCD 选项防背位置</span>' +
          '</div>' +
          '<h1>GESP 一级八段冲刺题库（讲 · 背 · 练一条线闭环）</h1>' +
          '<p>每段 10 题（约 12 分钟）：先花 90 秒看<b>段前图解微课与本段速背口诀</b> → <b>① 首刷测底</b>（卡壳有半步线索、答完当场配巧背口诀与大白话拆解）→ <b>② 错题当小老师开口讲</b> → <b>③ 选项打乱混题再刷</b>。</p>' +
        '</div>' +
        '<div class="hero-side">' +
          '<button type="button" class="btn sm" data-action="open-preview">📋 查看全量 80 题口诀与解析清单</button>' +
        '</div>' +
      '</section>' +
      '<div class="seg-grid">' + segCards + '</div>'
    );
  }

  /* ==================== 9. Tab 4: 冲刺日历（含预留补漏空位）与报名前变化评估 ==================== */
  function renderDashboardTab() {
    var meta = MEM.CHILD_LAB_META[WHO];
    var segIds = Object.keys(profile.segResults || {});
    var doneSegs = segIds.length;
    var childLabs = meta.labs;
    var labsDone = childLabs.filter(function (l) { return profile.labsDone && profile.labsDone[l.id]; }).length;
    var masteredCards = Object.keys(profile.cardsStatus || {}).filter(function (k) { return profile.cardsStatus[k] === 'mastered'; }).length;

    var sumFirst = 0, cntFirst = 0, sumRetest = 0, cntRetest = 0;
    segIds.forEach(function (id) {
      var r = profile.segResults[id];
      if (r && r.firstTotal > 0) { sumFirst += r.firstScore / r.firstTotal; cntFirst++; }
      if (r && r.retestTotal > 0) { sumRetest += r.retestScore / r.retestTotal; cntRetest++; }
      else if (r && r.wrongIds && r.wrongIds.length === 0 && r.firstTotal > 0) { sumRetest += 1; cntRetest++; }
    });
    var avgFirst = cntFirst ? Math.round((sumFirst / cntFirst) * 100) : null;
    var avgRetest = cntRetest ? Math.round((sumRetest / cntRetest) * 100) : null;
    var lift = (avgFirst !== null && avgRetest !== null) ? (avgRetest - avgFirst) : null;

    var verdictCls = 'warn';
    var verdictText = '进度积累中：按下方日历每天推 1 段“微课巧背→首刷→开口讲→乱序再刷”，12月12–13日进隔壁《全真模考舱》闭卷考首套官方原卷检验 68 分硬线。';
    if (doneSegs >= 6 && avgRetest !== null && avgRetest >= 85 && labsDone >= 3) {
      verdictCls = 'ok';
      verdictText = '绿灯达标信号：8段母题乱序再刷已站稳 85%+！只要 12月12–13日《全真模考舱》闭卷实测跨过 68 分硬线，即可在 12月16日截止前放心报考！';
    } else if (doneSegs >= 4 && avgRetest !== null && avgRetest < 70) {
      verdictCls = 'err';
      verdictText = '黄红提醒：解释后乱序再刷仍低于 70%，说明基础规则还在靠猜。建议先把 6 大记忆抽屉口诀背熟，不急着盲报，稳扎下一季更划算。';
    }

    var rowsHtml = BANK.SEGMENTS.map(function (seg) {
      var r = profile.segResults[seg.id];
      var fStr = r ? (r.firstScore + '/' + r.firstTotal + ' (' + Math.round((r.firstScore / r.firstTotal) * 100) + '%)') : '未开始';
      var eStr = r ? (r.wrongIds.length === 0 ? '一次全对' : ((r.explainedIds || []).length + '/' + r.wrongIds.length)) : '-';
      var reStr = (r && typeof r.retestScore === 'number')
        ? (r.retestScore + '/' + r.retestTotal + ' (' + Math.round((r.retestScore / r.retestTotal) * 100) + '%)')
        : (r && r.wrongIds.length === 0 ? '100%' : '待乱序再刷');
      return '<tr><td>' + esc(seg.title) + '</td><td>' + fStr + '</td><td>' + eStr + '</td><td>' + reStr + '</td></tr>';
    }).join('');

    var plan = window.V2_DAILY_PLAN;
    var todayIso = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai' }).format(new Date());
    var calHtml = '';
    if (plan && Array.isArray(plan.days)) {
      calHtml =
        '<div class="card">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">' +
            '<div>' +
              '<h2>🗓 12月每日主线与预留补漏规划日历（12.08 – 12.20）</h2>' +
              '<p style="margin:4px 0 0;font-size:15px;color:var(--ink2);">与门户首页《日程与接送表》实时同源：主线任务已全部就位；虚线框是每天预留的<b>「待生成查漏补缺空位」</b>，每天批完作业补漏推送后自动亮起。</p>' +
            '</div>' +
            '<a class="btn sm" href="../../../school_day.html">打开门户完整日程页 →</a>' +
          '</div>' +
          '<div class="cal-list">' +
            plan.days.map(function (d) {
              var childPlan = d[WHO] || { readyTasks: [], gapSlots: [] };
              var isToday = d.date === todayIso;
              return (
                '<div class="cal-day ' + (isToday ? 'today' : '') + '">' +
                  '<div class="cal-day-head">' +
                    '<div><b>' + esc(d.date + '（' + d.weekday + '）') + '</b> · ' + esc(d.dayTheme) + '</div>' +
                    '<span class="pill ' + (isToday ? 'ok' : 'neutral') + '">' + esc(d.phaseTag) + '</span>' +
                  '</div>' +
                  childPlan.readyTasks.map(function (t) {
                    var relHref = t.href ? ('../../../' + t.href) : '';
                    return (
                      '<div style="padding:8px 0;border-top:1px solid var(--line);font-size:15.5px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">' +
                        '<div style="flex:1;min-width:220px;"><span class="pill ok" style="margin-right:6px;">' + esc(t.badge) + '</span> ' + esc(t.text) + '</div>' +
                        (relHref ? '<a class="btn sm primary" href="' + esc(relHref) + '">直达 →</a>' : '') +
                      '</div>'
                    );
                  }).join('') +
                  childPlan.gapSlots.map(function (g) {
                    if (g.status === 'ready' && g.href) {
                      return (
                        '<div style="padding:8px 0;border-top:1px solid var(--line);font-size:15.5px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">' +
                          '<div><span class="pill ok">已补漏上线 · ' + esc(g.subject) + '</span> ' + esc(g.plannedTopic) + '</div>' +
                          '<a class="btn sm ok" href="../../../' + esc(g.href) + '">打开补漏 →</a>' +
                        '</div>'
                      );
                    }
                    return (
                      '<div class="gap-slot-box">' +
                        '<b>📌 【待补漏空位 · ' + esc(g.subject) + '】</b> 规划方向：' + esc(g.plannedTopic) +
                        '<div style="font-size:14px;color:var(--ink2);margin-top:3px;">' + esc(g.placeholderNote) + '</div>' +
                      '</div>'
                    );
                  }).join('') +
                '</div>'
              );
            }).join('') +
          '</div>' +
        '</div>';
    }

    return (
      '<section class="card hero-card">' +
        '<div class="hero-copy">' +
          '<h1>' + esc(meta.name) + ' · 报名前能力跃升评估与冲刺日历</h1>' +
          '<p>用「首刷 → 小老师开口解释 → 选项乱序再刷」的真实提分差值说话，拒绝盲目刷题假熟。</p>' +
        '</div>' +
        '<div class="hero-side">' +
          '<div class="btn-row" style="margin-top:0;">' +
            '<button type="button" class="btn sm primary" data-action="copy-report">📋 一键复制今日变化战报</button>' +
            '<button type="button" class="btn sm" data-action="reset-profile">清空当前档案测试记录</button>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<div class="callout ' + verdictCls + '" style="margin-top:0;margin-bottom:20px;">' +
        '<b>🎯 报名前客观判定：</b>' + esc(verdictText) +
      '</div>' +

      '<div class="kpi-grid">' +
        '<div class="kpi-card"><div class="kpi-label">动手讲透台通关</div><div class="kpi-val">' + labsDone + ' / 4</div><div class="kpi-sub">看图解 + 动手 + 复述</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">巧背闪卡背熟数</div><div class="kpi-val">' + masteredCards + ' / 24</div><div class="kpi-sub">6 大记忆抽屉口诀</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">首刷平均正确率</div><div class="kpi-val">' + (avgFirst !== null ? avgFirst + '%' : '--') + '</div><div class="kpi-sub">已完成 ' + doneSegs + '/8 段</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">乱序再刷正确率</div><div class="kpi-val" style="color:var(--ok);">' + (avgRetest !== null ? avgRetest + '%' : '--') + '</div><div class="kpi-sub">' + (lift !== null ? (lift >= 0 ? '较首刷跃升 +' + lift + '%' : '波动 ' + lift + '%') : '验证真懂不背位置') + '</div></div>' +
      '</div>' +

      '<div class="card">' +
        '<h2 style="margin-bottom:10px;">📊 8 段题库「首刷 → 开口解释 → 乱序再刷」明细账</h2>' +
        '<table class="trace-table">' +
          '<thead><tr><th>题库段落</th><th>① 首刷成绩</th><th>② 开口讲清</th><th>③ 乱序再刷</th></tr></thead>' +
          '<tbody>' + rowsHtml + '</tbody>' +
        '</table>' +
      '</div>' +

      calHtml
    );
  }

  /* ==================== 10. 主渲染与统一事件委托 ==================== */
  function render() {
    syncShell();
    var root = document.getElementById('appRoot');
    if (!root) return;
    if (state.tab === 'labs') root.innerHTML = renderLabsTab();
    else if (state.tab === 'memory') root.innerHTML = renderMemoryTab();
    else if (state.tab === 'bank') root.innerHTML = renderBankTab();
    else root.innerHTML = renderDashboardTab();
  }

  function copyText(text, okMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { showToast(okMsg); }).catch(function () { fallbackCopy(text, okMsg); });
    } else {
      fallbackCopy(text, okMsg);
    }
  }

  function fallbackCopy(text, okMsg) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); showToast(okMsg); } catch (e) { showToast('请长按手动复制'); }
    document.body.removeChild(ta);
  }

  document.addEventListener('click', function (ev) {
    if (!ev.target || ev.target.nodeType !== 1) return;

    var goEl = ev.target.closest('[data-go]');
    if (goEl) {
      playTone('tap');
      state.tab = goEl.dataset.go;
      if (state.tab === 'bank') state.bankView = 'grid';
      syncUrl();
      render();
      return;
    }

    var actEl = ev.target.closest('[data-action]');
    if (!actEl) return;
    var act = actEl.dataset.action;

    if (act === 'switch-who') {
      var nextWho = actEl.dataset.who;
      if (nextWho !== 'kenton' && nextWho !== 'eddey') return;
      playTone('tap');
      stopTeacherVoice();
      WHO = nextWho;
      MODE = computeMode();
      profile = loadProfile(WHO);
      state.activeLab = WHO === 'kenton' ? 'a1' : 'b1';
      state.bankView = 'grid';
      syncUrl();
      render();
      showToast('已切换至「' + MEM.CHILD_LAB_META[WHO].name + '」独立学习档案');
    } else if (act === 'cycle-theme') {
      playTone('tap');
      var idx = THEMES.findIndex(function (t) { return t.id === currentTheme; });
      currentTheme = THEMES[(idx + 1) % THEMES.length].id;
      try { localStorage.setItem(THEME_KEY, currentTheme); } catch (e) {}
      syncShell();
      showToast('已切换为「' + THEMES[(idx + 1) % THEMES.length].label + '」护眼纸色');
    } else if (act === 'toggle-sound') {
      soundOn = !soundOn;
      if (!soundOn) stopTeacherVoice();
      else playTone('ok');
      syncShell();
    } else if (act === 'toggle-parent-test') {
      if (isTestParam) {
        showToast('网址含 ?test=1 参数，已锁定家长测试模式');
        return;
      }
      parentTestToggle = !parentTestToggle;
      try { sessionStorage.setItem(PARENT_TOGGLE_KEY, parentTestToggle ? '1' : '0'); } catch (e) {}
      MODE = computeMode();
      profile = loadProfile(WHO);
      render();
      showToast(MODE === 'test' ? '已切到家长测试沙盒（不污染孩子正式记录）' : '已切回孩子正式学习记录模式');
    } else if (act === 'play-voice') {
      playTeacherVoice(actEl.dataset.key, actEl.dataset.title);
    } else if (act === 'replay-audio') {
      if (activeAudioKey) playTeacherVoice(activeAudioKey);
    } else if (act === 'stop-audio') {
      stopTeacherVoice();
    } else if (act === 'select-lab') {
      playTone('tap');
      state.activeLab = actEl.dataset.lab;
      render();
    } else if (act === 'lab-minicheck') {
      var lid = actEl.dataset.lab;
      var val = Number(actEl.dataset.val);
      state.miniCheckAns[lid] = val;
      var labObj = MEM.CHILD_LAB_META[WHO].labs.find(function (l) { return l.id === lid; });
      playTone(labObj && val === labObj.miniCheck.ans ? 'ok' : 'err');
      profile.miniChecksDone[lid] = val;
      saveProfile();
      render();
    } else if (act === 'a1-case') {
      playTone('tap');
      state.a1Case = Number(actEl.dataset.val);
      state.a1Step = 0;
      state.a1Guess = null;
      render();
    } else if (act === 'a1-guess') {
      state.a1Guess = Number(actEl.dataset.val);
      playTone(state.a1Guess === A1_CASES[state.a1Case].predictAns ? 'ok' : 'err');
      render();
    } else if (act === 'a1-step') {
      playTone('tap');
      var maxS = A1_CASES[state.a1Case].steps.length - 1;
      state.a1Step = actEl.dataset.val === 'reset' ? 0 : Math.min(state.a1Step + 1, maxS);
      render();
    } else if (act === 'a2-sub') {
      playTone('tap');
      state.a2Sub = actEl.dataset.val;
      render();
    } else if (act === 'a2-float') {
      state.a2ModFloat = actEl.dataset.val === '1';
      playTone(state.a2ModFloat ? 'err' : 'ok');
      render();
    } else if (act === 'a2-scanf') {
      playTone('tap');
      state.a2Scanf = actEl.dataset.val;
      render();
    } else if (act === 'a2-punct') {
      state.a2CnPunct = actEl.dataset.val === '1';
      playTone(state.a2CnPunct ? 'err' : 'ok');
      render();
    } else if (act === 'a3-toggle') {
      playTone('ok');
      state.a3Reveal = !state.a3Reveal;
      render();
    } else if (act === 'a3-drill-tab') {
      playTone('tap');
      state.a3DrillIdx = Number(actEl.dataset.val);
      render();
    } else if (act === 'a3-quiz') {
      var ansIdx = Number(actEl.dataset.val);
      state.a3DrillAns[state.a3DrillIdx] = ansIdx;
      playTone(ansIdx === A3_DRILLS[state.a3DrillIdx].ans ? 'ok' : 'err');
      render();
    } else if (act === 'a4-case') {
      playTone('tap');
      state.a4Case = Number(actEl.dataset.val);
      render();
    } else if (act === 'a4-pick') {
      var pickA4 = Number(actEl.dataset.val);
      state.a4Choice[state.a4Case] = pickA4;
      playTone(pickA4 === A4_CASES[state.a4Case].ans ? 'ok' : 'err');
      render();
    } else if (act === 'b1-fix') {
      state.b1Fixed = !state.b1Fixed;
      state.b1Compiled = true;
      playTone(state.b1Fixed ? 'ok' : 'err');
      render();
    } else if (act === 'b1-compile') {
      state.b1Compiled = true;
      playTone(state.b1Fixed ? 'ok' : 'err');
      render();
    } else if (act === 'b1-drill') {
      var di = Number(actEl.dataset.idx);
      var dv = Number(actEl.dataset.val);
      state.b1DrillAns[di] = dv;
      playTone(dv === B1_DRILLS[di].ans ? 'ok' : 'err');
      render();
    } else if (act === 'b2-mode') {
      state.b2Mode = actEl.dataset.val;
      playTone(state.b2Mode === 'bug' ? 'err' : 'ok');
      render();
    } else if (act === 'b3-mode') {
      state.b3Mode = actEl.dataset.val;
      state.b3Step = 0;
      playTone('tap');
      render();
    } else if (act === 'b3-step') {
      playTone('tap');
      var tot = state.b3Mode === 'le' ? state.b3N + 1 : state.b3N;
      if (actEl.dataset.val === 'reset') state.b3Step = 0;
      else if (actEl.dataset.val === 'all') state.b3Step = tot;
      else state.b3Step = Math.min(state.b3Step + 1, tot);
      render();
    } else if (act === 'b4-toggle2') {
      state.b4HasSecondLine = !state.b4HasSecondLine;
      state.b4Checked = false;
      playTone('tap');
      render();
    } else if (act === 'b4-judge') {
      state.b4Checked = true;
      playTone(state.b4HasSecondLine ? 'ok' : 'err');
      render();
    } else if (act === 'b4-wstep') {
      playTone('tap');
      state.b4WhileStep = (state.b4WhileStep + 1) % 5;
      render();
    } else if (act === 'mem-mode') {
      playTone('tap');
      state.memMode = actEl.dataset.val;
      if (state.memMode === 'queue' && !state.leitnerQueue.length) initLeitnerQueue(true);
      render();
    } else if (act === 'select-drawer') {
      playTone('tap');
      state.activeDrawer = actEl.dataset.did;
      state.revealedBlanks = {};
      render();
    } else if (act === 'set-cloze') {
      playTone('tap');
      state.clozeLevel = Number(actEl.dataset.lv);
      state.revealedBlanks = {};
      render();
    } else if (act === 'warmup-cloze') {
      playTone('tap');
      state.warmupCloze = Number(actEl.dataset.lv);
      state.revealedBlanks = {};
      render();
    } else if (act === 'toggle-blank') {
      playTone('tap');
      var bid = actEl.dataset.bid;
      state.revealedBlanks[bid] = !state.revealedBlanks[bid];
      render();
    } else if (act === 'mark-card') {
      var cid = actEl.dataset.cid;
      var stVal = actEl.dataset.st;
      profile.cardsStatus[cid] = stVal;
      saveProfile();
      playTone(stVal === 'mastered' ? 'ok' : 'tap');
      if (stVal === 'mastered') reportProgress('memory-card-mastered', { cardId: cid });
      render();
    } else if (act === 'jump-seg-from-card') {
      playTone('tap');
      state.tab = 'bank';
      openSegmentWarmup(Number(actEl.dataset.seg));
    } else if (act === 'restart-queue') {
      playTone('tap');
      initLeitnerQueue(actEl.dataset.shaky === '1');
      render();
    } else if (act === 'queue-reveal') {
      playTone('tap');
      state.leitnerShowAll = true;
      render();
    } else if (act === 'queue-verdict') {
      var okCard = actEl.dataset.ok === '1';
      var headId = state.leitnerQueue.shift();
      if (okCard) {
        profile.cardsStatus[headId] = 'mastered';
        playTone('ok');
      } else {
        profile.cardsStatus[headId] = 'shaky';
        var insertAt = Math.min(3, state.leitnerQueue.length);
        state.leitnerQueue.splice(insertAt, 0, headId);
        playTone('err');
      }
      state.leitnerShowAll = false;
      saveProfile();
      render();
    } else if (act === 'pick-twin') {
      var tid = actEl.dataset.tid;
      var tVal = Number(actEl.dataset.val);
      state.twinAnswers[tid] = tVal;
      var tObj = MEM.TWIN_DRILLS.find(function (t) { return t.id === tid; });
      var tOk = tObj && tVal === tObj.ans;
      if (tOk) profile.twinDone[tid] = true;
      saveProfile();
      playTone(tOk ? 'ok' : 'err');
      render();
    } else if (act === 'open-warmup') {
      playTone('tap');
      openSegmentWarmup(Number(actEl.dataset.seg));
    } else if (act === 'start-seg') {
      playTone('tap');
      startSegmentQuiz(Number(actEl.dataset.seg), actEl.dataset.mode);
    } else if (act === 'start-explain') {
      playTone('tap');
      startExplainFlow(Number(actEl.dataset.seg));
    } else if (act === 'back-bank') {
      playTone('tap');
      state.bankView = 'grid';
      syncUrl();
      render();
    } else if (act === 'open-preview') {
      playTone('tap');
      state.bankView = 'preview';
      render();
    } else if (act === 'preview-seg') {
      playTone('tap');
      state.previewSeg = Number(actEl.dataset.val);
      render();
    } else if (act === 'show-quiz-hint') {
      playTone('tap');
      state.quizHintShown = true;
      render();
    } else if (act === 'open-quiz-kid') {
      playTone('tap');
      state.quizKidOpen = true;
      render();
    } else if (act === 'open-quiz-variant') {
      playTone('tap');
      state.quizVariantOpen = true;
      render();
    } else if (act === 'open-explain-variant') {
      playTone('tap');
      state.explainVariantOpen = true;
      render();
    } else if (act === 'pick-opt') {
      var pos = Number(actEl.dataset.pos);
      var curEntry = state.quizList[state.quizIdx];
      var origChoice = curEntry.optOrder[pos];
      state.quizPicked = pos;
      var isOk = origChoice === curEntry.q.ans;
      // 如果看了半步线索才选对，在首刷时也同时放入错题解释池巩固！
      var pureIndependentOk = isOk && !state.quizHintShown;
      state.quizAnswers[curEntry.q.id] = {
        correct: isOk,
        pureOk: pureIndependentOk,
        usedHint: state.quizHintShown
      };
      playTone(isOk ? 'ok' : 'err');
      render();
    } else if (act === 'quiz-next') {
      if (state.quizIdx + 1 < state.quizList.length) {
        state.quizIdx++;
        state.quizPicked = null;
        state.quizHintShown = false;
        state.quizKidOpen = false;
        state.quizVariantOpen = false;
        playTone('tap');
        render();
      } else {
        var segId = state.activeSeg;
        var totalQ = state.quizList.length;
        var ansValues = Object.keys(state.quizAnswers).map(function (k) { return state.quizAnswers[k]; });
        var rightCnt = ansValues.filter(function (v) { return v.correct; }).length;
        var needExplainIds = Object.keys(state.quizAnswers)
          .filter(function (k) { return !state.quizAnswers[k].pureOk; })
          .map(function (k) { return Number(k); });

        var prev = profile.segResults[segId] || { explainedIds: [] };
        var dateStr = new Date().toISOString().slice(0, 10);
        if (state.quizMode === 'first') {
          profile.segResults[segId] = {
            firstScore: rightCnt,
            firstTotal: totalQ,
            wrongIds: needExplainIds,
            explainedIds: [],
            retestScore: prev.retestScore,
            retestTotal: prev.retestTotal,
            updatedAt: dateStr
          };
        } else {
          profile.segResults[segId] = Object.assign({}, prev, {
            retestScore: rightCnt,
            retestTotal: totalQ,
            updatedAt: dateStr
          });
        }
        profile.history.push({ date: dateStr, segId: segId, mode: state.quizMode, score: rightCnt, total: totalQ });
        saveProfile();
        reportProgress('segment-' + state.quizMode, { segId: segId, score: rightCnt, total: totalQ, wrongIds: needExplainIds });
        playTone('ok');
        showToast('本轮完成：' + rightCnt + '/' + totalQ + ' 题正确，已自动同步学习记录！');
        state.bankView = 'grid';
        render();
      }
    } else if (act === 'explain-unlock') {
      var qid = Number(actEl.dataset.qid);
      var rec = profile.segResults[state.activeSeg];
      if (rec) {
        rec.explainedIds = rec.explainedIds || [];
        if (rec.explainedIds.indexOf(qid) < 0) rec.explainedIds.push(qid);
        saveProfile();
      }
      state.explainUnlocked = true;
      playTone('ok');
      render();
    } else if (act === 'explain-nav') {
      state.explainIdx += Number(actEl.dataset.val);
      state.explainUnlocked = false;
      state.explainVariantOpen = false;
      playTone('tap');
      render();
    } else if (act === 'copy-bank') {
      var seg = BANK.SEGMENTS.find(function (s) { return s.id === state.previewSeg; });
      var lines = [seg.title];
      BANK.QUESTIONS.filter(function (q) { return q.seg === state.previewSeg; }).forEach(function (q) {
        lines.push(q.id + '. [' + q.tag + '] ' + q.stem);
        if (q.code) lines.push(q.code);
        lines.push(q.opts.map(function (o, i) { return ['A', 'B', 'C', 'D'][i] + '.' + o; }).join('  '));
        lines.push('答案：' + ['A', 'B', 'C', 'D'][q.ans] + ' ｜ ' + q.hook);
        lines.push('大白话拆解：' + q.kidExplain + '\n');
      });
      copyText(lines.join('\n'), '已复制本段 10 题、巧背口诀与大白话拆解！');
    } else if (act === 'copy-report') {
      var childLabs = MEM.CHILD_LAB_META[WHO].labs;
      var lDone = childLabs.filter(function (l) { return profile.labsDone && profile.labsDone[l.id]; }).length;
      var mDone = Object.keys(profile.cardsStatus || {}).filter(function (k) { return profile.cardsStatus[k] === 'mastered'; }).length;
      var rep = [
        '【GESP C++ 讲透巧背与八段冲刺战报 · ' + MEM.CHILD_LAB_META[WHO].name + '】',
        '日期：' + new Date().toISOString().slice(0, 10) + '（模式：' + MODE + '）',
        '动手讲透台通关：' + lDone + '/4 ｜ 巧背闪卡背熟：' + mDone + '/24',
        '8段题库进度：'
      ];
      BANK.SEGMENTS.forEach(function (s) {
        var r = profile.segResults[s.id];
        if (r) {
          rep.push('- ' + s.title + '：首刷 ' + r.firstScore + '/' + r.firstTotal + '，开口讲 ' + (r.explainedIds || []).length + '/' + r.wrongIds.length + '，乱序再刷 ' + (typeof r.retestScore === 'number' ? (r.retestScore + '/' + r.retestTotal) : '待测') + '，待巩固题号：[' + r.wrongIds.join(',') + ']');
        }
      });
      copyText(rep.join('\n'), '已复制变化战报！');
    } else if (act === 'reset-profile') {
      profile = defaultProfile(WHO);
      saveProfile();
      playTone('tap');
      showToast('已清空当前档案测试记录');
      render();
    }
  });

  document.addEventListener('change', function (ev) {
    if (!ev.target || ev.target.nodeType !== 1) return;
    if (ev.target.dataset.action === 'toggle-lab-done') {
      var labId = ev.target.dataset.lab;
      profile.labsDone[labId] = ev.target.checked;
      saveProfile();
      playTone(ev.target.checked ? 'ok' : 'tap');
      if (ev.target.checked) reportProgress('lab-teachback-passed', { labId: labId });
      render();
    }
  });

  document.addEventListener('input', function (ev) {
    if (!ev.target || ev.target.nodeType !== 1) return;
    var act = ev.target.dataset.action;
    if (act === 'a2-a') { state.a2A = Number(ev.target.value); render(); }
    else if (act === 'a2-b') { state.a2B = Number(ev.target.value); render(); }
    else if (act === 'a2-x') { state.a2X = Number(ev.target.value); render(); }
    else if (act === 'b3-n') { state.b3N = Number(ev.target.value); state.b3Step = 0; render(); }
  });

  function flushLeaveReport() {
    if (dirtyForReport) reportProgress('leave-sync', {});
  }
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') flushLeaveReport();
  });
  window.addEventListener('pagehide', flushLeaveReport);

  render();
})();
