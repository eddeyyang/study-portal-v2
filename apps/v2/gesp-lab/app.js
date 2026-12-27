/* GESP C++ 一级 · 核心考点与八段分类练习 主交互脚本（Study Portal V2）
   主要模块：
   1. 重点概念图解（概念图解 + 核心规则说明 + 引导小练习 + 互动演示 + 开口复述）
   2. 6类考点背记卡（6类24张背记卡 + 分三步默记 + 未掌握卡片循环抽背 + 12组易混概念辨析）
   3. 8段分类题库（段前重点导学与背记卡复习 → ①首轮练习[含提示线索/记忆要点/详细解析/同型追问] → ②错题复述 → ③ABCD选项乱序巩固）
   4. 学习日历与评估（联动 data/v2-daily-plan.js 每日规划 + 报名前达标评估 + V2Records 自动记录）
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
  } catch (e) { void e; /* expected fallback */ }

  function computeMode() {
    var globalParentTest = false;
    try {
      globalParentTest = localStorage.getItem('dd:system:parent-test-mode:v1') === '1';
    } catch (e) { void e; /* expected fallback */ }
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
  } catch (e) { void e; /* expected fallback */ }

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
    } catch (e) { void e; /* expected fallback */ }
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
    } catch (e) { void e; /* expected fallback */ }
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
    } catch (e) { void e; /* expected fallback */ }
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
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(function (err) { void err; /* expected fallback */ });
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
    } catch (e) { void e; /* expected fallback */ }
  }

  function stopTeacherVoice() {
    var el = document.getElementById('teacherAudio');
    if (el) {
      try { el.pause(); el.currentTime = 0; } catch (e) { void e; /* expected fallback */ }
    }
    if (currentBufferSource) {
      try { currentBufferSource.stop(); } catch (e) { void e; /* expected fallback */ }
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
        showToast('语音暂未加载成功，可直接阅读下方图文讲解');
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
    if (dockTitle) dockTitle.textContent = titleText || '老师语音讲解中';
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

    // Tab 2: 6类考点背记卡状态
    memMode: 'drawers',    // 'drawers' | 'queue' | 'twins'
    activeDrawer: initDrawer && MEM.MEMORY_DRAWERS.some(function (d) { return d.id === initDrawer; }) ? initDrawer : 'drawer1',
    clozeLevel: 1,         // 0: 看完整内容, 1: 空出关键词, 2: 只看开头提示, 3: 独立默背
    revealedBlanks: {},    // { 'm1-0-1': true }
    leitnerQueue: [],      // [cardId, ...]
    leitnerShowAll: false,
    twinAnswers: {},       // { t1: 0|1 }

    // Tab 3: 8段分类题库状态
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
    if (bD) bD.textContent = segDoneCount >= 6 ? '达标评估' : '12月日历';
  }

  function syncUrl() {
    try {
      var u = new URL(location.href);
      u.searchParams.set('who', WHO);
      u.searchParams.set('tab', state.tab);
      if (state.tab === 'bank' && state.activeSeg) u.searchParams.set('seg', String(state.activeSeg));
      else u.searchParams.delete('seg');
      history.replaceState(null, '', u.pathname + u.search + u.hash);
    } catch (e) { void e; /* expected fallback */ }
  }

  /* ==================== 5. 分三步默记填空渲染辅助 ==================== */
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
        return '<span class="cloze-blank revealed" data-action="toggle-blank" data-bid="' + bid + '" title="再点一下重新隐去">' + inner + '</span>';
      }
      var maskLabel = '点击核对';
      if (level === 1) {
        maskLabel = '空 ' + Math.max(2, inner.length) + ' 字 · 点看';
      } else if (level === 2) {
        var firstChar = inner.trim().charAt(0);
        maskLabel = firstChar + '……（开头提示）';
      } else {
        maskLabel = '？？？独立默背';
      }
      return '<span class="cloze-blank" data-action="toggle-blank" data-bid="' + bid + '">' + maskLabel + '</span>';
    });
  }

  /* ==================== 6. Tab 1: 重点概念图解与专题互动 ==================== */
  var A1_CASES = [
    {
      name: '示例①：continue 后面的语句会执行吗？',
      lines: [
        'int tnt = 0;',
        'for (int i = 1; i <= 4; i++) {',
        '    if (i == 2) continue;',
        '    tnt += 1;',
        '    cout << i << " ";',
        '}'
      ],
      steps: [
        { ln: 0, i: '-', tnt: 0, out: '', note: '初始化计数变量 tnt = 0，准备执行 4 轮 for 循环。' },
        { ln: 2, i: 1, tnt: 0, out: '', note: '第1轮 i=1：判断 i==2 为假，不执行 continue。' },
        { ln: 4, i: 1, tnt: 1, out: '1 ', note: '继续向下执行 tnt+=1（变为1），屏幕输出 1。' },
        { ln: 2, i: 2, tnt: 1, out: '1 ', note: '第2轮 i=2：条件成立执行 continue！本轮第4、5行被跳过，直接进入 i=3！', skip: [3, 4] },
        { ln: 4, i: 3, tnt: 2, out: '1 3 ', note: '第3轮 i=3：不执行 continue，tnt 变为 2，输出 3。' },
        { ln: 4, i: 4, tnt: 3, out: '1 3 4 ', note: '第4轮 i=4：tnt 变为 3，输出 4。4轮循环执行完毕！' }
      ],
      predictQ: '先思考判断：当 i == 2 执行 continue 时，第4行 tnt += 1 和第5行 cout 还会执行吗？',
      predictOpts: ['还会执行', '本轮后面语句跳过，直接进入下一轮 i=3'],
      predictAns: 1
    },
    {
      name: '示例②：if-else 中去掉 continue 会进入 else 吗？',
      lines: [
        'for (int i = 1; i <= 3; i++) {',
        '    if (i == 2) { /* 去掉 continue 留空 */ }',
        '    else cout << i << " ";',
        '}'
      ],
      steps: [
        { ln: 0, i: '-', tnt: '-', out: '', note: '观察结构：cout 语句位于 else 分支内部。' },
        { ln: 2, i: 1, tnt: '-', out: '1 ', note: 'i=1：if(1==2) 为假，执行 else 分支输出 1。' },
        { ln: 1, i: 2, tnt: '-', out: '1 ', note: 'i=2：进入 if 分支；if 与 else 二选一互斥，不会再进入 else！', skip: [2] },
        { ln: 2, i: 3, tnt: '-', out: '1 3 ', note: 'i=3：执行 else 分支输出 3。去掉 continue 后输出结果仍为 1 3。' }
      ],
      predictQ: '先思考判断：把上面代码里的 continue 去掉后，i == 2 时会进入 else 输出 2 吗？',
      predictOpts: ['会进入 else 输出 2', '不会，进入 if 分支后就不会执行 else 分支'],
      predictAns: 1
    },
    {
      name: '示例③：while 结束标志初值设为 -999 的情况',
      lines: [
        'int x = -999; // 初值与结束标志相同！',
        'int cnt = 0;',
        'while (x != -999) {',
        '    cin >> x;',
        '    cnt++;',
        '}'
      ],
      steps: [
        { ln: 0, i: 'x=-999', tnt: 0, out: '', note: '进入循环前先把 x 初始化成了结束标志 -999。' },
        { ln: 2, i: 'x=-999', tnt: 0, out: '', note: 'while 先判断条件：(-999 != -999) 为假，不能进入循环体！', skip: [3, 4] },
        { ln: 5, i: 'x=-999', tnt: 0, out: 'cnt=0', note: '循环体 1 次都没执行就直接结束，因此初值不能设成结束标志。' }
      ],
      predictQ: '先思考判断：x 初值设为 -999 后，这个 while 循环会执行 cin 读入数据吗？',
      predictOpts: ['会先读入一次再判断', '0 次，第一次判断 while 条件为假就直接跳过循环'],
      predictAns: 1
    }
  ];

  var A3_DRILLS = [
    {
      stem: '反选练习①：关于算术运算与输出，以下哪项表述【最不合适】？',
      opts: ['A. int + double 会自动提升为 double 计算', 'B. cout 输出 bool 默认打印数字 1 或 0', 'C. 10 % 0.5 可以正常算出余数 0'],
      ans: 2,
      why: '判断正确！取模运算符 % 左右两边都不能出现浮点数 0.5，会直接编译报错，所以 C 最不合适。'
    },
    {
      stem: '反选练习②：以下四个标识符中，哪一个【不能】作为 C++ 变量名？',
      opts: ['A. _ans_2', 'B. Double', 'C. my-sum'],
      ans: 2,
      why: '判断正确！my-sum 中间是减号 -，不是下划线 _，不能作为合法变量名。'
    },
    {
      stem: '反选练习③：要让循环恰好执行 n 次（n>0），以下写法【错误】的是？',
      opts: ['A. for(int i=0; i<n; i++)', 'B. for(int i=0; i<=n; i++)', 'C. for(int i=1; i<=n; i++)'],
      ans: 1,
      why: '判断正确！从 i=0 循环到 i<=n 会依次取 0 到 n，一共执行 n+1 次，多执行了 1 次。'
    }
  ];

  var A4_CASES = [
    {
      title: '对比①：取模运算符 % 的操作数类型要求',
      q: '下面左右两段代码，哪一段【不会】发生编译报错？',
      left: ['double a = 10.0, b = 3.0;', 'cout << a % b;'],
      right: ['int a = -10, b = 3;', 'cout << a % b; // 输出 -1'],
      ans: 1,
      why: '左边对 double 浮点数使用 % 取模，会直接编译报错；右边两个操作数都是 int 整数，语法正确且余数与被除数 -10 同号输出 -1。'
    },
    {
      title: '对比②：if 条件中的赋值号 = 与相等比较 ==',
      q: '想在 x 等于 0 时输出 ZERO，哪一段代码写对了？',
      left: ['int x = 5;', 'if (x = 0) cout << "ZERO";'],
      right: ['int x = 5;', 'if (x == 0) cout << "ZERO";'],
      ans: 1,
      why: '左边写了单等号 x = 0，把 0 赋给 x 且条件值变为 0（假）；右边写双等号 x == 0 才是判断相等。'
    },
    {
      title: '对比③：if 条件圆括号后面多写分号 ;',
      q: '当 score = 40（不及格）时，哪一段代码【不会】错误输出 PASS？',
      left: ['int score = 40;', 'if (score >= 60);', '    cout << "PASS";'],
      right: ['int score = 40;', 'if (score >= 60)', '    cout << "PASS";'],
      ans: 1,
      why: '左边 if(score>=60); 末尾多写了分号，使 if 控制了空语句，40 分也会输出 PASS；右边没有多余分号才能正常控制 cout。'
    },
    {
      title: '对比④：switch 多分支语句中的 break',
      q: '当 day = 1 时只想输出 Mon，哪一段代码不会把 Tue 也连带输出？',
      left: ['switch(day) {', '  case 1: cout << "Mon"; break;', '  case 2: cout << "Tue"; break;', '}'],
      right: ['switch(day) {', '  case 1: cout << "Mon";', '  case 2: cout << "Tue";', '}'],
      ans: 0,
      why: '左边每个 case 末尾都写了 break;，输出 Mon 后立即跳出 switch；右边漏写了 break，会继续向下执行输出 MonTue。'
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
          '<span class="tutor-eyebrow">📖 第一步 · 先看概念图解与规则说明（可点播老师语音）</span>' +
          '<button type="button" class="btn sm voice-btn" data-action="play-voice" data-key="' + lab.audioKey + '" data-title="' + esc(lab.title) + '">🔊 听老师讲解本节要点</button>' +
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
        '<div class="teachback-title">🎤 第四步 · 开口复述巩固（能用自己的话讲清楚才算真正掌握）</div>' +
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
            '<button type="button" class="btn" data-action="a1-step" data-val="reset">重置步骤</button>' +
          '</div>' +
          '<div class="callout ok"><b>当前步骤说明：</b>' + esc(st.note) + '</div>' +
        '</div>' +
        '<div>' +
          '<div style="font-weight:800;margin-bottom:6px;">📝 草稿纸变量追踪表（考试时按这样列 3 列逐步算）</div>' +
          '<table class="trace-table">' +
            '<thead><tr><th>步骤</th><th>循环变量</th><th>计数器</th><th>屏幕输出</th></tr></thead>' +
            '<tbody>' + rows + '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>' +
      renderTeachback('a1', '我能不看屏幕清楚讲出：continue 跳过哪几行、与 break 有什么区别、为什么 while 结束标志不能作为变量初值。')
    );
  }

  function renderLabA2() {
    var subs = [
      { id: 'mod', label: '① 负数取模与 % 仅限整数' },
      { id: 'chain', label: '② 连写不等式 3<X<5 求值' },
      { id: 'io', label: '③ scanf 截断 & bool 输出 1/0' },
      { id: 'punct', label: '④ 中文全角标点报错' }
    ];
    var body = '';
    if (state.a2Sub === 'mod') {
      var a = state.a2A, b = state.a2B;
      var rem = a % b;
      var oppRem = (-a) % b;
      body =
        '<div class="stage-grid">' +
          '<div>' +
            '<div style="font-weight:800;margin-bottom:8px;">拖动滑块修改数值，观察余数正负号与左边被除数的关系</div>' +
            '<div class="slider-row"><span>左边被除数 a = <b>' + a + '</b></span><input type="range" min="-99" max="99" value="' + a + '" data-action="a2-a"></div>' +
            '<div class="slider-row"><span>右边除数 b = <b>' + b + '</b></span><input type="range" min="2" max="15" value="' + b + '" data-action="a2-b"></div>' +
            '<div class="btn-row">' +
              '<button type="button" class="btn sm ' + (!state.a2ModFloat ? 'primary' : '') + '" data-action="a2-float" data-val="0">除数用整数 ' + b + '</button>' +
              '<button type="button" class="btn sm ' + (state.a2ModFloat ? 'danger' : '') + '" data-action="a2-float" data-val="1">尝试把除数改成小数 0.5</button>' +
            '</div>' +
          '</div>' +
          '<div>' +
            (state.a2ModFloat
              ? '<div class="code-box"><div class="code-line error-line"><span class="ln">1</span><span>cout &lt;&lt; ' + a + ' % 0.5; // 编译报错！</span></div></div>' +
                '<div class="callout err"><b>编译错误提示：</b><code>%</code> 左右两边都必须是整数！出现 <code>0.5</code> 会直接编译失败。而 <code>' + a + ' + 0.5</code> 会自动提升为浮点数算出 <code>' + (a + 0.5) + '</code>，不会报错。</div>'
              : '<div class="code-box">' +
                  '<div class="code-line ok-line"><span class="ln">1</span><span>(' + a + ') % ' + b + '   ==&gt;  ' + rem + '</span></div>' +
                  '<div class="code-line"><span class="ln">2</span><span>(' + (-a) + ') % ' + b + '  ==&gt;  ' + oppRem + '</span></div>' +
                  '<div class="code-line"><span class="ln">3</span><span>正负对称相加：(' + rem + ') + (' + oppRem + ') = ' + (rem + oppRem) + '</span></div>' +
                '</div>' +
                '<div class="callout ok"><b>运算规则：</b>先按正数求余数，余数的正负号<b>始终与左边被除数 a 相同</b>；一正一负对称取模相加结果为 0。</div>') +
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
            '<div style="font-weight:800;margin-bottom:8px;">拖动 X 的值（例如拖到 15 或 0），观察连写不等式为何结果恒为 1</div>' +
            '<div class="slider-row"><span>当前 X = <b>' + x + '</b></span><input type="range" min="0" max="15" value="' + x + '" data-action="a2-x"></div>' +
            '<div class="callout warn">当前 X = <b>' + x + '</b>（' + (realOk ? '确实在 3 和 5 之间' : '并不在 3 和 5 之间') + '），对比右边错误连写与正确写法的结果：</div>' +
          '</div>' +
          '<div>' +
            '<div class="code-box">' +
              '<div class="code-line error-line"><span class="ln">错</span><span>(3 &lt; ' + x + ') &lt; 5  ==&gt;  ' + s1 + ' &lt; 5  ==&gt;  恒等于 ' + s2 + '！</span></div>' +
              '<div class="code-line ok-line"><span class="ln">对</span><span>3 &lt; ' + x + ' &amp;&amp; ' + x + ' &lt; 5  ==&gt;  正确结果 = ' + realOk + '</span></div>' +
            '</div>' +
            '<div class="callout ok"><b>原理解析：</b>第一步 <code>3 &lt; X</code> 的结果只会是 <code>0</code> 或 <code>1</code>，再拿 0 或 1 与 5 比较永远小于 5。判断区间必须用 <code>&amp;&amp;</code> 拆成两个条件。</div>' +
          '</div>' +
        '</div>';
    } else if (state.a2Sub === 'io') {
      var raw = state.a2Scanf;
      var parsedInt = parseInt(raw, 10);
      body =
        '<div class="stage-grid">' +
          '<div>' +
            '<div style="font-weight:800;margin-bottom:8px;">切换键盘输入的小数，观察 scanf("%d") 遇到小数点停止读取</div>' +
            '<div class="btn-row">' +
              ['3.6', '9.99', '12.8', '-5.9'].map(function (v) {
                return '<button type="button" class="btn sm ' + (raw === v ? 'primary' : '') + '" data-action="a2-scanf" data-val="' + v + '">输入 ' + v + '</button>';
              }).join('') +
            '</div>' +
            '<div class="callout me"><b>同时记住 cout 输出 bool：</b><br><code>bool ok = (-5); cout &lt;&lt; ok;</code><br>非零数值转为 bool 均为真，屏幕默认输出数字 <b><code>1</code></b>，不是单词 <code>true</code>。</div>' +
          '</div>' +
          '<div>' +
            '<div class="code-box">' +
              '<div class="code-line"><span class="ln">1</span><span>键盘输入字符流："' + raw + '"</span></div>' +
              '<div class="code-line active"><span class="ln">2</span><span>scanf("%d", &amp;a); // 读到小数点 . 立即停止！</span></div>' +
              '<div class="code-line ok-line"><span class="ln">3</span><span>变量 a 实际存入 ==&gt; ' + parsedInt + '（直接截断，不四舍五入）</span></div>' +
            '</div>' +
          '</div>' +
        '</div>';
    } else {
      body =
        '<div class="stage-grid">' +
          '<div>' +
            '<div style="font-weight:800;margin-bottom:8px;">对比中文全角分号与英文半角分号</div>' +
            '<div class="btn-row">' +
              '<button type="button" class="btn sm ' + (state.a2CnPunct ? 'danger' : '') + '" data-action="a2-punct" data-val="1">混入中文全角分号 ；</button>' +
              '<button type="button" class="btn sm ' + (!state.a2CnPunct ? 'ok' : '') + '" data-action="a2-punct" data-val="0">使用英文半角分号 ;</button>' +
            '</div>' +
          '</div>' +
          '<div>' +
            '<div class="code-box">' +
              '<div class="code-line ' + (state.a2CnPunct ? 'error-line' : 'ok-line') + '"><span class="ln">1</span><span>int a = 10' + (state.a2CnPunct ? '；  // ← 中文全角分号导致编译报错！' : ';   // ← 英文半角分号正常通过！') + '</span></div>' +
            '</div>' +
            '<div class="callout ' + (state.a2CnPunct ? 'err' : 'ok') + '">' +
              (state.a2CnPunct ? '<b>编译报错：Invalid Character（非法字符）！</b> 选择题考查 Invalid Character 时，通常就是代码中混入了中文全角标点符号。' : '<b>编译正常通过！</b> 写代码时请保持英文半角输入状态。') +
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
      renderTeachback('a2', '我能准确说出 4 条语法要点：% 仅限整数且余数与被除数同号、3<X<5 恒为 1、scanf("%d") 遇小数点截断、中文全角标点会报 Invalid Character。')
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
          '<div style="font-weight:800;margin-bottom:8px;">左侧练习：识别行内单行注释 //，看清实际执行的算式</div>' +
          '<div class="code-box">' +
            '<div class="code-line"><span class="ln">1</span><span>int a = 5, b = 2;</span></div>' +
            '<div class="code-line ' + (rev ? 'active' : '') + '"><span class="ln">2</span><span>cout &lt;&lt; a %' + (rev ? '<span class="comment-eat">// b + 1</span>' : '// b + 1') + '</span></div>' +
            '<div class="code-line ' + (rev ? 'active' : '') + '"><span class="ln">3</span><span>        a * b;</span></div>' +
          '</div>' +
          '<div class="btn-row">' +
            '<button type="button" class="btn primary" data-action="a3-toggle">' + (rev ? '恢复原题排版' : '✏️ 划掉 // 到本行末尾，查看实际代码') + '</button>' +
          '</div>' +
          (rev
            ? '<div class="callout ok"><b>实际算式：</b><code>// b + 1</code> 整段被编译器忽略，上下两行组合成 <code>cout &lt;&lt; a % a * b;</code> → <code>5 % 5 * 2 = 0 * 2 = 0</code>。</div>'
            : '<div class="callout warn">先观察第 2 行百分号后面的 <code>//</code>，心算输出结果是多少，再点击上方按钮核对。</div>') +
        '</div>' +
        '<div>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px;">' +
            '<b>右侧练习：反选题审题圈词练习 (' + (dIdx + 1) + '/3)</b>' +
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
      renderTeachback('a3', '我养成了两个审题习惯：读选择题先圈出“错误/不能/最不合适”，读代码题先用笔划掉 // 到本行末尾。')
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
          '<div class="btn-row"><button type="button" class="btn ' + (picked === 0 ? (item.ans === 0 ? 'ok' : 'danger') : '') + '" style="width:100%;" data-action="a4-pick" data-val="0">选择【左边代码】正确</button></div>' +
        '</div>' +
        '<div>' +
          '<div class="code-box">' +
            item.right.map(function (l, li) {
              var cls = 'code-line';
              if (picked !== undefined) cls += (item.ans === 1 ? ' ok-line' : ' error-line');
              return '<div class="' + cls + '"><span class="ln">右' + (li + 1) + '</span><span>' + esc(l) + '</span></div>';
            }).join('') +
          '</div>' +
          '<div class="btn-row"><button type="button" class="btn ' + (picked === 1 ? (item.ans === 1 ? 'ok' : 'danger') : '') + '" style="width:100%;" data-action="a4-pick" data-val="1">选择【右边代码】正确</button></div>' +
        '</div>' +
      '</div>' +
      (picked !== undefined
        ? '<div class="callout ' + (picked === item.ans ? 'ok' : 'err') + '"><b>' + (picked === item.ans ? '判断正确！' : '注意区分细节：') + '</b> ' + esc(item.why) + '</div>'
        : '') +
      renderTeachback('a4', '4 组易混代码（浮点数取模、if 误写单等号、if 后多写分号、switch 漏写 break）我都能准确分辨并说明原因。')
    );
  }

  function renderLabB1() {
    var fixed = state.b1Fixed;
    var comp = state.b1Compiled;
    return (
      '<div class="stage-grid">' +
        '<div>' +
          '<div style="font-weight:800;margin-bottom:8px;">动手修改：把省略乘号的数学写法改成规范 C++ 乘法</div>' +
          '<div class="code-box">' +
            '<div class="code-line"><span class="ln">1</span><span>int a = 3, b = 4, c = 2, d = 5;</span></div>' +
            '<div class="code-line ' + (comp ? (fixed ? 'ok-line' : 'error-line') : 'active') + '"><span class="ln">2</span><span>int ans = ' + (fixed ? 'a * b + c * d;' : 'ab + cd;') + '</span></div>' +
            '<div class="code-line"><span class="ln">3</span><span>cout &lt;&lt; ans &lt;&lt; endl;</span></div>' +
          '</div>' +
          '<div class="btn-row">' +
            '<button type="button" class="btn ' + (fixed ? 'ok' : 'warn') + '" data-action="b1-fix">' + (fixed ? '✓ 已补齐乘法运算符 *' : '🔧 点击补上乘法运算符 *') + '</button>' +
            '<button type="button" class="btn primary" data-action="b1-compile">▶ 点击本地编译测试</button>' +
          '</div>' +
          (comp
            ? '<div class="callout ' + (fixed ? 'ok' : 'err') + '">' +
                (fixed ? '<b>编译正常通过！</b> 程序计算出 3*4 + 2*5 = <b>22</b>。' : '<b>编译失败（CE = 0分）：</b><code>error: \'ab\' was not declared in this scope</code>（编译器找不到名为 ab 的变量）') +
              '</div>'
            : '') +
        '</div>' +
        '<div>' +
          '<div style="font-weight:800;margin-bottom:8px;">三道数学算式转 C++ 表达式练习</div>' +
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
      renderTeachback('b1', '我记住了 C++ 中字母乘字母、数字乘括号都不能省略 *，写完代码先点本地编译检查。')
    );
  }

  function renderLabB2() {
    var m = state.b2Mode;
    return (
      '<div class="btn-row" style="margin-top:0;margin-bottom:14px;">' +
        '<button type="button" class="btn sm ' + (m === 'bug' ? 'danger' : '') + '" data-action="b2-mode" data-val="bug">❌ 错误写法（在大括号外访问块内变量 b）</button>' +
        '<button type="button" class="btn sm ' + (m === 'inside' ? 'ok' : '') + '" data-action="b2-mode" data-val="inside">✓ 改法①：把 if 判断放进循环大括号内</button>' +
        '<button type="button" class="btn sm ' + (m === 'outside' ? 'ok' : '') + '" data-action="b2-mode" data-val="outside">✓ 改法②：把 int b 定义在循环大括号外</button>' +
      '</div>' +
      '<div class="stage-grid">' +
        '<div>' +
          '<div class="code-box">' +
            '<div class="code-line ok-line"><span class="ln">1</span><span>int cnt = 0; // 计数变量定义在循环外部</span></div>' +
            (m === 'outside' ? '<div class="code-line ok-line"><span class="ln">2</span><span>int b = 0;   // 变量 b 也定义在循环外部</span></div>' : '') +
            '<div class="code-line"><span class="ln">3</span><span>for (int i = 1; i &lt;= n; i++) {</span></div>' +
            '<div class="code-line"><span class="ln">4</span><span>    ' + (m === 'outside' ? 'cin &gt;&gt; b;' : 'int b; cin &gt;&gt; b; // 在大括号内定义局部变量 b') + '</span></div>' +
            (m === 'inside' ? '<div class="code-line ok-line"><span class="ln">5</span><span>    if (b % 10 == 1) cnt++; // 在 b 的作用域内完成判断</span></div>' : '') +
            '<div class="code-line"><span class="ln">6</span><span>} // ← 右大括号结束块内局部变量作用域</span></div>' +
            (m !== 'inside' ? '<div class="code-line ' + (m === 'bug' ? 'error-line' : 'ok-line') + '"><span class="ln">7</span><span>if (b % 10 == 1) cnt++; // 在循环大括号外访问 b</span></div>' : '') +
            '<div class="code-line"><span class="ln">8</span><span>cout &lt;&lt; cnt;</span></div>' +
          '</div>' +
        '</div>' +
        '<div>' +
          '<div class="scope-room">' +
            '<div style="font-size:15px;font-weight:800;color:var(--me-d);margin-bottom:8px;">🏠 for { ... } 循环体作用域内部</div>' +
            '<span class="var-chip">' + (m === 'outside' ? '使用外部定义的 b（合法✓）' : 'int b（仅在此大括号内有效）') + '</span>' +
          '</div>' +
          '<div class="scope-outside">' +
            '<div style="font-size:15px;font-weight:800;color:var(--ink2);margin-bottom:8px;">🌳 右大括号 } 之后的循环外部作用域</div>' +
            (m === 'bug'
              ? '<span class="var-chip ghost">💥 局部变量 b 已超出作用域销毁，此处使用 b 会直接编译报错！</span>'
              : '<span class="var-chip" style="border-color:var(--ok);color:var(--ok);">✓ 变量都在有效作用域内，编译正常通过！</span>') +
          '</div>' +
        '</div>' +
      '</div>' +
      renderTeachback('b2', '我能讲清楚：{ } 内部定义的局部变量出了右大括号就失效，需要在循环外输出的 sum/cnt 必须定义在 { } 外面并赋初值 0。')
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
        '<button type="button" class="btn sm ' + (mode === 'le' ? 'danger' : '') + '" data-action="b3-mode" data-val="le">❌ 易错混用：i=0; i&lt;=n</button>' +
        '<button type="button" class="btn sm ' + (mode === 'lt' ? 'ok' : '') + '" data-action="b3-mode" data-val="lt">✓ 标准写法①：i=0; i&lt;n</button>' +
        '<button type="button" class="btn sm ' + (mode === 'one' ? 'ok' : '') + '" data-action="b3-mode" data-val="one">✓ 标准写法②：i=1; i&lt;=n</button>' +
      '</div>' +
      '<div class="slider-row">' +
        '<span>题目要求恰好执行 n = <b>' + n + ' 次</b></span>' +
        '<input type="range" min="3" max="7" value="' + n + '" data-action="b3-n">' +
      '</div>' +
      '<div class="code-box"><div class="code-line ' + (isBug ? 'error-line' : 'ok-line') + '"><span class="ln">1</span><span>' + esc(headerCode) + '   // 实际会执行 ' + vals.length + ' 次</span></div></div>' +
      '<div class="lantern-row">' +
        vals.map(function (v, idx) {
          var lit = idx < activeCount;
          var extra = lit && idx >= n;
          return '<div class="lantern ' + (extra ? 'extra' : (lit ? 'lit' : '')) + '"><span>i=' + v + '</span><small>第' + (idx + 1) + '次</small></div>';
        }).join('') +
      '</div>' +
      '<div class="btn-row">' +
        '<button type="button" class="btn primary" data-action="b3-step" data-val="next">执行下一次 ▶ (' + activeCount + '/' + vals.length + ')</button>' +
        '<button type="button" class="btn" data-action="b3-step" data-val="all">全部执行完数次数</button>' +
        '<button type="button" class="btn" data-action="b3-step" data-val="reset">重置计数</button>' +
      '</div>' +
      '<div class="callout ' + (isBug ? 'err' : 'ok') + '">' +
        (isBug
          ? '<b>注意：多执行了 1 次！</b> 题目要求执行 ' + n + ' 次，但从 0 循环到 ' + n + ' 一共执行了 <b>' + vals.length + ' 次</b>。'
          : '<b>次数完全正确！</b> 从 ' + vals[0] + ' 循环到 ' + vals[vals.length - 1] + '，恰好执行 <b>' + n + ' 次</b>。') +
      '</div>' +
      renderTeachback('b3', '我掌握了两种标准循环边界：从 0 到 n-1 用 i = 0; i < n，从 1 到 n 用 i = 1; i <= n；写 i = 0; i <= n 会多执行 1 次。')
    );
  }

  function renderLabB4() {
    var has2 = state.b4HasSecondLine;
    var chk = state.b4Checked;
    var wSteps = [
      { ln: 0, n: 10, msg: '初始状态：n = 10。' },
      { ln: 2, n: 7, msg: '第1轮：10 > 3 成立，n 减去 3 变为 7。' },
      { ln: 2, n: 4, msg: '第2轮：7 > 3 成立，n 减去 3 变为 4（注意此时 4 仍然大于 3）。' },
      { ln: 2, n: 1, msg: '第3轮：4 > 3 成立，n 减去 3 变为 1；再判断 1 > 3 为假，结束 while 循环。' },
      { ln: 4, n: 1, msg: '📌 查看循环外最后一行：执行 cout << n;，最终输出 1。' }
    ];
    var ws = wSteps[Math.min(state.b4WhileStep, wSteps.length - 1)];

    return (
      '<div class="stage-grid">' +
        '<div>' +
          '<div style="font-weight:800;margin-bottom:8px;">① 多行输出检查：漏写一行输出会被评测系统判 0 分</div>' +
          '<div class="callout warn" style="margin-top:0;margin-bottom:10px;">题目要求：① 第一行输出总分 <code>sum</code>；② <b>第二行输出 <code>YES</code> 或 <code>NO</code></b>。</div>' +
          '<div class="code-box">' +
            '<div class="code-line"><span class="ln">1</span><span>cout &lt;&lt; sum &lt;&lt; endl;</span></div>' +
            (has2
              ? '<div class="code-line ok-line"><span class="ln">2</span><span>if (sum &gt;= 60) cout &lt;&lt; "YES"; else cout &lt;&lt; "NO";</span></div>'
              : '<div class="code-line error-line"><span class="ln">2</span><span>// 只输出了第一行总分，漏写了第二行输出！</span></div>') +
          '</div>' +
          '<div class="btn-row">' +
            '<button type="button" class="btn ' + (has2 ? 'ok' : 'warn') + '" data-action="b4-toggle2">' + (has2 ? '✓ 已补齐第2行输出' : '🔧 补上第2行 YES/NO 输出') + '</button>' +
            '<button type="button" class="btn primary" data-action="b4-judge">▶ 提交自动评测核对</button>' +
          '</div>' +
          (chk
            ? '<div class="callout ' + (has2 ? 'ok' : 'err') + '">' +
                (has2 ? '<b>评测通过（25/25分）！</b> 输出共 2 行，与标准输出逐行一致。' : '<b>答案错误（0/25分）！</b> 标准输出有 2 行，程序只输出了 1 行，自动评测按不匹配判 0 分。') +
              '</div>'
            : '') +
        '</div>' +
        '<div>' +
          '<div style="font-weight:800;margin-bottom:8px;">② 循环结束值追踪：一直推算到代码最后一行</div>' +
          '<div class="code-box">' +
            ['int n = 10;', 'while (n > 3) {', '    n -= 3;', '}', 'cout << n; // ← 注意循环外的最后一行输出'].map(function (l, i) {
              return '<div class="code-line ' + (ws.ln === i ? 'active' : '') + '"><span class="ln">' + (i + 1) + '</span><span>' + esc(l) + '</span></div>';
            }).join('') +
          '</div>' +
          '<div class="btn-row">' +
            '<button type="button" class="btn primary" data-action="b4-wstep">单步追踪下一步 ▶ (当前 n=' + ws.n + ')</button>' +
          '</div>' +
          '<div class="callout ok">' + esc(ws.msg) + '</div>' +
        '</div>' +
      '</div>' +
      renderTeachback('b4', '我记住了审题先标出有几行输出、交卷前逐行核对，做代码阅读题一直追踪到最后一行语句。')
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
            '<span class="pill ok">双人学习记录独立保存</span>' +
          '</div>' +
          '<h1>' + esc(meta.name) + ' · C++ 重点概念图解与互动练习</h1>' +
          '<p>' + esc(meta.baseline) + '</p>' +
        '</div>' +
        '<div class="hero-side">' +
          '<a class="twin-bridge" href="../gesp-mock/index.html?who=' + WHO + '">前往「历年真题模拟测试」练习 →</a>' +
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
                  (done ? '<span class="pill ok" style="padding:1px 8px;">已完成</span>' : '') +
                '</div>' +
                '<div class="lab-pick-sub" style="margin-top:4px;">' + esc(l.sub) + '</div>' +
              '</div>' +
            '</button>'
          );
        }).join('') +
      '</div>' +

      '<div class="card">' +
        renderTutorRibbon(curLab) +
        '<div style="font-weight:800;font-size:17px;color:var(--me-d);margin-bottom:12px;">🔬 第三步 · 动手操作互动演示</div>' +
        stageBody +
      '</div>'
    );
  }

  /* ==================== 7. Tab 2: 6类考点背记卡（分类整理 + 分三步默记 + 循环抽背 + 易混概念辨析） ==================== */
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
          '<div style="font-size:14.5px;color:var(--warn);margin-bottom:8px;"><b>⚠️ 易错提醒：</b>' + esc(card.painPoint) + '</div>' +
          '<div class="mem-mnemonic">🧠 ' + esc(card.mnemonic) + '</div>' +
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
            '<button type="button" class="btn sm ' + (st === 'mastered' ? 'ok' : '') + '" data-action="mark-card" data-cid="' + card.id + '" data-st="mastered">' + (st === 'mastered' ? '✓ 已掌握' : '已熟记掌握 ✓') + '</button>' +
            '<button type="button" class="btn sm ' + (st === 'shaky' ? 'warn' : '') + '" data-action="mark-card" data-cid="' + card.id + '" data-st="shaky">还需巩固 ↻</button>' +
            '<button type="button" class="btn sm" data-action="jump-seg-from-card" data-seg="' + card.segIds[0] + '">练习第' + card.segIds[0] + '段题 →</button>' +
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
            '<span class="pill ok">已掌握 ' + masteredCount + ' / 24 张</span>' +
            (shakyCount > 0 ? '<span class="pill warn">待巩固 ' + shakyCount + ' 张</span>' : '') +
            '<span class="pill">分类梳理 → 分三步默记 → 正误对比辨析</span>' +
          '</div>' +
          '<h1>GESP C++ 一级 · 6类核心考点背记卡</h1>' +
          '<p>把一级常考的计算机基础、数据类型与 ASCII 码、输入输出格式控制符、算术与取模规则、关系与逻辑运算、分支循环作用域整理为 <b>6 类共 24 张背记卡</b>，配合<b>分三步默记与易混概念辨析</b>扎实掌握。</p>' +
        '</div>' +
        '<div class="hero-side">' +
          '<div class="btn-row" style="margin-top:0;">' +
            '<button type="button" class="btn sm ' + (state.memMode === 'drawers' ? 'primary' : '') + '" data-action="mem-mode" data-val="drawers">📂 6类考点背记卡</button>' +
            '<button type="button" class="btn sm ' + (state.memMode === 'queue' ? 'primary' : '') + '" data-action="mem-mode" data-val="queue">🔥 循环默背自测</button>' +
            '<button type="button" class="btn sm ' + (state.memMode === 'twins' ? 'primary' : '') + '" data-action="mem-mode" data-val="twins">⚡ 12组易混辨析</button>' +
          '</div>' +
        '</div>' +
      '</section>';

    if (state.memMode === 'queue') {
      if (!state.leitnerQueue.length) {
        return topHero +
          '<div class="card" style="text-align:center;padding:36px 24px;">' +
            '<h2>🎉 本轮默背队列已全部通过！</h2>' +
            '<p style="color:var(--ink2);margin:10px 0 18px;">刚才标记“还需巩固”的卡片也已完成复测。</p>' +
            '<div class="btn-row" style="justify-content:center;">' +
              '<button type="button" class="btn primary" data-action="restart-queue" data-shaky="0">重新默背全部 24 张卡</button>' +
              '<button type="button" class="btn" data-action="mem-mode" data-val="twins">去做 12 组易混概念辨析 →</button>' +
            '</div>' +
          '</div>';
      }
      var curCid = state.leitnerQueue[0];
      var qCard = MEM.MEMORY_CARDS.find(function (c) { return c.id === curCid; }) || MEM.MEMORY_CARDS[0];
      return topHero +
        '<div class="card">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">' +
            '<span class="pill warn">队列剩余 ' + state.leitnerQueue.length + ' 张 · 未记熟的卡片会自动排到 3 张之后再次练习</span>' +
            '<button type="button" class="btn sm" data-action="restart-queue" data-shaky="1">只测未掌握的卡</button>' +
          '</div>' +
          '<h2 style="margin-bottom:8px;">' + esc(qCard.title) + '</h2>' +
          '<div class="callout warn" style="margin-top:0;"><b>先独立回想核心规则与关键数值：</b>（' + esc(qCard.painPoint) + '）</div>' +
          '<ul class="mem-facts" style="margin:16px 0;">' +
            qCard.facts.map(function (f, li) {
              return '<li>' + formatClozeText(f, qCard.id, li, state.leitnerShowAll ? 0 : 3) + '</li>';
            }).join('') +
          '</ul>' +
          (state.leitnerShowAll
            ? '<div class="mem-mnemonic" style="margin-bottom:12px;">🧠 ' + esc(qCard.mnemonic) + '</div>' +
              '<div class="twin-trap" style="margin-bottom:14px;"><div class="twin-bad">' + esc(qCard.twin.bad) + '</div><div class="twin-good">' + esc(qCard.twin.good) + '</div></div>' +
              '<div class="btn-row">' +
                '<button type="button" class="btn ok" data-action="queue-verdict" data-ok="1">✓ 全部答对，移出队列</button>' +
                '<button type="button" class="btn warn" data-action="queue-verdict" data-ok="0">↻ 刚才有遗漏，排到 3 张后再测一次</button>' +
              '</div>'
            : '<div class="btn-row">' +
                '<button type="button" class="btn primary" data-action="queue-reveal">我已默背一遍 → 显示答案核对</button>' +
              '</div>') +
        '</div>';
    }

    if (state.memMode === 'twins') {
      var twinRight = MEM.TWIN_DRILLS.filter(function (t) { return state.twinAnswers[t.id] === t.ans; }).length;
      return topHero +
        '<div class="card">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:16px;">' +
            '<h2>⚡ 12 组高频易混概念辨析练习</h2>' +
            '<span class="pill ok">当前答对 ' + twinRight + ' / ' + MEM.TWIN_DRILLS.length + '</span>' +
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
                  (p !== undefined ? '<div style="margin-top:8px;font-size:15px;font-weight:700;color:' + (p === t.ans ? 'var(--ok)' : 'var(--err)') + ';">' + (p === t.ans ? '✓ 回答正确！' : '✗ 注意区分：') + ' ' + esc(t.why) + '</div>' : '') +
                '</div>'
              );
            }).join('') +
          '</div>' +
        '</div>';
    }

    // Default: 6 Categories view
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
              '<small>' + esc(d.segHint) + ' · 已掌握 ' + dm + '/' + dc.length + '</small>' +
            '</button>'
          );
        }).join('') +
      '</div>' +

      '<div class="tutor-ribbon">' +
        '<div class="tutor-head">' +
          '<span class="tutor-eyebrow">🧭 ' + esc(curDrawer.num + ' · ' + curDrawer.tipTitle) + '</span>' +
          '<button type="button" class="btn sm voice-btn" data-action="play-voice" data-key="' + curDrawer.audioKey + '" data-title="' + esc(curDrawer.num + ' · ' + curDrawer.title) + '">🔊 听老师梳理本类考点</button>' +
        '</div>' +
        '<div class="metaphor-box">' + esc(curDrawer.tipBody) + '</div>' +
      '</div>' +

      '<div class="cloze-toolbar">' +
        '<span style="font-weight:800;font-size:15.5px;">分三步默记（点击虚线框可逐个核对）：</span>' +
        '<div class="cloze-modes">' +
          [
            { lv: 0, label: '0 看完整内容' },
            { lv: 1, label: '① 空出关键词' },
            { lv: 2, label: '② 只看开头提示' },
            { lv: 3, label: '③ 独立默背' }
          ].map(function (m) {
            return '<button type="button" class="btn sm ' + (state.clozeLevel === m.lv ? 'primary' : '') + '" data-action="set-cloze" data-lv="' + m.lv + '">' + esc(m.label) + '</button>';
          }).join('') +
        '</div>' +
      '</div>' +

      '<div class="mem-cards-grid">' +
        dCards.map(function (c) { return renderMemoryCard(c, state.clozeLevel); }).join('') +
      '</div>';
  }

  /* ==================== 8. Tab 3: 8段分类题库（段前导学 → 首轮练习 → 错题复述 → 乱序巩固） ==================== */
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
        // 重做时打乱 ABCD 选项顺序，避免记住答案位置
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
          '<span class="pill">' + esc(seg.dayLabel + ' · 做题前先复习本段核心规则') + '</span>' +
        '</div>' +

        '<div class="tutor-ribbon">' +
          '<div class="tutor-head">' +
            '<span class="tutor-eyebrow">📖 ' + esc(seg.miniTitle) + '</span>' +
            '<button type="button" class="btn sm voice-btn" data-action="play-voice" data-key="' + seg.audioKey + '" data-title="' + esc(seg.title) + '">🔊 听老师讲解本段重点</button>' +
          '</div>' +
          '<div class="tutor-grid">' +
            '<div class="svg-stage">' + svgHtml + '</div>' +
            '<div class="metaphor-box">' + esc(seg.miniTalk) + '</div>' +
          '</div>' +
        '</div>' +

        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">' +
          '<h2 style="font-size:19px;">🧠 本段配套考点背记卡复习</h2>' +
          '<div class="pill-row">' +
            '<button type="button" class="btn sm ' + (state.warmupCloze === 0 ? 'primary' : '') + '" data-action="warmup-cloze" data-lv="0">0 看完整内容</button>' +
            '<button type="button" class="btn sm ' + (state.warmupCloze === 1 ? 'primary' : '') + '" data-action="warmup-cloze" data-lv="1">① 空出关键词</button>' +
            '<button type="button" class="btn sm ' + (state.warmupCloze === 3 ? 'primary' : '') + '" data-action="warmup-cloze" data-lv="3">③ 独立默背</button>' +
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
          '<button type="button" class="btn" data-action="back-bank">稍后练习</button>' +
          '<button type="button" class="btn primary" data-action="start-seg" data-seg="' + seg.id + '" data-mode="first">复习完成 → 开始本段 10 题首练 ▶</button>' +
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
          '<span>' + esc(seg.title) + ' · ' + (state.quizMode === 'first' ? '步骤① 首轮练习' : '步骤③ 选项乱序再测') + '</span>' +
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
                ? '<div class="callout warn" style="margin-top:0;"><b>💡 解题提示：</b>' + fmtInline(q.hint) + '</div>'
                : '<button type="button" class="btn sm warn" data-action="show-quiz-hint">💡 需要提示？点击查看解题提示</button>') +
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
              '<b>' + (isRight ? (state.quizHintShown ? '✓ 看提示后答对了（已加入待巩固错题组，稍后独立讲一遍更扎实）' : '✓ 独立一次答对！') : '✗ 这题答错了（已自动收入本段错题订正列表）') + '</b>' +
            '</div>' +
            '<div class="deep-explain-panel">' +
              '<div class="deep-explain-row hook">' +
                '<b>🧠 核心考点小结：</b>' + fmtInline(q.hook) +
              '</div>' +
              '<div class="deep-explain-row kid">' +
                ((!isRight || state.quizKidOpen)
                  ? '<b>📖 分步详细解析：</b><div style="margin-top:6px;white-space:pre-line;">' + fmtInline(q.kidExplain) + '</div>'
                  : '<button type="button" class="btn sm" data-action="open-quiz-kid">📖 查看分步详细解析</button>') +
              '</div>' +
              (q.variant
                ? '<div class="deep-explain-row variant">' +
                    '<div><b>🎯 同类变式追问（巩固检验）：</b>' + fmtInline(q.variant.q) + '</div>' +
                    (state.quizVariantOpen
                      ? '<div style="margin-top:6px;font-weight:700;color:var(--ok);">参考答案：' + fmtInline(q.variant.a) + '</div>'
                      : '<button type="button" class="btn sm" style="margin-top:8px;" data-action="open-quiz-variant">先想出答案 → 点击核对</button>') +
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
          '<div class="callout ok" style="margin-top:0;">🎉 本段首练全部独立一次做对，没有错题！</div>' +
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
          '<span>步骤② 错题开口复述订正（第 ' + (idx + 1) + ' / ' + qs.length + ' 道待巩固题）</span>' +
          '<span class="pill warn">复习考点与提示 → 开口讲清原理 → 完成同类追问</span>' +
        '</div>' +
        '<div class="q-stem">' + q.id + '. ' + fmtInline(q.stem) + '</div>' +
        (q.code
          ? '<div class="code-box" style="margin-bottom:14px;">' +
              q.code.split('\n').map(function (l, i) { return '<div class="code-line"><span class="ln">' + (i + 1) + '</span><span>' + esc(l) + '</span></div>'; }).join('') +
            '</div>'
          : '') +
        '<div class="callout me"><b>🧠 先复习本道题的考点小结：</b>' + fmtInline(q.hook) + '</div>' +
        '<div class="callout warn"><b>💡 解题提示：</b>' + fmtInline(q.hint) + '</div>' +
        (showFull
          ? '<div class="callout ok">' +
              '<b>标准答案：' + ['A', 'B', 'C', 'D'][q.ans] + '. ' + fmtInline(q.opts[q.ans]) + '</b>' +
              '<div style="margin-top:8px;white-space:pre-line;">' + fmtInline(q.kidExplain) + '</div>' +
            '</div>' +
            (q.variant
              ? '<div class="callout warn">' +
                  '<div><b>🎯 同类变式追问：</b>' + fmtInline(q.variant.q) + '</div>' +
                  (state.explainVariantOpen
                    ? '<div style="margin-top:6px;font-weight:700;color:var(--ok);">答案：' + fmtInline(q.variant.a) + '</div>'
                    : '<button type="button" class="btn sm" style="margin-top:8px;" data-action="open-explain-variant">点击核对追问答案</button>') +
                '</div>'
              : '')
          : '<div class="btn-row">' +
              '<button type="button" class="btn primary" data-action="explain-unlock" data-qid="' + q.id + '">🎤 我已开口把原理讲清楚 → 查看完整解析</button>' +
            '</div>') +
        '<div class="btn-row">' +
          (idx > 0 ? '<button type="button" class="btn" data-action="explain-nav" data-val="-1">◀ 上一道</button>' : '') +
          (idx + 1 < qs.length
            ? '<button type="button" class="btn primary" data-action="explain-nav" data-val="1">下一道待讲错题 ▶</button>'
            : '<button type="button" class="btn ok" data-action="start-seg" data-seg="' + state.activeSeg + '" data-mode="retest">全部订正完成 → 开始步骤③ 选项乱序再测 ▶</button>') +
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
          '<h2>📋 全部 80 题考点小结与详细解析清单</h2>' +
          '<div class="btn-row" style="margin-top:0;">' +
            '<button type="button" class="btn sm" data-action="copy-bank">复制本段 10 题与解析</button>' +
            '<button type="button" class="btn sm primary" data-action="back-bank">返回 8 段题库</button>' +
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
                '<div style="font-size:15px;color:var(--ink2);margin-top:4px;">解析：' + fmtInline(q.kidExplain) + '</div>' +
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
              (isFocus ? '<span class="pill err">本阶段重点巩固</span>' : '') +
            '</div>' +
            '<div class="seg-title">' + esc(seg.title) + '</div>' +
            '<p class="seg-desc">' + esc(seg.desc) + '</p>' +
          '</div>' +
          '<div>' +
            '<div class="pill-row" style="margin-bottom:10px;">' +
              (hasFirst ? '<span class="pill">首练 ' + firstPct + '%</span>' : '<span class="pill neutral">待首练</span>') +
              (hasFirst && wrongCount > 0 ? '<span class="pill warn">错题复述 ' + expCount + '/' + wrongCount + '</span>' : '') +
              (hasRetest ? '<span class="pill ok">乱序再测 ' + retestPct + '%</span>' : '') +
            '</div>' +
            '<div class="btn-row" style="margin-top:0;">' +
              '<button type="button" class="btn sm" style="width:100%;" data-action="open-warmup" data-seg="' + seg.id + '">📖 先看本段重点导学与背记卡</button>' +
              '<button type="button" class="btn sm primary" style="flex:1;" data-action="start-seg" data-seg="' + seg.id + '" data-mode="first">' + (hasFirst ? '重做首练' : '① 首练10题') + '</button>' +
              (hasFirst && wrongCount > 0 ? '<button type="button" class="btn sm warn" data-action="start-explain" data-seg="' + seg.id + '">② 讲错题</button>' : '') +
              (hasFirst && wrongCount > 0 ? '<button type="button" class="btn sm ok" data-action="start-seg" data-seg="' + seg.id + '" data-mode="retest">③ 乱序再测</button>' : '') +
            '</div>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    return (
      '<section class="card hero-card">' +
        '<div class="hero-copy">' +
          '<div class="pill-row" style="margin-bottom:8px;">' +
            '<span class="pill">80 道典型练习题 × 考点小结 + 分步解析 + 变式追问</span>' +
            '<span class="pill ok">再测自动打乱 ABCD 选项防记位置</span>' +
          '</div>' +
          '<h1>GESP C++ 一级 · 八段 80 题分类题库</h1>' +
          '<p>每段 10 题（约 12 分钟）：先看<b>本段重点导学与背记卡</b> → <b>① 首轮练习</b>（含提示线索、考点小结与分步解析）→ <b>② 错题开口讲清原理</b> → <b>③ 选项乱序再测</b>。</p>' +
        '</div>' +
        '<div class="hero-side">' +
          '<button type="button" class="btn sm" data-action="open-preview">📋 查看全部 80 题与解析清单</button>' +
        '</div>' +
      '</section>' +
      '<div class="seg-grid">' + segCards + '</div>'
    );
  }

  /* ==================== 9. Tab 4: 学习日历（含预留补漏空位）与报名前达标评估 ==================== */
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
    var verdictText = '进度积累中：按下方日历每天完成 1 段“导学复习→首练→错题复述→乱序再测”，12月12–13日前往《历年真题模拟测试》闭卷完成首套官方真题，检验是否达到 68 分参考线。';
    if (doneSegs >= 6 && avgRetest !== null && avgRetest >= 85 && labsDone >= 3) {
      verdictCls = 'ok';
      verdictText = '达标提示：8段分类题乱序再测正确率已稳定在 85%+！若 12月12–13日《历年真题模拟测试》闭卷成绩超过 68 分参考线，即可在 12月16日截止前放心报考。';
    } else if (doneSegs >= 4 && avgRetest !== null && avgRetest < 70) {
      verdictCls = 'err';
      verdictText = '巩固提醒：错题复述后乱序再测仍低于 70%，说明部分基础语法还不熟练。建议先把 6 类核心考点背记卡记牢，扎实打好基础再决定报考。';
    }

    var rowsHtml = BANK.SEGMENTS.map(function (seg) {
      var r = profile.segResults[seg.id];
      var fStr = r ? (r.firstScore + '/' + r.firstTotal + ' (' + Math.round((r.firstScore / r.firstTotal) * 100) + '%)') : '未开始';
      var eStr = r ? (r.wrongIds.length === 0 ? '一次全对' : ((r.explainedIds || []).length + '/' + r.wrongIds.length)) : '-';
      var reStr = (r && typeof r.retestScore === 'number')
        ? (r.retestScore + '/' + r.retestTotal + ' (' + Math.round((r.retestScore / r.retestTotal) * 100) + '%)')
        : (r && r.wrongIds.length === 0 ? '100%' : '待乱序再测');
      return '<tr><td>' + esc(seg.title) + '</td><td>' + fStr + '</td><td>' + eStr + '</td><td>' + reStr + '</td></tr>';
    }).join('');

    var plan = window.V2_DAILY_PLAN;
    var _dNow = new Date();
    var todayIso = _dNow.getFullYear() + '-' + String(_dNow.getMonth() + 1).padStart(2, '0') + '-' + String(_dNow.getDate()).padStart(2, '0');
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
          '<h1>' + esc(meta.name) + ' · 学习进度评估与练习日历</h1>' +
          '<p>通过「首轮练习 → 错题开口复述 → 选项乱序再测」的正确率对比，客观检验知识点是否真正掌握。</p>' +
        '</div>' +
        '<div class="hero-side">' +
          '<div class="btn-row" style="margin-top:0;">' +
            '<button type="button" class="btn sm primary" data-action="copy-report">📋 复制学习进度小结</button>' +
            '<button type="button" class="btn sm" data-action="reset-profile">重置当前档案进度</button>' +
          '</div>' +
        '</div>' +
      '</section>' +

      '<div class="callout ' + verdictCls + '" style="margin-top:0;margin-bottom:20px;">' +
        '<b>🎯 阶段评估参考：</b>' + esc(verdictText) +
      '</div>' +

      '<div class="kpi-grid">' +
        '<div class="kpi-card"><div class="kpi-label">重点概念图解完成</div><div class="kpi-val">' + labsDone + ' / 4</div><div class="kpi-sub">图解 + 演示 + 复述</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">考点背记卡已掌握</div><div class="kpi-val">' + masteredCards + ' / 24</div><div class="kpi-sub">6 类核心考点背记卡</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">首练平均正确率</div><div class="kpi-val">' + (avgFirst !== null ? avgFirst + '%' : '--') + '</div><div class="kpi-sub">已完成 ' + doneSegs + '/8 段</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">乱序再测正确率</div><div class="kpi-val" style="color:var(--ok);">' + (avgRetest !== null ? avgRetest + '%' : '--') + '</div><div class="kpi-sub">' + (lift !== null ? (lift >= 0 ? '较首练提升 +' + lift + '%' : '波动 ' + lift + '%') : '验证掌握程度') + '</div></div>' +
      '</div>' +

      '<div class="card">' +
        '<h2 style="margin-bottom:10px;">📊 8 段分类题库「首练 → 错题复述 → 乱序再测」记录表</h2>' +
        '<table class="trace-table">' +
          '<thead><tr><th>题库段落</th><th>① 首练成绩</th><th>② 错题复述</th><th>③ 乱序再测</th></tr></thead>' +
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
      try { localStorage.setItem(THEME_KEY, currentTheme); } catch (e) { void e; /* expected fallback */ }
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
      try { sessionStorage.setItem(PARENT_TOGGLE_KEY, parentTestToggle ? '1' : '0'); } catch (e) { void e; /* expected fallback */ }
      MODE = computeMode();
      profile = loadProfile(WHO);
      render();
      showToast(MODE === 'test' ? '已切换至家长测试模式（不计正式记录）' : '已切回孩子正式学习记录模式');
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
      // 如果看了分步提示才选对，初做时也同步加入错题解释列表巩固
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
        lines.push('解析：' + q.kidExplain + '\n');
      });
      copyText(lines.join('\n'), '已复制本段 10 题与详细解析！');
    } else if (act === 'copy-report') {
      var childLabs = MEM.CHILD_LAB_META[WHO].labs;
      var lDone = childLabs.filter(function (l) { return profile.labsDone && profile.labsDone[l.id]; }).length;
      var mDone = Object.keys(profile.cardsStatus || {}).filter(function (k) { return profile.cardsStatus[k] === 'mastered'; }).length;
      var rep = [
        '【GESP C++ 一级 · 核心考点与八段分类练习进度 · ' + MEM.CHILD_LAB_META[WHO].name + '】',
        '日期：' + new Date().toISOString().slice(0, 10) + '（模式：' + MODE + '）',
        '重点概念图解完成：' + lDone + '/4 ｜ 考点背记卡已掌握：' + mDone + '/24',
        '8段题库进度：'
      ];
      BANK.SEGMENTS.forEach(function (s) {
        var r = profile.segResults[s.id];
        if (r) {
          rep.push('- ' + s.title + '：首练 ' + r.firstScore + '/' + r.firstTotal + '，错题复述 ' + (r.explainedIds || []).length + '/' + r.wrongIds.length + '，乱序再测 ' + (typeof r.retestScore === 'number' ? (r.retestScore + '/' + r.retestTotal) : '待测') + '，待巩固题号：[' + r.wrongIds.join(',') + ']');
        }
      });
      copyText(rep.join('\n'), '已复制学习进度小结！');
    } else if (act === 'reset-profile') {
      profile = defaultProfile(WHO);
      saveProfile();
      playTone('tap');
      showToast('已重置当前档案进度');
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
