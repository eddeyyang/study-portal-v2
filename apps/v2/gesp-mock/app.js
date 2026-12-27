/* GESP C++ 一级 · 官方真题模拟考与自动批改主引擎（StudyPortal-V2）
   职责：
   1. 双孩物理硬隔离（kenton 青蓝 / eddey 珊瑚橙）+ 正式/家长测试隔离存储（sp2.gesp-mock:<who>:<formal|test>）
   2. 模拟考大厅 4 大板块：断点续考横幅、3 套官方真卷（120/60分计时机考 + 逐题自测即批）、错题专项重练（连续2次独立答对后移出）& 2页PDF图解、历史成绩档案（完整回看成绩单与当时提交的 C++ 源代码）
   3. 机考与自测工作台：单选排除干扰项、判断大双键、编程 Tab 4空格缩进、实时防抖自动保存、GespCppJudge 即时运行与10测试点批改
   4. 自动批改成绩单、<=4列薄弱考点表、V2Records 云端队列上报、一键发给爸爸、Markdown/JSON 导入导出 */
(function () {
  'use strict';

  /* ================= 1. 身份路由、测试开关与物理隔离存储 ================= */
  var QS = new URLSearchParams(location.search);
  var rawWhoParam = String(QS.get('who') || QS.get('child') || '').toLowerCase();
  var hasInitialWho = (rawWhoParam === 'kenton' || rawWhoParam === 'eddey');
  var WHO = hasInitialWho ? rawWhoParam : 'kenton';

  var isTestParam = (
    QS.get('test') === '1' ||
    QS.get('test') === 'true' ||
    QS.get('mode') === 'test' ||
    QS.get('parentTest') === '1'
  );
  var PARENT_TOGGLE_KEY = 'sp2.gesp-mock:parentTestToggle';
  var parentTestToggle = false;
  try {
    parentTestToggle = sessionStorage.getItem(PARENT_TOGGLE_KEY) === '1';
  } catch (e) { void e; /* expected fallback */ }

  function computeMode() {
    return (location.hostname === 'eddeyyang.github.io' && !isTestParam && !parentTestToggle)
      ? 'formal'
      : 'test';
  }

  var MODE = computeMode();

  var CHILD_META = {
    kenton: {
      id: 'kenton',
      short: '哥',
      label: '哥哥 · Kenton',
      call: '哥哥',
      desc: '青蓝专场 · 独立记录哥哥的历次真题成绩、C++ 代码与待巩固错题本'
    },
    eddey: {
      id: 'eddey',
      short: '弟',
      label: '弟弟 · Eddey',
      call: '弟弟',
      desc: '珊瑚橙专场 · 独立记录弟弟的历次真题成绩、C++ 代码与待巩固错题本'
    }
  };

  function getStorageKey() {
    return 'sp2.gesp-mock:' + WHO + ':' + MODE;
  }

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function makeUid() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9);
  }

  function nowIso() {
    return new Date().toISOString();
  }

  function formatDateTime(iso) {
    if (!iso) return '刚刚';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso);
    var p = function (n) { return String(n).padStart(2, '0'); };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  function formatDuration(sec) {
    var s = Math.max(0, Math.round(Number(sec) || 0));
    var m = Math.floor(s / 60);
    var r = s % 60;
    if (m >= 60) {
      var h = Math.floor(m / 60);
      var rm = m % 60;
      return h + '小时' + (rm > 0 ? rm + '分' : '') + (r > 0 ? r + '秒' : '');
    }
    return m > 0 ? (m + '分' + String(r).padStart(2, '0') + '秒') : (r + '秒');
  }

  function formatClock(sec) {
    var s = Math.max(0, Math.floor(Number(sec) || 0));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
  }

  function truncStr(str, maxLen) {
    var s = String(str == null ? '' : str);
    var limit = maxLen || 220;
    return s.length > limit ? (s.slice(0, limit) + '…') : s;
  }

  function freshState() {
    return {
      v: 1,
      who: WHO,
      mode: MODE,
      createdAt: nowIso(),
      updatedAt: nowIso(),
      durationPref: {},   // { paperId: 120 | 60 }
      activeSession: null,
      wrongBook: {},      // { qid: { qid, paperId, paperTitle, type, tag, label, streak, graduated, wrongTimes, lastResult, updatedAt } }
      history: []         // 按时间倒序存储完整成绩单与 C++ 源代码
    };
  }

  function loadState() {
    var key = getStorageKey();
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return freshState();
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return freshState();
      if (parsed.who && parsed.who !== WHO) return freshState();
      if (parsed.mode && parsed.mode !== MODE) return freshState();
      var base = freshState();
      base.createdAt = parsed.createdAt || base.createdAt;
      base.updatedAt = parsed.updatedAt || base.updatedAt;
      base.durationPref = (parsed.durationPref && typeof parsed.durationPref === 'object') ? parsed.durationPref : {};
      base.activeSession = (parsed.activeSession && typeof parsed.activeSession === 'object') ? parsed.activeSession : null;
      base.wrongBook = (parsed.wrongBook && typeof parsed.wrongBook === 'object') ? parsed.wrongBook : {};
      base.history = Array.isArray(parsed.history) ? parsed.history : [];
      return base;
    } catch (e) {
      return freshState();
    }
  }

  var state = loadState();
  var codeSaveTimer = 0;

  function saveState() {
    state.who = WHO;
    state.mode = MODE;
    state.updatedAt = nowIso();
    try {
      localStorage.setItem(getStorageKey(), JSON.stringify(state));
    } catch (e) { void e; /* expected fallback */ }
  }

  /* ================= 2. 题库索引与标准化 ================= */
  var paperList = [];
  var paperMap = {};
  var questionCatalog = {}; // qid -> { paper, q, globalNo, sectionLabel }

  function initPaperCatalog() {
    var raw = Array.isArray(window.GESP_MOCK_PAPERS) ? window.GESP_MOCK_PAPERS : [];
    paperList = raw.slice().sort(function (a, b) {
      return (Number(a.recommendOrder) || 99) - (Number(b.recommendOrder) || 99);
    });
    paperMap = {};
    questionCatalog = {};

    paperList.forEach(function (p) {
      var all = [];
      var singles = Array.isArray(p.singles) ? p.singles : [];
      var judges = Array.isArray(p.judges) ? p.judges : [];
      var codings = Array.isArray(p.codings) ? p.codings : [];

      singles.forEach(function (q, idx) {
        var norm = Object.assign({}, q, {
          type: 'single',
          score: Number(q.score) || 2,
          globalNo: idx + 1,
          shortLabel: '单选 ' + (q.index || (idx + 1)),
          paperId: p.id,
          paperTitle: p.title
        });
        all.push(norm);
        questionCatalog[norm.id] = norm;
      });

      judges.forEach(function (q, idx) {
        var gNo = singles.length + idx + 1;
        var norm = Object.assign({}, q, {
          type: 'judge',
          score: Number(q.score) || 2,
          globalNo: gNo,
          shortLabel: '判断 ' + (q.index || (idx + 1)),
          paperId: p.id,
          paperTitle: p.title
        });
        all.push(norm);
        questionCatalog[norm.id] = norm;
      });

      codings.forEach(function (q, idx) {
        var gNo = singles.length + judges.length + idx + 1;
        var norm = Object.assign({}, q, {
          type: 'coding',
          score: Number(q.score) || 25,
          globalNo: gNo,
          shortLabel: '编程 ' + (q.index || (idx + 1)) + (q.title ? ' · ' + q.title : ''),
          paperId: p.id,
          paperTitle: p.title
        });
        all.push(norm);
        questionCatalog[norm.id] = norm;
      });

      paperMap[p.id] = Object.assign({}, p, { allQuestions: all });
    });
  }

  function resolveSessionQuestions(session) {
    if (!session || !Array.isArray(session.questionRefs)) return [];
    var list = [];
    session.questionRefs.forEach(function (ref, i) {
      var qid = typeof ref === 'string' ? ref : (ref && ref.qid);
      var q = questionCatalog[qid];
      if (q) {
        list.push(Object.assign({}, q, { sessionNo: i + 1 }));
      }
    });
    return list;
  }

  function defaultStarterCode(q) {
    if (q && typeof q.starterCode === 'string' && q.starterCode.trim()) {
      return q.starterCode;
    }
    return '#include <iostream>\nusing namespace std;\n\nint main() {\n    // 在这里编写你的 C++ 代码\n    \n    return 0;\n}\n';
  }

  function isUntouchedCode(q, code) {
    var c = String(code == null ? '' : code).replace(/\s+/g, '');
    if (!c) return true;
    var st = defaultStarterCode(q).replace(/\s+/g, '');
    return c === st;
  }

  /* ================= 3. UI 运行时状态与计时器 ================= */
  var ui = {
    view: hasInitialWho ? 'hall' : 'who-picker', // 'who-picker' | 'hall' | 'exam' | 'report'
    paused: false,
    resetCodeConfirmQid: '',
    activeReportId: '',
    reportFilter: 'wrong', // 'wrong' | 'all'
    expandedSolutions: {}, // { key: true }
    selectedCaseKey: {},   // { qid: caseIndex }
    toastTimer: 0
  };

  var tickInterval = 0;

  function stopExamTicker() {
    if (tickInterval) {
      clearInterval(tickInterval);
      tickInterval = 0;
    }
  }

  function startExamTicker() {
    stopExamTicker();
    if (ui.view !== 'exam') return;
    tickInterval = setInterval(function () {
      var s = state.activeSession;
      if (!s || ui.view !== 'exam' || ui.paused) return;
      s.elapsedSec = (Number(s.elapsedSec) || 0) + 1;
      if (s.examType === 'timed' && s.durationLimitSec > 0) {
        s.remainingSec = Math.max(0, (Number(s.remainingSec) || 0) - 1);
        updateTimerDom();
        if (s.remainingSec <= 0) {
          stopExamTicker();
          showToast('考试时间到，正在自动交卷并批改全部题目……');
          finalizeCurrentSession(true);
          return;
        }
      } else {
        updateTimerDom();
      }
      if (s.elapsedSec % 10 === 0) {
        saveState();
      }
    }, 1000);
  }

  function updateTimerDom() {
    var btn = $('#timerBtn');
    var txt = $('#timerText');
    var s = state.activeSession;
    if (!btn || !txt || !s) return;
    btn.classList.toggle('paused', !!ui.paused);
    if (s.examType === 'timed' && s.durationLimitSec > 0) {
      var rem = Math.max(0, Number(s.remainingSec) || 0);
      txt.textContent = (ui.paused ? '▶ 已暂停 ' : '⏸ ') + formatClock(rem);
      btn.classList.toggle('urgent', !ui.paused && rem <= 300);
    } else {
      txt.textContent = (ui.paused ? '▶ 已暂停 ' : '⏱ 用时 ') + formatClock(s.elapsedSec || 0);
      btn.classList.remove('urgent');
    }
  }

  function showToast(msg) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('on');
    clearTimeout(ui.toastTimer);
    ui.toastTimer = setTimeout(function () {
      el.classList.remove('on');
    }, 2800);
  }

  /* ================= 4. 通用页内弹层（替代 alert/confirm） ================= */
  var modalCallbacks = {};

  function openModal(opts) {
    var overlay = $('#modalOverlay');
    var titleEl = $('#modalTitle');
    var bodyEl = $('#modalBody');
    var actionsEl = $('#modalActions');
    if (!overlay || !titleEl || !bodyEl || !actionsEl) return;

    titleEl.textContent = opts.title || '提示';
    bodyEl.innerHTML = opts.html || '';
    modalCallbacks = {};

    var btnsHtml = (opts.buttons || []).map(function (b, idx) {
      var key = 'mbtn_' + idx;
      modalCallbacks[key] = b.onClick || null;
      var cls = 'btn ' + (b.variant || 'ghost');
      return '<button type="button" class="' + cls + '" data-action="modal-btn" data-mkey="' + key + '">' + esc(b.label) + '</button>';
    }).join('');
    actionsEl.innerHTML = btnsHtml;
    overlay.classList.remove('hide');
  }

  function closeModal() {
    var overlay = $('#modalOverlay');
    if (overlay) overlay.classList.add('hide');
    modalCallbacks = {};
  }

  /* ================= 5. 顶部栏同步与身份/模式切换 ================= */
  function syncHeaderShell() {
    document.body.setAttribute('data-who', WHO);
    var meta = CHILD_META[WHO] || CHILD_META.kenton;

    var backLink = $('#backLink');
    if (backLink) {
      backLink.setAttribute('href', '../../../subject.html?subject=coding&who=' + encodeURIComponent(WHO));
    }

    var whoI = $('#whoI');
    var whoName = $('#whoName');
    if (whoI) whoI.textContent = meta.short;
    if (whoName) whoName.textContent = meta.label;

    MODE = computeMode();
    var testTag = $('#testTag');
    var testBtn = $('#testToggleBtn');
    if (testTag) testTag.classList.toggle('hide', MODE !== 'test');
    if (testBtn) {
      var isOn = (MODE === 'test');
      testBtn.classList.toggle('on', isOn);
      testBtn.setAttribute('aria-pressed', isOn ? 'true' : 'false');
      testBtn.textContent = isOn ? '测试模式：开' : '家长测试开关';
    }

    var topExamTools = $('#topExamTools');
    var topHallTools = $('#topHallTools');
    var crumbTitle = $('#crumbTitle');
    var crumbSub = $('#crumbSub');

    if (ui.view === 'exam' && state.activeSession) {
      if (topExamTools) topExamTools.classList.remove('hide');
      if (topHallTools) topHallTools.classList.add('hide');
      var qs = resolveSessionQuestions(state.activeSession);
      var curIdx = Math.min(Math.max(0, state.activeSession.currentIdx || 0), Math.max(0, qs.length - 1));
      var curQ = qs[curIdx];
      var answeredCount = countSessionAnswered(state.activeSession, qs);
      var sheetCnt = $('#sheetCountText');
      if (sheetCnt) sheetCnt.textContent = answeredCount + '/' + qs.length;

      var submitBtn = $('#topSubmitBtn');
      if (submitBtn) {
        submitBtn.textContent = state.activeSession.examType === 'timed' ? '交卷判分' : '结算自测';
      }

      if (crumbTitle) crumbTitle.textContent = state.activeSession.paperTitle;
      if (crumbSub) {
        var modeLabel = state.activeSession.examType === 'timed'
          ? '全真计时机考'
          : (state.activeSession.examType === 'wrong-redo' ? '错题专项重练' : '逐题自测即批');
        crumbSub.textContent = modeLabel + ' · 第 ' + (curIdx + 1) + ' / ' + qs.length + ' 题' + (curQ ? '（' + curQ.shortLabel + '）' : '');
      }
      updateTimerDom();
    } else {
      if (topExamTools) topExamTools.classList.add('hide');
      if (topHallTools) topHallTools.classList.remove('hide');
      if (crumbTitle) crumbTitle.textContent = 'GESP C++ 一级 · 官方真题模拟考';
      if (crumbSub) {
        crumbSub.textContent = ui.view === 'report'
          ? (meta.label + ' · 自动批改成绩单与 C++ 代码回看')
          : (meta.label + ' · CCF 官方真卷 · 即时编译判分');
      }
    }
  }

  function updateUrlWho(newWho) {
    try {
      var u = new URL(location.href);
      u.searchParams.set('who', newWho);
      history.replaceState(null, '', u.pathname + u.search + u.hash);
    } catch (e) { void e; /* expected fallback */ }
  }

  function selectWho(newWho) {
    if (newWho !== 'kenton' && newWho !== 'eddey') return;
    flushPendingCodeSave();
    stopExamTicker();
    WHO = newWho;
    MODE = computeMode();
    updateUrlWho(WHO);
    state = loadState();
    ui.paused = false;
    ui.resetCodeConfirmQid = '';
    ui.view = 'hall';
    render();
    showToast('已进入「' + CHILD_META[WHO].label + '」独立考场档案');
  }

  function toggleParentTestMode() {
    flushPendingCodeSave();
    if (isTestParam) {
      showToast('当前网址带 ?test=1 参数，已锁定家长测试模式');
      return;
    }
    if (location.hostname !== 'eddeyyang.github.io') {
      parentTestToggle = !parentTestToggle;
      try { sessionStorage.setItem(PARENT_TOGGLE_KEY, parentTestToggle ? '1' : '0'); } catch (e) { void e; /* expected fallback */ }
      showToast('本地/预览域名默认保护为「家长测试·不计正式记录」，正式站可自由切换');
      syncHeaderShell();
      return;
    }
    stopExamTicker();
    parentTestToggle = !parentTestToggle;
    try { sessionStorage.setItem(PARENT_TOGGLE_KEY, parentTestToggle ? '1' : '0'); } catch (e) { void e; /* expected fallback */ }
    MODE = computeMode();
    state = loadState();
    ui.view = 'hall';
    render();
    showToast(MODE === 'test' ? '已开启家长测试模式（不计入正式学情）' : '已切回正式模考记录模式');
  }

  /* ================= 6. 会话创建、作答计数与编程自动保存 ================= */
  function createQState(q) {
    var firstSampleInput = (q.type === 'coding' && Array.isArray(q.samples) && q.samples[0] && q.samples[0].input != null)
      ? String(q.samples[0].input)
      : '';
    return {
      choice: '',
      excluded: {},
      flagged: false,
      attempts: 0,
      triedWrong: [],
      status: 'unanswered', // 'unanswered' | 'hint1' | 'graded'
      result: null,         // null | 'right' | 'hinted' | 'wrong'
      code: q.type === 'coding' ? defaultStarterCode(q) : '',
      stdin: firstSampleInput,
      lastRun: null,
      gradeAttempts: 0,
      usedHint: false,
      peekedSolution: false,
      lastGrade: null
    };
  }

  function isQuestionAnswered(q, qs) {
    if (!q || !qs) return false;
    if (q.type === 'single' || q.type === 'judge') {
      return Boolean(qs.choice) || qs.status === 'graded';
    }
    if (q.type === 'coding') {
      return !isUntouchedCode(q, qs.code) || Boolean(qs.lastGrade);
    }
    return false;
  }

  function countSessionAnswered(session, questions) {
    if (!session) return 0;
    var qs = questions || resolveSessionQuestions(session);
    var cnt = 0;
    qs.forEach(function (q) {
      if (isQuestionAnswered(q, session.qStates && session.qStates[q.id])) cnt++;
    });
    return cnt;
  }

  function startNewSession(opts) {
    var refs = opts.questions.map(function (q) {
      return { paperId: q.paperId, qid: q.id };
    });
    var qStates = {};
    opts.questions.forEach(function (q) {
      qStates[q.id] = createQState(q);
    });
    var durMin = opts.examType === 'timed' ? (Number(opts.durationMinutes) || 120) : 0;
    state.activeSession = {
      roundId: makeUid(),
      paperId: opts.paperId,
      paperTitle: opts.paperTitle,
      examType: opts.examType, // 'timed' | 'practice' | 'wrong-redo'
      durationLimitSec: durMin * 60,
      remainingSec: durMin * 60,
      elapsedSec: 0,
      startedAt: nowIso(),
      savedAt: nowIso(),
      currentIdx: 0,
      questionRefs: refs,
      qStates: qStates,
      dirtyForLeaveReport: false
    };
    saveState();
    ui.paused = false;
    ui.resetCodeConfirmQid = '';
    ui.view = 'exam';
    render();
    window.scrollTo(0, 0);
  }

  function requestStartSession(opts) {
    if (state.activeSession) {
      openModal({
        title: '已有未交卷的答卷草稿',
        html: '<p>你有一份正在进行的<strong>《' + esc(state.activeSession.paperTitle) + '》</strong>尚未交卷（已自动保存全部选项和 C++ 代码）。</p><p>要先继续上次答卷，还是放弃草稿开启新试卷？</p>',
        buttons: [
          {
            label: '继续上次答卷',
            variant: '',
            onClick: function () {
              closeModal();
              resumeActiveSession();
            }
          },
          {
            label: '放弃旧稿，开新卷',
            variant: 'cinnabar',
            onClick: function () {
              closeModal();
              startNewSession(opts);
            }
          },
          {
            label: '取消',
            variant: 'ghost',
            onClick: closeModal
          }
        ]
      });
      return;
    }
    startNewSession(opts);
  }

  function resumeActiveSession() {
    if (!state.activeSession) return;
    ui.paused = false;
    ui.resetCodeConfirmQid = '';
    ui.view = 'exam';
    render();
    window.scrollTo(0, 0);
  }

  function flushPendingCodeSave() {
    if (codeSaveTimer) {
      clearTimeout(codeSaveTimer);
      codeSaveTimer = 0;
    }
    var editor = $('#cppEditor');
    var stdinEl = $('#stdinInput');
    if (ui.view === 'exam' && state.activeSession && (editor || stdinEl)) {
      var qs = resolveSessionQuestions(state.activeSession);
      var curQ = qs[state.activeSession.currentIdx || 0];
      if (curQ && curQ.type === 'coding') {
        var st = state.activeSession.qStates[curQ.id];
        if (st) {
          if (editor) st.code = editor.value;
          if (stdinEl) st.stdin = stdinEl.value;
          state.activeSession.savedAt = nowIso();
          saveState();
        }
      }
    }
  }

  /* ================= 7. 批改结算、错题本掌握判定与 V2Records 上报 ================= */
  function safeRunCpp(code, stdin) {
    if (!window.GespCppJudge || typeof window.GespCppJudge.run !== 'function') {
      return {
        status: 'CE',
        stdout: '',
        error: '浏览器 C++ 判分引擎（cpp-judge.js）尚未就绪，请刷新页面重试。',
        line: null,
        steps: 0,
        timeMs: 0
      };
    }
    try {
      return window.GespCppJudge.run(String(code || ''), String(stdin || ''), { maxSteps: 300000 });
    } catch (err) {
      return {
        status: 'RE',
        stdout: '',
        error: '运行异常：' + (err && err.message ? err.message : String(err)),
        line: null,
        steps: 0,
        timeMs: 0
      };
    }
  }

  function safeGradeCpp(code, testCases, maxScore) {
    var ms = Number(maxScore) || 25;
    if (!window.GespCppJudge || typeof window.GespCppJudge.grade !== 'function') {
      return {
        status: 'CE',
        score: 0,
        maxScore: ms,
        passed: 0,
        total: Array.isArray(testCases) ? testCases.length : 10,
        compileError: '浏览器 C++ 判分引擎（cpp-judge.js）尚未加载。',
        diagnosis: '请确认 cpp-judge.js 已就绪。',
        cases: []
      };
    }
    try {
      return window.GespCppJudge.grade(String(code || ''), Array.isArray(testCases) ? testCases : [], {
        maxScore: ms,
        maxSteps: 300000
      });
    } catch (err) {
      return {
        status: 'RE',
        score: 0,
        maxScore: ms,
        passed: 0,
        total: Array.isArray(testCases) ? testCases.length : 10,
        compileError: null,
        diagnosis: '判分过程遇到异常：' + (err && err.message ? err.message : String(err)),
        cases: []
      };
    }
  }

  function compareSampleOut(actual, expected) {
    if (window.GespCppJudge && typeof window.GespCppJudge.compareOutput === 'function') {
      try { return window.GespCppJudge.compareOutput(actual, expected); } catch (e) { void e; /* expected fallback */ }
    }
    var norm = function (s) {
      return String(s == null ? '' : s)
        .replace(/\r\n/g, '\n')
        .split('\n')
        .map(function (l) { return l.replace(/\s+$/, ''); })
        .join('\n')
        .replace(/\n+$/, '');
    };
    return norm(actual) === norm(expected);
  }

  function updateWrongBookWithItem(q, result) {
    var wb = state.wrongBook[q.id];
    if (result === 'wrong' || result === 'hinted') {
      state.wrongBook[q.id] = {
        qid: q.id,
        paperId: q.paperId,
        paperTitle: q.paperTitle,
        type: q.type,
        tag: q.tag || '基础语法',
        label: q.shortLabel,
        streak: 0,
        graduated: false,
        wrongTimes: ((wb && Number(wb.wrongTimes)) || 0) + (result === 'wrong' ? 1 : 0),
        lastResult: result,
        updatedAt: nowIso()
      };
    } else if (result === 'right' && wb && !wb.graduated) {
      wb.streak = (Number(wb.streak) || 0) + 1;
      wb.lastResult = 'right';
      wb.updatedAt = nowIso();
      if (wb.streak >= 2) {
        wb.graduated = true;
      }
    }
  }

  function enqueueV2Record(kind, summary, compactItems, roundId) {
    try {
      if (window.V2Records && typeof window.V2Records.enqueue === 'function') {
        window.V2Records.enqueue({
          app: 'gesp-mock',
          who: WHO,
          subject: 'coding',
          mode: MODE,
          roundId: roundId,
          kind: kind,
          summary: summary,
          items: compactItems
        });
      }
    } catch (e) { void e; /* expected fallback */ }
  }

  function finalizeCurrentSession(isAutoTimeout) {
    flushPendingCodeSave();
    stopExamTicker();
    var s = state.activeSession;
    if (!s) return;

    var questions = resolveSessionQuestions(s);
    var singleScore = 0, judgeScore = 0, codingScore = 0, maxScore = 0;
    var rightCount = 0, hintedCount = 0, wrongCount = 0;
    var tagStats = {}; // tag -> { tag, got: 0, max: 0, total: 0, miss: 0 }
    var archivedQuestions = {};
    var v2Items = [];

    questions.forEach(function (q) {
      var qMax = Number(q.score) || (q.type === 'coding' ? 25 : 2);
      maxScore += qMax;
      var qs = s.qStates[q.id] || createQState(q);
      var got = 0;
      var result = 'wrong';
      var gradeSnap = null;
      var userChoice = qs.choice || '';

      if (q.type === 'single' || q.type === 'judge') {
        if (s.examType === 'timed') {
          if (userChoice && userChoice === q.answer) {
            got = qMax;
            result = 'right';
          } else {
            got = 0;
            result = 'wrong';
          }
        } else {
          // practice / wrong-redo
          if (qs.status === 'graded' && qs.result) {
            result = qs.result;
            got = (result === 'right' || result === 'hinted') ? qMax : 0;
            if (!userChoice && (result === 'right' || result === 'hinted')) {
              userChoice = q.answer;
            }
          } else if (userChoice) {
            if (userChoice === q.answer) {
              result = (qs.attempts >= 1 || (qs.triedWrong && qs.triedWrong.length > 0)) ? 'hinted' : 'right';
              got = qMax;
            } else {
              result = 'wrong';
              got = 0;
            }
          } else {
            result = 'wrong';
            got = 0;
          }
        }
        if (q.type === 'single') singleScore += got;
        else judgeScore += got;
      } else if (q.type === 'coding') {
        var gr = qs.lastGrade;
        if (s.examType === 'timed' || !gr) {
          gr = isUntouchedCode(q, qs.code)
            ? {
                status: 'EMPTY',
                score: 0,
                maxScore: qMax,
                passed: 0,
                total: Array.isArray(q.testCases) ? q.testCases.length : 10,
                compileError: null,
                diagnosis: '本题尚未编写有效代码。',
                cases: []
              }
            : safeGradeCpp(qs.code, q.testCases, qMax);
        }
        got = Math.max(0, Math.min(qMax, Number(gr.score) || 0));
        codingScore += got;

        if (s.examType === 'timed') {
          result = (gr.status === 'AC' && got >= qMax) ? 'right' : 'wrong';
        } else {
          if (gr.status === 'AC' && got >= qMax) {
            if (qs.peekedSolution) result = 'wrong';
            else if ((qs.gradeAttempts <= 1) && !qs.usedHint) result = 'right';
            else result = 'hinted';
          } else {
            result = 'wrong';
          }
        }

        gradeSnap = {
          status: gr.status || 'WA',
          score: got,
          maxScore: qMax,
          passed: Number(gr.passed) || 0,
          total: Number(gr.total) || (Array.isArray(q.testCases) ? q.testCases.length : 10),
          compileError: gr.compileError || null,
          diagnosis: gr.diagnosis || '',
          cases: (Array.isArray(gr.cases) ? gr.cases : []).map(function (c, idx) {
            return {
              index: c.index || (idx + 1),
              label: c.label || ('测试点 #' + (idx + 1)),
              isEdge: !!c.isEdge,
              status: c.status || 'WA',
              error: c.error ? truncStr(c.error, 180) : null,
              timeMs: Number(c.timeMs) || 0,
              input: truncStr(c.input, 160),
              expected: truncStr(c.expected, 160),
              actual: truncStr(c.actual, 160)
            };
          })
        };
      }

      got = Math.round(got * 10) / 10;
      if (result === 'right') rightCount++;
      else if (result === 'hinted') hintedCount++;
      else wrongCount++;

      var tagName = q.tag || (q.type === 'coding' ? '编程综合' : '基础考点');
      if (!tagStats[tagName]) {
        tagStats[tagName] = { tag: tagName, got: 0, max: 0, total: 0, miss: 0 };
      }
      tagStats[tagName].got = Math.round((tagStats[tagName].got + got) * 10) / 10;
      tagStats[tagName].max += qMax;
      tagStats[tagName].total += 1;
      if (result !== 'right') tagStats[tagName].miss += 1;

      updateWrongBookWithItem(q, result);

      archivedQuestions[q.id] = {
        qid: q.id,
        paperId: q.paperId,
        type: q.type,
        score: got,
        maxScore: qMax,
        result: result,
        choice: userChoice,
        triedWrong: Array.isArray(qs.triedWrong) ? qs.triedWrong.slice() : [],
        flagged: !!qs.flagged,
        code: q.type === 'coding' ? String(qs.code || '') : '',
        grade: gradeSnap
      };

      v2Items.push({
        id: q.id,
        no: q.sessionNo || q.globalNo,
        type: q.type,
        tag: tagName,
        score: got,
        max: qMax,
        result: result,
        ans: q.type === 'coding'
          ? ((gradeSnap ? gradeSnap.status : 'EMPTY') + ' ' + (gradeSnap ? gradeSnap.passed + '/' + gradeSnap.total : '0/10'))
          : (userChoice || '-')
      });
    });

    singleScore = Math.round(singleScore * 10) / 10;
    judgeScore = Math.round(judgeScore * 10) / 10;
    codingScore = Math.round(codingScore * 10) / 10;
    var totalScore = Math.round((singleScore + judgeScore + codingScore) * 10) / 10;
    var passThreshold = maxScore === 100 ? 60 : Math.round(maxScore * 0.6);
    var passed60 = totalScore >= passThreshold;

    var tagRows = Object.keys(tagStats).map(function (k) { return tagStats[k]; });
    tagRows.sort(function (a, b) {
      var lossA = a.max - a.got;
      var lossB = b.max - b.got;
      if (lossB !== lossA) return lossB - lossA;
      return b.miss - a.miss;
    });
    var weakTags = tagRows.filter(function (t) { return t.miss > 0 || t.got < t.max; }).map(function (t) { return t.tag; });

    var reportId = makeUid();
    var durationSec = Math.max(1, Number(s.elapsedSec) || 1);
    var record = {
      id: reportId,
      roundId: s.roundId,
      submittedAt: nowIso(),
      autoTimeout: !!isAutoTimeout,
      paperId: s.paperId,
      paperTitle: s.paperTitle,
      examType: s.examType,
      durationLimitMin: s.durationLimitSec ? Math.round(s.durationLimitSec / 60) : 0,
      durationSec: durationSec,
      totalScore: totalScore,
      maxScore: maxScore,
      passThreshold: passThreshold,
      passed60: passed60,
      singleScore: singleScore,
      judgeScore: judgeScore,
      codingScore: codingScore,
      rightCount: rightCount,
      hintedCount: hintedCount,
      wrongCount: wrongCount,
      weakTags: weakTags,
      tagRows: tagRows,
      questionRefs: s.questionRefs.slice(),
      itemsMap: archivedQuestions
    };

    state.history.unshift(record);
    if (state.history.length > 60) {
      state.history = state.history.slice(0, 60);
    }
    state.activeSession = null;
    saveState();

    var reportKind = s.examType === 'timed' ? 'exam-submit' : 'practice-finish';
    enqueueV2Record(reportKind, {
      paperId: record.paperId,
      paperTitle: record.paperTitle,
      examType: record.examType,
      totalScore: record.totalScore,
      maxScore: record.maxScore,
      singleScore: record.singleScore,
      judgeScore: record.judgeScore,
      codingScore: record.codingScore,
      passed60: record.passed60,
      durationSec: record.durationSec,
      rightCount: record.rightCount,
      hintedCount: record.hintedCount,
      wrongCount: record.wrongCount,
      weakTags: record.weakTags.slice(0, 8)
    }, v2Items, record.roundId);

    ui.activeReportId = record.id;
    ui.reportFilter = (record.wrongCount + record.hintedCount > 0) ? 'wrong' : 'all';
    ui.expandedSolutions = {};
    ui.view = 'report';
    render();
    window.scrollTo(0, 0);
  }

  /* 离开页面上报未交卷新进展 */
  function handlePageLeave() {
    flushPendingCodeSave();
    var s = state.activeSession;
    if (!s || !s.dirtyForLeaveReport) return;
    var qs = resolveSessionQuestions(s);
    var answered = countSessionAnswered(s, qs);
    if (answered <= 0) return;

    var rightCnt = 0, hintedCnt = 0, wrongCnt = 0;
    var miniItems = [];
    qs.forEach(function (q) {
      var st = s.qStates[q.id];
      if (!st || !isQuestionAnswered(q, st)) return;
      if (st.result === 'right') rightCnt++;
      else if (st.result === 'hinted') hintedCnt++;
      else if (st.result === 'wrong') wrongCnt++;
      miniItems.push({
        id: q.id,
        no: q.sessionNo || q.globalNo,
        type: q.type,
        result: st.result || 'draft',
        ans: q.type === 'coding' ? 'code-draft' : (st.choice || '-')
      });
    });

    s.dirtyForLeaveReport = false;
    saveState();

    enqueueV2Record('leave', {
      paperId: s.paperId,
      paperTitle: s.paperTitle,
      examType: s.examType,
      totalScore: 0,
      maxScore: 100,
      singleScore: 0,
      judgeScore: 0,
      codingScore: 0,
      passed60: false,
      durationSec: Number(s.elapsedSec) || 0,
      answeredCount: answered,
      questionCount: qs.length,
      rightCount: rightCnt,
      hintedCount: hintedCnt,
      wrongCount: wrongCnt,
      weakTags: []
    }, miniItems, s.roundId);
  }

  /* ================= 8. 视图渲染：身份选择 / 模考大厅 / 机考舞台 / 成绩单 ================= */
  function render() {
    syncHeaderShell();
    var app = $('#app');
    if (!app) return;

    if (!paperList.length) {
      app.innerHTML = '<div class="card"><h2>真题库正在准备中</h2><p class="muted">未检测到 <code>window.GESP_MOCK_PAPERS</code> 真题数据，请确认同目录下的 <code>papers.js</code> 已正常加载。</p></div>';
      return;
    }

    if (ui.view === 'who-picker') {
      stopExamTicker();
      app.innerHTML = renderWhoPicker();
      return;
    }

    if (ui.view === 'exam' && state.activeSession) {
      app.innerHTML = renderExamStage();
      startExamTicker();
      return;
    }

    if (ui.view === 'report') {
      stopExamTicker();
      var rep = findReportById(ui.activeReportId) || state.history[0];
      if (rep) {
        app.innerHTML = renderReportView(rep);
        return;
      }
      ui.view = 'hall';
    }

    stopExamTicker();
    app.innerHTML = renderHallView();
  }

  /* ---- 8.1 首屏/切换身份大卡片 ---- */
  function renderWhoPicker() {
    return (
      '<section class="who-picker-wrap">' +
        '<div class="card">' +
          '<span class="tag">双人独立考场 · 100% 物理隔离</span>' +
          '<h1>请选择今天参加 GESP C++ 模考的同学</h1>' +
          '<p class="muted">哥哥与弟弟拥有各自独立的真题最高分、未交卷 C++ 代码草稿与专属错题本，互不干扰。</p>' +
          '<div class="who-grid">' +
            '<button type="button" class="who-card kenton-card" data-action="pick-who" data-who="kenton">' +
              '<span class="who-avatar">哥</span>' +
              '<span class="who-card-title">哥哥 · Kenton</span>' +
              '<span class="who-card-desc">' + esc(CHILD_META.kenton.desc) + '</span>' +
              '<span class="btn sm" style="background:#3F7D84;border-color:#2C5D63">进入哥哥考场 →</span>' +
            '</button>' +
            '<button type="button" class="who-card eddey-card" data-action="pick-who" data-who="eddey">' +
              '<span class="who-avatar">弟</span>' +
              '<span class="who-card-title">弟弟 · Eddey</span>' +
              '<span class="who-card-desc">' + esc(CHILD_META.eddey.desc) + '</span>' +
              '<span class="btn sm" style="background:#B4674A;border-color:#8A4A33">进入弟弟考场 →</span>' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</section>'
    );
  }

  /* ---- 8.2 模考大厅（4 大核心板块） ---- */
  function getPaperHistoryStats(paperId) {
    var count = 0;
    var best = null;
    var lastScore = null;
    state.history.forEach(function (h) {
      if (h && h.paperId === paperId) {
        count++;
        if (lastScore === null) lastScore = h.totalScore;
        if (best === null || h.totalScore > best) best = h.totalScore;
      }
    });
    return { count: count, best: best, lastScore: lastScore };
  }

  function getActiveWrongItems() {
    var active = [];
    var graduated = 0;
    Object.keys(state.wrongBook).forEach(function (qid) {
      var item = state.wrongBook[qid];
      if (!item || !questionCatalog[qid]) return;
      if (item.graduated) graduated++;
      else active.push(item);
    });
    active.sort(function (a, b) {
      return (Number(a.streak) || 0) - (Number(b.streak) || 0);
    });
    return { active: active, graduatedCount: graduated };
  }

  function renderHallView() {
    var meta = CHILD_META[WHO];
    var html = '';

    /* 板块 1：未交卷断点续考横幅 */
    if (state.activeSession) {
      var s = state.activeSession;
      var sQs = resolveSessionQuestions(s);
      var ansCnt = countSessionAnswered(s, sQs);
      var modeTxt = s.examType === 'timed'
        ? ('全真计时机考 · 剩余 ' + formatClock(s.remainingSec))
        : (s.examType === 'wrong-redo' ? '错题专项重练' : '逐题自测即批');
      html += (
        '<section class="resume-banner" aria-label="未交卷断点续考">' +
          '<div class="resume-info">' +
            '<span class="tag">断点自动续考 · 不丢一行代码</span>' +
            '<div class="resume-title">上次未交卷：《' + esc(s.paperTitle) + '》</div>' +
            '<div class="resume-meta">' + esc(modeTxt) + ' · 已作答 <strong>' + ansCnt + ' / ' + sQs.length + '</strong> 题 · 已自动保存全部选项与 C++ 代码（' + esc(formatDateTime(s.savedAt)) + '）</div>' +
          '</div>' +
          '<div class="row">' +
            '<button type="button" class="btn" data-action="resume-session">继续上次答卷 →</button>' +
            '<button type="button" class="btn ghost" data-action="abandon-session">放弃重开</button>' +
          '</div>' +
        '</section>'
      );
    }

    /* 板块 2：三套官方真题卷卡片 */
    html += (
      '<section class="section-block">' +
        '<div class="section-head">' +
          '<div>' +
            '<h1>' + esc(meta.call) + '的 GESP C++ 一级真题考场</h1>' +
            '<p class="muted" style="margin:0">按推荐顺序逐套练习 · 编程题支持网页直接编译运行自测输入与 10 组边界测试点自动判分</p>' +
          '</div>' +
          '<div class="row">' +
            '<a class="btn soft sm" href="../gesp-lab/index.html?who=' + esc(WHO) + '">📖 先去《核心考点与八段练习》复习 →</a>' +
            '<button type="button" class="btn ghost sm" data-action="open-who-picker">切换考生（当前：' + esc(meta.call) + '）</button>' +
          '</div>' +
        '</div>' +
        '<div class="papers-grid">'
    );

    paperList.forEach(function (p, idx) {
      var st = getPaperHistoryStats(p.id);
      var prefDur = Number(state.durationPref[p.id]) === 60 ? 60 : 120;
      var orderNo = p.recommendOrder || (idx + 1);
      var bestBadge = st.best === null
        ? '尚未首考'
        : (st.best + ' / ' + (p.totalScore || 100) + ' 分' + (st.best >= (p.passScore || 60) ? '（已达标）' : ''));

      html += (
        '<article class="paper-card ' + (orderNo === 1 ? 'rec-1' : '') + '">' +
          '<div class="paper-top">' +
            '<div class="row">' +
              '<span class="tag ' + (orderNo === 1 ? '' : 'neutral') + '">推荐顺序 #' + esc(orderNo) + ' · ' + esc(p.badge || '官方真卷') + '</span>' +
              '<span class="tag neutral">' + esc(p.session || 'CCF GESP 官方认证') + '</span>' +
            '</div>' +
            (st.best !== null && st.best >= 60 ? '<span class="tag good">✓ 最高 ' + st.best + ' 分已过线</span>' : '') +
          '</div>' +
          '<h2 class="paper-title">' + esc(p.title) + '</h2>' +
          '<p class="paper-reason">' + esc(p.recommendReason || '') + '</p>' +
          '<div class="paper-stats-row">' +
            '<span>历史最高分：<b>' + esc(bestBadge) + '</b></span>' +
            '<span>·</span>' +
            '<span>模考次数：<b>' + st.count + ' 次</b></span>' +
            '<span>·</span>' +
            '<span>题量：<b>15 单选 + 10 判断 + 2 编程 = 100 分</b></span>' +
          '</div>' +
          '<div class="paper-actions">' +
            '<div class="launch-box">' +
              '<div>' +
                '<div class="launch-label">① 全真计时机考（模拟真实考场）</div>' +
                '<div class="launch-sub">做题时不泄对错；编程题无限次跑样例自测，交卷一键跑满 20 个测试点出总分</div>' +
              '</div>' +
              '<div class="dur-pills" role="group" aria-label="选择考试时长">' +
                '<button type="button" class="dur-pill ' + (prefDur === 120 ? 'on' : '') + '" data-action="set-dur" data-paper="' + esc(p.id) + '" data-dur="120">120分钟官方时长</button>' +
                '<button type="button" class="dur-pill ' + (prefDur === 60 ? 'on' : '') + '" data-action="set-dur" data-paper="' + esc(p.id) + '" data-dur="60">60分钟提速冲刺</button>' +
              '</div>' +
              '<button type="button" class="btn" data-action="start-timed" data-paper="' + esc(p.id) + '">开始 ' + prefDur + ' 分钟全真机考</button>' +
            '</div>' +
            '<div class="launch-box">' +
              '<div>' +
                '<div class="launch-label">② 逐题自测即批（带分步提示）</div>' +
                '<div class="launch-sub">做一题当场批一题：首次错先给半步提示重选；编程题随时批改 10 个测试点查漏</div>' +
              '</div>' +
              '<button type="button" class="btn soft" data-action="start-practice" data-paper="' + esc(p.id) + '">进入逐题自测即批</button>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    });

    html += '</div></section>';

    /* 板块 3：错题专项重练 & 考前重点图解 PDF 入口 */
    var wbInfo = getActiveWrongItems();
    var tagPreview = [];
    wbInfo.active.forEach(function (w) {
      if (w.tag && tagPreview.indexOf(w.tag) === -1) tagPreview.push(w.tag);
    });

    html += (
      '<section class="section-block">' +
        '<div class="dual-hub">' +
          '<div class="card hub-card">' +
            '<div>' +
              '<span class="tag ' + (wbInfo.active.length > 0 ? 'seal' : 'good') + '">错题专项重练 · 连续 2 次独立一次答对后移出</span>' +
              '<div class="row between" style="margin:10px 0 8px">' +
                '<div><div class="big-num">' + wbInfo.active.length + ' <span style="font-size:17px;font-weight:700">道待巩固</span></div></div>' +
                '<span class="tag good">已掌握 ' + wbInfo.graduatedCount + ' 道</span>' +
              '</div>' +
              '<div class="muted" style="margin-bottom:8px">' +
                (wbInfo.active.length > 0
                  ? ('待巩固知识点：' + esc(tagPreview.slice(0, 5).join('、')) + '。每道错题需连续 2 次不看提示一次做对才会移出待练清单。')
                  : '当前错题本为空。做完真题卷后，答错或靠提示改对的题目会自动收入这里。') +
              '</div>' +
            '</div>' +
            '<button type="button" class="btn ' + (wbInfo.active.length > 0 ? 'cinnabar' : 'ghost') + '" data-action="start-wrong-book" ' + (wbInfo.active.length === 0 ? 'disabled' : '') + '>' +
              (wbInfo.active.length > 0 ? ('★ 只测我的错题（共 ' + wbInfo.active.length + ' 题）') : '暂无待巩固错题') +
            '</button>' +
          '</div>' +

          '<div class="card hub-card">' +
            '<div>' +
              '<span class="tag">考前 10 分钟速查 · 2 页 A4 彩色图解</span>' +
              '<h2 style="margin-top:8px">《GESP C++ 一级 · 考前重点与易错点图解》</h2>' +
              '<p class="muted" style="margin-bottom:0">整理 120 分钟答题时间分配、标准代码框架、整除与小数除法、<code>if (a == 0)</code> 拆位特殊情况判断、循环结束末值、<code>long long</code> 速查表与常见易错真题梳理。</p>' +
            '</div>' +
            '<div class="row">' +
              '<a class="btn" href="../../../materials/gesp-cpp-level1-cheat-card.pdf" target="_blank" rel="noopener">打开图解 PDF ↗</a>' +
              '<a class="btn ghost" href="../../../materials/gesp-cpp-level1-cheat-card.pdf" download="GESP-CPP一级考前重点图解.pdf">⬇ 下载打印版 PDF</a>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>'
    );

    /* 板块 4：历次模考成绩档案袋（有记录、随时回看！） */
    html += (
      '<section class="section-block">' +
        '<div class="card">' +
          '<div class="row between" style="margin-bottom:12px">' +
            '<div>' +
              '<span class="tag">完整学情留痕 · 随时回看成绩单与 C++ 源码</span>' +
              '<h2 style="margin:6px 0 2px">' + esc(meta.call) + '的历次模考成绩档案袋（共 ' + state.history.length + ' 条）</h2>' +
            '</div>' +
            '<div class="row">' +
              '<button type="button" class="btn soft sm" data-action="sync-cloud">↻ 立即同步云端记录</button>' +
              '<button type="button" class="btn ghost sm" data-action="share-parent">一键发给爸爸</button>' +
            '</div>' +
          '</div>' +
          '<div class="row" style="margin-bottom:14px">' +
            '<button type="button" class="btn ghost sm" data-action="export-md" ' + (!state.history.length ? 'disabled' : '') + '>⬇ 导出成绩单 (Markdown)</button>' +
            '<button type="button" class="btn ghost sm" data-action="export-json">⬇ 导出备份 (JSON)</button>' +
            '<button type="button" class="btn ghost sm" data-action="trigger-import-json">↑ 导入备份 JSON</button>' +
          '</div>'
    );

    if (!state.history.length) {
      html += '<p class="muted" style="padding:14px 0 4px;margin:0">还没有交卷记录。任选上方一套官方真题完成机考或自测结算后，所有分数、错题解析与提交的 C++ 代码都会永久保存在这里供随时回看。</p>';
    } else {
      html += '<div class="history-list">';
      state.history.forEach(function (h) {
        var modeName = h.examType === 'timed'
          ? ('全真机考' + (h.durationLimitMin ? ' ' + h.durationLimitMin + '分' : ''))
          : (h.examType === 'wrong-redo' ? '错题重练' : '逐题自测');
        var passCls = h.passed60 ? 'pass' : 'fail';
        html += (
          '<div class="history-item">' +
            '<div class="history-main">' +
              '<div class="history-title">' + esc(h.paperTitle) + '</div>' +
              '<div class="history-sub">' +
                esc(formatDateTime(h.submittedAt)) + ' · ' + esc(modeName) +
                ' · 单选 ' + h.singleScore + ' / 判断 ' + h.judgeScore + ' / 编程 ' + h.codingScore +
                ' · 用时 ' + esc(formatDuration(h.durationSec)) +
              '</div>' +
            '</div>' +
            '<div class="history-score-box">' +
              '<span class="score-pill ' + passCls + '">' + h.totalScore + ' / ' + h.maxScore + ' 分</span>' +
              '<button type="button" class="btn ghost sm" data-action="open-report" data-report-id="' + esc(h.id) + '">回看成绩单与代码 →</button>' +
            '</div>' +
          '</div>'
        );
      });
      html += '</div>';
    }

    html += '</div></section>';
    return html;
  }

  /* ---- 8.3 机考/自测主舞台 ---- */
  function renderExamStage() {
    var s = state.activeSession;
    var qs = resolveSessionQuestions(s);
    if (!qs.length) {
      return '<div class="card"><p>未找到试卷题目，请返回模考大厅重新选卷。</p><button type="button" class="btn" data-action="back-to-hall">返回模考大厅</button></div>';
    }
    var curIdx = Math.min(Math.max(0, Number(s.currentIdx) || 0), qs.length - 1);
    s.currentIdx = curIdx;
    var q = qs[curIdx];
    var qst = s.qStates[q.id] || (s.qStates[q.id] = createQState(q));

    var html = '';

    /* 副工具栏：暂存回大厅 + 模式提示 */
    html += (
      '<div class="exam-subbar">' +
        '<button type="button" class="btn ghost sm" data-action="save-and-hall">← 暂存草稿回模考大厅</button>' +
        '<span class="tag ' + (s.examType === 'timed' ? '' : 'tea') + '">' +
          (s.examType === 'timed'
            ? '全真机考模式 · 交卷后统一公布对错与满分参考代码'
            : '逐题即批模式 · 首次答错先看半步提示再试一次') +
        '</span>' +
      '</div>'
    );

    /* 题号导航条（1-15 单选 · 16-25 判断 · 26-27 编程） */
    html += (
      '<div class="q-strip-card">' +
        '<div class="q-strip-legend">' +
          '<span><strong>题号导航</strong>（1–15 单选 · 16–25 判断 · 26–27 编程）</span>' +
          '<span>■ 当前 &nbsp; ● 已答 &nbsp; ⚑ 拿不准</span>' +
        '</div>' +
        '<div class="q-strip-scroll" role="navigation" aria-label="题号快速跳转">'
    );

    qs.forEach(function (item, idx) {
      var ist = s.qStates[item.id];
      var cls = ['q-dot'];
      if (idx === curIdx) cls.push('current');
      else if (s.examType !== 'timed' && ist && ist.result) {
        cls.push(ist.result);
      } else if (isQuestionAnswered(item, ist)) {
        cls.push('done');
      }
      var flagHtml = (ist && ist.flagged) ? '<span class="flag-mark" aria-label="拿不准">⚑</span>' : '';
      html += (
        '<button type="button" class="' + cls.join(' ') + '" data-action="jump-q" data-idx="' + idx + '" aria-label="第 ' + (idx + 1) + ' 题">' +
          (idx + 1) + flagHtml +
        '</button>'
      );
    });

    html += '</div></div>';

    /* 若在计时暂停态，展示清爽暂停保护卡 */
    if (ui.paused) {
      html += (
        '<div class="card pause-box">' +
          '<span class="tag tea">计时已暂停</span>' +
          '<h2 style="margin-top:10px">喝口水深呼吸，准备好再继续答题</h2>' +
          '<p class="muted">你的所有选项和 C++ 代码均已安全保存在本机。</p>' +
          '<button type="button" class="btn" data-action="toggle-pause">▶ 继续计时答题</button>' +
        '</div>'
      );
      return html;
    }

    /* 当前题目主工作台 */
    var typeLabel = q.type === 'single' ? '单选题' : (q.type === 'judge' ? '判断题' : '编程题');
    html += (
      '<article class="card">' +
        '<div class="q-header">' +
          '<div class="row">' +
            '<span class="tag">第 ' + (curIdx + 1) + ' / ' + qs.length + ' 题 · ' + typeLabel + '（' + q.score + ' 分）</span>' +
            (q.tag ? '<span class="tag neutral">考点：' + esc(q.tag) + '</span>' : '') +
            (q.luoguId ? '<span class="tag neutral">洛谷 ' + esc(q.luoguId) + '</span>' : '') +
          '</div>' +
          '<button type="button" class="btn sm ' + (qst.flagged ? 'cinnabar' : 'ghost') + '" data-action="toggle-flag" data-qid="' + esc(q.id) + '">' +
            (qst.flagged ? '⚑ 已标拿不准' : '⚑ 标为拿不准') +
          '</button>' +
        '</div>'
    );

    if (q.type === 'single') {
      html += renderSingleQuestion(s, q, qst);
    } else if (q.type === 'judge') {
      html += renderJudgeQuestion(s, q, qst);
    } else if (q.type === 'coding') {
      html += renderCodingQuestion(s, q, qst);
    }

    /* 底部上一题 / 下一题 / 交卷条 */
    var isFirst = curIdx === 0;
    var isLast = curIdx === qs.length - 1;
    html += (
      '<div class="q-footer-nav">' +
        '<button type="button" class="btn ghost" data-action="prev-q" ' + (isFirst ? 'disabled' : '') + '>← 上一题</button>' +
        '<div class="row">' +
          '<button type="button" class="btn ghost sm" data-action="toggle-sheet">展开答题卡</button>' +
          (isLast
            ? '<button type="button" class="btn jade" data-action="request-submit">' + (s.examType === 'timed' ? '全部做完 · 交卷判分 ✓' : '完成本轮 · 结算成绩单 ✓') + '</button>'
            : '<button type="button" class="btn" data-action="next-q">下一题 →</button>') +
        '</div>' +
      '</div>' +
    '</article>'
    );

    return html;
  }

  function renderSingleQuestion(s, q, qst) {
    var isPractice = (s.examType !== 'timed');
    var isGraded = isPractice && qst.status === 'graded';
    var html = '<div class="q-stem">' + esc(q.stem) + '</div>';
    if (q.code) {
      html += '<pre class="code-block"><code>' + esc(q.code) + '</code></pre>';
    }

    html += '<div class="opt-list">';
    (q.options || []).forEach(function (opt) {
      var k = opt.key;
      var isSel = (qst.choice === k);
      var isExcl = !!(qst.excluded && qst.excluded[k]);
      var wasTriedWrong = Array.isArray(qst.triedWrong) && qst.triedWrong.indexOf(k) !== -1;

      var btnCls = ['opt-main'];
      if (isGraded) {
        if (k === q.answer) btnCls.push('is-right');
        else if (isSel || wasTriedWrong) btnCls.push('is-wrong');
      } else {
        if (wasTriedWrong) btnCls.push('is-wrong');
        else if (isSel) btnCls.push('selected');
        else if (isExcl) btnCls.push('excluded');
      }

      html += (
        '<div class="opt-row">' +
          '<button type="button" class="' + btnCls.join(' ') + '" data-action="pick-opt" data-qid="' + esc(q.id) + '" data-val="' + esc(k) + '" ' + ((isGraded || wasTriedWrong) ? 'disabled' : '') + '>' +
            '<span class="opt-key">' + esc(k) + '</span>' +
            '<span>' + esc(opt.text) + '</span>' +
          '</button>' +
          '<button type="button" class="opt-excl ' + (isExcl ? 'on' : '') + '" data-action="toggle-excl" data-qid="' + esc(q.id) + '" data-val="' + esc(k) + '" ' + (isGraded ? 'disabled' : '') + ' title="划掉排除此干扰项">' +
            (isExcl ? '恢复' : '排除') +
          '</button>' +
        '</div>'
      );
    });
    html += '</div>';

    if (isPractice) {
      html += renderObjectivePracticeFeedback(q, qst);
    }
    return html;
  }

  function renderJudgeQuestion(s, q, qst) {
    var isPractice = (s.examType !== 'timed');
    var isGraded = isPractice && qst.status === 'graded';
    var html = '<div class="q-stem">' + esc(q.stem) + '</div>';
    if (q.code) {
      html += '<pre class="code-block"><code>' + esc(q.code) + '</code></pre>';
    }

    var opts = [
      { key: 'T', label: '✓ 正确 (True)' },
      { key: 'F', label: '✗ 错误 (False)' }
    ];

    html += '<div class="judge-grid">';
    opts.forEach(function (o) {
      var isSel = (qst.choice === o.key);
      var wasTriedWrong = Array.isArray(qst.triedWrong) && qst.triedWrong.indexOf(o.key) !== -1;
      var cls = ['judge-btn'];
      if (isGraded) {
        if (o.key === q.answer) cls.push('is-right');
        else if (isSel || wasTriedWrong) cls.push('is-wrong');
      } else {
        if (wasTriedWrong) cls.push('is-wrong');
        else if (isSel) cls.push('selected');
      }
      html += (
        '<button type="button" class="' + cls.join(' ') + '" data-action="pick-opt" data-qid="' + esc(q.id) + '" data-val="' + esc(o.key) + '" ' + ((isGraded || wasTriedWrong) ? 'disabled' : '') + '>' +
          esc(o.label) +
        '</button>'
      );
    });
    html += '</div>';

    if (isPractice) {
      html += renderObjectivePracticeFeedback(q, qst);
    }
    return html;
  }

  function renderObjectivePracticeFeedback(q, qst) {
    var html = '';
    if (qst.status !== 'graded') {
      html += (
        '<div class="row" style="margin-top:12px">' +
          '<button type="button" class="btn" data-action="check-obj" data-qid="' + esc(q.id) + '" ' + (!qst.choice ? 'disabled' : '') + '>' +
            (qst.status === 'hint1' ? '✓ 用提示再交一次' : '✓ 提交本题答案') +
          '</button>' +
          (!qst.choice ? '<span class="muted" style="font-size:15px">先点选一个答案再提交批改</span>' : '') +
        '</div>'
      );
    }

    if (qst.status === 'hint1') {
      html += (
        '<div class="fb-box hint">' +
          '<div class="fb-title">💡 差一点点！先看半步思考提示，回上面重选一次：</div>' +
          '<div>' + esc(q.hint || '仔细追踪每一行变量初值、运算符优先级与循环出口条件。') + '</div>' +
        '</div>'
      );
    } else if (qst.status === 'graded') {
      var ansText = q.type === 'judge' ? (q.answer === 'T' ? '✓ 正确' : '✗ 错误') : q.answer;
      if (qst.result === 'right') {
        html += (
          '<div class="fb-box good">' +
            '<div class="fb-title">🎉 独立首对！（+' + q.score + ' 分 · 正确答案：' + esc(ansText) + '）</div>' +
            '<div><strong>解析：</strong>' + esc(q.explain || '') + '</div>' +
          '</div>'
        );
      } else if (qst.result === 'hinted') {
        html += (
          '<div class="fb-box hint">' +
            '<div class="fb-title">✨ 提示后改对！（+' + q.score + ' 分 · 已记入错题本待下次独立巩固 · 正确答案：' + esc(ansText) + '）</div>' +
            '<div><strong>详细解析：</strong>' + esc(q.explain || '') + '</div>' +
          '</div>'
        );
      } else {
        html += (
          '<div class="fb-box bad">' +
            '<div class="fb-title">📌 本题未答对（正确答案：' + esc(ansText) + ' · 已收入错题重练本）</div>' +
            (q.hint ? '<div style="margin-bottom:6px"><strong>关键突破口：</strong>' + esc(q.hint) + '</div>' : '') +
            '<div><strong>详细解析：</strong>' + esc(q.explain || '') + '</div>' +
          '</div>'
        );
      }
    }
    return html;
  }

  /* ---- 编程题完整工作台 ---- */
  function renderCodingQuestion(s, q, qst) {
    var isPractice = (s.examType !== 'timed');
    var codeStr = String(qst.code || '');
    var lineCnt = codeStr.split('\n').length;
    var charCnt = codeStr.length;

    var html = '<h2 style="margin-bottom:8px">' + esc(q.title || q.shortLabel) + '</h2>';
    html += (
      '<div class="row" style="margin-bottom:16px">' +
        '<span class="tag neutral">时间限制：' + esc(q.timeLimit || '1.0 s') + '</span>' +
        '<span class="tag neutral">内存限制：' + esc(q.memoryLimit || '512.0 MB') + '</span>' +
      '</div>'
    );

    html += (
      '<div class="prob-sec"><div class="prob-sec-title">【题目描述】</div><div class="prob-text">' + esc(q.description || '') + '</div></div>' +
      '<div class="prob-sec"><div class="prob-sec-title">【输入格式】</div><div class="prob-text">' + esc(q.inputFormat || '') + '</div></div>' +
      '<div class="prob-sec"><div class="prob-sec-title">【输出格式】</div><div class="prob-text">' + esc(q.outputFormat || '') + '</div></div>'
    );

    /* 样例展示 + 一键填入自测输入 */
    if (Array.isArray(q.samples) && q.samples.length) {
      html += '<div class="prob-sec"><div class="prob-sec-title">【输入输出样例】</div>';
      q.samples.forEach(function (sp, sIdx) {
        html += (
          '<div class="sample-card">' +
            '<div class="row between">' +
              '<strong>样例 #' + (sIdx + 1) + '</strong>' +
              '<button type="button" class="btn ghost sm" data-action="fill-sample" data-qid="' + esc(q.id) + '" data-sidx="' + sIdx + '">填入自测输入 ↓</button>' +
            '</div>' +
            '<div class="sample-pair">' +
              '<div class="sample-box"><div class="sample-box-label">输入</div><pre class="sample-pre">' + esc(sp.input == null ? '（无）' : sp.input) + '</pre></div>' +
              '<div class="sample-box"><div class="sample-box-label">输出</div><pre class="sample-pre">' + esc(sp.output == null ? '' : sp.output) + '</pre></div>' +
            '</div>' +
            (sp.explain ? '<div class="muted" style="font-size:15px;margin-top:8px">样例说明：' + esc(sp.explain) + '</div>' : '') +
          '</div>'
        );
      });
      html += '</div>';
    }

    if (q.constraints) {
      html += '<div class="prob-sec"><div class="prob-sec-title">【数据范围与提示】</div><div class="prob-text">' + esc(q.constraints) + '</div></div>';
    }

    /* C++ 代码编辑器 */
    var showResetBar = (ui.resetCodeConfirmQid === q.id);
    html += (
      '<div class="editor-shell">' +
        '<div class="editor-toolbar">' +
          '<div><strong>C++ 代码编辑器</strong> <span class="editor-stats" id="editorStats">' + lineCnt + ' 行 · ' + charCnt + ' 字符 · 已自动保存 ✓</span></div>' +
          '<button type="button" class="code-chip" data-action="ask-reset-code" data-qid="' + esc(q.id) + '">恢复初始框架</button>' +
        '</div>' +
        (showResetBar
          ? '<div class="inline-confirm-bar">' +
              '<span>确定恢复初始代码框架吗？当前写的代码将被替换。</span>' +
              '<div class="row">' +
                '<button type="button" class="btn cinnabar sm" data-action="confirm-reset-code" data-qid="' + esc(q.id) + '">确认恢复</button>' +
                '<button type="button" class="btn ghost sm" data-action="cancel-reset-code">取消</button>' +
              '</div>' +
            '</div>'
          : '') +
        '<div class="editor-quick-bar" aria-label="快捷符号插入">' +
          '<button type="button" class="code-chip" data-action="insert-snippet" data-snip="    ">Tab 缩进</button>' +
          '<button type="button" class="code-chip" data-action="insert-snippet" data-snip="long long ">long long</button>' +
          '<button type="button" class="code-chip" data-action="insert-snippet" data-snip="cin &gt;&gt; ">cin &gt;&gt;</button>' +
          '<button type="button" class="code-chip" data-action="insert-snippet" data-snip="cout &lt;&lt; ">cout &lt;&lt;</button>' +
          '<button type="button" class="code-chip" data-action="insert-snippet" data-snip=" &lt;&lt; endl;">&lt;&lt; endl;</button>' +
          '<button type="button" class="code-chip" data-action="insert-snippet" data-snip="printf(&quot;%d&quot;, );">printf</button>' +
        '</div>' +
        '<textarea id="cppEditor" class="cpp-textarea" data-qid="' + esc(q.id) + '" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="C++ 源代码编辑区">' + esc(codeStr) + '</textarea>' +
      '</div>'
    );

    /* 自测输入运行台 + 逐题自测10测试点即批 */
    html += (
      '<div class="runner-panel" id="runnerPanel">' +
        '<div class="row between">' +
          '<strong>自测输入（stdin）</strong>' +
          '<div class="row">' +
            ((Array.isArray(q.samples) ? q.samples : []).map(function (_, idx) {
              return '<button type="button" class="btn ghost sm" data-action="fill-sample" data-qid="' + esc(q.id) + '" data-sidx="' + idx + '">填样例 #' + (idx + 1) + '</button>';
            }).join('')) +
            '<button type="button" class="btn ghost sm" data-action="clear-stdin" data-qid="' + esc(q.id) + '">清空输入</button>' +
          '</div>' +
        '</div>' +
        '<textarea id="stdinInput" class="stdin-textarea" data-qid="' + esc(q.id) + '" spellcheck="false" placeholder="在这里填写测试输入数据，点下方「▶ 运行自测输入」查看程序输出">' + esc(qst.stdin || '') + '</textarea>' +
        '<div class="row">' +
          '<button type="button" class="btn" data-action="run-cpp" data-qid="' + esc(q.id) + '">▶ 运行自测输入</button>' +
          (isPractice
            ? '<button type="button" class="btn jade" data-action="grade-cpp" data-qid="' + esc(q.id) + '">⚡ 批改本题 10 个测试点</button>' +
              '<button type="button" class="btn ghost" data-action="show-coding-hint" data-qid="' + esc(q.id) + '">💡 半步建模提示</button>'
            : '') +
        '</div>'
    );

    /* 展示最近一次运行自测结果 */
    if (qst.lastRun) {
      var lr = qst.lastRun;
      var stBadge = '';
      if (lr.status === 'OK') stBadge = '<span class="tag good">✓ 编译运行成功（' + (lr.timeMs || 0) + ' ms）</span>';
      else if (lr.status === 'CE') stBadge = '<span class="tag seal">✕ 编译错误' + (lr.line ? ' · 第 ' + lr.line + ' 行' : '') + '</span>';
      else if (lr.status === 'TLE') stBadge = '<span class="tag tea">⏱ 运行超时（疑似死循环）</span>';
      else stBadge = '<span class="tag seal">✕ 运行时错误' + (lr.line ? ' · 第 ' + lr.line + ' 行' : '') + '</span>';

      html += (
        '<div class="run-output-box">' +
          '<div class="run-output-head">' +
            '<span>程序运行输出</span>' +
            stBadge +
          '</div>' +
          (lr.error
            ? '<pre class="run-pre" style="color:#FFAB91">' + esc(lr.error) + '</pre>'
            : '<pre class="run-pre">' + esc(lr.stdout === '' ? '（程序运行结束，没有输出任何内容）' : lr.stdout) + '</pre>') +
          (lr.sampleNote
            ? '<div style="margin-top:8px;font-size:15px;color:' + (lr.sampleOk ? '#81C784' : '#FFCC80') + '">' + esc(lr.sampleNote) + '</div>'
            : '') +
        '</div>'
      );
    }

    html += '</div>'; // end runner-panel

    /* 自测模式下展示半步提示、10测试点结果与防提前抄代码的二次求助锁 */
    if (isPractice) {
      if (qst.usedHint || (qst.lastGrade && qst.lastGrade.status !== 'AC')) {
        html += (
          '<div class="fb-box hint">' +
            '<div class="fb-title">💡 分步建模提示与常见易错点检查：</div>' +
            '<div>' + esc(q.hint || '') + '</div>' +
            (Array.isArray(q.pitfalls) && q.pitfalls.length
              ? '<ul style="margin:8px 0 0;padding-left:20px">' + q.pitfalls.map(function (pt) { return '<li>' + esc(pt) + '</li>'; }).join('') + '</ul>'
              : '') +
          '</div>'
        );
      }

      if (qst.lastGrade) {
        var gr = qst.lastGrade;
        var isAc = (gr.status === 'AC');
        var masteryTag = '';
        if (isAc) {
          if (qst.peekedSolution) masteryTag = '（查看参考代码后通过 · 仍保留在错题本待独立重做）';
          else if (qst.gradeAttempts <= 1 && !qst.usedHint) masteryTag = '（首交满分 AC · 独立掌握！）';
          else masteryTag = '（看提示/重交后 AC · 记为提示辅助通过）';
        }
        html += (
          '<div class="fb-box ' + (isAc ? 'good' : 'bad') + '">' +
            '<div class="fb-title">' +
              (isAc ? '🎉 恭喜通过全部测试点！' : '⚡ 测试点批改诊断：') +
              ' 得分 ' + gr.score + ' / ' + gr.maxScore + ' 分（通过 ' + gr.passed + '/' + gr.total + '）' + esc(masteryTag) +
            '</div>' +
            (gr.compileError ? '<div style="margin-bottom:6px"><strong>编译报错：</strong>' + esc(gr.compileError) + '</div>' : '') +
            (gr.diagnosis ? '<div style="margin-bottom:8px"><strong>诊断建议：</strong>' + esc(gr.diagnosis) + '</div>' : '') +
            renderTestCasesGrid(q.id, gr.cases) +
          '</div>'
        );

        var canShowRef = isAc || qst.gradeAttempts >= 2 || qst.peekedSolution;
        var solOpen = !!ui.expandedSolutions['live_' + q.id];
        if (canShowRef) {
          html += (
            '<div style="margin-top:10px">' +
              '<button type="button" class="btn ghost sm" data-action="toggle-live-sol" data-qid="' + esc(q.id) + '">' +
                (solOpen ? '收起标准满分 C++ 参考代码' : '展开标准满分 C++ 参考代码与核心解析') +
              '</button>' +
              (solOpen
                ? '<div class="fb-box good" style="margin-top:10px">' +
                    '<div class="fb-title">核心思路拆解</div>' +
                    '<div style="margin-bottom:10px">' + esc(q.explain || '') + '</div>' +
                    '<pre class="code-block" style="margin:0"><code>' + esc(q.solutionCode || '') + '</code></pre>' +
                  '</div>'
                : '') +
            '</div>'
          );
        } else {
          html += (
            '<div class="row" style="margin-top:10px">' +
              '<button type="button" class="btn ghost sm" data-action="second-help-sol" data-qid="' + esc(q.id) + '">第二次求助：我已尝试修改，展开标准参考代码学习</button>' +
            '</div>'
          );
        }
      }
    }

    return html;
  }

  function renderTestCasesGrid(qid, cases) {
    if (!Array.isArray(cases) || !cases.length) return '';
    var selIdx = ui.selectedCaseKey[qid] || 0;
    var activeCase = null;
    var html = '<div class="cases-grid">';
    cases.forEach(function (c, i) {
      var cNo = c.index || (i + 1);
      if (selIdx === cNo) activeCase = c;
      var st = c.status || 'WA';
      html += (
        '<button type="button" class="case-cell st-' + esc(st) + ' ' + (selIdx === cNo ? 'active-case' : '') + '" data-action="pick-case" data-qid="' + esc(qid) + '" data-cno="' + cNo + '">' +
          '<span class="case-no">#' + cNo + (c.isEdge ? ' · 边界' : '') + '</span>' +
          '<span class="case-st">' + esc(st) + '</span>' +
          '<span class="case-lbl">' + esc(c.label || ('测试点' + cNo)) + '</span>' +
        '</button>'
      );
    });
    html += '</div>';

    if (!activeCase) {
      activeCase = cases.find(function (c) { return c.status !== 'AC'; }) || cases[0];
    }
    if (activeCase) {
      html += (
        '<div style="background:var(--paper);border:1px solid var(--line2);border-radius:12px;padding:12px 14px;font-size:15px;color:var(--ink)">' +
          '<div><strong>测试点 #' + (activeCase.index || 1) + '（' + esc(activeCase.label || '测试点') + '）· 状态：' + esc(activeCase.status) + '</strong>' +
          (activeCase.timeMs != null ? ' · 耗时 ' + activeCase.timeMs + ' ms' : '') + '</div>' +
          (activeCase.error ? '<div style="color:var(--seal-d);margin-top:4px">原因：' + esc(activeCase.error) + '</div>' : '') +
          '<div style="margin-top:6px;font-family:var(--mono);font-size:14px;color:var(--ink2);word-break:break-all">' +
            '输入：<code>' + esc(truncStr(activeCase.input, 120) || '（空）') + '</code><br>' +
            '期望输出：<code>' + esc(truncStr(activeCase.expected, 120)) + '</code> · 你的输出：<code>' + esc(truncStr(activeCase.actual, 120) || '（无输出）') + '</code>' +
          '</div>' +
        '</div>'
      );
    }
    return html;
  }

  /* ---- 8.4 答题卡侧栏渲染 ---- */
  function openSheetDrawer() {
    var s = state.activeSession;
    var overlay = $('#sheetOverlay');
    var body = $('#sheetDrawerBody');
    if (!s || !overlay || !body) return;

    var qs = resolveSessionQuestions(s);
    var groups = [
      { title: '一、单选题', list: [] },
      { title: '二、判断题', list: [] },
      { title: '三、编程题', list: [] }
    ];
    qs.forEach(function (q, idx) {
      var entry = { q: q, idx: idx };
      if (q.type === 'single') groups[0].list.push(entry);
      else if (q.type === 'judge') groups[1].list.push(entry);
      else groups[2].list.push(entry);
    });

    var html = '<p class="muted" style="font-size:15px;margin-top:0">点击任意题号直接跳题；右上角带 ⚑ 为你标记“拿不准”的题目。</p>';
    groups.forEach(function (g) {
      if (!g.list.length) return;
      html += '<h3>' + esc(g.title) + '（共 ' + g.list.length + ' 题）</h3><div class="sheet-grid">';
      g.list.forEach(function (it) {
        var ist = s.qStates[it.q.id];
        var cls = ['q-dot'];
        if (it.idx === s.currentIdx) cls.push('current');
        else if (s.examType !== 'timed' && ist && ist.result) cls.push(ist.result);
        else if (isQuestionAnswered(it.q, ist)) cls.push('done');
        var flagHtml = (ist && ist.flagged) ? '<span class="flag-mark">⚑</span>' : '';
        html += '<button type="button" class="' + cls.join(' ') + '" data-action="jump-q" data-idx="' + it.idx + '">' + (it.idx + 1) + flagHtml + '</button>';
      });
      html += '</div>';
    });

    html += (
      '<div class="row between" style="margin-top:16px;padding-top:14px;border-top:1px solid var(--line)">' +
        '<button type="button" class="btn ghost" data-action="close-sheet">继续做题</button>' +
        '<button type="button" class="btn jade" data-action="request-submit">' + (s.examType === 'timed' ? '交卷并自动判分' : '结算本轮自测') + '</button>' +
      '</div>'
    );
    body.innerHTML = html;
    overlay.classList.remove('hide');
  }

  function closeSheetDrawer() {
    var overlay = $('#sheetOverlay');
    if (overlay) overlay.classList.add('hide');
  }

  /* ---- 8.5 自动批改成绩单与历史完整回看视图 ---- */
  function findReportById(id) {
    if (!id) return null;
    for (var i = 0; i < state.history.length; i++) {
      if (state.history[i] && state.history[i].id === id) return state.history[i];
    }
    return null;
  }

  function resolveReportQuestions(rep) {
    var list = [];
    (rep.questionRefs || []).forEach(function (ref, idx) {
      var qid = typeof ref === 'string' ? ref : (ref && ref.qid);
      var q = questionCatalog[qid];
      if (q) {
        list.push(Object.assign({}, q, { sessionNo: idx + 1 }));
      }
    });
    return list;
  }

  function renderReportView(rep) {
    var qs = resolveReportQuestions(rep);
    var modeName = rep.examType === 'timed'
      ? ('全真计时机考' + (rep.durationLimitMin ? '（' + rep.durationLimitMin + ' 分钟档）' : ''))
      : (rep.examType === 'wrong-redo' ? '错题专项重练' : '逐题自测即批');
    var missTotal = (Number(rep.wrongCount) || 0) + (Number(rep.hintedCount) || 0);

    var html = (
      '<div class="exam-subbar">' +
        '<button type="button" class="btn ghost sm" data-action="back-to-hall">← 返回模考大厅</button>' +
        '<div class="row">' +
          '<button type="button" class="btn soft sm" data-action="share-report" data-report-id="' + esc(rep.id) + '">一键把本卷发给爸爸</button>' +
          '<button type="button" class="btn ghost sm" data-action="export-single-md" data-report-id="' + esc(rep.id) + '">⬇ 导出本卷成绩单</button>' +
        '</div>' +
      '</div>'
    );

    /* 总分英雄卡 */
    html += (
      '<section class="card">' +
        '<div class="row between" style="margin-bottom:14px">' +
          '<div class="row">' +
            '<span class="tag">' + esc(modeName) + '</span>' +
            '<span class="tag neutral">交卷时间：' + esc(formatDateTime(rep.submittedAt)) + '</span>' +
            '<span class="tag neutral">用时：' + esc(formatDuration(rep.durationSec)) + '</span>' +
          '</div>' +
          '<span class="tag ' + (rep.passed60 ? 'good' : 'seal') + '">' +
            (rep.passed60
              ? ('✓ 已达 ' + (rep.passThreshold || 60) + ' 分晋级线！')
              : ('距 ' + (rep.passThreshold || 60) + ' 分晋级线还差 ' + Math.round(((rep.passThreshold || 60) - rep.totalScore) * 10) / 10 + ' 分')) +
          '</span>' +
        '</div>' +
        '<h1 style="margin-bottom:16px">' + esc(rep.paperTitle) + ' · 批改成绩单</h1>' +
        '<div class="report-hero">' +
          '<div class="total-score-circle">' +
            '<div class="muted" style="font-size:15px;font-weight:700">本卷总分</div>' +
            '<div class="total-score-num">' + rep.totalScore + ' <span style="font-size:22px;font-weight:700;color:var(--ink2)">/ ' + rep.maxScore + '</span></div>' +
            '<div class="row" style="justify-content:center;margin-top:12px">' +
              '<span class="tag good">独立首对 ' + rep.rightCount + ' 题</span>' +
              '<span class="tag tea">提示改对 ' + rep.hintedCount + ' 题</span>' +
              '<span class="tag seal">答错/未满 ' + rep.wrongCount + ' 题</span>' +
            '</div>' +
          '</div>' +
          '<div>' +
            '<div class="score-breakdown-grid">' +
              '<div class="sub-score-box"><div class="sub-score-label">单选题</div><div class="sub-score-val">' + rep.singleScore + ' <small style="font-size:14px;color:var(--ink2)">/ 30</small></div></div>' +
              '<div class="sub-score-box"><div class="sub-score-label">判断题</div><div class="sub-score-val">' + rep.judgeScore + ' <small style="font-size:14px;color:var(--ink2)">/ 20</small></div></div>' +
              '<div class="sub-score-box"><div class="sub-score-label">编程题</div><div class="sub-score-val">' + rep.codingScore + ' <small style="font-size:14px;color:var(--ink2)">/ 50</small></div></div>' +
            '</div>' +
            '<div class="row" style="margin-top:16px">' +
              (missTotal > 0
                ? '<button type="button" class="btn cinnabar" data-action="redo-report-wrongs" data-report-id="' + esc(rep.id) + '">★ 只重测本卷未稳拿的 ' + missTotal + ' 道题</button>'
                : '<span class="tag good">✓ 全卷 100% 独立一次拿下！</span>') +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>'
    );

    /* 薄弱考点汇总表（严格 <= 4 列且 nowrap） */
    if (Array.isArray(rep.tagRows) && rep.tagRows.length) {
      html += (
        '<section class="card">' +
          '<h2>考点得分与薄弱项汇总</h2>' +
          '<div class="table-wrap">' +
            '<table class="stat-table">' +
              '<thead>' +
                '<tr>' +
                  '<th>考点标签</th>' +
                  '<th class="num">得分/满分</th>' +
                  '<th class="num">待巩固/题数</th>' +
                  '<th class="num">状态</th>' +
                '</tr>' +
              '</thead>' +
              '<tbody>' +
                rep.tagRows.map(function (r) {
                  var ok = (r.miss === 0 && r.got >= r.max);
                  return (
                    '<tr>' +
                      '<td><strong>' + esc(r.tag) + '</strong></td>' +
                      '<td class="num">' + r.got + ' / ' + r.max + ' 分</td>' +
                      '<td class="num">' + r.miss + ' / ' + r.total + ' 题</td>' +
                      '<td class="num">' + (ok ? '<span class="tag good">已稳拿</span>' : '<span class="tag seal">重点补强</span>') + '</td>' +
                    '</tr>'
                  );
                }).join('') +
              '</tbody>' +
            '</table>' +
          '</div>' +
        '</section>'
      );
    }

    /* 编程题 10 测试点可视化报告与提交代码对比（优先置顶展示） */
    var codingQs = qs.filter(function (q) { return q.type === 'coding'; });
    if (codingQs.length) {
      html += '<section class="section-block"><h2>编程题多测试点诊断与 C++ 源代码对照</h2>';
      codingQs.forEach(function (q) {
        var rec = (rep.itemsMap && rep.itemsMap[q.id]) || {};
        var gr = rec.grade || { status: 'EMPTY', score: 0, maxScore: q.score, passed: 0, total: 10, cases: [] };
        var solKey = rep.id + '_' + q.id;
        var solExpanded = !!ui.expandedSolutions[solKey];

        html += (
          '<article class="card">' +
            '<div class="row between" style="margin-bottom:10px">' +
              '<div class="row">' +
                '<span class="tag">第 ' + q.sessionNo + ' 题 · ' + esc(q.title || q.shortLabel) + '</span>' +
                (q.luoguId ? '<span class="tag neutral">洛谷 ' + esc(q.luoguId) + '</span>' : '') +
              '</div>' +
              '<span class="tag ' + (gr.status === 'AC' ? 'good' : 'seal') + '">' +
                esc(gr.status) + ' · ' + gr.score + ' / ' + gr.maxScore + ' 分（通过 ' + gr.passed + '/' + gr.total + '）' +
              '</span>' +
            '</div>' +
            (gr.compileError ? '<div class="fb-box bad"><strong>编译报错：</strong>' + esc(gr.compileError) + '</div>' : '') +
            (gr.diagnosis ? '<p class="muted" style="margin-bottom:8px"><strong>判分诊断：</strong>' + esc(gr.diagnosis) + '</p>' : '') +
            renderTestCasesGrid(solKey, gr.cases) +
            '<div style="margin-top:16px">' +
              '<div class="row between" style="margin-bottom:6px">' +
                '<strong>当时提交的 C++ 源代码：</strong>' +
                '<button type="button" class="btn ghost sm" data-action="copy-submitted-code" data-report-id="' + esc(rep.id) + '" data-qid="' + esc(q.id) + '">复制我的代码</button>' +
              '</div>' +
              '<pre class="code-block" style="margin-top:0"><code>' + esc(rec.code || '// （当时未提交代码）') + '</code></pre>' +
            '</div>' +
            '<div class="row" style="margin-top:10px">' +
              '<button type="button" class="btn soft sm" data-action="toggle-rep-sol" data-solkey="' + esc(solKey) + '">' +
                (solExpanded ? '收起标准满分 C++ 参考代码' : '展开标准满分 C++ 参考代码对比') +
              '</button>' +
            '</div>' +
            (solExpanded
              ? '<div class="fb-box good" style="margin-top:12px">' +
                  '<div class="fb-title">标准满分 C++ 参考代码 &amp; 核心思路</div>' +
                  '<div style="margin-bottom:10px">' + esc(q.explain || '') + '</div>' +
                  (Array.isArray(q.pitfalls) && q.pitfalls.length
                    ? '<div style="margin-bottom:10px"><strong>常见易错点：</strong>' + esc(q.pitfalls.join('；')) + '</div>'
                    : '') +
                  '<pre class="code-block" style="margin:0"><code>' + esc(q.solutionCode || '') + '</code></pre>' +
                '</div>'
              : '') +
          '</article>'
        );
      });
      html += '</section>';
    }

    /* 全部题目逐题对照解析（可筛选只看错题/未满分） */
    var filteredQs = qs.filter(function (q) {
      if (ui.reportFilter === 'all') return true;
      var rec = rep.itemsMap && rep.itemsMap[q.id];
      return !rec || rec.result !== 'right';
    });

    html += (
      '<section class="section-block">' +
        '<div class="row between" style="margin-bottom:14px">' +
          '<h2 style="margin:0">逐题答案与详细解析</h2>' +
          '<div class="row">' +
            '<button type="button" class="btn sm ' + (ui.reportFilter === 'wrong' ? '' : 'ghost') + '" data-action="set-rep-filter" data-filter="wrong">只看错题与未稳拿 (' + missTotal + ')</button>' +
            '<button type="button" class="btn sm ' + (ui.reportFilter === 'all' ? '' : 'ghost') + '" data-action="set-rep-filter" data-filter="all">查看全部 ' + qs.length + ' 题解析</button>' +
          '</div>' +
        '</div>'
    );

    if (!filteredQs.length) {
      html += '<div class="card"><p style="margin:0">本卷没有错题！可点击右上角「查看全部 ' + qs.length + ' 题解析」回顾每道题细节。</p></div>';
    } else {
      filteredQs.forEach(function (q) {
        var rec = (rep.itemsMap && rep.itemsMap[q.id]) || { result: 'wrong', score: 0, maxScore: q.score };
        var resCls = rec.result === 'right' ? 'is-ok' : (rec.result === 'hinted' ? 'is-hinted' : 'is-miss');
        var resBadge = rec.result === 'right'
          ? '<span class="tag good">✓ 独立首对 +' + rec.score + '分</span>'
          : (rec.result === 'hinted'
              ? '<span class="tag tea">✨ 提示改对 +' + rec.score + '分</span>'
              : '<span class="tag seal">✕ 待巩固 ' + rec.score + '/' + rec.maxScore + '分</span>');

        html += '<article class="review-card ' + resCls + '">';
        html += (
          '<div class="row between" style="margin-bottom:8px">' +
            '<div class="row">' +
              '<strong>第 ' + q.sessionNo + ' 题（' + esc(q.shortLabel) + '）</strong>' +
              (q.tag ? '<span class="tag neutral">' + esc(q.tag) + '</span>' : '') +
            '</div>' +
            resBadge +
          '</div>'
        );

        if (q.type === 'coding') {
          html += (
            '<p class="muted" style="margin-bottom:6px">编程题详情与 10 组测试点请见上方《编程题多测试点诊断》卡片。<strong>核心思路：</strong>' + esc(q.explain || '') + '</p>'
          );
        } else {
          html += '<div class="q-stem" style="font-size:17px;margin-bottom:10px">' + esc(q.stem) + '</div>';
          if (q.code) {
            html += '<pre class="code-block"><code>' + esc(q.code) + '</code></pre>';
          }
          if (q.type === 'single' && Array.isArray(q.options)) {
            html += '<div style="margin:8px 0 12px;display:grid;gap:6px">';
            q.options.forEach(function (o) {
              var isAns = (o.key === q.answer);
              var isUser = (rec.choice === o.key);
              var bg = isAns ? 'var(--good-soft)' : (isUser ? 'var(--seal-soft)' : 'var(--bg)');
              var bd = isAns ? 'var(--good)' : (isUser ? 'var(--seal)' : 'var(--line)');
              html += (
                '<div style="padding:8px 12px;border-radius:10px;border:1.5px solid ' + bd + ';background:' + bg + ';font-size:16px">' +
                  '<strong>' + esc(o.key) + '.</strong> ' + esc(o.text) +
                  (isAns ? ' &nbsp;<strong>（✓ 标准答案）</strong>' : '') +
                  (!isAns && isUser ? ' &nbsp;<strong>（✕ 当时所选）</strong>' : '') +
                '</div>'
              );
            });
            html += '</div>';
          } else if (q.type === 'judge') {
            var uTxt = rec.choice === 'T' ? '✓ 正确' : (rec.choice === 'F' ? '✗ 错误' : '未作答');
            var aTxt = q.answer === 'T' ? '✓ 正确' : '✗ 错误';
            html += '<p style="font-size:16px"><strong>你的作答：</strong>' + esc(uTxt) + ' &nbsp;|&nbsp; <strong>标准答案：</strong><span style="color:var(--good-d);font-weight:800">' + esc(aTxt) + '</span></p>';
          }
          html += '<div style="background:var(--bg);padding:12px 14px;border-radius:10px;font-size:16px"><strong>解析：</strong>' + esc(q.explain || '') + '</div>';
        }
        html += '</article>';
      });
    }

    html += (
      '<div class="row between" style="margin-top:20px">' +
        '<button type="button" class="btn ghost" data-action="back-to-hall">← 返回模考大厅</button>' +
        (missTotal > 0
          ? '<button type="button" class="btn cinnabar" data-action="redo-report-wrongs" data-report-id="' + esc(rep.id) + '">★ 只重测本卷错题 (' + missTotal + ' 题)</button>'
          : '') +
      '</div>' +
    '</section>'
    );

    return html;
  }

  /* ================= 9. 分享给家长、Markdown 成绩单导出、JSON 备份导入导出 ================= */
  function buildShareSummaryText(rep) {
    var meta = CHILD_META[WHO];
    if (!rep) {
      var wb = getActiveWrongItems();
      return meta.label + ' GESP C++ 一级模拟考进度：已完成 ' + state.history.length + ' 次真题训练，当前待巩固错题 ' + wb.active.length + ' 道，已掌握 ' + wb.graduatedCount + ' 道。';
    }
    var modeTxt = rep.examType === 'timed' ? '全真机考' : (rep.examType === 'wrong-redo' ? '错题重练' : '逐题自测');
    var lines = [
      '【GESP C++ 一级模考成绩单】' + meta.label + (MODE === 'test' ? '（家长测试）' : ''),
      '试卷：' + rep.paperTitle + '（' + modeTxt + '）',
      '总分：' + rep.totalScore + ' / ' + rep.maxScore + ' 分' + (rep.passed60 ? '（✓ 已达晋级线）' : '（未达60分线）'),
      '分项：单选 ' + rep.singleScore + '/30 · 判断 ' + rep.judgeScore + '/20 · 编程 ' + rep.codingScore + '/50',
      '掌握：独立首对 ' + rep.rightCount + ' 题 · 提示改对 ' + rep.hintedCount + ' 题 · 答错 ' + rep.wrongCount + ' 题',
      '用时：' + formatDuration(rep.durationSec) + '（' + formatDateTime(rep.submittedAt) + '）'
    ];
    if (Array.isArray(rep.weakTags) && rep.weakTags.length) {
      lines.push('待补强考点：' + rep.weakTags.slice(0, 5).join('、'));
    }
    return lines.join('\n');
  }

  function buildReportMarkdown(reports) {
    var meta = CHILD_META[WHO];
    var md = ['# GESP C++ 一级模考成绩档案 · ' + meta.label, '', '导出时间：' + formatDateTime(nowIso()), ''];
    reports.forEach(function (rep, idx) {
      md.push('## ' + (idx + 1) + '. ' + rep.paperTitle + '（' + rep.totalScore + ' / ' + rep.maxScore + ' 分）');
      md.push('- 交卷时间：' + formatDateTime(rep.submittedAt));
      md.push('- 模式：' + (rep.examType === 'timed' ? '全真计时机考' : (rep.examType === 'wrong-redo' ? '错题专项重练' : '逐题自测即批')) + ' · 用时：' + formatDuration(rep.durationSec));
      md.push('- 分项得分：单选 ' + rep.singleScore + ' / 判断 ' + rep.judgeScore + ' / 编程 ' + rep.codingScore);
      md.push('- 独立首对 ' + rep.rightCount + ' 题 · 提示改对 ' + rep.hintedCount + ' 题 · 待巩固 ' + rep.wrongCount + ' 题');
      if (rep.weakTags && rep.weakTags.length) {
        md.push('- 薄弱考点：' + rep.weakTags.join('、'));
      }
      var qs = resolveReportQuestions(rep);
      qs.forEach(function (q) {
        if (q.type === 'coding') {
          var rec = (rep.itemsMap && rep.itemsMap[q.id]) || {};
          var gr = rec.grade || {};
          md.push('', '### 编程题：' + (q.title || q.shortLabel) + '（' + (gr.score || 0) + '/' + (q.score || 25) + ' 分 · ' + (gr.status || 'EMPTY') + '）');
          md.push('```cpp', String(rec.code || '// 未提交代码'), '```');
        }
      });
      md.push('');
    });
    return md.join('\n');
  }

  function downloadBlob(filename, content, mime) {
    var blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 300);
  }

  function shareTextToParent(rep) {
    var title = CHILD_META[WHO].label + ' · GESP C++ 模考成绩汇报';
    var text = buildShareSummaryText(rep);
    if (window.V2Records && typeof window.V2Records.share === 'function') {
      window.V2Records.share(title, text).then(function (res) {
        if (res === 'shared') showToast('已打开系统分享面板');
      }).catch(function (err) { void err; /* expected fallback */ });
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast('成绩汇报已复制到剪贴板，可直接粘贴发给爸爸');
      }).catch(function (err) { void err; /* expected fallback */ });
    }
  }

  /* ================= 10. 全局事件委托与编辑器键盘增强 ================= */
  function handleRequestSubmit() {
    flushPendingCodeSave();
    closeSheetDrawer();
    var s = state.activeSession;
    if (!s) return;
    var qs = resolveSessionQuestions(s);
    var unanswered = [];
    var flagged = [];
    qs.forEach(function (q, idx) {
      var st = s.qStates[q.id];
      if (!isQuestionAnswered(q, st)) unanswered.push({ idx: idx, no: idx + 1, label: q.shortLabel });
      if (st && st.flagged) flagged.push({ idx: idx, no: idx + 1 });
    });

    var bodyHtml = '';
    if (unanswered.length > 0) {
      bodyHtml += '<p style="color:var(--seal-d);font-weight:700">还有 ' + unanswered.length + ' 道题尚未作答（点题号可直接跳去补做）：</p>';
      bodyHtml += '<div class="row" style="margin-bottom:12px">' + unanswered.slice(0, 14).map(function (u) {
        return '<button type="button" class="btn ghost sm" data-action="modal-jump-q" data-idx="' + u.idx + '">第 ' + u.no + ' 题</button>';
      }).join('') + (unanswered.length > 14 ? '<span class="muted">等…</span>' : '') + '</div>';
    } else {
      bodyHtml += '<p>全部 <strong>' + qs.length + '</strong> 道题均已作答完毕！</p>';
    }
    if (flagged.length > 0) {
      bodyHtml += '<p>你标记了 <strong>' + flagged.length + '</strong> 道「⚑ 拿不准」题目：' + flagged.map(function (f) { return '第' + f.no + '题'; }).join('、') + '。</p>';
    }
    bodyHtml += '<p class="muted" style="margin-bottom:0">确认现在交卷并自动批改全部题目与编程测试点吗？</p>';

    openModal({
      title: s.examType === 'timed' ? '确认交卷并自动批改' : '确认结算本轮自测成绩单',
      html: bodyHtml,
      buttons: [
        { label: '再检查一下', variant: 'ghost', onClick: closeModal },
        {
          label: s.examType === 'timed' ? '确认交卷判分 ✓' : '确认结算成绩单 ✓',
          variant: 'jade',
          onClick: function () {
            closeModal();
            finalizeCurrentSession(false);
          }
        }
      ]
    });
  }

  document.addEventListener('click', function (e) {
    var target = e.target && e.target.closest ? e.target.closest('[data-action]') : null;
    if (!target) {
      if (e.target && e.target.id === 'sheetOverlay') closeSheetDrawer();
      if (e.target && e.target.id === 'modalOverlay') closeModal();
      return;
    }

    var act = target.getAttribute('data-action');

    if (act === 'modal-btn') {
      var mkey = target.getAttribute('data-mkey');
      if (mkey && typeof modalCallbacks[mkey] === 'function') {
        modalCallbacks[mkey]();
      } else {
        closeModal();
      }
      return;
    }

    if (act === 'modal-jump-q') {
      var jIdx = Number(target.getAttribute('data-idx')) || 0;
      closeModal();
      if (state.activeSession) {
        state.activeSession.currentIdx = jIdx;
        saveState();
        render();
      }
      return;
    }

    if (act === 'open-who-picker') {
      flushPendingCodeSave();
      stopExamTicker();
      ui.view = 'who-picker';
      render();
      return;
    }

    if (act === 'pick-who') {
      selectWho(target.getAttribute('data-who'));
      return;
    }

    if (act === 'toggle-parent-test') {
      toggleParentTestMode();
      return;
    }

    if (act === 'set-dur') {
      var pid = target.getAttribute('data-paper');
      var dur = Number(target.getAttribute('data-dur')) === 60 ? 60 : 120;
      if (pid) {
        state.durationPref[pid] = dur;
        saveState();
        render();
      }
      return;
    }

    if (act === 'start-timed' || act === 'start-practice') {
      var paperId = target.getAttribute('data-paper');
      var pObj = paperMap[paperId];
      if (!pObj) return;
      var isTimed = (act === 'start-timed');
      var chosenDur = Number(state.durationPref[paperId]) === 60 ? 60 : 120;
      requestStartSession({
        paperId: pObj.id,
        paperTitle: pObj.title,
        examType: isTimed ? 'timed' : 'practice',
        durationMinutes: isTimed ? chosenDur : 0,
        questions: pObj.allQuestions
      });
      return;
    }

    if (act === 'start-wrong-book') {
      var wb = getActiveWrongItems();
      if (!wb.active.length) return;
      var wQuestions = wb.active.map(function (w) { return questionCatalog[w.qid]; }).filter(Boolean);
      requestStartSession({
        paperId: 'wrong-book-pack',
        paperTitle: CHILD_META[WHO].call + '的错题专项重练（' + wQuestions.length + ' 题）',
        examType: 'wrong-redo',
        durationMinutes: 0,
        questions: wQuestions
      });
      return;
    }

    if (act === 'resume-session') {
      resumeActiveSession();
      return;
    }

    if (act === 'abandon-session') {
      openModal({
        title: '放弃未交卷的答卷草稿？',
        html: '<p>放弃后，当前未交卷草稿里的选项与临时 C++ 代码将被清空（历史已交卷的成绩档案不受影响）。</p>',
        buttons: [
          { label: '保留草稿', variant: 'ghost', onClick: closeModal },
          {
            label: '确认放弃草稿',
            variant: 'cinnabar',
            onClick: function () {
              state.activeSession = null;
              saveState();
              closeModal();
              render();
              showToast('已清除未交卷草稿');
            }
          }
        ]
      });
      return;
    }

    if (act === 'save-and-hall' || act === 'back-to-hall') {
      flushPendingCodeSave();
      stopExamTicker();
      ui.view = 'hall';
      render();
      window.scrollTo(0, 0);
      return;
    }

    if (act === 'toggle-pause') {
      flushPendingCodeSave();
      ui.paused = !ui.paused;
      render();
      return;
    }

    if (act === 'toggle-sheet') {
      flushPendingCodeSave();
      openSheetDrawer();
      return;
    }

    if (act === 'close-sheet') {
      closeSheetDrawer();
      return;
    }

    if (act === 'jump-q') {
      flushPendingCodeSave();
      closeSheetDrawer();
      var idx = Number(target.getAttribute('data-idx')) || 0;
      if (state.activeSession) {
        state.activeSession.currentIdx = idx;
        ui.resetCodeConfirmQid = '';
        saveState();
        render();
        window.scrollTo(0, 0);
      }
      return;
    }

    if (act === 'prev-q' || act === 'next-q') {
      flushPendingCodeSave();
      var s = state.activeSession;
      if (!s) return;
      var qs = resolveSessionQuestions(s);
      var delta = act === 'prev-q' ? -1 : 1;
      var nextIdx = Math.min(Math.max(0, (s.currentIdx || 0) + delta), qs.length - 1);
      s.currentIdx = nextIdx;
      ui.resetCodeConfirmQid = '';
      saveState();
      render();
      window.scrollTo(0, 0);
      return;
    }

    if (act === 'toggle-flag') {
      var fQid = target.getAttribute('data-qid');
      if (state.activeSession && state.activeSession.qStates[fQid]) {
        var fst = state.activeSession.qStates[fQid];
        fst.flagged = !fst.flagged;
        state.activeSession.savedAt = nowIso();
        saveState();
        render();
      }
      return;
    }

    if (act === 'pick-opt') {
      var oQid = target.getAttribute('data-qid');
      var oVal = target.getAttribute('data-val');
      if (state.activeSession && state.activeSession.qStates[oQid]) {
        var ost = state.activeSession.qStates[oQid];
        if (state.activeSession.examType !== 'timed' && ost.status === 'graded') return;
        ost.choice = oVal;
        if (ost.excluded && ost.excluded[oVal]) delete ost.excluded[oVal];
        state.activeSession.dirtyForLeaveReport = true;
        state.activeSession.savedAt = nowIso();
        saveState();
        render();
      }
      return;
    }

    if (act === 'toggle-excl') {
      var eQid = target.getAttribute('data-qid');
      var eVal = target.getAttribute('data-val');
      if (state.activeSession && state.activeSession.qStates[eQid]) {
        var est = state.activeSession.qStates[eQid];
        est.excluded = est.excluded || {};
        if (est.excluded[eVal]) {
          delete est.excluded[eVal];
        } else {
          est.excluded[eVal] = true;
          if (est.choice === eVal) est.choice = '';
        }
        state.activeSession.savedAt = nowIso();
        saveState();
        render();
      }
      return;
    }

    if (act === 'check-obj') {
      var cQid = target.getAttribute('data-qid');
      var qObj = questionCatalog[cQid];
      if (!qObj || !state.activeSession || !state.activeSession.qStates[cQid]) return;
      var cst = state.activeSession.qStates[cQid];
      if (!cst.choice || cst.status === 'graded') return;

      cst.attempts = (Number(cst.attempts) || 0) + 1;
      state.activeSession.dirtyForLeaveReport = true;

      if (cst.choice === qObj.answer) {
        cst.status = 'graded';
        cst.result = (cst.attempts === 1) ? 'right' : 'hinted';
      } else {
        cst.triedWrong = Array.isArray(cst.triedWrong) ? cst.triedWrong : [];
        if (cst.triedWrong.indexOf(cst.choice) === -1) cst.triedWrong.push(cst.choice);
        if (cst.attempts === 1) {
          cst.status = 'hint1';
          cst.choice = '';
        } else {
          cst.status = 'graded';
          cst.result = 'wrong';
        }
      }
      state.activeSession.savedAt = nowIso();
      saveState();
      render();
      return;
    }

    if (act === 'fill-sample') {
      flushPendingCodeSave();
      var sQid = target.getAttribute('data-qid');
      var sIdx = Number(target.getAttribute('data-sidx')) || 0;
      var sq = questionCatalog[sQid];
      if (sq && Array.isArray(sq.samples) && sq.samples[sIdx] && state.activeSession) {
        var sst = state.activeSession.qStates[sQid];
        sst.stdin = String(sq.samples[sIdx].input == null ? '' : sq.samples[sIdx].input);
        saveState();
        var stdinBox = $('#stdinInput');
        if (stdinBox) stdinBox.value = sst.stdin;
        showToast('已填入样例 #' + (sIdx + 1) + ' 输入');
        var rp = $('#runnerPanel');
        if (rp && rp.scrollIntoView) rp.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      return;
    }

    if (act === 'clear-stdin') {
      flushPendingCodeSave();
      var clQid = target.getAttribute('data-qid');
      if (state.activeSession && state.activeSession.qStates[clQid]) {
        state.activeSession.qStates[clQid].stdin = '';
        saveState();
        var sb = $('#stdinInput');
        if (sb) { sb.value = ''; sb.focus(); }
      }
      return;
    }

    if (act === 'insert-snippet') {
      var snip = target.getAttribute('data-snip') || '';
      var ed = $('#cppEditor');
      if (ed && snip) {
        var start = ed.selectionStart || 0;
        var end = ed.selectionEnd || 0;
        var val = ed.value;
        ed.value = val.slice(0, start) + snip + val.slice(end);
        ed.selectionStart = ed.selectionEnd = start + snip.length;
        ed.focus();
        ed.dispatchEvent(new Event('input', { bubbles: true }));
      }
      return;
    }

    if (act === 'ask-reset-code') {
      flushPendingCodeSave();
      ui.resetCodeConfirmQid = target.getAttribute('data-qid') || '';
      render();
      return;
    }

    if (act === 'cancel-reset-code') {
      flushPendingCodeSave();
      ui.resetCodeConfirmQid = '';
      render();
      return;
    }

    if (act === 'confirm-reset-code') {
      var rQid = target.getAttribute('data-qid');
      var rq = questionCatalog[rQid];
      if (rq && state.activeSession && state.activeSession.qStates[rQid]) {
        state.activeSession.qStates[rQid].code = defaultStarterCode(rq);
        state.activeSession.savedAt = nowIso();
        saveState();
      }
      ui.resetCodeConfirmQid = '';
      render();
      showToast('已恢复初始 C++ 框架');
      return;
    }

    if (act === 'run-cpp') {
      flushPendingCodeSave();
      var runQid = target.getAttribute('data-qid');
      var runQ = questionCatalog[runQid];
      if (!runQ || !state.activeSession || !state.activeSession.qStates[runQid]) return;
      var runSt = state.activeSession.qStates[runQid];
      var res = safeRunCpp(runSt.code, runSt.stdin);
      var sampleNote = '';
      var sampleOk = false;

      if (res.status === 'OK' && Array.isArray(runQ.samples)) {
        var trimmedIn = String(runSt.stdin || '').trim();
        runQ.samples.forEach(function (sp, idx) {
          if (String(sp.input == null ? '' : sp.input).trim() === trimmedIn) {
            sampleOk = compareSampleOut(res.stdout, sp.output);
            sampleNote = sampleOk
              ? ('✓ 与题目样例 #' + (idx + 1) + ' 标准输出完全一致！别忘了再自造 0 或极大值测测边界。')
              : ('⚠ 与题目样例 #' + (idx + 1) + ' 标准输出不一致（期望输出：' + truncStr(String(sp.output || '').trim(), 60) + '）');
          }
        });
      }

      runSt.lastRun = Object.assign({}, res, { sampleNote: sampleNote, sampleOk: sampleOk });
      state.activeSession.dirtyForLeaveReport = true;
      state.activeSession.savedAt = nowIso();
      saveState();
      render();
      return;
    }

    if (act === 'show-coding-hint') {
      flushPendingCodeSave();
      var hQid = target.getAttribute('data-qid');
      if (state.activeSession && state.activeSession.qStates[hQid]) {
        state.activeSession.qStates[hQid].usedHint = true;
        saveState();
        render();
      }
      return;
    }

    if (act === 'grade-cpp') {
      flushPendingCodeSave();
      var gQid = target.getAttribute('data-qid');
      var gQ = questionCatalog[gQid];
      if (!gQ || !state.activeSession || !state.activeSession.qStates[gQid]) return;
      var gst = state.activeSession.qStates[gQid];
      gst.gradeAttempts = (Number(gst.gradeAttempts) || 0) + 1;
      var grRes = safeGradeCpp(gst.code, gQ.testCases, gQ.score || 25);
      gst.lastGrade = grRes;

      if (grRes.status === 'AC') {
        if (gst.peekedSolution) gst.result = 'wrong';
        else if (gst.gradeAttempts === 1 && !gst.usedHint) gst.result = 'right';
        else gst.result = 'hinted';
        gst.status = 'graded';
      } else {
        gst.result = 'wrong';
      }

      state.activeSession.dirtyForLeaveReport = true;
      state.activeSession.savedAt = nowIso();
      saveState();
      render();
      return;
    }

    if (act === 'toggle-live-sol') {
      flushPendingCodeSave();
      var lsQid = target.getAttribute('data-qid');
      var key = 'live_' + lsQid;
      ui.expandedSolutions[key] = !ui.expandedSolutions[key];
      render();
      return;
    }

    if (act === 'second-help-sol') {
      flushPendingCodeSave();
      var shQid = target.getAttribute('data-qid');
      openModal({
        title: '确认展开标准满分参考代码？',
        html: '<p>为了避免未独立思考就先看代码，现在展开参考代码后，本题本轮将记为<strong>未独立完成</strong>并自动收入错题本，留待下次独立重做巩固。</p>',
        buttons: [
          { label: '我再自己改改看', variant: 'ghost', onClick: closeModal },
          {
            label: '确认展开学习参考代码',
            variant: '',
            onClick: function () {
              if (state.activeSession && state.activeSession.qStates[shQid]) {
                state.activeSession.qStates[shQid].peekedSolution = true;
                saveState();
              }
              ui.expandedSolutions['live_' + shQid] = true;
              closeModal();
              render();
            }
          }
        ]
      });
      return;
    }

    if (act === 'pick-case') {
      flushPendingCodeSave();
      var pcQid = target.getAttribute('data-qid');
      var cNo = Number(target.getAttribute('data-cno')) || 1;
      ui.selectedCaseKey[pcQid] = cNo;
      render();
      return;
    }

    if (act === 'request-submit') {
      handleRequestSubmit();
      return;
    }

    if (act === 'open-report') {
      var repId = target.getAttribute('data-report-id');
      var found = findReportById(repId);
      if (found) {
        ui.activeReportId = found.id;
        ui.reportFilter = (found.wrongCount + found.hintedCount > 0) ? 'wrong' : 'all';
        ui.view = 'report';
        render();
        window.scrollTo(0, 0);
      }
      return;
    }

    if (act === 'set-rep-filter') {
      ui.reportFilter = target.getAttribute('data-filter') === 'all' ? 'all' : 'wrong';
      render();
      return;
    }

    if (act === 'toggle-rep-sol') {
      var sk = target.getAttribute('data-solkey');
      if (sk) {
        ui.expandedSolutions[sk] = !ui.expandedSolutions[sk];
        render();
      }
      return;
    }

    if (act === 'copy-submitted-code') {
      var crId = target.getAttribute('data-report-id');
      var cqId = target.getAttribute('data-qid');
      var crep = findReportById(crId);
      var codeToCopy = (crep && crep.itemsMap && crep.itemsMap[cqId] && crep.itemsMap[cqId].code) || '';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(codeToCopy).then(function () {
          showToast('已复制提交的 C++ 代码到剪贴板');
        }).catch(function (err) { void err; /* expected fallback */ });
      }
      return;
    }

    if (act === 'redo-report-wrongs') {
      var rrId = target.getAttribute('data-report-id');
      var rrep = findReportById(rrId);
      if (!rrep) return;
      var rQs = resolveReportQuestions(rrep).filter(function (q) {
        var rec = rrep.itemsMap && rrep.itemsMap[q.id];
        return !rec || rec.result !== 'right';
      });
      if (!rQs.length) return;
      requestStartSession({
        paperId: 'report-wrong-' + rrep.paperId,
        paperTitle: '本卷错题重练 · ' + rrep.paperTitle + '（' + rQs.length + ' 题）',
        examType: 'wrong-redo',
        durationMinutes: 0,
        questions: rQs
      });
      return;
    }

    if (act === 'sync-cloud') {
      if (window.V2Records && typeof window.V2Records.syncNow === 'function') {
        showToast('正在同步本机学习记录……');
        window.V2Records.syncNow().then(function (r) {
          if (r && r.pending === 0) {
            showToast('✓ 学习记录同步完成');
          } else {
            showToast('已保存本机队列（待连接接收站时自动补发）');
          }
        }).catch(function () {
          showToast('记录已安全保存在本机');
        });
      } else {
        showToast('记录已安全保存在本机');
      }
      return;
    }

    if (act === 'share-parent') {
      shareTextToParent(state.history[0] || null);
      return;
    }

    if (act === 'share-report') {
      var sr = findReportById(target.getAttribute('data-report-id'));
      shareTextToParent(sr || state.history[0] || null);
      return;
    }

    if (act === 'export-md') {
      if (!state.history.length) return;
      var mdAll = buildReportMarkdown(state.history);
      downloadBlob('GESP模考成绩单-' + WHO + '-' + MODE + '.md', mdAll, 'text/markdown;charset=utf-8');
      showToast('已导出 Markdown 成绩单');
      return;
    }

    if (act === 'export-single-md') {
      var singleRep = findReportById(target.getAttribute('data-report-id'));
      if (!singleRep) return;
      var mdOne = buildReportMarkdown([singleRep]);
      downloadBlob('GESP成绩单-' + WHO + '-' + singleRep.paperId + '.md', mdOne, 'text/markdown;charset=utf-8');
      showToast('已导出本卷 Markdown 成绩单');
      return;
    }

    if (act === 'export-json') {
      var jsonStr = JSON.stringify(state, null, 2);
      downloadBlob('GESP模考备份-' + WHO + '-' + MODE + '.json', jsonStr, 'application/json;charset=utf-8');
      showToast('已导出 JSON 完整备份');
      return;
    }

    if (act === 'trigger-import-json') {
      var inp = $('#importFileInput');
      if (inp) {
        inp.value = '';
        inp.click();
      }
      return;
    }
  });

  /* 编辑器实时防抖落盘与 Tab 4空格缩进 */
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!el || !state.activeSession) return;

    if (el.id === 'cppEditor') {
      var qid = el.getAttribute('data-qid');
      var st = state.activeSession.qStates[qid];
      if (!st) return;
      st.code = el.value;
      state.activeSession.dirtyForLeaveReport = true;
      var statsEl = $('#editorStats');
      var lines = el.value.split('\n').length;
      var chars = el.value.length;
      if (statsEl) statsEl.textContent = lines + ' 行 · ' + chars + ' 字符 · 正在自动保存…';

      clearTimeout(codeSaveTimer);
      codeSaveTimer = setTimeout(function () {
        codeSaveTimer = 0;
        if (state.activeSession) {
          state.activeSession.savedAt = nowIso();
          saveState();
        }
        var s2 = $('#editorStats');
        if (s2) s2.textContent = lines + ' 行 · ' + chars + ' 字符 · 已自动保存 ✓';
      }, 220);
      return;
    }

    if (el.id === 'stdinInput') {
      var sqid = el.getAttribute('data-qid');
      var sst = state.activeSession.qStates[sqid];
      if (!sst) return;
      sst.stdin = el.value;
      clearTimeout(codeSaveTimer);
      codeSaveTimer = setTimeout(function () {
        codeSaveTimer = 0;
        saveState();
      }, 250);
    }
  });

  document.addEventListener('keydown', function (e) {
    var el = e.target;
    if (!el || el.id !== 'cppEditor') return;

    if (e.key === 'Tab') {
      e.preventDefault();
      var start = el.selectionStart || 0;
      var end = el.selectionEnd || 0;
      var val = el.value;

      if (!e.shiftKey && start === end) {
        el.value = val.slice(0, start) + '    ' + val.slice(end);
        el.selectionStart = el.selectionEnd = start + 4;
      } else {
        var lineStart = val.lastIndexOf('\n', start - 1) + 1;
        var block = val.slice(lineStart, end);
        var lines = block.split('\n');
        var replaced = lines.map(function (ln) {
          if (e.shiftKey) return ln.replace(/^ {1,4}/, '');
          return '    ' + ln;
        }).join('\n');
        el.value = val.slice(0, lineStart) + replaced + val.slice(end);
        el.selectionStart = lineStart;
        el.selectionEnd = lineStart + replaced.length;
      }
      el.dispatchEvent(new Event('input', { bubbles: true }));
      return;
    }

    if (e.key === 'Enter') {
      var pos = el.selectionStart || 0;
      var endPos = el.selectionEnd || 0;
      if (pos === endPos) {
        var v = el.value;
        var ls = v.lastIndexOf('\n', pos - 1) + 1;
        var curLine = v.slice(ls, pos);
        var m = curLine.match(/^[ \t]*/);
        var indent = m ? m[0] : '';
        if (/\{\s*$/.test(curLine)) indent += '    ';
        if (indent) {
          e.preventDefault();
          el.value = v.slice(0, pos) + '\n' + indent + v.slice(endPos);
          el.selectionStart = el.selectionEnd = pos + 1 + indent.length;
          el.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }
    }
  });

  /* JSON 备份导入处理 */
  var importInput = $('#importFileInput');
  if (importInput) {
    importInput.addEventListener('change', function () {
      var file = importInput.files && importInput.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var parsed = JSON.parse(String(reader.result || ''));
          if (!parsed || typeof parsed !== 'object' || (!Array.isArray(parsed.history) && !parsed.wrongBook)) {
            showToast('备份文件格式不正确，请选择本软件导出的 JSON 文件');
            return;
          }
          var histCnt = Array.isArray(parsed.history) ? parsed.history.length : 0;
          openModal({
            title: '确认导入备份记录？',
            html: '<p>检测到备份中含 <strong>' + histCnt + '</strong> 条历史模考档案。确认合并导入到当前<strong>「' + esc(CHILD_META[WHO].label) + '」</strong>（' + (MODE === 'test' ? '测试模式' : '正式模式') + '）档案中吗？</p>',
            buttons: [
              { label: '取消', variant: 'ghost', onClick: closeModal },
              {
                label: '确认导入合并',
                variant: '',
                onClick: function () {
                  var existingIds = {};
                  state.history.forEach(function (h) { if (h && h.id) existingIds[h.id] = true; });
                  (Array.isArray(parsed.history) ? parsed.history : []).forEach(function (h) {
                    if (h && h.id && !existingIds[h.id]) {
                      state.history.push(h);
                      existingIds[h.id] = true;
                    }
                  });
                  state.history.sort(function (a, b) {
                    return String(b.submittedAt || '').localeCompare(String(a.submittedAt || ''));
                  });
                  if (parsed.wrongBook && typeof parsed.wrongBook === 'object') {
                    state.wrongBook = Object.assign({}, parsed.wrongBook, state.wrongBook);
                  }
                  saveState();
                  closeModal();
                  render();
                  showToast('✓ 已成功导入备份档案');
                }
              }
            ]
          });
        } catch (err) {
          showToast('解析 JSON 文件失败，请检查文件是否完整');
        }
      };
      reader.readAsText(file, 'utf-8');
    });
  }

  /* 页面隐藏或关闭时自动落盘并上报未交卷进展 */
  window.addEventListener('pagehide', handlePageLeave);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') {
      handlePageLeave();
    }
  });

  /* ================= 11. 启动入口 ================= */
  initPaperCatalog();
  render();
})();
