/* 英数错题每日复习课 (Study Portal V2 · apps/v2/core-clinic/app.js)
   教学流程：原卷错因分析 → 互动图解讲解+思考提问 → 分三步默记要点/原声跟读 → 原题重做+同类练习 → 隔天或综合测验2次独立全对即为已掌握
   物理隔离：sp2.core-clinic:kenton:<formal|test> 与 sp2.core-clinic:eddey:<formal|test> 100% 独立
   记录同步：完成单课练习、完成综合测验或离开页面时经 window.V2Records.enqueue({ app: 'core-clinic', ... }) 上报 */
(function () {
  'use strict';

  var params = new URLSearchParams(location.search);
  var initWho = params.get('who') || params.get('child') || 'kenton';
  var WHO = initWho === 'eddey' ? 'eddey' : 'kenton';
  var isLocalPreview = !/(^|\.)eddeyyang\.github\.io$/.test(location.hostname);
  var TEST = ['1', 'true'].indexOf(params.get('test') || '') >= 0 || params.get('mode') === 'test' || isLocalPreview;

  var AUDIO_BASE = '../../../apps/audio/v2-core-clinic/';
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function todayIso() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function nowLabel() {
    var d = new Date();
    return String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') + ' ' +
      String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  function storageKey() {
    return 'sp2.core-clinic:' + WHO + ':' + (TEST ? 'test' : 'formal');
  }

  function defaultState() {
    return {
      v: 1,
      who: WHO,
      mode: TEST ? 'test' : 'formal',
      lightMode: false,
      selectedDay: 1,
      cores: {},
      history: [],
      unsentItems: []
    };
  }

  var state = defaultState();
  var ui = {
    tab: 'plan',
    coreId: null,
    lessonStep: 1,
    guidedPicked: null,
    guidedPassed: {},
    mantraStage: 1,
    clozePeeked: {},
    mantraConfirmed: {},
    quizSession: null,
    mapFilter: 'all',
    examSession: null,
    currentAudioId: null,
    currentAudioLabel: ''
  };

  var roundId = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);

  function getData() {
    var all = window.CORE_CLINIC_DATA || {};
    return all[WHO] || null;
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(storageKey());
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.v === 1 && parsed.who === WHO) {
          state = Object.assign(defaultState(), parsed);
          state.cores = parsed.cores || {};
          state.history = Array.isArray(parsed.history) ? parsed.history : [];
          state.unsentItems = Array.isArray(parsed.unsentItems) ? parsed.unsentItems : [];
          return;
        }
      }
    } catch (e) {}
    state = defaultState();
  }

  function saveState() {
    try {
      localStorage.setItem(storageKey(), JSON.stringify(state));
    } catch (e) {}
  }

  function getCoreRec(coreId) {
    if (!state.cores[coreId]) {
      state.cores[coreId] = {
        studiedCount: 0,
        indepPasses: 0,
        indepDays: [],
        blindPassed: false,
        assistedPasses: 0,
        lastResult: null,
        lastAt: null,
        cleared: false,
        step1: false,
        step2: false,
        step3: false
      };
    }
    return state.cores[coreId];
  }

  function coreStatusInfo(coreId) {
    var r = state.cores[coreId];
    if (!r || (!r.studiedCount && !r.lastResult)) {
      return { code: 'todo', label: '待学习', pillCls: 'neutral' };
    }
    if (r.cleared) {
      return { code: 'cleared', label: '已掌握 ✓', pillCls: 'good' };
    }
    if (r.indepPasses >= 1) {
      return { code: 'half', label: '已独立答对 1/2', pillCls: 'math' };
    }
    if (r.lastResult === 'assisted') {
      return { code: 'assisted', label: '订正通过·待独立再测', pillCls: 'seal' };
    }
    return { code: 'retry', label: '需再练习', pillCls: 'seal' };
  }

  /* ---------- 语音播放（纯预合成真人神经网络 MP3，零系统机械音） ---------- */
  var toastTimer = null;
  function showToast(msg) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('on'); }, 2600);
  }

  function stopAudio() {
    var audio = $('#clinicAudio');
    if (audio) {
      try { audio.pause(); audio.currentTime = 0; } catch (e) {}
    }
    ui.currentAudioId = null;
    var dock = $('#audioDock');
    var stopBtn = $('#topStopBtn');
    if (dock) dock.classList.add('hide');
    if (stopBtn) stopBtn.classList.add('hide');
  }

  function playAudio(audioId, title, sub) {
    if (!audioId) return;
    var audio = $('#clinicAudio');
    if (!audio) return;
    stopAudio();
    ui.currentAudioId = audioId;
    ui.currentAudioLabel = title || '真人语音导讲';
    audio.src = AUDIO_BASE + audioId + '.mp3';
    var dock = $('#audioDock');
    var stopBtn = $('#topStopBtn');
    if ($('#audioDockTitle')) $('#audioDockTitle').textContent = ui.currentAudioLabel;
    if ($('#audioDockSub')) $('#audioDockSub').textContent = sub || '神经网络真人语音 · 随时可点停止';
    if (dock) dock.classList.remove('hide');
    if (stopBtn) stopBtn.classList.remove('hide');

    var p = audio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(function () {
        showToast('当前音频未能自动播放，请再点一次按钮试听');
      });
    }
  }

  /* ---------- V2Records 学习记录上报 ---------- */
  function queueItemReport(item) {
    state.unsentItems.push(Object.assign({ at: new Date().toISOString() }, item));
    if (state.unsentItems.length > 300) state.unsentItems = state.unsentItems.slice(-300);
    saveState();
  }

  function flushV2Report(kind, summaryExtra) {
    if (!state.unsentItems.length && kind === 'leave') return;
    var itemsToSend = state.unsentItems.slice();
    var rightN = itemsToSend.filter(function (x) { return x.result === 'right'; }).length;
    var hintedN = itemsToSend.filter(function (x) { return x.result === 'hinted'; }).length;
    var wrongN = itemsToSend.filter(function (x) { return x.result === 'wrong'; }).length;
    var data = getData();
    var clearedTotal = data ? data.cores.filter(function (c) { return state.cores[c.id] && state.cores[c.id].cleared; }).length : 0;

    try {
      if (window.V2Records && typeof window.V2Records.enqueue === 'function') {
        window.V2Records.enqueue(Object.assign({
          app: 'core-clinic',
          who: WHO,
          subject: (summaryExtra && summaryExtra.subject) || 'mixed',
          mode: TEST ? 'test' : 'formal',
          roundId: roundId,
          kind: kind,
          total: itemsToSend.length,
          right: rightN,
          hinted: hintedN,
          wrong: wrongN,
          summary: Object.assign({
            clearedCores: clearedTotal,
            totalCores: data ? data.cores.length : 0
          }, summaryExtra || {}),
          items: itemsToSend
        }));
      }
    } catch (e) {}
    state.unsentItems = [];
    saveState();
  }

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') flushV2Report('leave', { label: '离开页面自动保存上报' });
  });
  window.addEventListener('pagehide', function () {
    flushV2Report('leave', { label: '离开页面自动保存上报' });
  });

  /* ---------- 答案核对与常见错误提醒 ---------- */
  var FULL_MAP = {
    '＋': '+', '－': '-', '−': '-', '—': '-', '×': '*', '÷': '/',
    '（': '(', '）': ')', '［': '[', '］': ']', '【': '[', '】': ']',
    '＝': '=', '，': ',', '、': ',', '。': '.', '．': '.', '：': ':', '？': '?', '！': '!',
    '＜': '<', '＞': '>', '’': "'", '‘': "'"
  };

  function toHalfWidth(str) {
    return String(str == null ? '' : str)
      .replace(/[０-９Ａ-Ｚａ-ｚ]/g, function (ch) { return String.fromCharCode(ch.charCodeAt(0) - 0xFEE0); })
      .replace(/./g, function (ch) { return FULL_MAP[ch] != null ? FULL_MAP[ch] : ch; });
  }

  function normMathOrText(str) {
    return toHalfWidth(str)
      .trim()
      .replace(/\s+/g, '')
      .replace(/平方厘米/g, 'cm2').replace(/cm²/gi, 'cm2')
      .replace(/平方分米/g, 'dm2').replace(/dm²/gi, 'dm2')
      .replace(/平方米/g, 'm2').replace(/m²/gi, 'm2')
      .replace(/平方毫米/g, 'mm2').replace(/mm²/gi, 'mm2')
      .toLowerCase();
  }

  function normEnglish(str, keepEndPunct) {
    var s = toHalfWidth(str).trim().replace(/\s+/g, ' ');
    if (!keepEndPunct) s = s.replace(/[.!]+$/, '');
    s = s.replace(/\s+([?.!,])/g, '$1');
    return s.toLowerCase();
  }

  function checkQuestionAnswer(q, rawInput, coreSubject) {
    var raw = String(rawInput == null ? '' : rawInput).trim();
    if (!raw) return { ok: false, empty: true };

    if (q.kind === 'choice') {
      if (raw === q.answer) return { ok: true };
      if (q.trapHints && q.trapHints[raw]) return { ok: false, trapMsg: q.trapHints[raw] };
      return { ok: false };
    }

    var accepted = Array.isArray(q.answers) ? q.answers : (q.answer ? [q.answer] : []);
    var isEng = coreSubject === 'english' || q.strictCheck === 'en-exact' || q.strictCheck === 'en-question';

    if (isEng) {
      var mustQuestionMark = q.strictCheck === 'en-question' || accepted.some(function (a) { return /\?\s*$/.test(a); });
      var hasQuestionMark = /\?\s*$/.test(toHalfWidth(raw));
      if (q.trapHints && typeof q.trapHints === 'object') {
        var enExact = normEnglish(raw, true);
        var eKeys = Object.keys(q.trapHints);
        for (var ek = 0; ek < eKeys.length; ek++) {
          var etk = eKeys[ek];
          if (enExact === normEnglish(etk, true)) {
            return { ok: false, trapMsg: q.trapHints[etk] };
          }
        }
      }
      if (!mustQuestionMark || hasQuestionMark) {
        var gotEn = normEnglish(raw, mustQuestionMark);
        for (var i = 0; i < accepted.length; i++) {
          if (gotEn === normEnglish(accepted[i], mustQuestionMark)) return { ok: true };
        }
      }
      if (mustQuestionMark && !hasQuestionMark) {
        var withoutQ = normEnglish(raw, false).replace(/\?$/, '');
        var matchesBody = accepted.some(function (a) { return normEnglish(a, false).replace(/\?$/, '') === withoutQ; });
        if (matchesBody) {
          return { ok: false, trapMsg: '句子结构写对了，但看一眼句尾标点！这是一道疑问句，末尾必须写问号“?”，不能写成句号或漏写标点。' };
        }
      }
      return { ok: false };
    }

    if (q.strictCheck === 'unit-kmh' && /km\/时|千米\/h/i.test(toHalfWidth(raw))) {
      return { ok: false, trapMsg: '数值算对了，但单位中英文混拼啦！请统一写成“70千米/时”或“70km/h”，不能混写成 km/时。' };
    }
    if (q.strictCheck === 'unit-mmin' && /^\d+\s*(米|m)$/i.test(toHalfWidth(raw))) {
      return { ok: false, trapMsg: '数值算对了，但题目问的是“平均每分钟骑多少米”（速度），单位漏写了时间部分“/分”！' };
    }

    var gotNorm = normMathOrText(raw);
    for (var j = 0; j < accepted.length; j++) {
      var wantNorm = normMathOrText(accepted[j]);
      if (gotNorm === wantNorm) return { ok: true };
      if (q.unit && gotNorm + normMathOrText(q.unit) === wantNorm) return { ok: true };
      if (!isNaN(Number(gotNorm)) && !isNaN(Number(wantNorm)) && gotNorm !== '' && wantNorm !== '') {
        if (Math.abs(Number(gotNorm) - Number(wantNorm)) < 1e-9 && q.strictCheck !== 'exact-digits') {
          return { ok: true };
        }
      }
    }

    if (q.trapHints && typeof q.trapHints === 'object') {
      var keys = Object.keys(q.trapHints);
      for (var k = 0; k < keys.length; k++) {
        var tk = keys[k];
        if (gotNorm === normMathOrText(tk)) {
          return { ok: false, trapMsg: q.trapHints[tk] };
        }
      }
    }
    return { ok: false };
  }

  function shuffleArray(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  /* ---------- 头部与全局勋章同步 ---------- */
  function syncHeaderUI() {
    document.body.dataset.who = WHO;
    var data = getData();
    var backLink = $('#backLink');
    if (backLink) backLink.href = '../../../today.html?who=' + WHO;
    var kBtn = $('#whoKentonBtn'), eBtn = $('#whoEddeyBtn');
    if (kBtn) { kBtn.classList.toggle('active', WHO === 'kenton'); kBtn.setAttribute('aria-selected', String(WHO === 'kenton')); }
    if (eBtn) { eBtn.classList.toggle('active', WHO === 'eddey'); eBtn.setAttribute('aria-selected', String(WHO === 'eddey')); }

    var testTag = $('#testTag'), testBtn = $('#testToggleBtn');
    if (testTag) testTag.classList.toggle('hide', !TEST);
    if (testBtn) testBtn.setAttribute('aria-pressed', String(TEST));

    if (data) {
      if ($('#crumbTitle')) $('#crumbTitle').textContent = data.shortLabel + ' · 英数错题每日复习课';
      var clearedCount = data.cores.filter(function (c) { return state.cores[c.id] && state.cores[c.id].cleared; }).length;
      if ($('#badgeMap')) $('#badgeMap').textContent = clearedCount + '/' + data.cores.length;
      if ($('#badgePlan')) $('#badgePlan').textContent = '第' + (state.selectedDay || 1) + '天';
      var curCore = getCurrentCore();
      if ($('#badgeLesson') && curCore) $('#badgeLesson').textContent = curCore.code;
    }

    $$('.main-tab').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-go') === ui.tab);
    });
  }

  function getCurrentCore() {
    var data = getData();
    if (!data || !data.cores.length) return null;
    var found = data.cores.find(function (c) { return c.id === ui.coreId; });
    if (found) return found;
    ui.coreId = data.cores[0].id;
    return data.cores[0];
  }

  /* ---------- 视图 1：每日计划 ---------- */
  function renderPlanTab() {
    var data = getData();
    if (!data) return '<section class="card"><p>题库数据加载失败，请刷新重试。</p></section>';

    var totalCores = data.cores.length;
    var clearedN = data.cores.filter(function (c) { return coreStatusInfo(c.id).code === 'cleared'; }).length;
    var halfN = data.cores.filter(function (c) { return coreStatusInfo(c.id).code === 'half'; }).length;
    var remainN = totalCores - clearedN;

    var dayNum = state.selectedDay || 1;
    var dayObj = data.days.find(function (d) { return d.day === dayNum; }) || data.days[0];
    state.selectedDay = dayObj.day;

    var primaryCores = (dayObj.coreIds || []).map(function (cid) {
      return data.cores.find(function (c) { return c.id === cid; });
    }).filter(Boolean);

    var reviewCores = (dayObj.reviewCoreIds || []).map(function (cid) {
      return data.cores.find(function (c) { return c.id === cid; });
    }).filter(Boolean);

    var html = '';
    html += '<section class="card hero-card">';
    html += '  <div class="hero-top">';
    html += '    <div class="hero-copy">';
    html += '      <span class="pill">' + esc(data.gradeLabel) + '</span>';
    html += '      <h1>每天学懂 2 个重点，真正掌握不留疑问</h1>';
    html += '      <p>' + esc(data.scheduleIntro) + '</p>';
    html += '    </div>';
    html += '  </div>';
    html += '  <div class="stat-grid">';
    html += '    <div class="stat-box good"><b>' + clearedN + '/' + totalCores + '</b><span>已掌握重点</span></div>';
    html += '    <div class="stat-box"><b>' + halfN + '</b><span>已独立答对 1/2</span></div>';
    html += '    <div class="stat-box warn"><b>' + remainN + '</b><span>待掌握重点</span></div>';
    html += '  </div>';
    html += '  <div class="load-guard ' + (state.lightMode ? 'light-on' : '') + '">';
    html += '    <div class="load-guard-text">';
    if (state.lightMode) {
      html += '      <b>🌙 已开启「作业满60分钟·减半练习」：</b>今晚只学第 1 个重点（约 ' + esc(dayObj.lightMinutes || 8) + ' 分钟），第 2 个重点顺延到后面再学，保证充足睡眠。';
    } else {
      html += '      <b>⏱ 放学时间提醒：</b>平时每天 ' + esc(dayObj.normalMinutes || 16) + ' 分钟学懂 2 个重点；如果当天学校书面作业已超过 60 分钟，点右侧按钮可改为只学 1 个重点。';
    }
    html += '    </div>';
    html += '    <button type="button" class="btn sm ' + (state.lightMode ? 'seal' : 'ghost') + '" data-action="toggle-light-mode">' +
      (state.lightMode ? '已开启减半（点此恢复2个重点）' : '今晚作业多 → 只学1个重点（约8分钟）') + '</button>';
    html += '  </div>';
    html += '</section>';

    html += '<section class="card">';
    html += '  <div class="row between" style="margin-bottom:12px">';
    html += '    <h2 style="margin:0;font-size:21px">🗓 7 天错题复习计划（点任意一天查看）</h2>';
    html += '    <a class="btn sm ghost" href="../../../school_day.html">门户总日程页 →</a>';
    html += '  </div>';
    html += '  <div class="day-strip">';
    data.days.forEach(function (d) {
      var ids = (d.coreIds || []).concat(d.reviewCoreIds || []);
      var doneAll = ids.length > 0 && ids.every(function (id) {
        var st = coreStatusInfo(id).code;
        return st === 'cleared' || st === 'half';
      });
      html += '<button type="button" class="day-chip ' + (d.day === dayObj.day ? 'active' : '') + '" data-action="select-day" data-day="' + d.day + '">';
      html += '  <div><b>第 ' + d.day + ' 天 · ' + esc(d.weekday) + '</b><div style="font-size:14px;color:var(--ink3)">' + esc(d.date.slice(5)) + '</div></div>';
      html += '  <small>' + (doneAll ? '✓ 已完成' : (d.isFinalMix ? '综合测验' : ((d.coreIds || []).length ? '新学 ' + d.coreIds.length + ' 个重点' : '隔天巩固复习'))) + '</small>';
      html += '</button>';
    });
    html += '  </div>';

    html += '  <div style="padding:18px;border-radius:15px;background:var(--bg);border:1px solid var(--line)">';
    html += '    <div class="row between">';
    html += '      <div>';
    html += '        <span class="pill">' + esc(dayObj.date + ' ' + dayObj.weekday + ' · ' + dayObj.windowTag) + '</span>';
    html += '        <h3 style="margin:8px 0 6px;font-size:22px">' + esc(dayObj.title) + '</h3>';
    html += '        <p style="margin:0;color:var(--ink2);font-size:16px">' + esc(dayObj.reason) + '</p>';
    html += '      </div>';
    if (dayObj.isFinalMix) {
      html += '    <button type="button" class="btn lg good" data-action="start-exam" data-mode="full">🏆 开始全部重点综合测验</button>';
    }
    html += '    </div>';

    if (primaryCores.length) {
      html += '  <div class="core-pair-grid">';
      primaryCores.forEach(function (core, idx) {
        var deferredByLight = state.lightMode && idx >= 1;
        var st = coreStatusInfo(core.id);
        html += '<article class="core-card ' + (st.code === 'cleared' ? 'cleared' : '') + '">';
        html += '  <div>';
        html += '    <div class="row between">';
        html += '      <span class="pill ' + esc(core.subject) + '">' + esc(core.subjectLabel + ' · ' + core.code) + '（约' + core.minutes + '分钟）</span>';
        html += '      <span class="pill ' + st.pillCls + '">' + esc(deferredByLight ? '今日顺延' : st.label) + '</span>';
        html += '    </div>';
        html += '    <h3>' + esc(core.title) + '</h3>';
        html += '    <p><b>原卷错题情况：</b>' + esc(core.diagnosis.wrongSnapshot) + '</p>';
        html += '    <p style="margin-top:6px;font-size:14px;color:var(--ink3)">对应练习内容：' + esc((core.errorIds || []).join('、')) + '</p>';
        html += '  </div>';
        html += '  <div class="row">';
        html += '    <button type="button" class="btn ' + (deferredByLight ? 'ghost' : '') + '" data-action="open-core" data-core="' + esc(core.id) + '" data-step="1">开始重点讲解 →</button>';
        html += '    <button type="button" class="btn ghost sm" data-action="open-core" data-core="' + esc(core.id) + '" data-step="4">直接做题</button>';
        html += '  </div>';
        html += '</article>';
      });
      html += '  </div>';
    }

    if (reviewCores.length) {
      html += '  <div style="margin-top:18px;padding-top:16px;border-top:1px dashed var(--line2)">';
      html += '    <div class="row between" style="margin-bottom:10px">';
      html += '      <b>🔁 隔天无提示巩固复习（隔天第 2 次独立全对即标记为「已掌握 ✓」）</b>';
      if (reviewCores.length >= 2) {
        html += '    <button type="button" class="btn sm good" data-action="start-day-review-exam" data-day="' + dayObj.day + '">一起测验本组复习重点 →</button>';
      }
      html += '    </div>';
      html += '    <div class="core-pair-grid">';
      reviewCores.forEach(function (core) {
        var st = coreStatusInfo(core.id);
        html += '<article class="core-card ' + (st.code === 'cleared' ? 'cleared' : '') + '">';
        html += '  <div>';
        html += '    <div class="row between">';
        html += '      <span class="pill ' + esc(core.subject) + '">' + esc(core.subjectLabel + ' · ' + core.code) + '</span>';
        html += '      <span class="pill ' + st.pillCls + '">' + esc(st.label) + '</span>';
        html += '    </div>';
        html += '    <h3>' + esc(core.title) + '</h3>';
        html += '    <p>' + esc(core.diagnosis.oneRule) + '</p>';
        html += '  </div>';
        html += '  <div class="row">';
        html += '    <button type="button" class="btn sm" data-action="open-core" data-core="' + esc(core.id) + '" data-step="4">无提示巩固练习 →</button>';
        html += '    <button type="button" class="btn sm ghost" data-action="open-core" data-core="' + esc(core.id) + '" data-step="1">重看图解</button>';
        html += '  </div>';
        html += '</article>';
      });
      html += '    </div>';
      html += '  </div>';
    }

    html += '  </div>';
    html += '</section>';
    return html;
  }

  /* ---------- 分三步默记要点渲染 ---------- */
  function renderMantraHTML(core) {
    var full = (core.mantra && core.mantra.full) || '';
    var stage = ui.mantraStage || 1;
    if (stage === 1) {
      return esc(full).replace(/【([^】]+)】/g, function (_, kw) {
        return '<span class="kw-highlight">' + kw + '</span>';
      });
    }
    if (stage === 2) {
      var idx = 0;
      return esc(full).replace(/【([^】]+)】/g, function (_, kw) {
        var key = core.id + ':' + idx++;
        var peeked = !!ui.clozePeeked[key];
        return '<button type="button" class="cloze-btn ' + (peeked ? 'peeked' : '') + '" data-action="peek-cloze" data-key="' + esc(key) + '">' +
          (peeked ? kw : '点此核对 (' + kw.length + '字)') + '</button>';
      });
    }
    var plain = full.replace(/【|】/g, '');
    var clauses = plain.split(/([；。！？;])/).reduce(function (acc, part, i, arr) {
      if (i % 2 === 0 && part.trim()) {
        var punct = arr[i + 1] || '';
        var lead = part.trim().slice(0, 3);
        acc.push('<span class="kw-highlight">' + esc(lead) + '……</span>' + esc(punct));
      }
      return acc;
    }, []);
    return clauses.join(' ') + '<div style="font-size:15px;color:var(--ink3);margin-top:8px">看着每句开头 3 个字，自己把完整解题要点说出来；想不起来可切回第 ① 步查看。</div>';
  }

  /* ---------- 核心内测验会话初始化 ---------- */
  function ensureCoreQuizSession(core, forceReset) {
    if (!forceReset && ui.quizSession && ui.quizSession.coreId === core.id) return ui.quizSession;
    var qItems = (core.questions || []).map(function (q) {
      return {
        q: q,
        shuffledOptions: q.kind === 'choice' ? shuffleArray(q.options || []) : null,
        selected: '',
        attempts: 0,
        hinted: false,
        stepsShown: false,
        done: false,
        result: null, // 'independent' | 'assisted'
        lastFeedback: null
      };
    });
    ui.quizSession = {
      coreId: core.id,
      index: 0,
      items: qItems,
      finished: false,
      summary: null
    };
    return ui.quizSession;
  }

  /* ---------- 视图 2：重点讲解 ---------- */
  function renderLessonTab() {
    var data = getData();
    var core = getCurrentCore();
    if (!data || !core) return '<section class="card"><p>未找到对应重点课程。</p></section>';
    var rec = getCoreRec(core.id);
    var st = coreStatusInfo(core.id);

    var html = '<section class="card">';
    html += '  <div class="row between">';
    html += '    <div class="row">';
    html += '      <span class="pill ' + esc(core.subject) + '">' + esc(core.subjectLabel + ' · ' + core.code) + '</span>';
    html += '      <span class="pill ' + st.pillCls + '">' + esc(st.label) + '</span>';
    html += '      <span style="font-size:14px;color:var(--ink3)">来源：' + esc(core.sourceTag) + '</span>';
    html += '    </div>';
    html += '    <div class="row">';
    html += '      <select aria-label="快速切换重点" data-action="jump-core-select" style="min-height:44px;padding:6px 12px;border-radius:11px;border:1px solid var(--line2);background:var(--bg);font-size:15px;font-weight:600;max-width:100%">';
    data.cores.forEach(function (c) {
      html += '<option value="' + esc(c.id) + '"' + (c.id === core.id ? ' selected' : '') + '>' + esc(c.code + '｜' + c.title) + '</option>';
    });
    html += '      </select>';
    html += '    </div>';
    html += '  </div>';

    html += '  <h1 style="margin:10px 0 6px;font-size:24px;line-height:1.35">' + esc(core.title) + '</h1>';

    html += '  <div class="step-bar" role="tablist" aria-label="四步学习流程">';
    var stepNames = ['1. 错因分析', '2. 图解讲解', '3. 分三步默记要点', '4. 巩固练习'];
    stepNames.forEach(function (name, idx) {
      var sNum = idx + 1;
      var isDone = (sNum === 1 && rec.step1) || (sNum === 2 && rec.step2) || (sNum === 3 && rec.step3) || (sNum === 4 && (rec.indepPasses > 0 || rec.assistedPasses > 0));
      html += '<button type="button" class="step-pill ' + (ui.lessonStep === sNum ? 'active' : '') + ' ' + (isDone ? 'done' : '') + '" data-action="set-step" data-step="' + sNum + '">' + esc(name) + '</button>';
    });
    html += '  </div>';

    if (ui.lessonStep === 1) {
      html += '<div class="row between" style="margin-bottom:10px">';
      html += '  <b style="font-size:19px">第一步：看看原卷当时错在哪里</b>';
      if (core.coachAudioId) {
        html += '  <button type="button" class="btn sm" data-action="play-audio" data-audio="' + esc(core.coachAudioId) + '" data-title="' + esc(core.code + ' · 老师语音讲解') + '">▶ 听老师语音讲解</button>';
      }
      html += '</div>';
      html += '<div class="diag-grid">';
      html += '  <div class="diag-box wrong"><span class="diag-label">❌ 原卷错题回顾（' + esc((core.errorIds || []).join(' / ')) + '）</span>' + esc(core.diagnosis.wrongSnapshot) + '</div>';
      html += '  <div class="diag-box"><span class="diag-label">🔎 为什么容易做错</span>' + esc(core.diagnosis.rootWhy) + '</div>';
      html += '  <div class="diag-box rule"><span class="diag-label">✅ 正确方法与解题要点</span><b>' + esc(core.diagnosis.oneRule) + '</b></div>';
      html += '</div>';
      html += '<div class="row" style="margin-top:18px;justify-content:flex-end">';
      html += '  <button type="button" class="btn lg" data-action="complete-step1">看明白错因了，下一步看互动图解 →</button>';
      html += '</div>';
    } else if (ui.lessonStep === 2) {
      html += '<b style="font-size:19px">第二步：点一点互动图解，把道理看明白</b>';
      html += '<div class="diagram-mount" id="diagramMount"><p style="color:var(--ink3)">正在加载互动图解……</p></div>';
      var gc = core.guidedCheck;
      if (gc) {
        var passed = !!ui.guidedPassed[core.id] || rec.step2;
        html += '<div style="padding:18px;border-radius:15px;border:1.5px solid var(--me);background:var(--bg)">';
        html += '  <span class="pill">想一想 · 答对进入下一步</span>';
        html += '  <p class="q-prompt" style="font-size:18px;margin:10px 0 12px">' + esc(gc.prompt) + '</p>';
        html += '  <div class="opt-list">';
        (gc.options || []).forEach(function (opt, idx) {
          var picked = ui.guidedPicked === idx;
          var cls = '';
          if (passed && idx === gc.answerIndex) cls = 'right';
          else if (picked && idx === gc.answerIndex) cls = 'right';
          else if (picked && idx !== gc.answerIndex) cls = 'wrong';
          html += '<button type="button" class="opt-btn ' + cls + '" data-action="pick-guided" data-idx="' + idx + '"><span class="opt-key">' + 'ABC'[idx] + '</span><span>' + esc(opt) + '</span></button>';
        });
        html += '  </div>';
        if (passed) {
          html += '<div class="fb-box ok"><b>✓ 答对啦！</b> ' + esc(gc.explain) + '</div>';
          html += '<div class="row" style="justify-content:flex-end;margin-top:12px"><button type="button" class="btn lg" data-action="set-step" data-step="3">下一步：分三步默记要点 →</button></div>';
        } else if (ui.guidedPicked != null && ui.guidedPicked !== gc.answerIndex) {
          html += '<div class="fb-box hint">再点一点上面的图解看看关键变化，重新选一次吧！</div>';
        }
        html += '</div>';
      }
    } else if (ui.lessonStep === 3) {
      html += '<div class="row between">';
      html += '  <b style="font-size:19px">分三步默记要点</b>';
      if (core.coachAudioId) {
        html += '  <button type="button" class="btn sm ghost" data-action="play-audio" data-audio="' + esc(core.coachAudioId) + '" data-title="' + esc(core.code + ' · 老师语音总结') + '">▶ 再听一遍老师总结</button>';
      }
      html += '</div>';
      html += '<div class="mantra-stage-tabs">';
      [
        [1, '① 看完整要点'],
        [2, '② 空出关键词默想'],
        [3, '③ 自己完整说出']
      ].forEach(function (pair) {
        html += '<button type="button" class="btn sm ' + (ui.mantraStage === pair[0] ? '' : 'ghost') + '" data-action="set-mantra-stage" data-mstage="' + pair[0] + '">' + esc(pair[1]) + '</button>';
      });
      html += '</div>';
      html += '<div class="mantra-box">' + renderMantraHTML(core) + '</div>';

      if (Array.isArray(core.voiceDrill) && core.voiceDrill.length) {
        html += '<div style="margin-top:20px">';
        html += '  <b style="font-size:18px">🔊 英语真人发音跟读（先听准读音和句子节奏，再跟读两遍）</b>';
        html += '  <div class="voice-list">';
        core.voiceDrill.forEach(function (vd) {
          html += '<div class="voice-item">';
          html += '  <div style="flex:1;min-width:220px"><div class="voice-en">' + esc(vd.en) + '</div><div class="voice-zh">' + esc(vd.zh) + '</div></div>';
          html += '  <button type="button" class="btn sm" data-action="play-audio" data-audio="' + esc(vd.audioId) + '" data-title="' + esc(vd.en) + '" data-sub="' + esc(vd.zh) + '">▶ 听发音跟读</button>';
          html += '</div>';
        });
        html += '  </div>';
        html += '</div>';
      }

      html += '<div class="row between" style="margin-top:20px">';
      html += '  <button type="button" class="btn ghost" data-action="set-step" data-step="2">← 回看图解</button>';
      html += '  <button type="button" class="btn lg good" data-action="complete-step3">要点记熟了，开始做原题与同类练习 →</button>';
      html += '</div>';
    } else {
      html += renderCoreQuizSection(core);
    }

    html += '</section>';
    return html;
  }

  function renderCoreQuizSection(core) {
    var sess = ensureCoreQuizSession(core, false);
    var html = '';
    if (sess.finished && sess.summary) {
      var s = sess.summary;
      var st = coreStatusInfo(core.id);
      html += '<div style="padding:20px;border-radius:16px;background:var(--bg);border:1.5px solid ' + (s.allIndependent ? 'var(--good)' : 'var(--seal)') + '">';
      html += '  <span class="pill ' + st.pillCls + '">' + esc(st.label) + '</span>';
      html += '  <h2 style="margin:10px 0 8px;font-size:23px">' +
        (s.allIndependent
          ? (st.code === 'cleared' ? '🎉 隔天或综合测验再次独立全对，本重点【已掌握 ✓】！' : '👏 本轮全部一次独立答对（已独立答对 1/2）！')
          : '💡 本轮已完成订正（看过提示或重做过的题记为“订正通过·待独立再测”，暂不算独立掌握）') + '</h2>';
      html += '  <p style="font-size:16px;color:var(--ink2)">共 ' + s.total + ' 题：<b>' + s.indepCount + '</b> 题不看提示一次独立答对，<b>' + s.assistedCount + '</b> 题在看提示或分步讲解后回到题目订正答对。</p>';
      if (s.allIndependent && st.code !== 'cleared') {
        html += '  <p style="font-size:15px;color:var(--me-d);font-weight:600">巩固提醒：同一个重点隔天再独立全对 1 次（或去「4 综合测验」无提示测验全对），即可标记为「已掌握 ✓」！</p>';
      } else if (!s.allIndependent) {
        html += '  <p style="font-size:15px;color:var(--seal-d);font-weight:600">建议现在打乱选项再独立测一遍，或者明天在每日计划里不看提示再做一遍！</p>';
      }
      html += '  <div class="row" style="margin-top:16px">';
      html += '    <button type="button" class="btn" data-action="reset-core-quiz">再独立测一遍（选项重新打乱）</button>';
      html += '    <button type="button" class="btn ghost" data-action="go-tab" data-go="plan">返回每日计划 →</button>';
      html += '    <button type="button" class="btn ghost sm" data-action="go-tab" data-go="exam">去综合测验</button>';
      html += '  </div>';
      html += '</div>';
      return html;
    }

    var item = sess.items[sess.index];
    var q = item.q;
    html += '<div class="row between" style="margin-bottom:8px">';
    html += '  <b style="font-size:19px">第四步：原题重做 + 同类练习（第 ' + (sess.index + 1) + ' / ' + sess.items.length + ' 题）</b>';
    html += '  <span class="pill neutral">' + esc(q.tag || '巩固练习') + '</span>';
    html += '</div>';

    html += '<div class="q-dots">';
    sess.items.forEach(function (it, idx) {
      var cls = idx === sess.index ? 'cur' : (it.done ? it.result : '');
      html += '<button type="button" class="q-dot ' + cls + '" data-action="jump-core-q" data-qidx="' + idx + '">' + (idx + 1) + '</button>';
    });
    html += '</div>';

    html += '<div class="q-prompt">' + esc(q.prompt) + '</div>';

    if (q.kind === 'choice') {
      html += '<div class="opt-list">';
      (item.shuffledOptions || []).forEach(function (opt, idx) {
        var cls = '';
        if (item.done && opt === q.answer) cls = 'right';
        else if (item.selected === opt) cls = 'selected';
        html += '<button type="button" class="opt-btn ' + cls + '" data-action="select-quiz-opt" data-val="' + esc(opt) + '" ' + (item.done ? 'disabled' : '') + '>';
        html += '  <span class="opt-key">' + 'ABCD'[idx] + '</span><span>' + esc(opt) + '</span>';
        html += '</button>';
      });
      html += '</div>';
    } else {
      html += '<div class="input-row">';
      html += '  <input type="text" class="ans-input" id="coreQuizInput" value="' + esc(item.selected) + '" placeholder="' + esc(q.placeholder || '请在这里输入你的答案…') + '" autocomplete="off" ' + (item.done ? 'disabled' : '') + '>';
      if (q.unit) html += '<span class="unit-tag">' + esc(q.unit) + '</span>';
      html += '</div>';
    }

    if (item.hinted && q.hint1) {
      html += '<div class="fb-box hint"><b>💡 思考提示（先不看答案，顺着这句话再想一想）：</b><br>' + esc(q.hint1) + '</div>';
    }

    if (item.stepsShown && Array.isArray(q.steps)) {
      html += '<div class="fb-box no"><b>🧭 分步讲解（看懂后请在上面亲自选/填一遍正确答案完成订正）：</b><ol class="steps-list">' +
        q.steps.map(function (stLine) { return '<li>' + esc(stLine) + '</li>'; }).join('') + '</ol></div>';
    }

    if (item.lastFeedback) {
      html += '<div class="fb-box ' + esc(item.lastFeedback.kind) + '">' + esc(item.lastFeedback.msg) + '</div>';
    }

    html += '<div class="row between" style="margin-top:16px">';
    if (!item.done) {
      html += '  <div class="row">';
      if (!item.hinted) {
        html += '    <button type="button" class="btn ghost sm" data-action="ask-quiz-hint">看一点思考提示（记为订正通过）</button>';
      } else if (!item.stepsShown) {
        html += '    <button type="button" class="btn ghost sm" data-action="ask-quiz-steps">还是不会 → 看分步讲解</button>';
      }
      html += '  </div>';
      html += '  <button type="button" class="btn lg" data-action="submit-core-q">提交核对答案 ✓</button>';
    } else {
      html += '  <span></span>';
      var isLast = sess.index + 1 >= sess.items.length;
      var allDone = sess.items.every(function (x) { return x.done; });
      html += '  <button type="button" class="btn lg good" data-action="next-core-q">' + (isLast && allDone ? '查看本课练习结果 →' : '下一题 →') + '</button>';
    }
    html += '</div>';
    return html;
  }

  /* ---------- 视图 3：全部重点 ---------- */
  function renderMapTab() {
    var data = getData();
    if (!data) return '';
    var filter = ui.mapFilter || 'all';
    var list = data.cores.filter(function (c) {
      var st = coreStatusInfo(c.id).code;
      if (filter === 'math') return c.subject === 'math';
      if (filter === 'english') return c.subject === 'english';
      if (filter === 'open') return st !== 'cleared';
      if (filter === 'cleared') return st === 'cleared';
      return true;
    });

    var html = '<section class="card">';
    html += '  <div class="row between" style="margin-bottom:14px">';
    html += '    <div><h1 style="margin:0 0 4px;font-size:23px">🎯 ' + esc(data.shortLabel) + '的英数错题重点列表（共 ' + data.cores.length + ' 个重点）</h1>';
    html += '    <p style="margin:0;color:var(--ink2);font-size:15px">把近期错题按知识点归类整理；隔天或综合测验连续 2 次独立全对才标为“已掌握 ✓”。</p></div>';
    html += '  </div>';
    html += '  <div class="row" style="margin-bottom:16px">';
    [
      ['all', '全部重点 (' + data.cores.length + ')'],
      ['math', '数学重点'],
      ['english', '英语重点'],
      ['open', '待掌握'],
      ['cleared', '已掌握']
    ].forEach(function (f) {
      html += '<button type="button" class="btn sm ' + (filter === f[0] ? '' : 'ghost') + '" data-action="set-map-filter" data-filter="' + f[0] + '">' + esc(f[1]) + '</button>';
    });
    html += '  </div>';

    if (!list.length) {
      html += '<p style="padding:20px;color:var(--ink3)">当前筛选条件下没有条目。</p>';
    } else {
      html += '<div class="core-pair-grid">';
      list.forEach(function (core) {
        var st = coreStatusInfo(core.id);
        html += '<article class="core-card ' + (st.code === 'cleared' ? 'cleared' : '') + '">';
        html += '  <div>';
        html += '    <div class="row between">';
        html += '      <span class="pill ' + esc(core.subject) + '">' + esc(core.subjectLabel + ' · ' + core.code) + '</span>';
        html += '      <span class="pill ' + st.pillCls + '">' + esc(st.label) + '</span>';
        html += '    </div>';
        html += '    <h3>' + esc(core.title) + '</h3>';
        html += '    <p>' + esc(core.diagnosis.oneRule) + '</p>';
        html += '    <p style="margin-top:8px;font-size:14px;color:var(--ink3)">对应错题内容：' + esc((core.errorIds || []).join('、')) + ' · ' + (core.questions || []).length + ' 道练习题</p>';
        html += '  </div>';
        html += '  <div class="row">';
        html += '    <button type="button" class="btn sm" data-action="open-core" data-core="' + esc(core.id) + '" data-step="1">重点讲解</button>';
        html += '    <button type="button" class="btn sm ghost" data-action="open-core" data-core="' + esc(core.id) + '" data-step="4">直接做题 (' + (core.questions || []).length + '题)</button>';
        html += '  </div>';
        html += '</article>';
      });
      html += '</div>';
    }
    html += '</section>';
    return html;
  }

  /* ---------- 视图 4：综合测验与学习记录 ---------- */
  function startExamSession(coreFilterIds, label) {
    var data = getData();
    if (!data) return;
    var targetCores = Array.isArray(coreFilterIds) && coreFilterIds.length
      ? data.cores.filter(function (c) { return coreFilterIds.indexOf(c.id) >= 0; })
      : data.cores.slice();

    var picked = [];
    targetCores.forEach(function (c) {
      var qs = shuffleArray(c.questions || []);
      var take = coreFilterIds && coreFilterIds.length <= 4 ? Math.min(2, qs.length) : Math.min(2, qs.length);
      for (var i = 0; i < take; i++) {
        picked.push({
          coreId: c.id,
          coreCode: c.code,
          coreTitle: c.title,
          subject: c.subject,
          subjectLabel: c.subjectLabel,
          q: qs[i],
          shuffledOptions: qs[i].kind === 'choice' ? shuffleArray(qs[i].options || []) : null,
          answerText: '',
          ok: null,
          trapNote: ''
        });
      }
    });
    picked = shuffleArray(picked);
    if (!coreFilterIds && label === 'quick8' && picked.length > 8) {
      picked = picked.slice(0, 8);
    }

    ui.examSession = {
      label: label === 'quick8' ? '今日 8 题无提示快测' : (label || '全部重点打乱综合测验'),
      items: picked,
      index: 0,
      submitted: false,
      rightCount: 0,
      clearedNow: []
    };
    ui.tab = 'exam';
    render();
  }

  function renderExamTab() {
    var data = getData();
    if (!data) return '';
    var html = '';

    if (ui.examSession && !ui.examSession.submitted) {
      var ex = ui.examSession;
      var cur = ex.items[ex.index];
      var q = cur.q;
      html += '<section class="card">';
      html += '  <div class="row between">';
      html += '    <div><span class="pill seal">无提示综合测验 · ' + esc(ex.label) + '</span>';
      html += '    <h2 style="margin:8px 0 4px;font-size:21px">第 ' + (ex.index + 1) + ' / ' + ex.items.length + ' 题（打乱顺序检验掌握情况）</h2></div>';
      html += '    <button type="button" class="btn sm ghost" data-action="quit-exam">退出测验</button>';
      html += '  </div>';
      html += '  <div class="q-dots" style="margin-top:10px">';
      ex.items.forEach(function (it, idx) {
        var filled = String(it.answerText || '').trim() !== '';
        html += '<button type="button" class="q-dot ' + (idx === ex.index ? 'cur' : (filled ? 'independent' : '')) + '" data-action="jump-exam-q" data-qidx="' + idx + '">' + (idx + 1) + '</button>';
      });
      html += '  </div>';
      html += '  <span class="pill ' + esc(cur.subject) + '">' + esc(cur.subjectLabel + ' · ' + cur.coreCode) + '</span>';
      html += '  <div class="q-prompt">' + esc(q.prompt) + '</div>';

      if (q.kind === 'choice') {
        html += '<div class="opt-list">';
        (cur.shuffledOptions || []).forEach(function (opt, idx) {
          html += '<button type="button" class="opt-btn ' + (cur.answerText === opt ? 'selected' : '') + '" data-action="pick-exam-opt" data-val="' + esc(opt) + '"><span class="opt-key">' + 'ABCD'[idx] + '</span><span>' + esc(opt) + '</span></button>';
        });
        html += '</div>';
      } else {
        html += '<div class="input-row">';
        html += '  <input type="text" class="ans-input" id="examAnsInput" value="' + esc(cur.answerText) + '" placeholder="' + esc(q.placeholder || '直接输入答案（测验不给提示）…') + '" autocomplete="off">';
        if (q.unit) html += '<span class="unit-tag">' + esc(q.unit) + '</span>';
        html += '</div>';
      }

      html += '  <div class="row between" style="margin-top:18px">';
      html += '    <button type="button" class="btn ghost" data-action="prev-exam-q" ' + (ex.index === 0 ? 'disabled' : '') + '>← 上一题</button>';
      if (ex.index + 1 < ex.items.length) {
        html += '  <button type="button" class="btn lg" data-action="next-exam-q">保存并下一题 →</button>';
      } else {
        html += '  <button type="button" class="btn lg good" data-action="submit-exam">全部答完，交卷查看结果 ✓</button>';
      }
      html += '  </div>';
      html += '</section>';
      return html;
    }

    if (ui.examSession && ui.examSession.submitted) {
      var res = ui.examSession;
      var pct = Math.round((res.rightCount / Math.max(1, res.items.length)) * 100);
      html += '<section class="card hero-card">';
      html += '  <span class="pill ' + (pct >= 85 ? 'good' : 'seal') + '">' + esc(res.label) + ' · 批改完成</span>';
      html += '  <h1 style="margin:8px 0;font-size:24px">测验得分：' + res.rightCount + ' / ' + res.items.length + ' 题正确（' + pct + '%）</h1>';
      if (res.clearedNow.length) {
        html += '  <p style="color:var(--good);font-weight:700">🎉 本轮新达成【已掌握 ✓】的重点：' + esc(res.clearedNow.join('、')) + '</p>';
      }
      html += '  <div class="row" style="margin-top:12px">';
      html += '    <button type="button" class="btn" data-action="quit-exam">返回综合测验首页</button>';
      html += '    <button type="button" class="btn ghost sm" data-action="export-md">导出学习记录 Markdown</button>';
      html += '  </div>';
      html += '</section>';

      html += '<section class="card"><h2 style="margin:0 0 12px;font-size:20px">逐题核对与重新学习</h2>';
      res.items.forEach(function (it, idx) {
        var stdAns = it.q.kind === 'choice' ? it.q.answer : ((it.q.answers && it.q.answers[0]) || '');
        html += '<div style="padding:14px 16px;border-radius:13px;margin-bottom:10px;border:1px solid ' + (it.ok ? 'var(--good)' : 'var(--seal)') + ';background:' + (it.ok ? 'var(--good-soft)' : 'var(--seal-soft)') + '">';
        html += '  <div class="row between"><b>第 ' + (idx + 1) + ' 题 · ' + esc(it.coreCode + ' ' + it.coreTitle) + '</b><span class="pill ' + (it.ok ? 'good' : 'seal') + '">' + (it.ok ? '✓ 独立答对' : '✗ 需再练习') + '</span></div>';
        html += '  <p style="margin:6px 0;font-size:16px">' + esc(it.q.prompt) + '</p>';
        html += '  <div style="font-size:15px">你的作答：<b>' + esc(it.answerText || '（未填）') + '</b> ｜ 标准答案：<b>' + esc(stdAns) + (it.q.unit && it.q.kind !== 'choice' && stdAns.indexOf(it.q.unit) < 0 ? ' ' + esc(it.q.unit) : '') + '</b></div>';
        if (!it.ok) {
          if (it.trapNote) html += '<div style="margin-top:6px;font-size:15px;font-weight:600">⚠ ' + esc(it.trapNote) + '</div>';
          html += '<div style="margin-top:8px"><button type="button" class="btn sm seal" data-action="open-core" data-core="' + esc(it.coreId) + '" data-step="1">回到该重点重新学习 →</button></div>';
        }
        html += '</div>';
      });
      html += '</section>';
      return html;
    }

    html += '<section class="card hero-card">';
    html += '  <span class="pill">不看提示检验掌握情况</span>';
    html += '  <h1 style="margin:8px 0;font-size:24px">🏆 英数错题综合测验 & 学习记录</h1>';
    html += '  <p style="margin:0;color:var(--ink2)">刚学完一个重点马上做对，可能只是短时记忆；把数学和英语重点打乱顺序、不看提示也能一次做对，才算真正掌握了！</p>';
    html += '  <div class="row" style="margin-top:18px">';
    html += '    <button type="button" class="btn lg" data-action="start-exam" data-mode="quick8">⚡ 开始 8 题快测（约 7 分钟）</button>';
    html += '    <button type="button" class="btn lg good" data-action="start-exam" data-mode="full">🏆 全部重点综合测验（' + (data.cores.length * 2) + ' 题）</button>';
    html += '  </div>';
    html += '</section>';

    html += '<section class="card">';
    html += '  <div class="row between" style="margin-bottom:10px">';
    html += '    <h2 style="margin:0;font-size:20px">📒 本机学习记录（哥哥、弟弟独立保存）</h2>';
    html += '    <div class="row">';
    html += '      <button type="button" class="btn sm ghost" data-action="sync-now">☁ 立即同步家长端</button>';
    html += '      <button type="button" class="btn sm ghost" data-action="export-md">导出记录 MD</button>';
    html += '      <button type="button" class="btn sm ghost" data-action="export-json">导出备份 JSON</button>';
    html += '      <button type="button" class="btn sm ghost" data-action="trigger-import">导入备份</button>';
    html += '    </div>';
    html += '  </div>';

    if (!state.history.length) {
      html += '<p style="color:var(--ink3);font-size:16px">还没有练习或测验记录。先从「1 每日计划」选今天的第 1 个重点开始学习吧！</p>';
    } else {
      html += '<div class="clean-table-wrap"><table class="clean-table">';
      html += '<thead><tr><th>时间</th><th>学习内容</th><th>独立答对/总题</th><th>结果</th></tr></thead><tbody>';
      state.history.slice().reverse().slice(0, 20).forEach(function (h) {
        html += '<tr>';
        html += '<td class="nowrap">' + esc(h.atLabel || '') + '</td>';
        html += '<td>' + esc(h.title || '') + '</td>';
        html += '<td class="nowrap">' + esc(h.scoreText || '') + '</td>';
        html += '<td class="nowrap">' + esc(h.verdict || '') + '</td>';
        html += '</tr>';
      });
      html += '</tbody></table></div>';
    }
    html += '</section>';
    return html;
  }

  /* ---------- 总渲染入口 ---------- */
  function render() {
    syncHeaderUI();
    var root = $('#appRoot');
    if (!root) return;

    if (ui.tab === 'plan') root.innerHTML = renderPlanTab();
    else if (ui.tab === 'lesson') root.innerHTML = renderLessonTab();
    else if (ui.tab === 'map') root.innerHTML = renderMapTab();
    else root.innerHTML = renderExamTab();

    if (ui.tab === 'lesson' && ui.lessonStep === 2) {
      var mount = $('#diagramMount');
      var core = getCurrentCore();
      if (mount && core && window.CORE_CLINIC_DIAGRAMS && typeof window.CORE_CLINIC_DIAGRAMS.render === 'function') {
        window.CORE_CLINIC_DIAGRAMS.render(core.diagramId, mount);
      }
    }
  }

  /* ---------- 单课练习提交与跨天掌握结算 ---------- */
  function finalizeCoreQuiz(core, sess) {
    sess.finished = true;
    var indepCount = sess.items.filter(function (x) { return x.result === 'independent'; }).length;
    var total = sess.items.length;
    var allIndependent = total > 0 && indepCount === total;
    var rec = getCoreRec(core.id);
    rec.studiedCount = (rec.studiedCount || 0) + 1;
    rec.lastAt = new Date().toISOString();

    if (allIndependent) {
      rec.indepPasses = (rec.indepPasses || 0) + 1;
      rec.lastResult = 'independent';
      var td = todayIso();
      if (!Array.isArray(rec.indepDays)) rec.indepDays = [];
      if (rec.indepDays.indexOf(td) < 0) rec.indepDays.push(td);
      if (rec.indepDays.length >= 2 || rec.blindPassed) {
        rec.cleared = true;
      }
    } else {
      rec.assistedPasses = (rec.assistedPasses || 0) + 1;
      rec.lastResult = 'assisted';
    }

    sess.summary = {
      total: total,
      indepCount: indepCount,
      assistedCount: total - indepCount,
      allIndependent: allIndependent
    };

    state.history.push({
      at: rec.lastAt,
      atLabel: nowLabel(),
      title: core.code + ' · ' + core.title,
      scoreText: indepCount + '/' + total,
      verdict: rec.cleared ? '已掌握 ✓' : (allIndependent ? '已独立答对 1/2' : '订正通过·待独立再测')
    });
    if (state.history.length > 120) state.history = state.history.slice(-120);
    saveState();

    flushV2Report('core-finish', {
      subject: core.subject,
      coreId: core.id,
      coreTitle: core.title,
      allIndependent: allIndependent,
      cleared: rec.cleared
    });
  }

  function submitCurrentCoreQuestion() {
    var core = getCurrentCore();
    if (!core || !ui.quizSession) return;
    var sess = ui.quizSession;
    var item = sess.items[sess.index];
    var q = item.q;
    if (item.done) return;

    if (q.kind !== 'choice') {
      var inp = $('#coreQuizInput');
      if (inp) item.selected = inp.value;
    }
    var check = checkQuestionAnswer(q, item.selected, core.subject);
    if (check.empty) {
      showToast('请先选择或填写你的答案再提交');
      return;
    }
    item.attempts++;
    if (check.ok) {
      item.done = true;
      var isAssisted = item.hinted || item.stepsShown || item.attempts > 1;
      item.result = isAssisted ? 'assisted' : 'independent';
      item.lastFeedback = {
        kind: 'ok',
        msg: isAssisted
          ? '✓ 订正答对啦！因为这题看过提示或试了不止一次，本轮记为“订正通过·待独立再测”，下次不看提示一次答对就算独立掌握。'
          : '✓ 太棒了！不看提示一次独立答对！'
      };
      queueItemReport({
        coreId: core.id,
        questionId: q.id,
        subject: core.subject,
        prompt: q.prompt,
        answer: item.selected,
        attempts: item.attempts,
        result: isAssisted ? 'hinted' : 'right'
      });
      render();
      return;
    }

    if (!item.hinted) {
      item.hinted = true;
      item.lastFeedback = {
        kind: 'no',
        msg: check.trapMsg || '还没对，先不急着看答案！读一下上方弹出的【思考提示】，自己再试一次。'
      };
    } else if (!item.stepsShown) {
      item.stepsShown = true;
      item.lastFeedback = {
        kind: 'no',
        msg: check.trapMsg || '上方已展开【分步讲解】，顺着每一步看明白后，请回到题目亲自把正确答案填/选上去！'
      };
    } else {
      var std = q.kind === 'choice' ? q.answer : ((q.answers && q.answers[0]) || '');
      item.lastFeedback = {
        kind: 'no',
        msg: (check.trapMsg ? check.trapMsg + ' ' : '') + '参考正确写法：' + std + '。请在输入框或选项中亲自改正一遍！'
      };
    }
    render();
  }

  /* ---------- 综合测验交卷与掌握状态更新 ---------- */
  function saveExamCurrentInput() {
    if (!ui.examSession || ui.examSession.submitted) return;
    var cur = ui.examSession.items[ui.examSession.index];
    if (cur && cur.q.kind !== 'choice') {
      var inp = $('#examAnsInput');
      if (inp) cur.answerText = inp.value;
    }
  }

  function submitExamSession() {
    saveExamCurrentInput();
    var ex = ui.examSession;
    if (!ex || ex.submitted) return;

    var perCoreStats = {};
    var rightN = 0;
    ex.items.forEach(function (it) {
      var chk = checkQuestionAnswer(it.q, it.answerText, it.subject);
      it.ok = !!chk.ok;
      it.trapNote = chk.trapMsg || '';
      if (it.ok) rightN++;
      if (!perCoreStats[it.coreId]) perCoreStats[it.coreId] = { code: it.coreCode, total: 0, right: 0 };
      perCoreStats[it.coreId].total++;
      if (it.ok) perCoreStats[it.coreId].right++;

      queueItemReport({
        coreId: it.coreId,
        questionId: it.q.id,
        subject: it.subject,
        examMode: ex.label,
        answer: it.answerText,
        result: it.ok ? 'right' : 'wrong'
      });
    });

    var clearedNow = [];
    var td = todayIso();
    Object.keys(perCoreStats).forEach(function (cid) {
      var st = perCoreStats[cid];
      var rec = getCoreRec(cid);
      if (st.total > 0 && st.right === st.total) {
        var wasAlreadyStudied = rec.indepPasses >= 1;
        rec.blindPassed = true;
        rec.indepPasses = (rec.indepPasses || 0) + 1;
        if (!Array.isArray(rec.indepDays)) rec.indepDays = [];
        if (rec.indepDays.indexOf(td) < 0) rec.indepDays.push(td);
        if ((wasAlreadyStudied || rec.indepDays.length >= 2) && !rec.cleared) {
          rec.cleared = true;
          clearedNow.push(st.code);
        }
        rec.lastResult = 'independent';
      } else {
        rec.lastResult = 'retry';
        rec.cleared = false;
      }
      rec.lastAt = new Date().toISOString();
    });

    ex.submitted = true;
    ex.rightCount = rightN;
    ex.clearedNow = clearedNow;

    state.history.push({
      at: new Date().toISOString(),
      atLabel: nowLabel(),
      title: '综合测验｜' + ex.label,
      scoreText: rightN + '/' + ex.items.length,
      verdict: clearedNow.length ? ('新掌握 ' + clearedNow.length + ' 个重点') : (Math.round(rightN / Math.max(1, ex.items.length) * 100) + '%')
    });
    saveState();
    flushV2Report('exam-submit', { examLabel: ex.label, right: rightN, total: ex.items.length, clearedNow: clearedNow });
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------- 导入导出 ---------- */
  function downloadBlob(filename, content, mime) {
    var blob = new Blob([content], { type: mime });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }

  function exportMarkdownReport() {
    var data = getData();
    if (!data) return;
    var lines = [
      '# ' + data.childLabel + ' · 英数错题复习记录',
      '- 导出时间：' + nowLabel() + '（' + (TEST ? '家长测试模式（不计正式记录）' : '正式学习记录') + '）',
      '',
      '## 一、各重点掌握状态',
      '| 重点编号 | 科目 | 重点名称 | 当前状态 |',
      '| --- | --- | --- | --- |'
    ];
    data.cores.forEach(function (c) {
      lines.push('| ' + c.code + ' | ' + c.subjectLabel + ' | ' + c.title + ' | ' + coreStatusInfo(c.id).label + ' |');
    });
    lines.push('', '## 二、最近练习与综合测验记录');
    if (!state.history.length) {
      lines.push('- 暂无记录');
    } else {
      state.history.slice(-15).forEach(function (h) {
        lines.push('- ' + h.atLabel + '｜' + h.title + '｜独立答对 ' + h.scoreText + '｜' + h.verdict);
      });
    }
    downloadBlob(WHO + '-core-clinic-report-' + todayIso() + '.md', lines.join('\n'), 'text/markdown;charset=utf-8');
    showToast('已导出 Markdown 学习记录');
  }

  /* ---------- 全局事件委托 ([data-go] / [data-action]) ---------- */
  document.addEventListener('click', function (e) {
    var goBtn = e.target.closest('[data-go]');
    if (goBtn) {
      stopAudio();
      ui.tab = goBtn.getAttribute('data-go') || 'plan';
      render();
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

    var actEl = e.target.closest('[data-action]');
    if (!actEl) return;
    var act = actEl.getAttribute('data-action');

    if (act === 'switch-who') {
      var nextWho = actEl.getAttribute('data-who') === 'eddey' ? 'eddey' : 'kenton';
      if (nextWho === WHO) return;
      flushV2Report('switch-who', { label: '切换孩子档案前保存' });
      stopAudio();
      WHO = nextWho;
      loadState();
      ui.coreId = null;
      ui.lessonStep = 1;
      ui.quizSession = null;
      ui.examSession = null;
      try {
        var u = new URL(location.href);
        u.searchParams.set('who', WHO);
        history.replaceState(null, '', u.toString());
      } catch (err) {}
      render();
      return;
    }

    if (act === 'toggle-test') {
      flushV2Report('toggle-test', { label: '切换测试模式前保存' });
      TEST = !TEST;
      loadState();
      ui.quizSession = null;
      ui.examSession = null;
      showToast(TEST ? '已进入家长测试模式（不计正式记录）' : '已切回正式学习记录模式');
      render();
      return;
    }

    if (act === 'toggle-light-mode') {
      state.lightMode = !state.lightMode;
      saveState();
      render();
      return;
    }

    if (act === 'select-day') {
      state.selectedDay = Number(actEl.getAttribute('data-day')) || 1;
      saveState();
      render();
      return;
    }

    if (act === 'open-core') {
      stopAudio();
      var cid = actEl.getAttribute('data-core');
      var stp = Number(actEl.getAttribute('data-step')) || 1;
      ui.coreId = cid;
      ui.lessonStep = stp;
      ui.guidedPicked = null;
      ui.mantraStage = 1;
      var targetCore = getCurrentCore();
      if (stp === 4 && targetCore) ensureCoreQuizSession(targetCore, true);
      ui.tab = 'lesson';
      render();
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

    if (act === 'set-step') {
      stopAudio();
      ui.lessonStep = Number(actEl.getAttribute('data-step')) || 1;
      var c0 = getCurrentCore();
      if (ui.lessonStep === 4 && c0) ensureCoreQuizSession(c0, false);
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (act === 'complete-step1') {
      var c1 = getCurrentCore();
      if (c1) { getCoreRec(c1.id).step1 = true; saveState(); }
      ui.lessonStep = 2;
      ui.guidedPicked = null;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (act === 'pick-guided') {
      var c2 = getCurrentCore();
      if (!c2 || !c2.guidedCheck) return;
      var idx = Number(actEl.getAttribute('data-idx'));
      ui.guidedPicked = idx;
      if (idx === c2.guidedCheck.answerIndex) {
        ui.guidedPassed[c2.id] = true;
        getCoreRec(c2.id).step2 = true;
        saveState();
      }
      render();
      return;
    }

    if (act === 'set-mantra-stage') {
      ui.mantraStage = Number(actEl.getAttribute('data-mstage')) || 1;
      render();
      return;
    }

    if (act === 'peek-cloze') {
      var k = actEl.getAttribute('data-key');
      if (k) ui.clozePeeked[k] = !ui.clozePeeked[k];
      render();
      return;
    }

    if (act === 'complete-step3') {
      var c3 = getCurrentCore();
      if (c3) {
        getCoreRec(c3.id).step3 = true;
        saveState();
        ensureCoreQuizSession(c3, true);
      }
      ui.lessonStep = 4;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (act === 'play-audio') {
      playAudio(actEl.getAttribute('data-audio'), actEl.getAttribute('data-title'), actEl.getAttribute('data-sub'));
      return;
    }

    if (act === 'replay-audio') {
      if (ui.currentAudioId) playAudio(ui.currentAudioId, ui.currentAudioLabel);
      return;
    }

    if (act === 'stop-audio') {
      stopAudio();
      return;
    }

    if (act === 'select-quiz-opt') {
      if (!ui.quizSession) return;
      var curIt = ui.quizSession.items[ui.quizSession.index];
      if (!curIt || curIt.done) return;
      curIt.selected = actEl.getAttribute('data-val') || '';
      render();
      return;
    }

    if (act === 'ask-quiz-hint') {
      if (!ui.quizSession) return;
      var itH = ui.quizSession.items[ui.quizSession.index];
      if (itH && !itH.done) {
        var inpH = $('#coreQuizInput');
        if (inpH) itH.selected = inpH.value;
        itH.hinted = true;
        render();
      }
      return;
    }

    if (act === 'ask-quiz-steps') {
      if (!ui.quizSession) return;
      var itS = ui.quizSession.items[ui.quizSession.index];
      if (itS && !itS.done) {
        var inpS = $('#coreQuizInput');
        if (inpS) itS.selected = inpS.value;
        itS.hinted = true;
        itS.stepsShown = true;
        render();
      }
      return;
    }

    if (act === 'submit-core-q') {
      submitCurrentCoreQuestion();
      return;
    }

    if (act === 'jump-core-q') {
      if (!ui.quizSession) return;
      var inpJ = $('#coreQuizInput');
      if (inpJ && ui.quizSession.items[ui.quizSession.index] && !ui.quizSession.items[ui.quizSession.index].done) {
        ui.quizSession.items[ui.quizSession.index].selected = inpJ.value;
      }
      ui.quizSession.index = Number(actEl.getAttribute('data-qidx')) || 0;
      render();
      return;
    }

    if (act === 'next-core-q') {
      var cQ = getCurrentCore();
      if (!cQ || !ui.quizSession) return;
      var sess = ui.quizSession;
      var nextPending = sess.items.findIndex(function (x, i) { return i > sess.index && !x.done; });
      if (nextPending >= 0) {
        sess.index = nextPending;
      } else {
        var anyPending = sess.items.findIndex(function (x) { return !x.done; });
        if (anyPending >= 0) sess.index = anyPending;
        else if (sess.index + 1 < sess.items.length) sess.index++;
        else finalizeCoreQuiz(cQ, sess);
      }
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (act === 'reset-core-quiz') {
      var cR = getCurrentCore();
      if (cR) ensureCoreQuizSession(cR, true);
      render();
      return;
    }

    if (act === 'go-tab') {
      stopAudio();
      ui.tab = actEl.getAttribute('data-go') || 'plan';
      render();
      return;
    }

    if (act === 'set-map-filter') {
      ui.mapFilter = actEl.getAttribute('data-filter') || 'all';
      render();
      return;
    }

    if (act === 'start-exam') {
      var mode = actEl.getAttribute('data-mode');
      startExamSession(null, mode === 'quick8' ? 'quick8' : '全部重点打乱综合测验');
      return;
    }

    if (act === 'start-day-review-exam') {
      var dNum = Number(actEl.getAttribute('data-day')) || 1;
      var dataD = getData();
      var dayFound = dataD && dataD.days.find(function (x) { return x.day === dNum; });
      if (dayFound && dayFound.reviewCoreIds && dayFound.reviewCoreIds.length) {
        startExamSession(dayFound.reviewCoreIds, '第 ' + dNum + ' 天隔天无提示巩固测验');
      }
      return;
    }

    if (act === 'pick-exam-opt') {
      if (!ui.examSession || ui.examSession.submitted) return;
      ui.examSession.items[ui.examSession.index].answerText = actEl.getAttribute('data-val') || '';
      render();
      return;
    }

    if (act === 'jump-exam-q') {
      saveExamCurrentInput();
      if (ui.examSession) {
        ui.examSession.index = Number(actEl.getAttribute('data-qidx')) || 0;
        render();
      }
      return;
    }

    if (act === 'prev-exam-q') {
      saveExamCurrentInput();
      if (ui.examSession && ui.examSession.index > 0) {
        ui.examSession.index--;
        render();
      }
      return;
    }

    if (act === 'next-exam-q') {
      saveExamCurrentInput();
      if (ui.examSession && ui.examSession.index + 1 < ui.examSession.items.length) {
        ui.examSession.index++;
        render();
      }
      return;
    }

    if (act === 'submit-exam') {
      submitExamSession();
      return;
    }

    if (act === 'quit-exam') {
      ui.examSession = null;
      render();
      return;
    }

    if (act === 'export-md') {
      exportMarkdownReport();
      return;
    }

    if (act === 'export-json') {
      downloadBlob(WHO + '-core-clinic-backup-' + todayIso() + '.json', JSON.stringify(state, null, 2), 'application/json;charset=utf-8');
      showToast('已导出 JSON 备份文件');
      return;
    }

    if (act === 'trigger-import') {
      var fi = $('#importFileInput');
      if (fi) { fi.value = ''; fi.click(); }
      return;
    }

    if (act === 'sync-now') {
      flushV2Report('manual-sync', { label: '手动点击立即同步' });
      if (window.V2Records && typeof window.V2Records.syncNow === 'function') {
        window.V2Records.syncNow().then(function (r) {
          showToast(r && r.pending === 0 ? '✓ 已同步到家长接收站' : '记录已保存在本机队列，联网后自动补发');
        });
      } else {
        showToast('本地预览已保存在浏览器独立存档中');
      }
      return;
    }
  });

  document.addEventListener('change', function (e) {
    if (e.target && e.target.getAttribute('data-action') === 'jump-core-select') {
      stopAudio();
      ui.coreId = e.target.value;
      ui.lessonStep = 1;
      ui.guidedPicked = null;
      ui.quizSession = null;
      render();
    }
    if (e.target && e.target.id === 'importFileInput' && e.target.files && e.target.files[0]) {
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var parsed = JSON.parse(String(reader.result || '{}'));
          if (parsed && parsed.who === WHO && parsed.cores) {
            state = Object.assign(defaultState(), parsed);
            saveState();
            render();
            showToast('✓ 已恢复 ' + WHO + ' 的学习存档');
          } else {
            showToast('备份文件与当前所选孩子档案不匹配，已拦截混入');
          }
        } catch (err) {
          showToast('备份 JSON 格式无法解析');
        }
      };
      reader.readAsText(e.target.files[0]);
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target && e.target.id === 'coreQuizInput') {
      e.preventDefault();
      submitCurrentCoreQuestion();
    }
    if (e.key === 'Enter' && e.target && e.target.id === 'examAnsInput') {
      e.preventDefault();
      saveExamCurrentInput();
      if (ui.examSession && ui.examSession.index + 1 < ui.examSession.items.length) {
        ui.examSession.index++;
        render();
      }
    }
  });

  var audioEl = $('#clinicAudio');
  if (audioEl) {
    audioEl.addEventListener('ended', function () {
      var dock = $('#audioDock'), stopBtn = $('#topStopBtn');
      if (dock) dock.classList.add('hide');
      if (stopBtn) stopBtn.classList.add('hide');
    });
  }

  /* ---------- 初始化与 URL 深链接解析 ---------- */
  function init() {
    loadState();
    var data = getData();
    if (data) {
      var td = todayIso();
      var matchedDay = data.days.find(function (d) { return d.date === td; });
      if (matchedDay) state.selectedDay = matchedDay.day;

      var qDay = Number(params.get('day'));
      if (qDay >= 1 && qDay <= data.days.length) {
        state.selectedDay = qDay;
      }

      var qSubj = params.get('subject');
      if (qSubj === 'math' || qSubj === 'english') {
        ui.mapFilter = qSubj;
        if (!params.get('day') && !params.get('core') && !params.get('tab')) {
          ui.tab = 'map';
        }
      }

      var qTab = params.get('tab');
      if (['plan', 'lesson', 'map', 'exam'].indexOf(qTab) >= 0) {
        ui.tab = qTab;
      }

      var qCore = params.get('core');
      if (qCore && data.cores.some(function (c) { return c.id === qCore; })) {
        ui.coreId = qCore;
        ui.lessonStep = Number(params.get('step')) || 1;
        ui.tab = 'lesson';
      }
    }
    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
