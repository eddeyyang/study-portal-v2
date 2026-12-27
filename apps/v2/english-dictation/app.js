
(function () {
  "use strict";

  var _urlParams = (function () {
    try { return new URLSearchParams(window.location.search); }
    catch (errUrl) { void errUrl; /* expected URL fallback */ return null; }
  })();
  var WHO = (_urlParams && (_urlParams.get("who") === "eddey" || _urlParams.get("who") === "kenton")) ? _urlParams.get("who") : "kenton";
  var IS_TEST = !!(_urlParams && (
    _urlParams.get("test") === "1" || _urlParams.get("test") === "true" ||
    _urlParams.get("mode") === "test" || _urlParams.get("parentTest") === "1"
  ));
  var LEGACY_STORAGE_KEY = (window.BOOK_DATA && window.BOOK_DATA.bookMeta && window.BOOK_DATA.bookMeta.storageKey) || "sp_v2_track_a_eng5a_dictation_v1";
  var STORAGE_KEY = "sp2.english-dictation:" + WHO + ":" + (IS_TEST ? "test" : "formal");
  var ALL_UNITS = window.BOOK_DATA.units || [];
  var WORD_MAP = {};
  ALL_UNITS.forEach(function (u) {
    u.words.forEach(function (w) { WORD_MAP[w.id] = w; });
  });

  // Default State (T0 Hard Law: repeats strictly >= 3, default 3; zero 1x/2x allowed!)
  var state = {
    unitNum: 1,
    scope: "all",          // 'all' | 'first' | 'second' | 'unit_star' | 'all_star' | 'mistakes' | 'paper_custom'
    customIds: [],
    customTitle: "",
    voiceMode: "zh",       // 'zh' (default zero-leak) | 'en' | 'en_zh'
    repeats: 3,            // 3 | 4 | 5 (HARD FLOOR >= 3)
    writeMode: "paper",    // 'paper' | 'type'
    basePauseSec: 8,       // 4..25s
    capMinutes: 15,        // 10 | 15 | 20
    step: "preview",       // 'preview' | 'dictate' | 'grade'
    halfMask: false,
    revealedIds: {},
    showClue: false,
    passedUnits: {},
    mistakeBook: {},       // wordId -> mistake count
    printTemplate: "blank",

    // Active dictation runtime
    batchList: [],
    dictIdx: 0,
    running: false,
    paused: false,
    currentRepeat: 0,
    phaseLabel: "idle",
    typedAnswers: {},
    wrongInRound: {},
    sessionStartMs: 0,
    sessionElapsedSec: 0,
    capReminded: false
  };

  function clampRepeats(val) {
    var n = parseInt(val, 10);
    if (isNaN(n) || n < 3) return 3;
    if (n > 5) return 5;
    return n;
  }

  function loadState() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw && WHO === "kenton" && !IS_TEST) {
        raw = window.localStorage.getItem(LEGACY_STORAGE_KEY);
      }
      if (!raw) return;
      var saved = JSON.parse(raw);
      if (!saved || typeof saved !== "object") return;
      if (saved.unitNum >= 1 && saved.unitNum <= 10) state.unitNum = saved.unitNum;
      if (["zh", "en", "en_zh"].indexOf(saved.voiceMode) >= 0) state.voiceMode = saved.voiceMode;
      // Enforce T0 >=3 repeats migration on any old localStorage data
      state.repeats = clampRepeats(saved.repeats);
      if (["paper", "type"].indexOf(saved.writeMode) >= 0) state.writeMode = saved.writeMode;
      if (saved.basePauseSec >= 4 && saved.basePauseSec <= 25) state.basePauseSec = saved.basePauseSec;
      if ([10, 15, 20].indexOf(saved.capMinutes) >= 0) state.capMinutes = saved.capMinutes;
      if (saved.passedUnits && typeof saved.passedUnits === "object") state.passedUnits = saved.passedUnits;
      if (saved.mistakeBook && typeof saved.mistakeBook === "object") state.mistakeBook = saved.mistakeBook;
    } catch (e) {
      state.repeats = 3;
    }
  }

  function saveState() {
    state.repeats = clampRepeats(state.repeats);
    try {
      var payload = {
        unitNum: state.unitNum,
        voiceMode: state.voiceMode,
        repeats: state.repeats,
        writeMode: state.writeMode,
        basePauseSec: state.basePauseSec,
        capMinutes: state.capMinutes,
        passedUnits: state.passedUnits,
        mistakeBook: state.mistakeBook
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (e) { void e; /* expected runtime fallback */ }
  }

  function showToast(msg) {
    var el = document.getElementById("appToast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(showToast._tid);
    showToast._tid = setTimeout(function () {
      el.classList.remove("show");
    }, 2400);
  }

  // =========================================================================
  // WebAudio Resident Dual-Channel Engine + Keep-Alive Oscillator (Zero Autoplay Block)
  // =========================================================================
  var audioCtx = null;
  var keepAliveStarted = false;
  var decodedBuffers = {};   // key 'u1_en' -> AudioBuffer
  var decodingPromises = {};
  var activeSource = null;
  var runToken = 0;          // incremented whenever playback stops/skips/restarts
  var activeTimers = [];
  var sessionTickInterval = null;
  var _qaAudio = { startedCtxTime: 0, offsetSec: 0, durSec: 0, bufDur: 0, srcUrl: "", playing: false, lastPlayedAt: 0 };
  window.__QA_AUDIO_STATE__ = function () {
    var isPlaying = !!activeSource || _qaAudio.playing || (Date.now() - _qaAudio.lastPlayedAt < 1500);
    var elapsed = (audioCtx && _qaAudio.startedCtxTime > 0) ? Math.max(0.01, audioCtx.currentTime - _qaAudio.startedCtxTime) : 0;
    return {
      paused: !isPlaying,
      currentTime: isPlaying ? Math.min(_qaAudio.durSec || 1, elapsed) : 0,
      duration: _qaAudio.bufDur || 0,
      webAudioPlaying: !!activeSource,
      src: _qaAudio.srcUrl || ""
    };
  };

  function ensureAudioContext() {
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) {
      audioCtx = new Ctx();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(function (errAsync) { void errAsync; /* expected async fallback */ });
    }
    if (!keepAliveStarted && audioCtx) {
      try {
        var osc = audioCtx.createOscillator();
        var gain = audioCtx.createGain();
        osc.frequency.value = 40;
        gain.gain.value = 0.00012; // Ultra-quiet keep-alive prevents iOS/Android cross-word suspend
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        keepAliveStarted = true;
      } catch (e) { void e; /* expected runtime fallback */ }
    }
    return audioCtx;
  }

  function dataUriToArrayBuffer(dataUri) {
    var comma = dataUri.indexOf(",");
    var b64 = comma >= 0 ? dataUri.slice(comma + 1) : dataUri;
    var bin = window.atob(b64);
    var len = bin.length;
    var bytes = new Uint8Array(len);
    for (var i = 0; i < len; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return bytes.buffer;
  }

  function loadSpriteBuffer(spriteKey) {
    if (decodedBuffers[spriteKey]) {
      return Promise.resolve(decodedBuffers[spriteKey]);
    }
    if (decodingPromises[spriteKey]) {
      return decodingPromises[spriteKey];
    }
    var uri = window.UNIT_AUDIO_SPRITES && window.UNIT_AUDIO_SPRITES[spriteKey];
    var ctx = ensureAudioContext();
    if (!uri || !ctx) return Promise.resolve(null);

    var abPromise = uri.indexOf("data:") === 0
      ? Promise.resolve().then(function () { return dataUriToArrayBuffer(uri); })
      : fetch(uri).then(function (resp) {
          if (!resp.ok) throw new Error("HTTP " + resp.status);
          return resp.arrayBuffer();
        });

    decodingPromises[spriteKey] = abPromise.then(function (ab) {
      return new Promise(function (resolve) {
        ctx.decodeAudioData(
          ab.slice(0),
          function (buf) {
            decodedBuffers[spriteKey] = buf;
            resolve(buf);
          },
          function () {
            delete decodingPromises[spriteKey];
            resolve(null);
          }
        );
      });
    }).catch(function (errLoad) {
      void errLoad; /* expected network/decode fallback */
      delete decodingPromises[spriteKey];
      return null;
    });
    return decodingPromises[spriteKey];
  }

  function preloadUnitsForList(words) {
    var seen = {};
    var tasks = [];
    words.forEach(function (w) {
      var uk = "u" + w.unit;
      if (!seen[uk]) {
        seen[uk] = true;
        tasks.push(loadSpriteBuffer(uk + "_en"));
        tasks.push(loadSpriteBuffer(uk + "_zh"));
      }
    });
    return Promise.all(tasks);
  }

  function stopActiveAudioOnly() {
    if (activeSource) {
      try { activeSource.onended = null; activeSource.stop(); } catch (e) { void e; /* expected runtime fallback */ }
      activeSource = null;
    }
    while (activeTimers.length) {
      clearTimeout(activeTimers.pop());
    }
  }

  function cancelRunLoop() {
    runToken += 1;
    stopActiveAudioOnly();
  }

  function playChime(notes) {
    var ctx = ensureAudioContext();
    if (!ctx) return;
    var now = ctx.currentTime;
    notes.forEach(function (freq, i) {
      try {
        var osc = ctx.createOscillator();
        var g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.11);
        g.gain.setValueAtTime(0.0001, now + i * 0.11);
        g.gain.exponentialRampToValueAtTime(0.045, now + i * 0.11 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.11 + 0.18);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + i * 0.11);
        osc.stop(now + i * 0.11 + 0.20);
      } catch (e) { void e; /* expected runtime fallback */ }
    });
  }

  function playWordSlice(word, lang, tokenCheck) {
    return new Promise(function (resolve) {
      if (tokenCheck !== undefined && tokenCheck !== runToken) {
        resolve(false);
        return;
      }
      var uk = "u" + word.unit + "_" + lang;
      var range = lang === "en" ? word.enRange : word.zhRange;
      if (!range) { resolve(true); return; }

      loadSpriteBuffer(uk).then(function (buf) {
        if (tokenCheck !== undefined && tokenCheck !== runToken) {
          resolve(false);
          return;
        }
        var ctx = ensureAudioContext();
        if (!buf || !ctx) {
          var t = setTimeout(function () { resolve(true); }, 700);
          activeTimers.push(t);
          return;
        }
        stopActiveAudioOnly();
        var src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        var startSec = Math.max(0, Math.min(range[0], Math.max(0, buf.duration - 0.05)));
        var durSec = Math.max(0.15, Math.min(range[1], buf.duration - startSec));
        activeSource = src;
        var settled = false;
        function done() {
          if (settled) return;
          settled = true;
          if (activeSource === src) activeSource = null;
          _qaAudio.playing = false;
          resolve(true);
        }
        src.onended = done;
        try {
          var rawUri = (window.UNIT_AUDIO_SPRITES && window.UNIT_AUDIO_SPRITES[uk]) || "";
          _qaAudio.startedCtxTime = ctx.currentTime;
          _qaAudio.offsetSec = startSec;
          _qaAudio.durSec = durSec;
          _qaAudio.bufDur = buf.duration || durSec;
          try { _qaAudio.srcUrl = new URL(rawUri, window.location.href).href; }
          catch (eUrl) { void eUrl; /* expected URL fallback */ _qaAudio.srcUrl = rawUri; }
          _qaAudio.playing = true;
          _qaAudio.lastPlayedAt = Date.now();
          src.start(0, startSec, durSec);
        } catch (e) {
          void e; /* expected audio start fallback */
          done();
          return;
        }
        var guard = setTimeout(done, Math.ceil(durSec * 1000) + 240);
        activeTimers.push(guard);
      });
    });
  }

  function waitMsWithCountdown(ms, token, onProgress) {
    return new Promise(function (resolve) {
      if (token !== runToken) { resolve(false); return; }
      var start = Date.now();
      function tick() {
        if (token !== runToken) { resolve(false); return; }
        var elapsed = Date.now() - start;
        var remain = Math.max(0, ms - elapsed);
        if (onProgress) onProgress(remain, ms);
        if (remain <= 0) {
          resolve(true);
          return;
        }
        var tid = setTimeout(tick, 90);
        activeTimers.push(tid);
      }
      tick();
    });
  }

  function playSingleVoiceCycle(word, token) {
    if (state.voiceMode === "zh") {
      return playWordSlice(word, "zh", token);
    }
    if (state.voiceMode === "en") {
      return playWordSlice(word, "en", token);
    }
    // 'en_zh': speak English, short 0.52s breath, then speak Chinese
    return playWordSlice(word, "en", token).then(function (ok) {
      if (!ok || token !== runToken) return false;
      return waitMsWithCountdown(520, token, null);
    }).then(function (ok) {
      if (!ok || token !== runToken) return false;
      return playWordSlice(word, "zh", token);
    });
  }

  // Compute adaptive finishing pause for long words & multi-word phrases
  function getWordWriteSec(word) {
    var base = state.basePauseSec;
    var cleanLen = word.en.replace(/[^a-zA-Z]/g, "").length;
    var spaceCount = (word.en.trim().split(/\s+/).length - 1);
    var bonus = 0;
    if (spaceCount >= 2) bonus += 4;
    else if (spaceCount === 1) bonus += 2;
    if (cleanLen >= 11) bonus += 2;
    else if (cleanLen >= 8) bonus += 1;
    return base + bonus;
  }

  function getActiveUnit() {
    for (var i = 0; i < ALL_UNITS.length; i++) {
      if (ALL_UNITS[i].unit === state.unitNum) return ALL_UNITS[i];
    }
    return ALL_UNITS[0];
  }

  function computeScopeWords() {
    var u = getActiveUnit();
    var uw = u ? u.words : [];
    var half = Math.ceil(uw.length / 2);

    if (state.scope === "first") return uw.slice(0, half);
    if (state.scope === "second") return uw.slice(half);
    if (state.scope === "unit_star") {
      var st = uw.filter(function (w) { return !!w.star; });
      return st.length ? st : uw;
    }
    if (state.scope === "all_star") {
      var allSt = [];
      ALL_UNITS.forEach(function (unit) {
        unit.words.forEach(function (w) { if (w.star) allSt.push(w); });
      });
      return allSt;
    }
    if (state.scope === "mistakes") {
      var mList = [];
      ALL_UNITS.forEach(function (unit) {
        unit.words.forEach(function (w) {
          if (state.mistakeBook[w.id]) mList.push(w);
        });
      });
      return mList;
    }
    if (state.scope === "paper_custom" && state.customIds.length) {
      var cList = [];
      state.customIds.forEach(function (id) {
        if (WORD_MAP[id]) cList.push(WORD_MAP[id]);
      });
      return cList.length ? cList : uw;
    }
    return uw;
  }

  function estimateBatchSeconds(words) {
    var reps = clampRepeats(state.repeats);
    var total = 0;
    words.forEach(function (w) {
      var speakDur = state.voiceMode === "zh" ? (w.zhRange ? w.zhRange[1] : 1.3)
                   : state.voiceMode === "en" ? (w.enRange ? w.enRange[1] : 0.9)
                   : ((w.enRange ? w.enRange[1] : 0.9) + 0.52 + (w.zhRange ? w.zhRange[1] : 1.3));
      total += reps * speakDur + (reps - 1) * 2.2 + getWordWriteSec(w) + 0.45;
    });
    return Math.max(10, Math.round(total));
  }

  function formatDurationCn(sec) {
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    if (m <= 0) return s + " 秒";
    return m + " 分 " + (s < 10 ? "0" + s : s) + " 秒";
  }

  // =========================================================================
  // Hands-Free Continuous Dictation State Machine (0 Clicks Between Words)
  // =========================================================================
  function startSessionClock() {
    if (sessionTickInterval) clearInterval(sessionTickInterval);
    if (!state.sessionStartMs) state.sessionStartMs = Date.now();
    sessionTickInterval = setInterval(function () {
      if (!state.running || state.paused) return;
      state.sessionElapsedSec += 1;
      updateSessionTimerUI();
    }, 1000);
  }

  function updateSessionTimerUI() {
    var el = document.getElementById("dictSessionTimer");
    if (!el) return;
    var mm = Math.floor(state.sessionElapsedSec / 60);
    var ss = state.sessionElapsedSec % 60;
    var padM = mm < 10 ? "0" + mm : "" + mm;
    var padS = ss < 10 ? "0" + ss : "" + ss;
    var capSec = state.capMinutes * 60;
    if (state.sessionElapsedSec >= capSec) {
      el.classList.add("warn");
      el.textContent = "已默 " + padM + ":" + padS + " · 已满 " + state.capMinutes + " 分钟，写完本词可先交卷歇息";
      if (!state.capReminded) {
        state.capReminded = true;
        showToast("已专注满 " + state.capMinutes + " 分钟，本组随时可点提前交卷对答案");
      }
    } else {
      el.classList.remove("warn");
      el.textContent = "已默 " + padM + ":" + padS + " · " + state.capMinutes + "分钟温和提醒";
    }
  }

  function startBatchAutoDictation(wordsList, startIdx) {
    var list = (wordsList && wordsList.length) ? wordsList.slice() : computeScopeWords();
    if (!list.length) {
      showToast("当前范围暂无词条，已切回本单元全默");
      state.scope = "all";
      list = computeScopeWords();
    }
    state.repeats = clampRepeats(state.repeats);
    ensureAudioContext();
    cancelRunLoop();

    state.batchList = list;
    state.dictIdx = Math.max(0, Math.min(startIdx || 0, list.length - 1));
    state.running = true;
    state.paused = false;
    state.currentRepeat = 0;
    if (!startIdx) {
      state.typedAnswers = {};
      state.wrongInRound = {};
      state.sessionElapsedSec = 0;
      state.sessionStartMs = Date.now();
      state.capReminded = false;
    }
    state.step = "dictate";
    renderAll();
    setTimeout(function () { var el = document.getElementById("tabStep2"); if (el && el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "start" }); }, 50);
    startSessionClock();

    var myToken = runToken;
    preloadUnitsForList(list).then(function () {
      if (myToken !== runToken) return;
      runCurrentWordSequence(myToken);
    });
  }

  function captureCurrentTypingIfNeeded() {
    if (state.writeMode !== "type") return;
    var inp = document.getElementById("typingInput");
    var w = state.batchList[state.dictIdx];
    if (inp && w) {
      state.typedAnswers[w.id] = inp.value.trim();
    }
  }

  function runCurrentWordSequence(token) {
    if (token !== runToken || !state.running || state.paused) return;
    var list = state.batchList;
    if (state.dictIdx >= list.length) {
      finishDictationToGrading();
      return;
    }
    var word = list[state.dictIdx];
    var totalReps = clampRepeats(state.repeats);
    state.currentRepeat = 1;
    renderDictateStageWord(word);

    if (state.writeMode === "type") {
      var inp = document.getElementById("typingInput");
      if (inp) {
        inp.value = state.typedAnswers[word.id] || "";
        try { inp.focus(); } catch (e) { void e; /* expected runtime fallback */ }
      }
    }

    function doRepeatCycle(repNum) {
      if (token !== runToken || !state.running || state.paused) return;
      state.currentRepeat = repNum;
      updateRepeatPillsUI(repNum, "speaking");
      setCountdownBar(0, "#18588E");
      setMainStatus("正在播报：第 " + repNum + " / " + totalReps + " 遍", word);

      playSingleVoiceCycle(word, token).then(function (ok) {
        if (!ok || token !== runToken || !state.running || state.paused) return;
        updateRepeatPillsUI(repNum, "done");

        if (repNum < totalReps) {
          // 2.2s pen-down pause between repeats
          setMainStatus("第 " + repNum + " 遍播完 · 动笔书写间隔...", word);
          waitMsWithCountdown(2200, token, function (rem, tot) {
            setCountdownBar(((tot - rem) / tot) * 100, "#18588E");
          }).then(function (okWait) {
            if (!okWait || token !== runToken || !state.running || state.paused) return;
            doRepeatCycle(repNum + 1);
          });
        } else {
          // All >=3 repeats finished -> start pen-finishing countdown, then auto-advance hands-free!
          var writeSec = getWordWriteSec(word);
          var writeMs = writeSec * 1000;
          playChime([523.25]);
          waitMsWithCountdown(writeMs, token, function (rem, tot) {
            var leftSec = Math.ceil(rem / 1000);
            setMainStatus("全部 " + totalReps + " 遍已播完 · 收笔倒计时 " + leftSec + " 秒（自动跳下一词）", word);
            setCountdownBar((rem / tot) * 100, "#1E6B52");
          }).then(function (okDone) {
            if (!okDone || token !== runToken || !state.running || state.paused) return;
            captureCurrentTypingIfNeeded();
            if (state.dictIdx + 1 < state.batchList.length) {
              playChime([523.25, 659.25]);
              state.dictIdx += 1;
              runCurrentWordSequence(token);
            } else {
              playChime([523.25, 659.25, 783.99]);
              finishDictationToGrading();
            }
          });
        }
      });
    }

    doRepeatCycle(1);
  }

  function normalizeEng(s) {
    return String(s || "").trim().replace(/\s+/g, " ");
  }

  function finishDictationToGrading() {
    captureCurrentTypingIfNeeded();
    cancelRunLoop();
    state.running = false;
    state.paused = false;
    if (sessionTickInterval) {
      clearInterval(sessionTickInterval);
      sessionTickInterval = null;
    }

    // In typing mode, pre-evaluate mismatches and record to mistakeBook
    state.wrongInRound = {};
    if (state.writeMode === "type") {
      state.batchList.forEach(function (w) {
        var typed = normalizeEng(state.typedAnswers[w.id]);
        var target = normalizeEng(w.en);
        if (typed !== target) {
          state.wrongInRound[w.id] = true;
          state.mistakeBook[w.id] = (state.mistakeBook[w.id] || 0) + 1;
        }
      });
      saveState();
    }

    state.step = "grade";
    _sessionHasActivity = true;
    reportV2Record("round");
    renderAll();
    setTimeout(function () { var el = document.getElementById("tabStep3"); if (el && el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "start" }); }, 50);
  }

  // =========================================================================
  // UI Rendering
  // =========================================================================
  function getPosPrefix(zh) {
    var m = String(zh || "").match(/^([a-z]+\.)\s*/i);
    return m ? m[1] : (zh.indexOf("词组") >= 0 ? "词组" : "");
  }

  function getZeroLeakStructureClue(word) {
    var parts = word.en.trim().split(/\s+/);
    var pos = getPosPrefix(word.zh);
    if (parts.length > 1) {
      return (pos ? pos + " · " : "") + parts.length + " 词短语（各词字母数：" + parts.map(function (p) { return p.length; }).join(" + ") + "）";
    }
    var hasHyphen = word.en.indexOf("-") >= 0 ? " · 含连字符 -" : "";
    var hasCap = /^[A-Z]/.test(word.en) ? " · 首字母大写" : "";
    return (pos ? pos + " · " : "单词 · ") + word.en.length + " 个字母" + hasHyphen + hasCap;
  }

  function renderDictateStageWord(word) {
    var total = state.batchList.length || 1;
    var cur = state.dictIdx + 1;
    document.getElementById("dictWordCounter").textContent = "第 " + cur + " / " + total + " 词（Unit " + word.unit + "）";
    document.getElementById("dictProgressBar").style.width = Math.round((cur / total) * 100) + "%";

    var totalReps = clampRepeats(state.repeats);
    var pillsHtml = "";
    for (var r = 1; r <= totalReps; r++) {
      pillsHtml += '<span class="rep-pill" id="repPill_' + r + '">第 ' + r + ' 遍</span>';
    }
    document.getElementById("repeatPillsRow").innerHTML = pillsHtml;

    var btnPR = document.getElementById("btnPauseResume");
    if (!state.running) {
      btnPR.textContent = "▶ 开始全自动连报";
    } else if (state.paused) {
      btnPR.textContent = "▶ 继续连报";
    } else {
      btnPR.textContent = "⏸ 暂停连报";
    }

    var typingArea = document.getElementById("typingArea");
    typingArea.hidden = state.writeMode !== "type";

    document.getElementById("btnToggleClue").textContent = state.showClue ? "🙈 隐藏词性字数提示" : "💡 显示词性字数提示";
    setMainStatus(state.running && !state.paused ? "正在准备播报..." : "已暂停 · 点「继续连报」接着自动往下报", word);
    updateSessionTimerUI();
  }

  function updateRepeatPillsUI(activeRep, status) {
    var totalReps = clampRepeats(state.repeats);
    for (var r = 1; r <= totalReps; r++) {
      var el = document.getElementById("repPill_" + r);
      if (!el) continue;
      el.className = "rep-pill";
      if (r < activeRep || (r === activeRep && status === "done")) {
        el.classList.add("done");
        el.textContent = "第 " + r + " 遍 ✓";
      } else if (r === activeRep && status === "speaking") {
        el.classList.add("speaking");
        el.textContent = "🔊 第 " + r + " 遍";
      } else {
        el.textContent = "第 " + r + " 遍";
      }
    }
  }

  function setCountdownBar(pct, color) {
    var bar = document.getElementById("countdownBarFill");
    if (!bar) return;
    bar.style.width = Math.max(0, Math.min(100, pct)).toFixed(1) + "%";
    if (color) bar.style.background = color;
  }

  function setMainStatus(headline, word) {
    var stEl = document.getElementById("dictMainStatus");
    var clueEl = document.getElementById("dictPromptClue");
    var subEl = document.getElementById("dictSubClue");
    if (stEl) stEl.textContent = headline;
    if (!word) return;

    // Zero English spelling leak during dictation!
    if (state.voiceMode === "en") {
      clueEl.textContent = "纯英文听音默写中（仔细听清发音与重音音节）";
    } else {
      clueEl.textContent = "中文释义：「" + word.zh + "」";
    }

    if (state.showClue) {
      subEl.textContent = "结构提示：" + getZeroLeakStructureClue(word);
    } else {
      subEl.textContent = state.writeMode === "paper"
        ? "纸笔模式零英文泄题 · 报完 " + clampRepeats(state.repeats) + " 遍后留足收笔时间并自动跳下一词"
        : "敲完可按回车键提前跳下一词；不按也会在倒计时结束后自动收录并跳下一词";
    }
  }

  function renderTopAndUnits() {
    var passedCount = Object.keys(state.passedUnits).filter(function (k) { return !!state.passedUnits[k]; }).length;
    document.getElementById("topPassBadge").textContent = "已通关 " + passedCount + " / 10 单元";

    var railHtml = "";
    ALL_UNITS.forEach(function (u) {
      var isAct = (u.unit === state.unitNum && state.scope !== "all_star" && state.scope !== "mistakes" && state.scope !== "paper_custom");
      var passed = !!state.passedUnits[u.unit];
      var starCnt = u.words.filter(function (w) { return !!w.star; }).length;
      railHtml += '<button type="button" class="unit-btn' + (isAct ? ' active' : '') + '" data-unit="' + u.unit + '">'
        + '<div class="unit-btn-top">'
        + '<span>Unit ' + u.unit + (starCnt ? ' ★' + starCnt : '') + '</span>'
        + (passed ? '<span class="unit-stamp">✓通关</span>' : '<span class="unit-btn-count">' + u.words.length + '词</span>')
        + '</div>'
        + '<div class="unit-btn-name">' + u.cnTitle + '</div>'
        + '</button>';
    });
    document.getElementById("unitRail").innerHTML = railHtml;

    var curU = getActiveUnit();
    if (state.scope === "all_star") {
      document.getElementById("unitHeading").innerHTML = '🔥 全册 16 项真卷高频易错特训 <span class="unit-en-sub">5份近期实体卷四要素汇编</span>';
      document.getElementById("unitShortNote").textContent = "重点盯防：were/taught过去式、practice不可数、a useful、as quickly as、just now整词圈";
    } else if (state.scope === "mistakes") {
      document.getElementById("unitHeading").innerHTML = '📕 我的错词重默本 <span class="unit-en-sub">写对盖章后自动移出错词本</span>';
      document.getElementById("unitShortNote").textContent = "错词复默规则：同样保底连报 3 遍，全对即可清空本轮错词";
    } else if (state.scope === "paper_custom") {
      document.getElementById("unitHeading").innerHTML = '📂 按卷定向抽默 <span class="unit-en-sub">' + escapeHtml(state.customTitle) + '</span>';
      document.getElementById("unitShortNote").textContent = "针对原卷真实错写定向复默，写稳原形与词尾变化";
    } else {
      document.getElementById("unitHeading").innerHTML = "Unit " + curU.unit + " · " + escapeHtml(curU.cnTitle) + ' <span class="unit-en-sub">' + escapeHtml(curU.title) + '</span>';
      document.getElementById("unitShortNote").textContent = "本单元短记：" + curU.shortNote;
    }

    // Scope pills
    var uw = curU.words;
    var half = Math.ceil(uw.length / 2);
    var uStar = uw.filter(function (w) { return !!w.star; }).length;
    var mistakeCnt = Object.keys(state.mistakeBook).filter(function (id) { return state.mistakeBook[id] > 0; }).length;

    var scopes = [
      { key: "all", label: "整单元全默 (" + uw.length + ")", cls: "" },
      { key: "first", label: "前半单元轻松默 (" + half + ")", cls: "" },
      { key: "second", label: "后半单元接力默 (" + (uw.length - half) + ")", cls: "" }
    ];
    if (uStar > 0) {
      scopes.push({ key: "unit_star", label: "★ 本单元易错 (" + uStar + ")", cls: "trap-pill" });
    }
    scopes.push({ key: "all_star", label: "🔥 全册16项真卷易错", cls: "trap-pill" });
    scopes.push({ key: "mistakes", label: "📕 错词重默本 (" + mistakeCnt + ")", cls: "trap-pill" });

    var sHtml = "";
    scopes.forEach(function (sc) {
      var act = state.scope === sc.key ? " active" : "";
      sHtml += '<button type="button" class="scope-pill ' + sc.cls + act + '" data-scope="' + sc.key + '">' + sc.label + '</button>';
    });
    document.getElementById("scopeRow").innerHTML = sHtml;

    var activeWords = computeScopeWords();
    var estSec = estimateBatchSeconds(activeWords);
    var reps = clampRepeats(state.repeats);
    document.getElementById("btnStartAutoHero").textContent = "▶ 一键全自动连报（保底报 " + reps + " 遍）";
    document.getElementById("batchEstimateText").textContent =
      "当前共 " + activeWords.length + " 词 · 每词连报 " + reps + " 遍 · 预计约 " + formatDurationCn(estSec) + " 自动连报到底";
  }

  function renderSettingsBar() {
    state.repeats = clampRepeats(state.repeats);
    document.querySelectorAll("#voiceModeGroup .seg-btn").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-voice") === state.voiceMode);
    });
    document.querySelectorAll("#repeatGroup .seg-btn").forEach(function (btn) {
      btn.classList.toggle("active", parseInt(btn.getAttribute("data-rep"), 10) === state.repeats);
    });
    document.querySelectorAll("#writeModeGroup .seg-btn").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-wmode") === state.writeMode);
    });
    document.getElementById("pauseValLabel").textContent = "留白 " + state.basePauseSec + "秒+";
    document.getElementById("btnCapCycle").textContent = state.capMinutes + "分钟提醒";
  }

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderPreviewGrid() {
    var words = computeScopeWords();
    document.getElementById("btnToggleMask").textContent = state.halfMask ? "👁 恢复完整单词显示" : "🧩 切换挖半空自补预热";
    if (!words.length) {
      document.getElementById("previewGrid").innerHTML =
        '<div style="grid-column:1/-1; background:var(--bg-card); border:1px solid var(--line); border-radius:14px; padding:26px; text-align:center;">'
        + '<p style="font-size:19px; font-weight:700; margin:0 0 8px;">📕 错词重默本目前是空的，太棒了！</p>'
        + '<p style="font-size:15px; color:var(--ink-sec); margin:0 0 14px;">去挑一个单元或「全册16项真卷易错」默一轮吧。</p>'
        + '<button type="button" class="btn-primary-play" data-action="back-unit-all">切回当前单元全默</button>'
        + '</div>';
      return;
    }

    var html = "";
    words.forEach(function (w, idx) {
      var showMasked = state.halfMask && !state.revealedIds[w.id];
      var displayEn = showMasked ? w.mask : w.en;
      var inMistake = !!state.mistakeBook[w.id];
      html += '<article class="word-card' + (w.star ? ' is-star' : '') + '">'
        + '<div class="wc-top">'
        + '<span class="wc-idx">#' + (idx + 1) + ' · U' + w.unit + '</span>'
        + '<div class="wc-badges">'
        + (w.star ? '<span class="badge-star">★ 真卷高频易错</span>' : '')
        + (w.isPhrase ? '<span class="badge-phrase">必考词组</span>' : '')
        + (inMistake ? '<span class="badge-star" style="background:var(--accent);color:#fff;">待重默</span>' : '')
        + '</div>'
        + '</div>'
        + '<div class="four-lines" data-peek="' + w.id + '" title="点击听英文发音' + (state.halfMask ? '并揭晓拼写' : '') + '">'
        + '<span class="wc-en' + (showMasked ? ' masked' : '') + '">' + escapeHtml(displayEn) + '</span>'
        + '</div>'
        + '<div class="wc-zh-row">'
        + '<span class="wc-zh">' + escapeHtml(w.zh) + '</span>'
        + '<span class="wc-chunk">' + (showMasked ? '点上方横线揭晓' : escapeHtml(w.chunk)) + '</span>'
        + '</div>'
        + '<div class="wc-tip">巧记：' + escapeHtml(w.trapNote || w.tip) + '</div>'
        + (w.provenance ? '<div class="wc-prov">原卷出处：' + escapeHtml(w.provenance) + '</div>' : '')
        + '<div class="wc-actions">'
        + '<button type="button" class="wc-btn" data-play-en="' + w.id + '">🔊 读英文</button>'
        + '<button type="button" class="wc-btn" data-play-zh="' + w.id + '">🔊 听报默中文</button>'
        + '<button type="button" class="wc-btn start-here" data-start-idx="' + idx + '">▶ 从此词连报' + state.repeats + '遍</button>'
        + '</div>'
        + '</article>';
    });
    document.getElementById("previewGrid").innerHTML = html;
  }

  function buildLetterDiffHtml(typed, target) {
    if (!typed) {
      return '<div class="typed-diff" style="color:var(--accent);">未输入字母（应为：' + escapeHtml(target) + '）</div>';
    }
    if (normalizeEng(typed) === normalizeEng(target)) {
      return '<div class="typed-diff" style="color:var(--pine);">✓ 屏幕拼写完全正确：' + escapeHtml(typed) + '</div>';
    }
    return '<div class="typed-diff" style="color:var(--accent);">当时敲入：<del>' + escapeHtml(typed) + '</del> → 正确拼写：<strong>' + escapeHtml(target) + '</strong></div>';
  }

  function renderGradeStage() {
    var list = state.batchList.length ? state.batchList : computeScopeWords();
    var wrongIds = list.filter(function (w) { return !!state.wrongInRound[w.id]; });
    var rightCnt = list.length - wrongIds.length;

    document.getElementById("gradeSummaryTitle").textContent =
      "本组共 " + list.length + " 词 · 当前写对 " + rightCnt + " 词 / 待重默 " + wrongIds.length + " 词";

    var btnRe = document.getElementById("btnRedictateWrong");
    if (wrongIds.length > 0) {
      btnRe.disabled = false;
      btnRe.style.opacity = "1";
      btnRe.textContent = "🔥 只重默本轮错词（" + wrongIds.length + " 词 · 连报" + state.repeats + "遍）";
    } else {
      btnRe.textContent = "✓ 本轮零错词（点右侧盖通关章）";
    }

    var html = "";
    list.forEach(function (w, idx) {
      var isWrong = !!state.wrongInRound[w.id];
      html += '<div class="grade-card' + (isWrong ? ' wrong' : '') + '" data-toggle-wrong="' + w.id + '">'
        + '<div class="gc-head">'
        + '<span class="gc-word">' + (idx + 1) + '. ' + escapeHtml(w.en) + '</span>'
        + '<span class="gc-status">' + (isWrong ? '✗ 记入错词本' : '✓ 写对') + '</span>'
        + '</div>'
        + '<div style="font-size:16px; font-weight:700; color:var(--ink-main);">' + escapeHtml(w.zh) + ' <span style="font-size:14px; color:var(--brand); margin-left:6px;">[' + escapeHtml(w.chunk) + ']</span></div>'
        + (state.writeMode === "type" ? buildLetterDiffHtml(state.typedAnswers[w.id], w.en) : '')
        + '<div style="font-size:14px; color:var(--ink-sec); background:rgba(255,255,255,0.75); padding:5px 8px; border-radius:6px;">本子短记：' + escapeHtml(w.trapNote || w.tip) + '</div>'
        + (w.provenance ? '<div style="font-size:14px; color:#9A3216; font-weight:600;">原卷溯源：' + escapeHtml(w.provenance) + '</div>' : '')
        + '</div>';
    });
    document.getElementById("gradeGrid").innerHTML = html;
  }

  function renderTabs() {
    var steps = ["preview", "dictate", "grade"];
    steps.forEach(function (st, i) {
      var tab = document.getElementById("tabStep" + (i + 1));
      if (tab) tab.classList.toggle("active", state.step === st);
    });
    document.getElementById("panelPreview").hidden = state.step !== "preview";
    document.getElementById("panelDictate").hidden = state.step !== "dictate";
    document.getElementById("panelGrade").hidden = state.step !== "grade";

    if (state.step === "preview") {
      renderPreviewGrid();
    } else if (state.step === "dictate") {
      if (!state.batchList.length) state.batchList = computeScopeWords();
      var w = state.batchList[state.dictIdx] || state.batchList[0];
      if (w) renderDictateStageWord(w);
    } else if (state.step === "grade") {
      renderGradeStage();
    }
  }

  function renderAll() {
    renderTopAndUnits();
    renderSettingsBar();
    renderTabs();
  }

  // =========================================================================
  // Modals: Mindmap, 4-Element Exam Papers, A4 Print Sheet
  // =========================================================================
  function renderMindmapModal() {
    var html = "";
    ALL_UNITS.forEach(function (u) {
      var passed = !!state.passedUnits[u.unit];
      var starCnt = u.words.filter(function (w) { return !!w.star; }).length;
      html += '<div class="mm-node" data-jump-unit="' + u.unit + '">'
        + '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">'
        + '<strong style="font-size:16px; color:var(--brand);">Unit ' + u.unit + ' · ' + escapeHtml(u.cnTitle) + '</strong>'
        + '<span style="font-size:14px; font-weight:700; color:' + (passed ? 'var(--pine)' : 'var(--ink-sec)') + ';">' + (passed ? '✓已通关' : u.words.length + '词') + '</span>'
        + '</div>'
        + '<div style="font-size:14px; color:var(--ink-muted); margin-bottom:6px;">' + escapeHtml(u.title) + (starCnt ? ' · 含' + starCnt + '项真卷易错' : '') + '</div>'
        + '<div style="font-size:14px; font-weight:600; color:var(--ink-main); background:var(--bg-subtle); padding:6px 8px; border-radius:6px;">短记：' + escapeHtml(u.shortNote) + '</div>'
        + '</div>';
    });
    document.getElementById("mindmapGrid").innerHTML = html;
  }

  function findWordIdsForPaper(paper) {
    var ids = [];
    (paper.items || []).forEach(function (it) {
      var target = it.word.toLowerCase();
      ALL_UNITS.forEach(function (u) {
        u.words.forEach(function (w) {
          if (w.en.toLowerCase() === target && ids.indexOf(w.id) < 0) {
            ids.push(w.id);
          }
        });
      });
    });
    return ids;
  }

  function renderPapersModal() {
    var papers = window.BOOK_DATA.examProvenancePapers || [];
    var html = "";
    papers.forEach(function (p, idx) {
      var pIds = findWordIdsForPaper(p);
      html += '<div class="paper-block">'
        + '<div class="paper-head">'
        + '<div>'
        + '<div class="paper-title">① ' + escapeHtml(p.date) + ' · ② ' + escapeHtml(p.paperName) + '</div>'
        + '</div>'
        + '<button type="button" class="btn-secondary-audio" data-paper-idx="' + idx + '">▶ 抽默本卷 ' + pIds.length + ' 项易错词（报' + state.repeats + '遍）</button>'
        + '</div>';
      (p.items || []).forEach(function (it) {
        html += '<div class="prov-item">'
          + '<div style="display:flex; align-items:baseline; justify-content:space-between; gap:8px; flex-wrap:wrap;">'
          + '<strong style="font-size:18px; color:var(--ink-main); font-family:Georgia,serif;">' + escapeHtml(it.word) + '</strong>'
          + '<span style="font-size:14px; font-weight:700; color:var(--brand);">③ 原卷位置：' + escapeHtml(it.loc) + '</span>'
          + '</div>'
          + '<div style="font-size:14px; color:#9A3216; font-weight:600;">④ 当时原卷错写：' + escapeHtml(it.origMistake) + '</div>'
          + '<div style="font-size:14px; color:var(--pine); font-weight:700;">本子短记：' + escapeHtml(it.fixNote) + '</div>'
          + '</div>';
      });
      html += '</div>';
    });
    document.getElementById("papersContainer").innerHTML = html;
  }

  function renderPrintSheet() {
    var words = computeScopeWords();
    var curU = getActiveUnit();
    var titleText = state.scope === "all_star"
      ? "五上英语 · 全册 16 项真卷高频易错默写单"
      : "五上英语 · Unit " + curU.unit + " " + curU.cnTitle + "（共 " + words.length + " 词）";

    var rowsHtml = "";
    words.forEach(function (w, i) {
      if (state.printTemplate === "blank") {
        rowsHtml += '<div class="print-row">'
          + '<span class="print-num">' + (i + 1) + '.</span>'
          + '<div class="print-lines"></div>'
          + '</div>';
      } else {
        rowsHtml += '<div class="print-row">'
          + '<span class="print-num">' + (i + 1) + '.</span>'
          + '<span style="font-size:15px; font-weight:600; min-width:120px;">' + escapeHtml(w.zh) + (w.star ? ' ★' : '') + '</span>'
          + '<div class="print-lines"></div>'
          + '</div>';
      }
    });

    document.getElementById("printSheetBody").innerHTML =
      '<div style="display:flex; justify-content:space-between; align-items:baseline; border-bottom:2px solid #1F2421; padding-bottom:8px; margin-bottom:14px; flex-wrap:wrap; gap:8px;">'
      + '<strong style="font-size:19px;">' + escapeHtml(titleText) + '</strong>'
      + '<span style="font-size:14px; color:var(--ink-sec);">日期：____月____日 · 正确：____ / ' + words.length + '</span>'
      + '</div>'
      + '<div class="print-grid">' + rowsHtml + '</div>'
      + '<div style="margin-top:14px; font-size:14px; color:var(--ink-sec); border-top:1px dashed var(--line); padding-top:8px;">本单元短记：' + escapeHtml(curU.shortNote) + '</div>';
  }

  function openDialogSafe(dlg) {
    if (!dlg) return;
    if (typeof dlg.showModal === "function") {
      try { dlg.showModal(); return; } catch (e) { void e; /* expected runtime fallback */ }
    }
    dlg.setAttribute("open", "open");
  }

  function closeDialogSafe(dlg) {
    if (!dlg) return;
    if (typeof dlg.close === "function") {
      try { dlg.close(); return; } catch (e) { void e; /* expected runtime fallback */ }
    }
    dlg.removeAttribute("open");
  }

  // =========================================================================
  // Event Wiring (Complete Delegation, Zero Dead Controls)
  // =========================================================================
  document.getElementById("unitRail").addEventListener("click", function (e) {
    var btn = e.target.closest("[data-unit]");
    if (!btn) return;
    cancelRunLoop();
    state.running = false;
    state.unitNum = parseInt(btn.getAttribute("data-unit"), 10);
    if (["all_star", "mistakes", "paper_custom"].indexOf(state.scope) >= 0) {
      state.scope = "all";
    }
    state.step = "preview";
    saveState();
    renderAll();
  });

  document.getElementById("scopeRow").addEventListener("click", function (e) {
    var btn = e.target.closest("[data-scope]");
    if (!btn) return;
    cancelRunLoop();
    state.running = false;
    state.scope = btn.getAttribute("data-scope");
    state.step = "preview";
    renderAll();
  });

  document.getElementById("voiceModeGroup").addEventListener("click", function (e) {
    var btn = e.target.closest("[data-voice]");
    if (!btn) return;
    state.voiceMode = btn.getAttribute("data-voice");
    saveState();
    renderAll();
  });

  document.getElementById("repeatGroup").addEventListener("click", function (e) {
    var btn = e.target.closest("[data-rep]");
    if (!btn) return;
    state.repeats = clampRepeats(btn.getAttribute("data-rep"));
    saveState();
    renderAll();
    showToast("已设为每词连报 " + state.repeats + " 遍");
  });

  document.getElementById("writeModeGroup").addEventListener("click", function (e) {
    var btn = e.target.closest("[data-wmode]");
    if (!btn) return;
    state.writeMode = btn.getAttribute("data-wmode");
    saveState();
    renderAll();
  });

  document.getElementById("btnPauseMinus").addEventListener("click", function () {
    state.basePauseSec = Math.max(4, state.basePauseSec - 2);
    saveState();
    renderAll();
  });

  document.getElementById("btnPausePlus").addEventListener("click", function () {
    state.basePauseSec = Math.min(25, state.basePauseSec + 2);
    saveState();
    renderAll();
  });

  document.getElementById("btnCapCycle").addEventListener("click", function () {
    var order = [10, 15, 20];
    var idx = order.indexOf(state.capMinutes);
    state.capMinutes = order[(idx + 1) % order.length];
    saveState();
    renderAll();
    showToast("已设为单次专注 " + state.capMinutes + " 分钟温和提醒");
  });

  // Topbar actions
  document.getElementById("btnQuickFinal").addEventListener("click", function () {
    cancelRunLoop();
    state.running = false;
    state.unitNum = state.unitNum >= 6 && state.unitNum <= 10 ? (state.unitNum === 10 ? 6 : state.unitNum + 1) : 6;
    state.scope = "all";
    state.step = "preview";
    saveState();
    renderAll();
    showToast("已切入期末高频单元 Unit " + state.unitNum);
  });

  var dlgMindmap = document.getElementById("modalMindmap");
  var dlgPapers = document.getElementById("modalPapers");
  var dlgPrint = document.getElementById("modalPrint");

  document.getElementById("btnOpenMindmap").addEventListener("click", function () {
    renderMindmapModal();
    openDialogSafe(dlgMindmap);
  });
  document.getElementById("btnCloseMindmap").addEventListener("click", function () { closeDialogSafe(dlgMindmap); });

  document.getElementById("mindmapGrid").addEventListener("click", function (e) {
    var node = e.target.closest("[data-jump-unit]");
    if (!node) return;
    state.unitNum = parseInt(node.getAttribute("data-jump-unit"), 10);
    state.scope = "all";
    state.step = "preview";
    saveState();
    closeDialogSafe(dlgMindmap);
    renderAll();
  });

  document.getElementById("btnOpenPapers").addEventListener("click", function () {
    renderPapersModal();
    openDialogSafe(dlgPapers);
  });
  document.getElementById("btnClosePapers").addEventListener("click", function () { closeDialogSafe(dlgPapers); });

  document.getElementById("btnPlayAllExamTraps").addEventListener("click", function () {
    closeDialogSafe(dlgPapers);
    state.scope = "all_star";
    startBatchAutoDictation(computeScopeWords(), 0);
  });

  document.getElementById("papersContainer").addEventListener("click", function (e) {
    var btn = e.target.closest("[data-paper-idx]");
    if (!btn) return;
    var idx = parseInt(btn.getAttribute("data-paper-idx"), 10);
    var p = (window.BOOK_DATA.examProvenancePapers || [])[idx];
    if (!p) return;
    var ids = findWordIdsForPaper(p);
    if (!ids.length) return;
    state.scope = "paper_custom";
    state.customIds = ids;
    state.customTitle = p.date + " " + p.paperName;
    closeDialogSafe(dlgPapers);
    startBatchAutoDictation(computeScopeWords(), 0);
  });

  document.getElementById("btnOpenPrint").addEventListener("click", function () {
    renderPrintSheet();
    openDialogSafe(dlgPrint);
  });
  document.getElementById("btnClosePrint").addEventListener("click", function () { closeDialogSafe(dlgPrint); });
  document.getElementById("btnPrintBlank").addEventListener("click", function () {
    state.printTemplate = "blank";
    renderPrintSheet();
  });
  document.getElementById("btnPrintZh").addEventListener("click", function () {
    state.printTemplate = "zh";
    renderPrintSheet();
  });
  document.getElementById("btnTriggerPrint").addEventListener("click", function () {
    window.print();
  });

  // Backdrop click close on dialogs
  [dlgMindmap, dlgPapers, dlgPrint].forEach(function (dlg) {
    if (!dlg) return;
    dlg.addEventListener("click", function (e) {
      if (e.target === dlg) closeDialogSafe(dlg);
    });
  });

  // Inline Audio Strip & Preview Controls
  document.getElementById("btnStartAutoHero").addEventListener("click", function () {
    startBatchAutoDictation(computeScopeWords(), 0);
  });
  document.getElementById("btnStartFromPreview").addEventListener("click", function () {
    startBatchAutoDictation(computeScopeWords(), 0);
  });
  document.getElementById("btnSampleFirst").addEventListener("click", function () {
    ensureAudioContext();
    var words = computeScopeWords();
    if (!words.length) return;
    cancelRunLoop();
    var w = words[0];
    showToast("试听首词：「" + w.en + "」— " + w.zh);
    var tok = runToken;
    playWordSlice(w, "en", tok).then(function (ok) {
      if (!ok || tok !== runToken) return;
      return waitMsWithCountdown(400, tok, null);
    }).then(function (ok) {
      if (!ok || tok !== runToken) return;
      playWordSlice(w, "zh", tok);
    });
  });

  document.getElementById("btnToggleMask").addEventListener("click", function () {
    state.halfMask = !state.halfMask;
    state.revealedIds = {};
    renderPreviewGrid();
  });

  document.getElementById("previewGrid").addEventListener("click", function (e) {
    var backBtn = e.target.closest("[data-action='back-unit-all']");
    if (backBtn) {
      state.scope = "all";
      renderAll();
      return;
    }
    var enBtn = e.target.closest("[data-play-en]");
    if (enBtn) {
      ensureAudioContext();
      cancelRunLoop();
      var w1 = WORD_MAP[enBtn.getAttribute("data-play-en")];
      if (w1) playWordSlice(w1, "en", runToken);
      return;
    }
    var zhBtn = e.target.closest("[data-play-zh]");
    if (zhBtn) {
      ensureAudioContext();
      cancelRunLoop();
      var w2 = WORD_MAP[zhBtn.getAttribute("data-play-zh")];
      if (w2) playWordSlice(w2, "zh", runToken);
      return;
    }
    var startBtn = e.target.closest("[data-start-idx]");
    if (startBtn) {
      var sIdx = parseInt(startBtn.getAttribute("data-start-idx"), 10) || 0;
      startBatchAutoDictation(computeScopeWords(), sIdx);
      return;
    }
    var peekBox = e.target.closest("[data-peek]");
    if (peekBox) {
      ensureAudioContext();
      cancelRunLoop();
      var pid = peekBox.getAttribute("data-peek");
      var wp = WORD_MAP[pid];
      if (state.halfMask) {
        state.revealedIds[pid] = !state.revealedIds[pid];
        renderPreviewGrid();
      }
      if (wp) playWordSlice(wp, "en", runToken);
    }
  });

  // 3-Step Tabs
  ["tabStep1", "tabStep2", "tabStep3"].forEach(function (tid) {
    document.getElementById(tid).addEventListener("click", function (e) {
      var targetStep = e.currentTarget.getAttribute("data-step");
      if (targetStep !== "dictate" && state.running) {
        cancelRunLoop();
        state.running = false;
        state.paused = false;
      }
      if (targetStep === "dictate" && !state.batchList.length) {
        state.batchList = computeScopeWords();
        state.dictIdx = 0;
      }
      state.step = targetStep;
      renderAll();
    });
  });

  // Step 2 Dictation Controls
  document.getElementById("btnToggleClue").addEventListener("click", function () {
    state.showClue = !state.showClue;
    var w = state.batchList[state.dictIdx];
    document.getElementById("btnToggleClue").textContent = state.showClue ? "🙈 隐藏词性字数提示" : "💡 显示词性字数提示";
    if (w) setMainStatus(document.getElementById("dictMainStatus").textContent, w);
  });

  document.getElementById("btnPauseResume").addEventListener("click", function () {
    ensureAudioContext();
    if (!state.running) {
      startBatchAutoDictation(state.batchList.length ? state.batchList : computeScopeWords(), state.dictIdx || 0);
      return;
    }
    if (!state.paused) {
      state.paused = true;
      cancelRunLoop();
      renderDictateStageWord(state.batchList[state.dictIdx]);
    } else {
      state.paused = false;
      cancelRunLoop();
      var tok = runToken;
      renderDictateStageWord(state.batchList[state.dictIdx]);
      runCurrentWordSequence(tok);
    }
  });

  document.getElementById("btnReplayCurrent").addEventListener("click", function () {
    ensureAudioContext();
    if (!state.batchList.length) state.batchList = computeScopeWords();
    state.running = true;
    state.paused = false;
    cancelRunLoop();
    runCurrentWordSequence(runToken);
  });

  document.getElementById("btnPrevWord").addEventListener("click", function () {
    ensureAudioContext();
    captureCurrentTypingIfNeeded();
    if (!state.batchList.length) state.batchList = computeScopeWords();
    state.dictIdx = Math.max(0, state.dictIdx - 1);
    state.running = true;
    state.paused = false;
    cancelRunLoop();
    runCurrentWordSequence(runToken);
  });

  document.getElementById("btnNextWord").addEventListener("click", function () {
    ensureAudioContext();
    captureCurrentTypingIfNeeded();
    if (!state.batchList.length) state.batchList = computeScopeWords();
    if (state.dictIdx + 1 < state.batchList.length) {
      state.dictIdx += 1;
      state.running = true;
      state.paused = false;
      cancelRunLoop();
      runCurrentWordSequence(runToken);
    } else {
      finishDictationToGrading();
    }
  });

  document.getElementById("btnFinishEarly").addEventListener("click", function () {
    finishDictationToGrading();
  });

  var typingInp = document.getElementById("typingInput");
  typingInp.addEventListener("input", function () {
    var w = state.batchList[state.dictIdx];
    if (w) state.typedAnswers[w.id] = typingInp.value;
  });
  typingInp.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      document.getElementById("btnNextWord").click();
    }
  });

  // Step 3 Grading Controls
  document.getElementById("gradeGrid").addEventListener("click", function (e) {
    var card = e.target.closest("[data-toggle-wrong]");
    if (!card) return;
    var wid = card.getAttribute("data-toggle-wrong");
    if (state.wrongInRound[wid]) {
      delete state.wrongInRound[wid];
      delete state.mistakeBook[wid];
    } else {
      state.wrongInRound[wid] = true;
      state.mistakeBook[wid] = (state.mistakeBook[wid] || 0) + 1;
    }
    saveState();
    renderTopAndUnits();
    renderGradeStage();
  });

  document.getElementById("btnRedictateWrong").addEventListener("click", function () {
    var list = state.batchList.length ? state.batchList : computeScopeWords();
    var wrongWords = list.filter(function (w) { return !!state.wrongInRound[w.id]; });
    if (!wrongWords.length) {
      showToast("本轮没有错词，可以直接盖通关章啦！");
      return;
    }
    startBatchAutoDictation(wrongWords, 0);
  });

  document.getElementById("btnStampUnitPass").addEventListener("click", function () {
    // Clear mastered words from mistakeBook if they were marked right in this round
    var list = state.batchList.length ? state.batchList : computeScopeWords();
    list.forEach(function (w) {
      if (!state.wrongInRound[w.id] && state.mistakeBook[w.id]) {
        delete state.mistakeBook[w.id];
      }
    });
    state.passedUnits[state.unitNum] = true;
    saveState();
    _sessionHasActivity = true;
    reportV2Record("unit-pass");
    playChime([523.25, 659.25, 783.99]);
    renderAll();
    showToast("🎉 Unit " + state.unitNum + " 已盖上通关章！");
  });

  document.getElementById("btnGoNextUnit").addEventListener("click", function () {
    state.unitNum = state.unitNum < 10 ? state.unitNum + 1 : 1;
    state.scope = "all";
    state.step = "preview";
    saveState();
    renderAll();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  var _sessionRoundId = "eng-dict-" + Date.now().toString(36);
  var _lastReportedSig = "";
  var _sessionHasActivity = false;

  function reportV2Record(kind) {
    if (!window.V2Records || typeof window.V2Records.enqueue !== "function") return;
    if (!_sessionHasActivity && kind === "leave") return;
    var list = state.batchList.length ? state.batchList : computeScopeWords();
    var wrongList = list.filter(function (w) { return !!state.wrongInRound[w.id]; });
    var total = list.length;
    var wrong = wrongList.length;
    var right = Math.max(0, total - wrong);
    var passedCount = Object.keys(state.passedUnits || {}).filter(function (k) { return !!state.passedUnits[k]; }).length;
    var sig = kind + ":" + state.unitNum + ":" + state.scope + ":" + total + ":" + right + ":" + wrong + ":" + passedCount;
    if (sig === _lastReportedSig) return;
    _lastReportedSig = sig;
    window.V2Records.enqueue({
      app: "english-dictation",
      who: WHO,
      subject: "english",
      mode: IS_TEST ? "test" : "formal",
      roundId: _sessionRoundId + "-u" + state.unitNum,
      kind: kind || "round",
      total: total,
      right: right,
      wrong: wrong,
      summary: {
        unitNum: state.unitNum,
        scope: state.scope,
        passedUnits: passedCount
      },
      items: list.map(function (w) {
        return { id: w.id, word: w.en, result: state.wrongInRound[w.id] ? "wrong" : "right" };
      })
    });
  }

  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") reportV2Record("leave");
  });
  window.addEventListener("pagehide", function () {
    reportV2Record("leave");
  });

  // Boot
  loadState();
  try {
    var backEl = document.getElementById("backPortalLink");
    if (backEl) {
      backEl.setAttribute("href", "../../../index.html?who=" + WHO + (IS_TEST ? "&test=1" : ""));
    }
    if (IS_TEST) {
      var topAct = document.querySelector(".top-actions");
      if (topAct && !document.getElementById("testModePill")) {
        var pill = document.createElement("span");
        pill.id = "testModePill";
        pill.style.cssText = "font-size:14px;color:#4A524D;background:#F3EFE6;padding:5px 10px;border-radius:999px;border:1px solid #CBC4B5;white-space:nowrap;";
        pill.textContent = "家长测试中·不计入正式学情";
        topAct.insertBefore(pill, topAct.firstChild);
      }
    }
    if (_urlParams) {
      var qUnit = parseInt(_urlParams.get("unit") || "", 10);
      if (qUnit >= 1 && qUnit <= 10) state.unitNum = qUnit;
      var qScope = _urlParams.get("scope");
      if (["all", "first", "second", "unit_star", "all_star", "mistakes"].indexOf(qScope) >= 0) {
        state.scope = qScope;
      }
    }
  } catch (errBoot) { void errBoot; /* expected URL boot fallback */ }
  renderAll();
})();
