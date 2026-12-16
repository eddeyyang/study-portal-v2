/* 阿基米德与国王王冠 · C++ 长题审题与浮点数比较（Study Portal V2） */
(function () {
  'use strict';

  /* ==================== 1. 路由参数、双孩隔离与测试模式 ==================== */
  var QS = new URLSearchParams(location.search);
  var rawWho = String(QS.get('who') || QS.get('child') || '').toLowerCase();
  var WHO = (rawWho === 'eddey' || rawWho === 'track_b') ? 'eddey' : 'kenton';

  var isTestParam = (
    QS.get('test') === '1' ||
    QS.get('test') === 'true' ||
    QS.get('mode') === 'test' ||
    QS.get('parentTest') === '1'
  );
  var PARENT_TOGGLE_KEY = 'sp2.kings-crown-cpp:parentTestToggle';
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

  function storageKey(who, mode) {
    return 'sp2.kings-crown-cpp:' + who + ':' + mode;
  }

  function defaultProfile(who, mode) {
    return {
      v: 1,
      who: who,
      mode: mode,
      stationsDone: { 1: false, 2: false, 3: false, 4: false },
      peelSteps: { 1: false, 2: false, 3: false },
      quizState: {
        q1: { status: 'pending', attempts: 0, picked: null, variantDone: false, variantStatus: 'pending' },
        q2: { status: 'pending', attempts: 0, picked: null, variantDone: false, variantStatus: 'pending' },
        q3: { status: 'pending', attempts: 0, picked: null, variantDone: false, variantStatus: 'pending' }
      },
      updatedAt: new Date().toISOString()
    };
  }

  function loadProfile(who, mode) {
    try {
      var raw = localStorage.getItem(storageKey(who, mode));
      if (raw) {
        var parsed = JSON.parse(raw);
        var base = defaultProfile(who, mode);
        base.stationsDone = Object.assign(base.stationsDone, parsed.stationsDone || {});
        base.peelSteps = Object.assign(base.peelSteps, parsed.peelSteps || {});
        if (parsed.quizState) {
          ['q1', 'q2', 'q3'].forEach(function (qid) {
            if (parsed.quizState[qid]) {
              base.quizState[qid] = Object.assign(base.quizState[qid], parsed.quizState[qid]);
            }
          });
        }
        base.updatedAt = parsed.updatedAt || base.updatedAt;
        return base;
      }
    } catch (e) {}
    return defaultProfile(who, mode);
  }

  var profile = loadProfile(WHO, MODE);
  var roundUuid = (window.crypto && window.crypto.randomUUID)
    ? window.crypto.randomUUID()
    : ('kc-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8));
  var hasInteracted = false;
  var dirtyToReport = false;

  function saveProfile() {
    profile.who = WHO;
    profile.mode = MODE;
    profile.updatedAt = new Date().toISOString();
    hasInteracted = true;
    dirtyToReport = true;
    try {
      localStorage.setItem(storageKey(WHO, MODE), JSON.stringify(profile));
    } catch (e) {}
  }

  function collectItems() {
    var list = [];
    ['q1', 'q2', 'q3'].forEach(function (qid) {
      var st = profile.quizState[qid];
      var res = st.status === 'pending' ? 'wrong' : st.status;
      if (st.status !== 'pending') {
        list.push({ id: qid, q: qid.toUpperCase(), result: res });
      }
    });
    if (!list.length) {
      [1, 2, 3, 4].forEach(function (sid) {
        if (profile.stationsDone[sid]) {
          list.push({ id: 'station-' + sid, q: '第' + sid + '站', result: 'right' });
        }
      });
    }
    return list;
  }

  function enqueueRecord(eventKind) {
    if (!window.V2Records || typeof window.V2Records.enqueue !== 'function') return;
    var items = collectItems();
    if (!items.length && eventKind === 'leave') return;
    try {
      window.V2Records.enqueue({
        app: 'kings-crown-cpp',
        who: WHO,
        subject: 'coding',
        mode: MODE,
        roundId: roundUuid,
        kind: eventKind,
        total: items.length,
        right: items.filter(function (x) { return x.result === 'right'; }).length,
        wrong: items.filter(function (x) { return x.result === 'wrong'; }).length,
        items: items
      });
      dirtyToReport = false;
    } catch (e) {}
  }

  /* ==================== 2. 老师真人语音与柔和轻音效（严禁浏览器系统朗读） ==================== */
  var audioCtx = null;
  var soundOn = true;
  var currentBufferSource = null;
  var audioStateLog = { playedCount: 0, lastKey: '', channel: 'idle', src: '', lastError: '' };

  function ensureAudioCtx() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(function () {});
    return audioCtx;
  }

  function playTone(kind) {
    if (!soundOn) return;
    try {
      var ctx = ensureAudioCtx();
      if (!ctx) return;
      var now = ctx.currentTime;
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      if (kind === 'ok') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.exponentialRampToValueAtTime(784, now + 0.12);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.start(now);
        osc.stop(now + 0.17);
      } else if (kind === 'err') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.exponentialRampToValueAtTime(168, now + 0.13);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.start(now);
        osc.stop(now + 0.17);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(420 * (0.97 + Math.random() * 0.06), now);
        gain.gain.setValueAtTime(0.035, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
        osc.start(now);
        osc.stop(now + 0.06);
      }
    } catch (e) {}
  }

  function stopTeacherAudio() {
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

  function playViaWebAudioFallback(url, key) {
    var ctx = ensureAudioCtx();
    if (!ctx) return;
    fetch(url)
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
      .then(function (buf) { return ctx.decodeAudioData(buf); })
      .then(function (decoded) {
        stopTeacherAudio();
        var dock = document.getElementById('audioDock');
        if (dock) dock.classList.remove('hide');
        var srcNode = ctx.createBufferSource();
        srcNode.buffer = decoded;
        srcNode.connect(ctx.destination);
        currentBufferSource = srcNode;
        audioStateLog.playedCount++;
        audioStateLog.lastKey = key;
        audioStateLog.channel = 'webaudio';
        srcNode.onended = function () {
          if (currentBufferSource === srcNode) {
            currentBufferSource = null;
            if (dock) dock.classList.add('hide');
          }
        };
        srcNode.start(0);
      })
      .catch(function (err) {
        audioStateLog.lastError = String(err);
        showToast('语音加载较慢，可以直接看下方文字讲解');
      });
  }

  function playTeacherTrack(key) {
    if (!key) return;
    if (!soundOn) {
      soundOn = true;
      syncTopBarUI();
    }
    stopTeacherAudio();
    var relUrl = '../../audio/v2-kings-crown-cpp/' + encodeURIComponent(key) + '.mp3';
    var absUrl = new URL(relUrl, location.href).href;
    audioStateLog.src = absUrl;
    audioStateLog.lastKey = key;

    var dock = document.getElementById('audioDock');
    var dockLabel = document.getElementById('audioDockLabel');
    if (dockLabel) dockLabel.textContent = '正在讲解第 ' + key.replace('s', '') + ' 站重点…';
    if (dock) dock.classList.remove('hide');

    var el = document.getElementById('teacherAudio');
    if (!el) {
      playViaWebAudioFallback(absUrl, key);
      return;
    }
    var settled = false;
    var watchdog = setTimeout(function () {
      if (!settled && el.paused) {
        settled = true;
        playViaWebAudioFallback(absUrl, key);
      }
    }, 1500);

    el.onended = function () {
      if (dock) dock.classList.add('hide');
    };
    el.onerror = function () {
      if (!settled) {
        settled = true;
        clearTimeout(watchdog);
        playViaWebAudioFallback(absUrl, key);
      }
    };
    el.src = absUrl;
    var p = el.play();
    if (p && typeof p.then === 'function') {
      p.then(function () {
        settled = true;
        clearTimeout(watchdog);
        audioStateLog.playedCount++;
        audioStateLog.channel = 'html5';
      }).catch(function () {
        if (!settled) {
          settled = true;
          clearTimeout(watchdog);
          playViaWebAudioFallback(absUrl, key);
        }
      });
    }
  }

  window.__QA_AUDIO_STATE__ = function () {
    var el = document.getElementById('teacherAudio');
    var elPaused = el ? el.paused : true;
    var webPlaying = !!currentBufferSource;
    return {
      soundOn: soundOn,
      playedCount: audioStateLog.playedCount,
      lastKey: audioStateLog.lastKey,
      channel: audioStateLog.channel,
      src: (el && (el.currentSrc || el.src)) || audioStateLog.src || '',
      currentTime: el ? el.currentTime : 0,
      paused: elPaused && !webPlaying,
      webAudioPlaying: webPlaying,
      lastError: audioStateLog.lastError
    };
  };

  /* ==================== 3. 通用辅助函数与顶部控制 ==================== */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function showToast(msg) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(function () { t.classList.remove('show'); }, 2400);
  }

  function syncTopBarUI() {
    document.body.setAttribute('data-who', WHO);
    var back = document.getElementById('backLink');
    if (back) {
      var p = new URLSearchParams({ who: WHO });
      if (isTestParam || parentTestToggle) p.set('test', '1');
      back.href = '../../../index.html?' + p.toString();
    }

    var kBtn = document.getElementById('whoKentonBtn');
    var eBtn = document.getElementById('whoEddeyBtn');
    if (kBtn) {
      kBtn.classList.toggle('active', WHO === 'kenton');
      kBtn.setAttribute('aria-pressed', WHO === 'kenton' ? 'true' : 'false');
    }
    if (eBtn) {
      eBtn.classList.toggle('active', WHO === 'eddey');
      eBtn.setAttribute('aria-pressed', WHO === 'eddey' ? 'true' : 'false');
    }

    var sndBtn = document.getElementById('soundToggleBtn');
    var sndTxt = document.getElementById('soundStateText');
    if (sndBtn) sndBtn.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
    if (sndTxt) sndTxt.textContent = soundOn ? '开' : '关';

    var testBtn = document.getElementById('testToggleBtn');
    var testActive = isTestParam || parentTestToggle;
    if (testBtn) testBtn.setAttribute('aria-pressed', testActive ? 'true' : 'false');
    var banner = document.getElementById('testBanner');
    if (banner) banner.classList.toggle('hide', !testActive);

    document.querySelectorAll('.station-tab').forEach(function (tab) {
      var sid = Number(tab.getAttribute('data-tab'));
      tab.classList.toggle('is-done', !!profile.stationsDone[sid]);
    });
  }

  function switchWho(nextWho) {
    if (nextWho !== 'kenton' && nextWho !== 'eddey') return;
    if (nextWho === WHO) return;
    WHO = nextWho;
    try {
      var url = new URL(location.href);
      url.searchParams.set('who', WHO);
      history.replaceState(null, '', url.toString());
    } catch (e) {}
    profile = loadProfile(WHO, MODE);
    syncTopBarUI();
    syncPeelUI();
    renderQuiz();
    showToast(WHO === 'kenton' ? '已切换到哥哥 · Kenton 独立档案' : '已切换到弟弟 · Eddey 独立档案');
  }

  function toggleParentTest() {
    parentTestToggle = !parentTestToggle;
    try {
      sessionStorage.setItem(PARENT_TOGGLE_KEY, parentTestToggle ? '1' : '0');
    } catch (e) {}
    MODE = computeMode();
    profile = loadProfile(WHO, MODE);
    syncTopBarUI();
    syncPeelUI();
    renderQuiz();
    showToast((isTestParam || parentTestToggle) ? '已开启家长测试模式（不计入正式记录）' : '已切换为正常学习模式');
  }

  /* ==================== 4. 4 站标签切换与滚动隐藏顶栏兜底 ==================== */
  var activeTab = 1;

  function goToTab(num) {
    var next = Number(num);
    if (!(next >= 1 && next <= 4)) return;
    activeTab = next;
    document.querySelectorAll('.station-tab').forEach(function (btn) {
      var isSel = Number(btn.getAttribute('data-tab')) === next;
      btn.setAttribute('aria-selected', isSel ? 'true' : 'false');
      if (isSel && btn.scrollIntoView) {
        try { btn.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {}
      }
    });
    for (var i = 1; i <= 4; i++) {
      var panel = document.getElementById('panel-' + i);
      if (panel) panel.hidden = (i !== next);
    }
    if (next >= 2 && !profile.stationsDone[next - 1]) {
      profile.stationsDone[next - 1] = true;
      saveProfile();
      syncTopBarUI();
      enqueueRecord('station');
    }
    if (next === 2) {
      renderFloatComparison();
    }
    if (next === 3) {
      renderTracer();
    }
    if (next === 4) {
      renderQuiz();
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  if (!window.CSS || !CSS.supports || !CSS.supports('container-type', 'scroll-state')) {
    var bar = document.getElementById('topBar');
    var lastY = window.scrollY || 0;
    window.addEventListener('scroll', function () {
      if (!bar) return;
      var maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      var y = Math.max(0, Math.min(window.scrollY || 0, maxY));
      if (y === lastY) return;
      bar.classList.toggle('is-hidden', y > lastY && y > bar.offsetHeight);
      lastY = y;
    }, { passive: true });
  }

  /* ==================== 5. 第 1 站：长题剥壳与水缸物理演示 ==================== */
  function syncPeelUI() {
    var s1 = !!profile.peelSteps[1];
    var s2 = !!profile.peelSteps[2];
    var s3 = !!profile.peelSteps[3];

    var b1 = document.getElementById('peelBtn1');
    var b2 = document.getElementById('peelBtn2');
    var b3 = document.getElementById('peelBtn3');
    if (b1) b1.classList.toggle('done', s1);
    if (b2) b2.classList.toggle('done', s2);
    if (b3) b3.classList.toggle('done', s3);

    document.querySelectorAll('[data-mark="io"]').forEach(function (el) {
      el.classList.toggle('hl-io', s1);
    });
    document.querySelectorAll('[data-mark="formula"]').forEach(function (el) {
      el.classList.toggle('hl-formula', s2);
    });
    document.querySelectorAll('[data-mark="noise"]').forEach(function (el) {
      el.classList.toggle('hl-noise', s3);
    });

    var bridge = document.getElementById('formulaBridge');
    if (bridge) bridge.classList.toggle('hide', !s2);

    var summary = document.getElementById('peeledSummary');
    if (summary) summary.classList.toggle('hide', !s3);

    document.querySelectorAll('.peelable').forEach(function (el) {
      if (s3) el.classList.add('peeled');
      else el.classList.remove('peeled');
    });
  }

  function triggerPeelStep(step) {
    profile.peelSteps[step] = true;
    if (step === 3) {
      profile.peelSteps[1] = true;
      profile.peelSteps[2] = true;
      profile.stationsDone[1] = true;
    }
    saveProfile();
    syncPeelUI();
    syncTopBarUI();
    playTone(step === 3 ? 'ok' : 'click');
    if (step === 1) showToast('已标出输入输出：n 用 int，小数 a 和 b 用 double');
    if (step === 2) showToast('算式从样例来：19320 ÷ 1000 = 19.32');
    if (step === 3) {
      showToast('无关故事和 g=9.8 已收起，整道题缩成 3 行条件');
      enqueueRecord('station');
    }
  }

  function resetPeel() {
    profile.peelSteps = { 1: false, 2: false, 3: false };
    saveProfile();
    syncPeelUI();
    playTone('click');
  }

  /* 水缸排开水对照 Canvas（使用 IntersectionObserver 视口内持续波动，滑出暂停，绝不超时停帧） */
  var crownType = 'pure';
  var mixBlend = 0; // 0 = 纯金, 1 = 掺银
  var tankInView = true;
  var tankRafId = 0;
  var tankLastTime = 0;

  function setCrownType(next) {
    crownType = next === 'mixed' ? 'mixed' : 'pure';
    var pb = document.getElementById('crownPureBtn');
    var mb = document.getElementById('crownMixBtn');
    if (pb) pb.classList.toggle('is-active', crownType === 'pure');
    if (mb) mb.classList.toggle('is-active', crownType === 'mixed');
    playTone('click');
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawCrownShape(ctx, cx, cy, scale, isMixed, shimmerPhase) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    var grad = ctx.createLinearGradient(-44, -26, 44, 24);
    if (isMixed) {
      grad.addColorStop(0, '#E8C178');
      grad.addColorStop(0.5, '#C4CED8');
      grad.addColorStop(1, '#E5A246');
    } else {
      grad.addColorStop(0, '#F5C77E');
      grad.addColorStop(0.5, '#E59A38');
      grad.addColorStop(1, '#C97B22');
    }
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#7A4C18';
    ctx.lineWidth = 2.2;

    ctx.beginPath();
    ctx.moveTo(-40, 22);
    ctx.lineTo(-46, -14);
    ctx.lineTo(-22, 2);
    ctx.lineTo(0, -24);
    ctx.lineTo(22, 2);
    ctx.lineTo(46, -14);
    ctx.lineTo(40, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 宝石点缀（仅做王冠细节示意）
    var gems = [-24, 0, 24];
    gems.forEach(function (gx, idx) {
      ctx.beginPath();
      ctx.arc(gx, idx === 1 ? -1 : 7, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = isMixed ? '#5B84B1' : '#D94E28';
      ctx.fill();
    });

    // 轻微光泽移动
    var shineX = Math.sin(shimmerPhase) * 18;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.beginPath();
    ctx.arc(shineX, -2, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function renderTankFrame(ts) {
    var canvas = document.getElementById('crownTankCanvas');
    if (!canvas) return;
    if (!tankLastTime) tankLastTime = ts;
    var dt = Math.min(0.05, (ts - tankLastTime) / 1000);
    tankLastTime = ts;

    var target = crownType === 'mixed' ? 1 : 0;
    mixBlend += (target - mixBlend) * Math.min(1, dt * 6);

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var rect = canvas.getBoundingClientRect();
    var cssW = Math.max(300, Math.round(rect.width));
    var cssH = 290;
    if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
    }

    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);

    // 柔和米白画布底
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, cssW, cssH);

    var isNarrow = cssW < 520;
    var tankW = isNarrow ? Math.min(136, Math.round(cssW * 0.42)) : 230;
    var tankX = isNarrow ? 12 : 52;
    var tankY = 34;
    var tankH = 224;

    // 基准纯金水位与掺银水位
    var baseWaterY = tankY + 116; // 纯金王冠浸入后水位
    var mixRaise = 38 * mixBlend;
    var curWaterY = baseWaterY - mixRaise;
    var tSec = ts * 0.0024;

    // 绘制水体 + 连续水波纹
    ctx.save();
    drawRoundedRect(ctx, tankX + 3, tankY + 3, tankW - 6, tankH - 6, 10);
    ctx.clip();

    var waterGrad = ctx.createLinearGradient(0, curWaterY, 0, tankY + tankH);
    waterGrad.addColorStop(0, 'rgba(72, 148, 212, 0.34)');
    waterGrad.addColorStop(1, 'rgba(24, 88, 142, 0.56)');
    ctx.fillStyle = waterGrad;
    ctx.beginPath();
    ctx.moveTo(tankX, tankY + tankH);
    ctx.lineTo(tankX, curWaterY);
    for (var x = 0; x <= tankW; x += 8) {
      var wy = curWaterY + Math.sin(tSec + x * 0.055) * 2.8;
      ctx.lineTo(tankX + x, wy);
    }
    ctx.lineTo(tankX + tankW, tankY + tankH);
    ctx.closePath();
    ctx.fill();

    // 沉在水中的王冠（随水轻轻浮动，掺银体积略大）
    var bobY = Math.sin(tSec * 1.1) * 2.5;
    var crownScale = (isNarrow ? 0.68 : 1.0) * (1 + 0.16 * mixBlend);
    drawCrownShape(ctx, tankX + tankW / 2, tankY + tankH - 54 + bobY, crownScale, mixBlend > 0.45, tSec);
    ctx.restore();

    // 玻璃水缸外框
    ctx.strokeStyle = '#566370';
    ctx.lineWidth = 2.5;
    drawRoundedRect(ctx, tankX, tankY, tankW, tankH, 12);
    ctx.stroke();

    // 左侧纯金标准刻度线
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = '#1E6B52';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tankX - 6, baseWaterY);
    ctx.lineTo(tankX + tankW + 10, baseWaterY);
    ctx.stroke();
    ctx.setLineDash([]);

    // 当前水位虚线
    if (mixBlend > 0.05) {
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = '#D94E28';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(tankX, curWaterY);
      ctx.lineTo(tankX + tankW + 10, curWaterY);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 右侧说明区（字号 >= 14px，留足边距不裁切）
    var infoX = tankX + tankW + (isNarrow ? 14 : 30);
    ctx.fillStyle = '#1C252E';
    ctx.font = (isNarrow ? '700 15px' : '700 16px') + ' "Plus Jakarta Sans", "PingFang SC", "Noto Sans SC", sans-serif';
    ctx.fillText(mixBlend < 0.5 ? '状态：纯金王冠' : '状态：掺银王冠', infoX, tankY + 32);

    ctx.fillStyle = '#1E6B52';
    ctx.font = (isNarrow ? '600 14px' : '600 15px') + ' "Plus Jakarta Sans", "PingFang SC", "Noto Sans SC", sans-serif';
    ctx.fillText(isNarrow ? '纯金标准线' : '纯金标准水位线', infoX, baseWaterY + 5);

    ctx.fillStyle = mixBlend > 0.45 ? '#D94E28' : '#18588E';
    ctx.font = (isNarrow ? '600 14px' : '600 15px') + ' "Plus Jakarta Sans", "PingFang SC", "Noto Sans SC", sans-serif';
    if (mixBlend > 0.45) {
      ctx.fillText('排开水变多！', infoX, curWaterY + 4);
    }

    ctx.fillStyle = '#566370';
    ctx.font = '500 14px "Plus Jakarta Sans", "PingFang SC", "Noto Sans SC", sans-serif';
    if (!isNarrow) {
      var line1 = mixBlend < 0.5
        ? '相同重量下，黄金密度大、体积小'
        : '白银密度小，同等重量体积更大';
      var line2 = mixBlend < 0.5
        ? '排开水量恰好对齐 b = a × 19.32'
        : '实际排开水 b 会大于 a × 19.32';
      ctx.fillText(line1, infoX, tankY + 188);
      ctx.fillText(line2, infoX, tankY + 212);
    } else {
      ctx.fillText(mixBlend < 0.5 ? '密度大 · 体积小' : '密度小 · 体积大', infoX, tankY + 188);
      ctx.fillText(mixBlend < 0.5 ? '水位正好达标' : '水位漫过标准线', infoX, tankY + 210);
    }

    if (tankInView) {
      tankRafId = requestAnimationFrame(renderTankFrame);
    } else {
      tankRafId = 0;
    }
  }

  function startTankLoop() {
    if (!tankRafId && tankInView) {
      tankRafId = requestAnimationFrame(renderTankFrame);
    }
  }

  /* ==================== 6. 第 2 站：尾差放大镜 + 1e-6 滑杆 ==================== */
  var activeFloatCase = 0;
  var currentExp = 6;

  var FLOAT_CASES = [
    {
      title: '0.1 + 0.2 和 0.3',
      exprLeft: '0.1 + 0.2',
      exprRight: '0.3',
      actualLeft: '0.3000000000000000',
      tailDigits: '4',
      diffText: '0.0000000000000000555',
      diffNum: Math.abs((0.1 + 0.2) - 0.3),
      rawEqual: (0.1 + 0.2) === 0.3,
      explain: '十进制里很整的 0.1 和 0.2，转成电脑二进制都会无限循环，加完末尾多出一个 4。'
    },
    {
      title: '样例第 3 组：12.3 × 19.32',
      exprLeft: '12.3 * 19.32',
      exprRight: '237.636',
      actualLeft: '237.636000000000',
      tailDigits: '02',
      diffText: '0.0000000000000284',
      diffNum: Math.abs(12.3 * 19.32 - 237.636),
      rawEqual: (12.3 * 19.32) === 237.636,
      explain: '注意看本题样例第 3 组！写 12.3 * 19.32 == 237.636 在电脑里会直接判假，只差千万亿分之三。'
    },
    {
      title: '掺假工匠：25.5 和 510.00',
      exprLeft: '25.5 * 19.32',
      exprRight: '510.00',
      actualLeft: '492.6600000000000',
      tailDigits: '3',
      diffText: '17.34',
      diffNum: Math.abs(25.5 * 19.32 - 510.00),
      rawEqual: false,
      explain: '这顶王冠排开水 510.00 远高于 492.66，差了 17.34，远大于 0.000001，说明工匠掺了假。'
    }
  ];

  function renderFloatComparison() {
    var grid = document.getElementById('floatCompareGrid');
    if (!grid) return;
    var c = FLOAT_CASES[activeFloatCase] || FLOAT_CASES[0];
    var threshold = Math.pow(10, -currentExp);
    var fabsPass = c.diffNum < threshold;
    var tolStr = '1e-' + currentExp;

    grid.innerHTML =
      '<div class="judge-box wrong-box">' +
        '<div>' +
          '<span class="tag-label warn">常见错法 · 直接写 ==</span>' +
          '<p style="margin:10px 0 8px;font-weight:700"><code>if (' + esc(c.exprLeft) + ' == ' + esc(c.exprRight) + ')</code></p>' +
          '<div class="loupe-ring">' +
            '<div class="loupe-glass" aria-hidden="true">2.4×</div>' +
            '<div>' +
              '<div style="font-size:14px;color:var(--ink-muted)">放大镜看电脑内部真值：</div>' +
              '<div class="mono-num tnum">' + esc(c.actualLeft) + '<span class="tail-mark">' + esc(c.tailDigits) + '</span></div>' +
            '</div>' +
          '</div>' +
          '<p style="margin:10px 0 0;font-size:16px;color:var(--ink-muted)">' + esc(c.explain) + '</p>' +
        '</div>' +
        '<div>' +
          '<span class="verdict-pill bad">判定结果：' + (c.rawEqual ? '相等 (true)' : '不相等 (false)') + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="judge-box right-box">' +
        '<div>' +
          '<span class="tag-label good">正确做法 · 用 fabs 比较差值</span>' +
          '<p style="margin:10px 0 8px;font-weight:700"><code>if (fabs(' + esc(c.exprLeft) + ' - ' + esc(c.exprRight) + ') &lt; ' + tolStr + ')</code></p>' +
          '<div class="loupe-ring">' +
            '<div class="loupe-glass" aria-hidden="true" style="border-color:var(--good);color:var(--good)">|差|</div>' +
            '<div>' +
              '<div style="font-size:14px;color:var(--ink-muted)">两数相差的绝对值：</div>' +
              '<div class="mono-num tnum" style="font-weight:700">' + esc(c.diffText) + '</div>' +
              '<div style="font-size:14px;color:var(--ink-muted)">对比当前门槛：' + threshold.toFixed(currentExp) + '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div>' +
          '<span class="verdict-pill ' + (fabsPass ? 'ok' : 'bad') + '">判定结果：' + (fabsPass ? '相等 (true · 算诚实工匠)' : '不相等 (false · 剔除掺假)') + '</span>' +
        '</div>' +
      '</div>';
  }

  function updateExpSlider(val) {
    currentExp = Math.max(1, Math.min(9, Number(val) || 6));
    var slider = document.getElementById('expSlider');
    var label = document.getElementById('expLabel');
    var decStr = (Math.pow(10, -currentExp)).toFixed(currentExp);
    var unitMap = {
      1: '十分之一', 2: '百分之一', 3: '千分之一', 4: '万分之一',
      5: '十万分之一', 6: '百万分之一', 7: '千万分之一', 8: '一亿分之一', 9: '十亿分之一'
    };
    if (slider) {
      slider.value = String(currentExp);
      slider.style.setProperty('--attr-min', '1');
      slider.style.setProperty('--attr-max', '9');
      slider.style.setProperty('--control-value', String(currentExp));
      slider.setAttribute('aria-valuetext', '1e-' + currentExp);
    }
    if (label) {
      label.textContent = '1e-' + currentExp + ' = ' + decStr + '（' + unitMap[currentExp] + '）';
    }
    renderFloatComparison();
  }

  /* ==================== 7. 第 3 站：单步追踪器 + 10 测试点实验 ==================== */
  var CPP_LINES = [
    '#include <iostream>',
    '#include <cmath>',
    'using namespace std;',
    'int main() {',
    '    int n, cnt = 0;',
    '    cin >> n;',
    '    for (int i = 1; i <= n; i++) {',
    '        double a, b;',
    '        cin >> a >> b;',
    '        if (fabs(a * 19.32 - b) < 1e-6) {',
    '            cnt++;',
    '        }',
    '    }',
    '    cout << cnt << endl;',
    '    return 0;',
    '}'
  ];

  // 4 位工匠混合数据（含诚实与掺假工匠）
  var TRACE_DATA = [
    { i: 1, a: 25.5, b: 492.66, prod: '492.660', diff: '0.000000', honest: true },
    { i: 2, a: 30.0, b: 595.00, prod: '579.600', diff: '15.400000', honest: false },
    { i: 3, a: 12.3, b: 237.636, prod: '237.636', diff: '0.000000', honest: true },
    { i: 4, a: 7.8, b: 160.20, prod: '150.696', diff: '9.504000', honest: false }
  ];

  function buildTraceFrames() {
    var frames = [];
    frames.push({ line: 5, round: 0, cnt: 0, predict: false, msg: '第 5 行：定义工匠人数 n，并把计数器 cnt 初始化为 0（放在循环外面）。' });
    frames.push({ line: 6, round: 0, cnt: 0, predict: false, msg: '第 6 行：读入共有 n = 4 位工匠等待检验。' });
    var cnt = 0;
    TRACE_DATA.forEach(function (row) {
      frames.push({ line: 7, round: row.i, cnt: cnt, predict: false, msg: '第 7 行：进入第 ' + row.i + ' 轮循环（i = ' + row.i + ' <= 4）。' });
      frames.push({ line: 9, round: row.i, cnt: cnt, predict: false, msg: '第 9 行：读入第 ' + row.i + ' 位工匠的数据 a = ' + row.a + '，b = ' + row.b + '。' });
      frames.push({ line: 10, round: row.i, cnt: cnt, predict: true, honest: row.honest, msg: '第 10 行：计算 a * 19.32 = ' + row.prod + '，与 b 相差 ' + row.diff + '。' });
      if (row.honest) {
        cnt += 1;
        frames.push({ line: 11, round: row.i, cnt: cnt, predict: false, msg: '第 11 行：差值小于 1e-6，条件成立！cnt 加 1，现在 cnt = ' + cnt + '。' });
      }
    });
    frames.push({ line: 14, round: 4, cnt: cnt, predict: false, msg: '第 14 行：循环全部结束，输出最终诚实工匠人数 cnt = ' + cnt + '。' });
    return frames;
  }

  var TRACE_FRAMES = buildTraceFrames();
  var traceIdx = 0;
  var predictSolved = {}; // { frameIdx: true }

  function renderTracer() {
    var frame = TRACE_FRAMES[traceIdx] || TRACE_FRAMES[0];
    var codeEl = document.getElementById('codeListing');
    if (codeEl) {
      codeEl.innerHTML = CPP_LINES.map(function (txt, idx) {
        var ln = idx + 1;
        var cls = ln === frame.line ? 'code-line active' : 'code-line';
        return '<div class="' + cls + '"><span class="ln">' + ln + '</span><span>' + esc(txt) + '</span></div>';
      }).join('');
    }

    var expEl = document.getElementById('lineExplainBox');
    if (expEl) expEl.textContent = frame.msg;

    var tbody = document.getElementById('varTableBody');
    if (tbody) {
      tbody.innerHTML = TRACE_DATA.map(function (row) {
        var reached = frame.round >= row.i;
        var isActive = frame.round === row.i;
        var passedCnt = 0;
        for (var k = 0; k < row.i; k++) {
          if (TRACE_DATA[k].honest) passedCnt++;
        }
        var showCnt = frame.round > row.i || (isActive && frame.line >= 11)
          ? String(passedCnt)
          : (isActive && frame.line >= 9 ? String(frame.cnt) : '—');
        return '<tr class="' + (isActive ? 'row-active' : '') + '">' +
          '<td>' + row.i + '</td>' +
          '<td>' + (reached ? row.a : '—') + '</td>' +
          '<td>' + (reached ? row.b : '—') + '</td>' +
          '<td>' + (reached && frame.line >= 10 || frame.round > row.i ? row.prod : '—') + '</td>' +
          '<td>' + (reached && frame.line >= 10 || frame.round > row.i ? row.diff : '—') + '</td>' +
          '<td>' + showCnt + '</td>' +
        '</tr>';
      }).join('');
    }

    var pPrompt = document.getElementById('predictPrompt');
    var pBtns = document.getElementById('predictBtns');
    var nextBtn = document.getElementById('stepNextBtn');
    var backBtn = document.getElementById('stepBackBtn');

    var needsPredict = frame.predict && !predictSolved[traceIdx];
    if (pBtns) pBtns.classList.toggle('hide', !frame.predict || !!predictSolved[traceIdx]);
    if (pPrompt) {
      if (needsPredict) {
        pPrompt.textContent = '先预测：第 ' + frame.round + ' 位工匠相差 ' + TRACE_DATA[frame.round - 1].diff + '，这轮 cnt 会加 1 吗？';
      } else if (frame.predict && predictSolved[traceIdx]) {
        pPrompt.textContent = frame.honest ? '预测对啦！差值小于 1e-6，下一步 cnt 会加 1。' : '预测对啦！差值远大于 1e-6，不会执行 cnt++。';
      } else if (traceIdx === TRACE_FRAMES.length - 1) {
        pPrompt.textContent = '全部 4 位工匠追踪完成！一共 2 位诚实工匠。';
      } else {
        pPrompt.textContent = '步骤进度：第 ' + (traceIdx + 1) + ' / ' + TRACE_FRAMES.length + ' 步。';
      }
    }
    if (backBtn) backBtn.disabled = traceIdx === 0;
    if (nextBtn) nextBtn.disabled = needsPredict || traceIdx >= TRACE_FRAMES.length - 1;
  }

  function handlePredictCnt(guessStr) {
    var frame = TRACE_FRAMES[traceIdx];
    if (!frame || !frame.predict) return;
    var expected = frame.honest ? '1' : '0';
    if (guessStr === expected) {
      predictSolved[traceIdx] = true;
      playTone('ok');
      if (traceIdx < TRACE_FRAMES.length - 1) traceIdx++;
      renderTracer();
    } else {
      playTone('err');
      showToast('再对照右边表格里的“差值”看一眼：比 0.000001 小才加 1 哦');
    }
  }

  var JUDGE_ANSWERS = [0, 3, 18, 1, 412, 7, 0, 95, 5000, 2417];

  function renderJudgeGrid(modeKind) {
    var grid = document.getElementById('judgeGrid');
    var sum = document.getElementById('judgeSummary');
    if (!grid || !sum) return;

    if (!modeKind) {
      grid.innerHTML = JUDGE_ANSWERS.map(function (ans, idx) {
        return '<div class="tc-cell">测试点 #' + (idx + 1) + '<br><small style="font-size:14px">待运行</small></div>';
      }).join('');
      return;
    }

    var isHardcode = modeKind === 'hardcode';
    var passCount = 0;
    grid.innerHTML = JUDGE_ANSWERS.map(function (ans, idx) {
      var myOut = isHardcode ? 6 : ans;
      var ok = myOut === ans;
      if (ok) passCount++;
      return '<div class="tc-cell ' + (ok ? 'pass' : 'fail') + '">' +
        '<b>#' + (idx + 1) + '</b><br>' +
        '正解 ' + ans + ' / 输出 ' + myOut + '<br>' +
        '<span>' + (ok ? '通过' : '答案错误') + '</span>' +
      '</div>';
    }).join('');

    playTone(isHardcode ? 'err' : 'ok');
    if (isHardcode) {
      sum.style.background = 'var(--warn-soft)';
      sum.style.borderColor = 'var(--warn-border)';
      sum.innerHTML = '<h3>只写 <code>cout &lt;&lt; 6;</code>：得分 0 / 100（0 个测试点通过）</h3>' +
        '<p style="margin:6px 0 0">后台 10 组数据的工匠人数和诚实人数各不相同。实在卡壳时，计数题极端测试点常常是 0 或 n，而不是样例里的 6；最好还是把样例解释里的算式搬进 <code>for</code> 循环。</p>';
    } else {
      sum.style.background = 'var(--good-soft)';
      sum.style.borderColor = 'var(--good-border)';
      sum.innerHTML = '<h3>照样例解释写 <code>for</code> 循环：得分 100 / 100（10 个测试点全过）</h3>' +
        '<p style="margin:6px 0 0">只要保证程序编译零报错，从样例解释算出 <code>a * 19.32</code> 再配合 <code>fabs(...) &lt; 1e-6</code> 放进循环计数，就能稳稳拿到全部分数。</p>';
      profile.stationsDone[3] = true;
      saveProfile();
      syncTopBarUI();
      enqueueRecord('station');
    }
  }

  /* ==================== 8. 第 4 站：3 道分层提示练习与同型变式 ==================== */
  var QUESTIONS = [
    {
      id: 'q1',
      prompt: '第 1 题（找准有用条件）：在国王王冠这道题里，下面哪个数字是只在故事背景里出现、写代码时根本不用读入或计算的数据？',
      options: [
        'A. 工匠人数 n',
        'B. 重力加速度 g = 9.8 m/s²',
        'C. 黄金密度 19320 与水密度 1000',
        'D. 每行输入的实数 a 和 b'
      ],
      answer: 1,
      hint: '动手试一试：回看第 1 站样例解释里的算式 25.5 × 19320 ÷ 1000 = 492.66，看看里面有没有用到 9.8？',
      explain: '算式里只用到了 a × 19320 ÷ 1000（也就是 a × 19.32）去和 b 比较，重力加速度 g = 9.8 和牛顿第二定律都没有进入计算。',
      variant: {
        prompt: '同类练习（换情境再试一题）：某题给出果园面积 s、水果箱数 n、每箱单价 p，样例解释写着“总价 = n × p”。哪个量不用放进算式？',
        options: ['A. 箱数 n', 'B. 单价 p', 'C. 果园面积 s'],
        answer: 2
      }
    },
    {
      id: 'q2',
      prompt: '第 2 题（补全精度写法）：为了防止二进制小数尾差导致误判，下面哪组头文件和判断语句完全正确？',
      options: [
        'A. 不用加新头文件，直接写 if (a * 19.32 == b)',
        'B. 加 #include <cmath>，写 if (fabs(a * 19.32 - b) < 1e-6)',
        'C. 加 #include <cmath>，写 if (abs(a * 19.32 - b) == 0)',
        'D. 加 #include <cstdio>，写 if (a * 19.32 - b < 1e-6)'
      ],
      answer: 1,
      hint: '动手试一试：注意两点——① 小数取绝对值用 fabs 而不是会丢小数的 abs，需要 #include <cmath>；② 不能漏掉取绝对值防止负数差。',
      explain: 'C++ 里用 fabs(x - y) < 1e-6 需要引入 #include <cmath>。A 用 == 会受尾差误判；C 用 abs 容易截断小数；D 没加绝对值，当 b 比 a * 19.32 大时会误判为真。',
      variant: {
        prompt: '同类练习（改数再试一题）：要判断两个 double 小数 x * 2.5 和 y 是否在百万分之一误差内相等，应该写哪句？',
        options: [
          'A. if (fabs(x * 2.5 - y) < 1e-6)',
          'B. if (x * 2.5 == y)',
          'C. if (x * 2.5 - y < 1e-6)'
        ],
        answer: 0
      }
    },
    {
      id: 'q3',
      prompt: '第 3 题（草稿纸追一遍）：如果输入 3 位工匠的数据分别是 (10.0, 193.2)、(20.0, 400.0)、(5.0, 96.6)，程序最终输出几？',
      options: ['A. 1', 'B. 2', 'C. 3', 'D. 6'],
      answer: 1,
      hint: '动手试一试：在纸上列出三位工匠的 a × 19.32：① 10.0×19.32=193.2；② 20.0×19.32=386.4；③ 5.0×19.32=96.6。有几位和输入的 b 相等？',
      explain: '第 1 位 193.2 与 193.2 相等（cnt=1）；第 2 位 386.4 与 400.0 相差 13.6 不相等；第 3 位 96.6 与 96.6 相等（cnt=2）。最后输出 2。',
      variant: {
        prompt: '同类练习（换数再追一题）：输入 3 位工匠 (4.0, 77.28)、(10.0, 195.0)、(2.0, 38.64)，最后输出几？',
        options: ['A. 1', 'B. 2', 'C. 3'],
        answer: 1
      }
    }
  ];

  function renderQuiz() {
    var box = document.getElementById('quizContainer');
    var sumCard = document.getElementById('challengeSummaryCard');
    if (!box) return;

    box.innerHTML = QUESTIONS.map(function (q, qIndex) {
      var st = profile.quizState[q.id];
      var solvedMain = st.status === 'right' || st.status === 'hinted';
      var showExplainAndVar = st.status === 'wrong';

      var badgeHtml = '';
      if (st.status === 'right') badgeHtml = '<span class="tag-label good">一次做对</span>';
      else if (st.status === 'hinted') badgeHtml = '<span class="tag-label">看提示后做对</span>';
      else if (st.status === 'wrong') badgeHtml = '<span class="tag-label warn">已看解析 · 请完成同类练习</span>';

      var optsHtml = q.options.map(function (optText, optIdx) {
        var cls = 'opt-btn';
        var disabled = solvedMain || showExplainAndVar;
        if (st.picked === optIdx) {
          cls += (optIdx === q.answer) ? ' picked-right' : ' picked-wrong';
        } else if (showExplainAndVar && optIdx === q.answer) {
          cls += ' picked-right';
        }
        return '<button type="button" class="' + cls + '" data-action="answer-quiz" data-qid="' + q.id + '" data-idx="' + optIdx + '"' +
          (disabled ? ' disabled' : '') + '>' + esc(optText) + '</button>';
      }).join('');

      var fbHtml = '';
      if (st.status === 'pending' && st.attempts === 1) {
        fbHtml = '<div class="feedback-box hint"><b>先看一句提示再试一次：</b>' + esc(q.hint) + '</div>';
      } else if (solvedMain) {
        fbHtml = '<div class="feedback-box ok"><b>正确做法：</b>' + esc(q.explain) + '</div>';
      } else if (showExplainAndVar) {
        fbHtml = '<div class="feedback-box explain"><b>完整步骤讲解：</b>' + esc(q.explain) + '</div>';
      }

      var varHtml = '';
      if (showExplainAndVar) {
        var varSolved = st.variantStatus === 'right';
        var varOpts = q.variant.options.map(function (vo, vIdx) {
          var vCls = 'opt-btn';
          if (varSolved && vIdx === q.variant.answer) vCls += ' picked-right';
          return '<button type="button" class="' + vCls + '" data-action="answer-variant" data-qid="' + q.id + '" data-idx="' + vIdx + '"' +
            (varSolved ? ' disabled' : '') + '>' + esc(vo) + '</button>';
        }).join('');
        varHtml =
          '<div style="margin-top:16px;padding:14px;border-radius:12px;background:var(--surface-warm);border:1px solid var(--border)">' +
            '<p style="font-weight:700;margin-bottom:8px">' + esc(q.variant.prompt) + '</p>' +
            '<div class="quiz-opts">' + varOpts + '</div>' +
            (varSolved ? '<p style="margin:10px 0 0;color:var(--good);font-weight:700">同类变式已掌握！</p>' : '') +
          '</div>';
      }

      return '<article class="quiz-item" data-qid="' + q.id + '">' +
        '<div class="stage-head" style="margin-bottom:10px"><h3>练习 ' + (qIndex + 1) + ' / 3</h3>' + badgeHtml + '</div>' +
        '<p style="font-size:19px;font-weight:600;margin-bottom:8px">' + esc(q.prompt) + '</p>' +
        '<div class="quiz-opts">' + optsHtml + '</div>' +
        fbHtml + varHtml +
      '</article>';
    }).join('');

    var allFinished = QUESTIONS.every(function (q) {
      var st = profile.quizState[q.id];
      return st.status === 'right' || st.status === 'hinted' || (st.status === 'wrong' && st.variantStatus === 'right');
    });

    if (sumCard) {
      sumCard.classList.toggle('hide', !allFinished);
      if (allFinished) {
        var rCnt = 0, hCnt = 0, wCnt = 0;
        QUESTIONS.forEach(function (q) {
          var s = profile.quizState[q.id].status;
          if (s === 'right') rCnt++;
          else if (s === 'hinted') hCnt++;
          else wCnt++;
        });
        var desc = document.getElementById('challengeSummaryDesc');
        if (desc) {
          desc.textContent = '3 道题全部完成：一次做对 ' + rCnt + ' 题、看提示后做对 ' + hCnt + ' 题、看讲解后完成同类变式 ' + wCnt + ' 题。';
        }
      }
    }
  }

  function handleQuizAnswer(qid, idx) {
    var q = QUESTIONS.find(function (x) { return x.id === qid; });
    if (!q) return;
    var st = profile.quizState[qid];
    if (st.status !== 'pending') return;

    st.attempts += 1;
    st.picked = idx;
    if (idx === q.answer) {
      st.status = st.attempts === 1 ? 'right' : 'hinted';
      playTone('ok');
    } else if (st.attempts === 1) {
      playTone('err');
    } else {
      st.status = 'wrong';
      playTone('err');
    }

    var allMainAnswered = QUESTIONS.every(function (x) {
      return profile.quizState[x.id].status !== 'pending';
    });
    if (allMainAnswered) {
      profile.stationsDone[4] = true;
      saveProfile();
      syncTopBarUI();
      enqueueRecord('challenge');
    } else {
      saveProfile();
    }
    renderQuiz();
  }

  function handleVariantAnswer(qid, idx) {
    var q = QUESTIONS.find(function (x) { return x.id === qid; });
    if (!q) return;
    var st = profile.quizState[qid];
    if (idx === q.variant.answer) {
      st.variantDone = true;
      st.variantStatus = 'right';
      playTone('ok');
      saveProfile();
      renderQuiz();
      enqueueRecord('challenge');
    } else {
      playTone('err');
      showToast('再对照上面完整讲解想一想，选另一个试试');
    }
  }

  function resetQuiz() {
    profile.quizState = defaultProfile(WHO, MODE).quizState;
    profile.stationsDone[4] = false;
    saveProfile();
    syncTopBarUI();
    renderQuiz();
    playTone('click');
  }

  /* ==================== 9. 右下角自由试数计算器与快答抽屉 ==================== */
  function toggleHelper(forceState) {
    var drawer = document.getElementById('helperDrawer');
    var fab = document.getElementById('helperFab');
    if (!drawer || !fab) return;
    var openNow = typeof forceState === 'boolean' ? forceState : drawer.classList.contains('hide');
    drawer.classList.toggle('hide', !openNow);
    fab.setAttribute('aria-expanded', openNow ? 'true' : 'false');
    if (openNow) updateCalculator();
  }

  function updateCalculator() {
    var inA = document.getElementById('calcA');
    var inB = document.getElementById('calcB');
    var out = document.getElementById('calcOutput');
    if (!inA || !inB || !out) return;
    var a = parseFloat(inA.value);
    var b = parseFloat(inB.value);
    if (!isFinite(a) || !isFinite(b)) {
      out.innerHTML = '<span>请输入有效的数字 a 和 b。</span>';
      return;
    }
    var prod = a * 19.32;
    var diff = Math.abs(prod - b);
    var eqRaw = prod === b;
    var eqEps = diff < 1e-6;
    out.innerHTML =
      '<div>理论值 <code>a * 19.32</code> = <b>' + prod.toPrecision(15).replace(/\.?0+$/, '') + '</b></div>' +
      '<div>相差绝对值 <code>fabs(...)</code> = <b>' + (diff === 0 ? '0' : diff.toExponential(4)) + '</b></div>' +
      '<div style="margin-top:6px">' +
        '直接 <code>==</code>：' + (eqRaw ? '<span style="color:var(--good);font-weight:700">相等</span>' : '<span style="color:var(--warn);font-weight:700">不相等</span>') +
        ' ｜ <code>&lt; 1e-6</code>：' + (eqEps ? '<span style="color:var(--good);font-weight:700">相等（诚实工匠）</span>' : '<span style="color:var(--warn);font-weight:700">不相等（掺假）</span>') +
      '</div>';
  }

  /* ==================== 10. 全局事件委托与初始化 ==================== */
  document.addEventListener('click', function (ev) {
    if (!ev.target || ev.target.nodeType !== 1) return;
    var btn = ev.target.closest('[data-action], [data-tab], .peelable');
    if (!btn) return;

    if (btn.classList.contains('peelable') && !btn.hasAttribute('data-action')) {
      btn.classList.toggle('peeled');
      playTone('click');
      return;
    }

    var action = btn.getAttribute('data-action');
    if (btn.classList.contains('station-tab') || action === 'go-tab') {
      goToTab(btn.getAttribute('data-tab'));
      playTone('click');
      return;
    }

    if (action === 'switch-who') { switchWho(btn.getAttribute('data-who')); playTone('click'); return; }
    if (action === 'toggle-test') { toggleParentTest(); playTone('click'); return; }
    if (action === 'toggle-sound') {
      soundOn = !soundOn;
      if (!soundOn) stopTeacherAudio();
      syncTopBarUI();
      showToast(soundOn ? '声音已打开' : '已切换为静音');
      return;
    }
    if (action === 'play-coach') { playTeacherTrack(btn.getAttribute('data-track') || 's1'); return; }
    if (action === 'stop-audio') { stopTeacherAudio(); return; }
    if (action === 'peel-step') { triggerPeelStep(Number(btn.getAttribute('data-step'))); return; }
    if (action === 'reset-peel') { resetPeel(); return; }
    if (action === 'set-crown') { setCrownType(btn.getAttribute('data-crown')); return; }
    if (action === 'float-case') {
      activeFloatCase = Number(btn.getAttribute('data-case')) || 0;
      btn.parentElement.querySelectorAll('.btn').forEach(function (x) {
        x.classList.toggle('is-active', x === btn);
      });
      renderFloatComparison();
      playTone('click');
      return;
    }
    if (action === 's3-mode') {
      var mode = btn.getAttribute('data-mode');
      var isTrace = mode === 'trace';
      document.getElementById('modeTraceBtn').classList.toggle('is-active', isTrace);
      document.getElementById('modeJudgeBtn').classList.toggle('is-active', !isTrace);
      document.getElementById('traceCtrlRow').classList.toggle('hide', !isTrace);
      document.getElementById('traceView').classList.toggle('hide', !isTrace);
      document.getElementById('judgeView').classList.toggle('hide', isTrace);
      if (isTrace) renderTracer(); else renderJudgeGrid('');
      playTone('click');
      return;
    }
    if (action === 'trace-next') {
      if (traceIdx < TRACE_FRAMES.length - 1) traceIdx++;
      renderTracer();
      playTone('click');
      return;
    }
    if (action === 'trace-back') {
      if (traceIdx > 0) traceIdx--;
      renderTracer();
      playTone('click');
      return;
    }
    if (action === 'trace-reset') {
      traceIdx = 0;
      predictSolved = {};
      renderTracer();
      playTone('click');
      return;
    }
    if (action === 'predict-cnt') { handlePredictCnt(btn.getAttribute('data-guess')); return; }
    if (action === 'run-judge') { renderJudgeGrid(btn.getAttribute('data-kind')); return; }
    if (action === 'answer-quiz') { handleQuizAnswer(btn.getAttribute('data-qid'), Number(btn.getAttribute('data-idx'))); return; }
    if (action === 'answer-variant') { handleVariantAnswer(btn.getAttribute('data-qid'), Number(btn.getAttribute('data-idx'))); return; }
    if (action === 'reset-quiz') { resetQuiz(); return; }
    if (action === 'toggle-helper') { toggleHelper(); playTone('click'); return; }
    if (action === 'open-helper') { toggleHelper(true); playTone('click'); return; }
    if (action === 'close-helper') { toggleHelper(false); return; }
    if (action === 'preset-calc') {
      var ca = document.getElementById('calcA');
      var cb = document.getElementById('calcB');
      if (ca && cb) {
        ca.value = btn.getAttribute('data-a');
        cb.value = btn.getAttribute('data-b');
        updateCalculator();
        playTone('click');
      }
      return;
    }
  });

  // 键盘左右方向键支持无障碍 Tab 切换
  var tablist = document.querySelector('.station-tablist');
  if (tablist) {
    tablist.addEventListener('keydown', function (ev) {
      var tabs = Array.from(tablist.querySelectorAll('.station-tab'));
      var idx = tabs.indexOf(document.activeElement);
      if (idx < 0) return;
      var nextIdx = idx;
      if (ev.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
      else if (ev.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
      else if (ev.key === 'Home') nextIdx = 0;
      else if (ev.key === 'End') nextIdx = tabs.length - 1;
      else return;
      ev.preventDefault();
      tabs[nextIdx].focus();
      goToTab(tabs[nextIdx].getAttribute('data-tab'));
    });
  }

  var slider = document.getElementById('expSlider');
  if (slider) {
    slider.addEventListener('input', function () { updateExpSlider(slider.value); });
  }

  ['calcA', 'calcB'].forEach(function (id) {
    var inp = document.getElementById(id);
    if (inp) inp.addEventListener('input', updateCalculator);
  });

  // 视口观察器：保证水缸动画在可见时持续流动，滑出时省电暂停
  var tankEl = document.getElementById('crownTankCanvas');
  if (tankEl && 'IntersectionObserver' in window) {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        tankInView = entry.isIntersecting;
        if (tankInView) startTankLoop();
      });
    }, { threshold: 0.05 });
    obs.observe(tankEl);
  }

  window.addEventListener('resize', function () {
    if (activeTab === 1 && tankInView) startTankLoop();
  });

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden' && (dirtyToReport || hasInteracted)) {
      enqueueRecord('leave');
    }
  });
  window.addEventListener('pagehide', function () {
    if (dirtyToReport || hasInteracted) enqueueRecord('leave');
  });

  // 监听 v2-records 同步提示条，避免右下角悬浮按钮与之重叠
  function syncHelperFabOffset() {
    var wrap = document.querySelector('.helper-fab-wrap');
    if (!wrap) return;
    var chips = document.body.querySelectorAll('[role="status"]');
    var hasRightChip = false;
    var wrapRect = wrap.getBoundingClientRect();
    chips.forEach(function (el) {
      if (el.style && el.style.zIndex === '2147483000' && el.style.display !== 'none') {
        var r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && r.right > wrapRect.left - 10) {
          hasRightChip = true;
        }
      }
    });
    wrap.classList.toggle('has-sync-chip', hasRightChip);
  }
  if ('MutationObserver' in window && document.body) {
    var chipObserver = new MutationObserver(function () { syncHelperFabOffset(); });
    chipObserver.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['style', 'class']
    });
  }
  window.addEventListener('resize', syncHelperFabOffset);

  // 首屏初始化
  syncTopBarUI();
  syncPeelUI();
  updateExpSlider(6);
  renderFloatComparison();
  renderTracer();
  renderJudgeGrid('');
  renderQuiz();
  updateCalculator();
  syncHelperFabOffset();
  startTankLoop();
})();
