(function () {
  "use strict";

  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  window.__DICTATION_CLAMPED_DPR__ = DPR;

  var _urlParams = (function () {
    try { return new URLSearchParams(window.location.search); }
    catch (errUrl) { void errUrl; /* expected URL fallback */ return null; }
  })();
  var WHO = (_urlParams && (_urlParams.get("who") === "kenton" || _urlParams.get("who") === "eddey")) ? _urlParams.get("who") : "eddey";
  var IS_TEST = !!(_urlParams && (
    _urlParams.get("test") === "1" || _urlParams.get("test") === "true" ||
    _urlParams.get("mode") === "test" || _urlParams.get("parentTest") === "1"
  ));
  var LEGACY_STORAGE_KEY = "sp2.track_b.g4a_en_dictation.v1";
  var STORAGE_KEY = "sp2.english-dictation-4a:" + WHO + ":" + (IS_TEST ? "test" : "formal");
  var AUDIO_REL_BASE = "../../audio/v2-english-dictation-4a/";
  var BOOK = window.VOCAB_BOOK;
  var UNITS = BOOK.units;
  var ALL_ITEMS = BOOK.items;
  var ITEM_MAP = {};
  ALL_ITEMS.forEach(function (it) { ITEM_MAP[it.id] = it; });

  function clampRepeatCount(val) {
    var n = Number(val);
    if (!isFinite(n) || n < 3) return 3;
    if (n > 5) return 5;
    return Math.round(n);
  }

  function defaultState() {
    return {
      version: 2,
      selectedUnit: 1,
      includeExtra: false,
      voiceMode: "zh",      // "zh" | "en" | "en_zh"
      repeatCount: 3,       // HARD FLOOR >= 3 (3 | 4 | 5)
      baseSec: 6,           // Post-3rd-repeat writing buffer seconds (4..25)
      capMinutes: 15,       // 0 | 5 | 10 | 15
      inputMode: "paper",   // "paper" | "typing"
      batchScope: "all",    // "all" | "first_half" | "second_half" | "unmastered" | "starred" | "mistakes_all"
      shuffle: false,
      tickTone: true,
      showVisualZh: false,
      mastered: {},         // itemId -> count of clean passes
      mistakes: {},         // itemId -> true (pending re-dictation)
      historyRounds: 0
    };
  }

  var state = defaultState();
  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw && WHO === "eddey" && !IS_TEST) {
        raw = localStorage.getItem(LEGACY_STORAGE_KEY);
      }
      if (!raw) return;
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        Object.keys(state).forEach(function (k) {
          if (parsed[k] !== undefined) state[k] = parsed[k];
        });
      }
      // T0 Migration: permanently enforce >= 3 repeats even if v1 cached 1 or 2!
      state.repeatCount = clampRepeatCount(state.repeatCount);
      if (!parsed.version || parsed.version < 2) {
        state.version = 2;
        if (state.baseSec > 7 && parsed.repeatCount && parsed.repeatCount < 3) {
          state.baseSec = 6;
        }
      }
    } catch (err) {
      window.__storageWarn = String(err && err.message ? err.message : err);
    }
  }

  function saveState() {
    state.repeatCount = clampRepeatCount(state.repeatCount);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      window.__storageWarn = String(err && err.message ? err.message : err);
    }
  }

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
        pill.style.cssText = "font-size:14px;color:#4E5B68;background:#F3EDE2;padding:5px 10px;border-radius:999px;border:1px solid rgba(28,37,46,0.2);white-space:nowrap;";
        pill.textContent = "家长测试中·不计入正式学情";
        topAct.insertBefore(pill, topAct.firstChild);
      }
    }
    if (_urlParams) {
      var qUnit = parseInt(_urlParams.get("unit") || "", 10);
      if (qUnit >= 1 && qUnit <= 10) state.selectedUnit = qUnit;
      var qScope = _urlParams.get("scope");
      if (["all", "first_half", "second_half", "unmastered", "starred", "mistakes_all"].indexOf(qScope) >= 0) {
        state.batchScope = qScope;
      }
    }
  } catch (errBoot) { void errBoot; /* expected URL boot fallback */ }
  saveState();

  var phase = "study"; // "study" | "dictate" | "check"
  var maskEn = false;
  var maskZh = false;

  // Active dictation round state + Zero-Touch Continuous WebAudio Engine
  var round = null;
  var activeAudio = null;
  var activeBufferSource = null;
  var sharedMediaEl = null;
  var keepAliveOsc = null;
  var keepAliveGain = null;
  var decodedBufferCache = {};
  var decodingPromiseMap = {};
  var speakSeqToken = 0;
  var stepWaitTimerId = 0;
  var clipWatchdogId = 0;
  var tickIntervalId = 0;
  var audioCtx = null;

  // Diagnostic telemetry for automated verification
  window.__DICTATION_DIAG__ = {
    spokenEvents: [],
    wordTransitions: []
  };
  var _qaAudio = { startedCtxTime: 0, durSec: 0, bufDur: 0, srcUrl: "", playing: false, lastPlayedAt: 0 };
  window.__QA_AUDIO_STATE__ = function () {
    var isPlaying = !!activeBufferSource || _qaAudio.playing || (Date.now() - _qaAudio.lastPlayedAt < 1500);
    var elapsed = (audioCtx && _qaAudio.startedCtxTime > 0) ? Math.max(0.01, audioCtx.currentTime - _qaAudio.startedCtxTime) : 0;
    return {
      paused: !isPlaying,
      currentTime: isPlaying ? Math.min(_qaAudio.durSec || 1, elapsed) : 0,
      duration: _qaAudio.bufDur || 0,
      webAudioPlaying: !!activeBufferSource,
      src: _qaAudio.srcUrl || ""
    };
  };

  function $(id) { return document.getElementById(id); }

  function escHtml(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  var toastTimer = 0;
  function showToast(msg) {
    var box = $("toastBox");
    box.textContent = msg;
    box.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { box.hidden = true; }, 2600);
  }

  // Unlock persistent WebAudio + keep-alive session synchronously on the user's very first tap
  // so 100% of subsequent repeats and auto-advanced words play hands-free on iOS/Android/WebView!
  function unlockAudioEngine(withKeepAlive) {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        if (!audioCtx) audioCtx = new Ctx();
        if (audioCtx.state === "suspended") {
          audioCtx.resume();
        }
        // Play 1-sample silent buffer to unlock iOS WebKit audio channel
        var silentBuf = audioCtx.createBuffer(1, 1, 22050);
        var silentSrc = audioCtx.createBufferSource();
        silentSrc.buffer = silentBuf;
        silentSrc.connect(audioCtx.destination);
        silentSrc.start(0);

        if (withKeepAlive && !keepAliveOsc) {
          keepAliveOsc = audioCtx.createOscillator();
          keepAliveGain = audioCtx.createGain();
          keepAliveOsc.type = "sine";
          keepAliveOsc.frequency.value = 24;
          keepAliveGain.gain.value = 0.00001; // -100dB inaudible keep-alive prevents OS audio sleep
          keepAliveOsc.connect(keepAliveGain);
          keepAliveGain.connect(audioCtx.destination);
          keepAliveOsc.start();
        }
      }
    } catch (err) {
      window.__audioUnlockWarn = String(err);
    }

    try {
      if (!sharedMediaEl) {
        sharedMediaEl = new Audio();
        sharedMediaEl.preload = "auto";
        sharedMediaEl.setAttribute("playsinline", "");
      }
    } catch (err2) {
      window.__mediaElWarn = String(err2);
    }
  }

  function stopKeepAlive() {
    if (keepAliveOsc) {
      try {
        keepAliveOsc.stop();
        keepAliveOsc.disconnect();
      } catch (err) {
        window.__kaStopWarn = String(err);
      }
      keepAliveOsc = null;
      keepAliveGain = null;
    }
  }

  function playSoftTone(freq, durSec, gainVal) {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var osc = audioCtx.createOscillator();
      var g = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;
      g.gain.setValueAtTime(gainVal || 0.045, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0008, audioCtx.currentTime + durSec);
      osc.connect(g);
      g.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + durSec + 0.01);
    } catch (err) {
      window.__toneErr = String(err);
    }
  }

  function playNextWordChime() {
    if (!state.tickTone) return;
    playSoftTone(523.25, 0.09, 0.038);
    setTimeout(function () { playSoftTone(659.25, 0.12, 0.042); }, 95);
  }

  function resolveAudioSrc(fileName) {
    if (window.EMBEDDED_AUDIO && window.EMBEDDED_AUDIO[fileName]) {
      return window.EMBEDDED_AUDIO[fileName];
    }
    return AUDIO_REL_BASE + fileName;
  }

  function dataUriToArrayBuffer(dataUri) {
    var commaIdx = dataUri.indexOf(",");
    var b64 = commaIdx >= 0 ? dataUri.slice(commaIdx + 1) : dataUri;
    var bin = atob(b64);
    var len = bin.length;
    var bytes = new Uint8Array(len);
    for (var i = 0; i < len; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return bytes.buffer;
  }

  function decodeAudioClipBuffer(fileName) {
    if (decodedBufferCache[fileName]) {
      return Promise.resolve(decodedBufferCache[fileName]);
    }
    if (decodingPromiseMap[fileName]) {
      return decodingPromiseMap[fileName];
    }
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return Promise.resolve(null);
    if (!audioCtx) audioCtx = new Ctx();

    var src = resolveAudioSrc(fileName);
    var rawPromise;
    if (src.indexOf("data:") === 0) {
      try {
        rawPromise = Promise.resolve(dataUriToArrayBuffer(src));
      } catch (err) {
        rawPromise = Promise.reject(err);
      }
    } else {
      rawPromise = fetch(src).then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.arrayBuffer();
      });
    }

    var p = rawPromise
      .then(function (arrBuf) {
        return new Promise(function (resolve) {
          audioCtx.decodeAudioData(
            arrBuf.slice(0),
            function (decoded) {
              decodedBufferCache[fileName] = decoded;
              resolve(decoded);
            },
            function () { delete decodingPromiseMap[fileName]; resolve(null); }
          );
        });
      })
      .catch(function (errFetch) { void errFetch; /* expected audio fetch fallback */ delete decodingPromiseMap[fileName]; return null; });

    decodingPromiseMap[fileName] = p;
    return p;
  }

  function prewarmWordListAudio(items) {
    if (!items || !items.length) return;
    items.slice(0, 6).forEach(function (it) {
      if (it.zhFile) decodeAudioClipBuffer(it.zhFile);
      if (it.enFile) decodeAudioClipBuffer(it.enFile);
    });
    setTimeout(function () {
      items.slice(6).forEach(function (it) {
        if (it.zhFile) decodeAudioClipBuffer(it.zhFile);
        if (it.enFile) decodeAudioClipBuffer(it.enFile);
      });
    }, 120);
  }

  function stopAllAudio() {
    speakSeqToken += 1;
    clearTimeout(stepWaitTimerId);
    stepWaitTimerId = 0;
    clearTimeout(clipWatchdogId);
    clipWatchdogId = 0;

    if (activeBufferSource) {
      try {
        activeBufferSource.onended = null;
        activeBufferSource.stop(0);
        activeBufferSource.disconnect();
      } catch (err) {
        window.__bufStopErr = String(err);
      }
      activeBufferSource = null;
    }

    if (activeAudio) {
      try {
        activeAudio.pause();
        activeAudio.currentTime = 0;
      } catch (err2) {
        window.__audioStopErr = String(err2);
      }
      activeAudio = null;
    }
    Array.prototype.slice.call(document.querySelectorAll(".inline-audio-strip.is-playing")).forEach(function (el) {
      el.classList.remove("is-playing");
    });
  }

  function playSingleClip(fileName, expectedDurSec, metaInfo, onDone) {
    var finished = false;
    var myToken = speakSeqToken;
    function finish(viaChannel) {
      if (finished) return;
      finished = true;
      _qaAudio.playing = false;
      clearTimeout(clipWatchdogId);
      clipWatchdogId = 0;
      if (myToken !== speakSeqToken) return;
      if (metaInfo && metaInfo.itemId) {
        window.__DICTATION_DIAG__.spokenEvents.push({
          itemId: metaInfo.itemId,
          rep: metaInfo.rep || 1,
          lang: metaInfo.lang || "",
          via: viaChannel,
          tMs: Math.round(performance.now())
        });
      }
      if (onDone) onDone();
    }

    decodeAudioClipBuffer(fileName).then(function (decodedBuf) {
      if (myToken !== speakSeqToken || finished) return;
      if (decodedBuf && audioCtx) {
        try {
          if (audioCtx.state === "suspended") audioCtx.resume();
          var srcNode = audioCtx.createBufferSource();
          srcNode.buffer = decodedBuf;
          srcNode.connect(audioCtx.destination);
          activeBufferSource = srcNode;
          var durMs = Math.max(250, Math.ceil(decodedBuf.duration * 1000));
          srcNode.onended = function () {
            if (activeBufferSource === srcNode) activeBufferSource = null;
            finish("webaudio");
          };
          clipWatchdogId = setTimeout(function () {
            finish("webaudio-watchdog");
          }, durMs + 450);
          var resolvedUrl = resolveAudioSrc(fileName);
          _qaAudio.startedCtxTime = audioCtx.currentTime;
          _qaAudio.durSec = decodedBuf.duration || expectedDurSec || 1;
          _qaAudio.bufDur = decodedBuf.duration || expectedDurSec || 1;
          try { _qaAudio.srcUrl = new URL(resolvedUrl, window.location.href).href; }
          catch (errUrl) { void errUrl; /* expected URL fallback */ _qaAudio.srcUrl = resolvedUrl; }
          _qaAudio.playing = true;
          _qaAudio.lastPlayedAt = Date.now();
          srcNode.start(0);
          return;
        } catch (err) {
          window.__webAudioPlayWarn = String(err);
        }
      }

      // Fallback: single persistent shared HTMLAudioElement (never new Audio() in setTimeout)
      var mediaEl = sharedMediaEl || new Audio();
      sharedMediaEl = mediaEl;
      activeAudio = mediaEl;
      var fallbackMs = Math.max(600, Math.ceil((expectedDurSec || 1.2) * 1000) + 650);
      function onMediaEnd() {
        mediaEl.removeEventListener("ended", onMediaEnd);
        mediaEl.removeEventListener("error", onMediaEnd);
        finish("htmlaudio");
      }
      mediaEl.addEventListener("ended", onMediaEnd);
      mediaEl.addEventListener("error", onMediaEnd);
      clipWatchdogId = setTimeout(function () {
        mediaEl.removeEventListener("ended", onMediaEnd);
        mediaEl.removeEventListener("error", onMediaEnd);
        finish("htmlaudio-watchdog");
      }, fallbackMs);
      var fbUrl = resolveAudioSrc(fileName);
      try { _qaAudio.srcUrl = new URL(fbUrl, window.location.href).href; }
      catch (errFbUrl) { void errFbUrl; /* expected URL fallback */ _qaAudio.srcUrl = fbUrl; }
      _qaAudio.durSec = expectedDurSec || 1;
      _qaAudio.bufDur = expectedDurSec || 1;
      _qaAudio.playing = true;
      _qaAudio.lastPlayedAt = Date.now();
      mediaEl.src = fbUrl;
      var p = mediaEl.play();
      if (p && typeof p.catch === "function") {
        p.catch(function () {
          setTimeout(function () { onMediaEnd(); }, Math.min(900, fallbackMs));
        });
      }
    });
  }

  // Play sequence of clips with exact pause gaps (ms), updating live 3-repeat tracker pills
  function playClipSequence(steps, stripEl, statusEl, onStepUpdate, onComplete) {
    stopAllAudio();
    var myToken = speakSeqToken;
    if (stripEl) stripEl.classList.add("is-playing");
    var idx = 0;

    function runNext() {
      if (myToken !== speakSeqToken) return;
      if (idx >= steps.length) {
        if (stripEl) stripEl.classList.remove("is-playing");
        if (onComplete) onComplete();
        return;
      }
      var st = steps[idx++];
      if (st.label && statusEl) statusEl.textContent = st.label;
      if (onStepUpdate) onStepUpdate(st);
      if (st.waitMs) {
        stepWaitTimerId = setTimeout(runNext, st.waitMs);
      } else if (st.file) {
        playSingleClip(st.file, st.durSec, st.meta, runNext);
      } else {
        runNext();
      }
    }
    runNext();
  }

  // Gap between Repeat 1 -> Repeat 2 -> Repeat 3 so child writes comfortably while listening
  function calcInterRepeatGapMs(item) {
    var overrideMs = Number(window.__TEST_FAST_GAP_MS__ || 0);
    if (overrideMs > 0) return overrideMs;
    var letters = item.en.replace(/[^A-Za-z]/g, "").length;
    var spaces = (item.en.trim().split(/\s+/).length - 1);
    var gapSec = Math.max(1.8, Math.min(4.0, 1.3 + state.baseSec * 0.18 + letters * 0.05 + spaces * 0.35));
    return Math.round(gapSec * 1000);
  }

  // Post-3rd-repeat writing buffer before auto-advancing to next word
  function calcPostRepeatWriteSeconds(item) {
    var overrideSec = Number(window.__TEST_FAST_WRITE_SEC__ || 0);
    if (overrideSec > 0) return overrideSec;
    var letters = item.en.replace(/[^A-Za-z]/g, "").length;
    var spaces = (item.en.trim().split(/\s+/).length - 1);
    var extra = Math.round(Math.max(0, letters - 5) * 0.32 + spaces * 1.5);
    return Math.max(3, Math.min(32, state.baseSec + extra));
  }

  // Build speaking sequence for an item: strictly >= 3 full repeats across ALL voice modes!
  function buildDictationSteps(item) {
    var steps = [];
    var rep = clampRepeatCount(state.repeatCount);
    var gapMs = calcInterRepeatGapMs(item);

    if (state.voiceMode === "zh") {
      for (var r = 1; r <= rep; r++) {
        steps.push({
          file: item.zhFile,
          durSec: item.zhDur,
          activeRep: r,
          doneRep: r - 1,
          meta: { itemId: item.id, rep: r, lang: "zh" },
          label: "🔊 正在报第 " + r + " / " + rep + " 遍（中文）"
        });
        if (r < rep) {
          steps.push({
            waitMs: gapMs,
            activeRep: 0,
            doneRep: r,
            label: "✍️ 第 " + r + " / " + rep + " 遍已报 · 边写边听下一遍…"
          });
        }
      }
    } else if (state.voiceMode === "en") {
      for (var r2 = 1; r2 <= rep; r2++) {
        steps.push({
          file: item.enFile,
          durSec: item.enDur,
          activeRep: r2,
          doneRep: r2 - 1,
          meta: { itemId: item.id, rep: r2, lang: "en" },
          label: "🔊 正在报第 " + r2 + " / " + rep + " 遍（英文）"
        });
        if (r2 < rep) {
          steps.push({
            waitMs: gapMs,
            activeRep: 0,
            doneRep: r2,
            label: "✍️ 第 " + r2 + " / " + rep + " 遍已报 · 边写边听下一遍…"
          });
        }
      }
    } else {
      // en_zh: Every single repeat (1..rep, >=3) speaks English + Chinese so both anchor >=3 times!
      for (var r3 = 1; r3 <= rep; r3++) {
        steps.push({
          file: item.enFile,
          durSec: item.enDur,
          activeRep: r3,
          doneRep: r3 - 1,
          meta: { itemId: item.id, rep: r3, lang: "en" },
          label: "🔊 第 " + r3 + " / " + rep + " 遍：先听英文读音"
        });
        steps.push({
          waitMs: Number(window.__TEST_FAST_GAP_MS__ || 520),
          activeRep: r3,
          doneRep: r3 - 1,
          label: "🔊 第 " + r3 + " / " + rep + " 遍：紧接中文词义…"
        });
        steps.push({
          file: item.zhFile,
          durSec: item.zhDur,
          activeRep: r3,
          doneRep: r3 - 1,
          meta: { itemId: item.id, rep: r3, lang: "zh" },
          label: "🔊 第 " + r3 + " / " + rep + " 遍：再听中文词义"
        });
        if (r3 < rep) {
          steps.push({
            waitMs: gapMs,
            activeRep: 0,
            doneRep: r3,
            label: "✍️ 第 " + r3 + " / " + rep + " 遍已报 · 边写边听下一遍…"
          });
        }
      }
    }
    return steps;
  }

  // Estimated total seconds per word = 3+ repeats audio + inter-repeat writing gaps + post-3rd-repeat writing buffer
  function calcItemTotalSeconds(item) {
    var rep = clampRepeatCount(state.repeatCount);
    var gapSec = calcInterRepeatGapMs(item) / 1000;
    var singleSpeak = state.voiceMode === "zh"
      ? (item.zhDur || 1.0)
      : (state.voiceMode === "en" ? (item.enDur || 1.0) : ((item.enDur || 1.0) + (item.zhDur || 1.0) + 0.52));
    var speakSpan = singleSpeak * rep + Math.max(0, rep - 1) * gapSec;
    return Math.ceil(speakSpan + calcPostRepeatWriteSeconds(item));
  }

  function unitItems(unitId) {
    return ALL_ITEMS.filter(function (it) {
      return it.unit === unitId && (it.required || state.includeExtra);
    });
  }

  function unitRequiredItems(unitId) {
    return ALL_ITEMS.filter(function (it) {
      return it.unit === unitId && it.required;
    });
  }

  function isUnitCleared(unitId) {
    var reqs = unitRequiredItems(unitId);
    return reqs.length > 0 && reqs.every(function (it) {
      return (state.mastered[it.id] || 0) >= 1 && !state.mistakes[it.id];
    });
  }

  function getActivePool() {
    if (state.batchScope === "mistakes_all") {
      return ALL_ITEMS.filter(function (it) { return !!state.mistakes[it.id]; });
    }
    var base = unitItems(state.selectedUnit);
    var half = Math.ceil(base.length / 2);
    if (state.batchScope === "first_half") return base.slice(0, half);
    if (state.batchScope === "second_half") return base.slice(half);
    if (state.batchScope === "unmastered") {
      var unm = base.filter(function (it) { return !state.mastered[it.id] || state.mistakes[it.id]; });
      return unm.length ? unm : base;
    }
    if (state.batchScope === "starred") {
      var st = base.filter(function (it) { return it.star || it.kind === "phrase" || state.mistakes[it.id]; });
      return st.length ? st : base;
    }
    return base;
  }

  function formatDurationCn(totalSec) {
    var m = Math.floor(totalSec / 60);
    var s = Math.round(totalSec % 60);
    if (m <= 0) return s + " 秒";
    return m + " 分 " + (s < 10 ? "0" + s : s) + " 秒";
  }

  function formatMMSS(sec) {
    var m = Math.floor(Math.max(0, sec) / 60);
    var s = Math.floor(Math.max(0, sec) % 60);
    return (m < 10 ? "0" + m : m) + ":" + (s < 10 ? "0" + s : s);
  }

  function findRecommendedUnit() {
    for (var i = 0; i < UNITS.length; i++) {
      if (!isUnitCleared(UNITS[i].id)) return UNITS[i].id;
    }
    return 10;
  }

  function renderTopProgression() {
    var totalReq = ALL_ITEMS.filter(function (it) { return it.required; });
    var passedReq = totalReq.filter(function (it) { return (state.mastered[it.id] || 0) >= 1 && !state.mistakes[it.id]; }).length;
    var clearedUnits = UNITS.filter(function (u) { return isUnitCleared(u.id); }).length;
    var mistakeTotal = Object.keys(state.mistakes).filter(function (k) { return state.mistakes[k]; }).length;

    $("mistakeCountBadge").textContent = String(mistakeTotal);

    var recUid = findRecommendedUnit();
    var curU = UNITS.find(function (u) { return u.id === state.selectedUnit; }) || UNITS[0];
    $("progressionHeadline").textContent =
      state.batchScope === "mistakes_all"
        ? "当前专项：📕 跨单元错词集中重默清零（共 " + mistakeTotal + " 词）"
        : "当前选中：Unit " + curU.id + " · " + curU.title + "（" + curU.zhTitle + "）";
    $("progressionStats").textContent =
      "全册必默已过关 " + passedReq + " / " + totalReq.length + " 词 · 已通关 " + clearedUnits + " / 10 个单元（建议顺序推进：Unit " + recUid + "）";
    $("jumpNextUnitBtn").textContent = "定位待推进 Unit " + recUid + " →";
  }

  function renderUnitRail() {
    var rail = $("unitRail");
    rail.innerHTML = UNITS.map(function (u) {
      var reqs = unitRequiredItems(u.id);
      var doneCnt = reqs.filter(function (it) { return (state.mastered[it.id] || 0) >= 1 && !state.mistakes[it.id]; }).length;
      var errCnt = reqs.filter(function (it) { return !!state.mistakes[it.id]; }).length;
      var cleared = doneCnt === reqs.length && reqs.length > 0;
      var sel = (state.selectedUnit === u.id && state.batchScope !== "mistakes_all");
      var stClass = cleared ? "st-done" : (errCnt > 0 ? "st-err" : "");
      var stText = cleared ? "✓ 已通关" : (errCnt > 0 ? "待清 " + errCnt : doneCnt + "/" + reqs.length);
      return (
        '<button type="button" class="unit-tile' + (sel ? " is-selected" : "") + (cleared ? " is-cleared" : "") + '" data-uid="' + u.id + '">' +
          '<div class="ut-top">' +
            '<span class="ut-num">Unit ' + u.id + '</span>' +
            '<span class="ut-status ' + stClass + ' tnum">' + stText + '</span>' +
          '</div>' +
          '<div class="ut-title">' + escHtml(u.title) + '</div>' +
          '<div class="ut-zh"><span>' + escHtml(u.zhTitle) + '</span><span class="tnum">' + reqs.length + '必默</span></div>' +
        '</button>'
      );
    }).join("");

    Array.prototype.slice.call(rail.querySelectorAll(".unit-tile")).forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.selectedUnit = Number(btn.getAttribute("data-uid"));
        if (state.batchScope === "mistakes_all") state.batchScope = "all";
        saveState();
        if (phase === "dictate") stopDictationTimer();
        switchPhase("study");
        renderAll();
      });
    });
  }

  function renderConfigControls() {
    $("includeExtraToggle").checked = !!state.includeExtra;
    $("shuffleToggle").checked = !!state.shuffle;
    $("tickToneToggle").checked = !!state.tickTone;
    $("capMinutesSelect").value = String(state.capMinutes);
    $("secReadout").textContent = "3遍后留 " + state.baseSec + " 秒+";

    var vHints = {
      zh: "报中文意思，默写英文",
      en: "只报英文读音，听音拼写",
      en_zh: "先英文再中文，新课首轮最顺"
    };
    $("voiceModeHint").textContent = vHints[state.voiceMode] || "";
    $("inputModeHint").textContent = state.inputMode === "paper" ? "纸上动笔，报完统一对答案" : "屏幕四线格输入，当场核对字母";

    Array.prototype.slice.call($("voiceModeGroup").querySelectorAll("[data-voice]")).forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-voice") === state.voiceMode);
    });
    Array.prototype.slice.call($("repeatGroup").querySelectorAll("[data-rep]")).forEach(function (b) {
      b.classList.toggle("is-active", Number(b.getAttribute("data-rep")) === state.repeatCount);
    });
    Array.prototype.slice.call($("pacePresetGroup").querySelectorAll("[data-sec]")).forEach(function (b) {
      b.classList.toggle("is-active", Number(b.getAttribute("data-sec")) === state.baseSec);
    });
    Array.prototype.slice.call($("inputModeGroup").querySelectorAll("[data-imode]")).forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-imode") === state.inputMode);
    });
    Array.prototype.slice.call($("batchScopeGroup").querySelectorAll("[data-scope]")).forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-scope") === state.batchScope);
    });

    var pool = getActivePool();
    var estSec = pool.reduce(function (acc, it) { return acc + calcItemTotalSeconds(it); }, 0);
    if (state.capMinutes > 0 && estSec > state.capMinutes * 60) {
      $("estimateBadge").textContent = "本组 " + pool.length + " 词 · 已设 " + state.capMinutes + " 分钟封顶保护";
    } else {
      $("estimateBadge").textContent = "本组 " + pool.length + " 词 · 预计约 " + formatDurationCn(estSec) + "默完";
    }
    $("startFromStudyBtn").textContent = "▶ 一键全自动连报（共 " + pool.length + " 词 · 每词" + clampRepeatCount(state.repeatCount) + "遍自动连跳）";
  }

  function renderStudyView() {
    var curU = UNITS.find(function (u) { return u.id === state.selectedUnit; }) || UNITS[0];
    $("unitNoteBox").innerHTML =
      '<div><strong>📘 Unit ' + curU.id + ' ' + escHtml(curU.title) + '（课本 p.' + curU.pageStart + ' 起）</strong> · 核心语法：' + escHtml(curU.grammar) + '</div>' +
      '<div style="font-weight:700;color:var(--pine)">📝 本单元默写留心：' + escHtml(curU.note) + '</div>';

    $("maskEnBtn").textContent = maskEn ? "👁️ 显示全部英文" : "👁️ 遮住英文自测";
    $("maskZhBtn").textContent = maskZh ? "👁️ 显示全部中文" : "👁️ 遮住中文";

    var pool = getActivePool();
    var grid = $("studyWordGrid");
    if (!pool.length) {
      grid.innerHTML = '<div style="grid-column:1/-1;padding:28px;text-align:center;background:var(--surface);border-radius:10px;border:1px solid var(--line)">当前筛选下没有待默词条，可切换为「整单元全部必默」或进入下一单元。</div>';
      return;
    }

    grid.innerHTML = pool.map(function (it, idx) {
      var passed = (state.mastered[it.id] || 0) >= 1 && !state.mistakes[it.id];
      var isErr = !!state.mistakes[it.id];
      return (
        '<article class="word-card' + (it.star || isErr ? " is-starred" : "") + '" data-card-id="' + it.id + '">' +
          '<div class="wc-head">' +
            '<span class="wc-idx tnum">#' + (idx + 1) + ' · ' + (it.kind === "phrase" ? "必考词组" : "必默单词") + '</span>' +
            '<div class="wc-tags">' +
              (isErr ? '<span class="tag-chip star">待重默错词</span>' : '') +
              (it.star ? '<span class="tag-chip star">★ 真卷高频易错</span>' : '') +
              (passed ? '<span class="tag-chip done">✓ 已默过</span>' : '') +
            '</div>' +
          '</div>' +
          '<div class="four-line-word' + (maskEn ? " is-masked" : "") + '" data-peek="en">' +
            '<span class="en-text" lang="en">' + escHtml(it.en) + '</span>' +
            (maskEn ? '<span style="font-size:14px;color:var(--ink-muted)">点按偷看</span>' : '') +
          '</div>' +
          '<div class="wc-zh' + (maskZh ? " is-masked" : "") + '" data-peek="zh">' + escHtml(it.zh) + '</div>' +
          '<div class="inline-audio-strip" data-strip-id="' + it.id + '">' +
            '<button type="button" class="ia-play-btn zh-btn" data-play-zh="' + it.id + '">🔊 预习中文</button>' +
            '<button type="button" class="ia-play-btn" data-play-en="' + it.id + '">🔊 预习英文</button>' +
            '<button type="button" class="ia-play-btn" style="background:var(--pine)" data-auto-from="' + idx + '">▶ 从此词起连报3遍</button>' +
            '<span class="wc-src">' + escHtml(it.source) + '</span>' +
          '</div>' +
          (it.tip ? '<div class="wc-tip">📝 本子记这句：' + escHtml(it.tip) + '</div>' : '') +
        '</article>'
      );
    }).join("");

    Array.prototype.slice.call(grid.querySelectorAll("[data-play-zh]")).forEach(function (btn) {
      btn.addEventListener("click", function () {
        unlockAudioEngine(false);
        var item = ITEM_MAP[btn.getAttribute("data-play-zh")];
        var strip = btn.closest(".inline-audio-strip");
        if (item) playClipSequence([{ file: item.zhFile, durSec: item.zhDur }], strip, null, null, null);
      });
    });
    Array.prototype.slice.call(grid.querySelectorAll("[data-play-en]")).forEach(function (btn) {
      btn.addEventListener("click", function () {
        unlockAudioEngine(false);
        var item = ITEM_MAP[btn.getAttribute("data-play-en")];
        var strip = btn.closest(".inline-audio-strip");
        if (item) playClipSequence([{ file: item.enFile, durSec: item.enDur }], strip, null, null, null);
      });
    });
    Array.prototype.slice.call(grid.querySelectorAll("[data-auto-from]")).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var startIdx = Number(btn.getAttribute("data-auto-from")) || 0;
        startDictationWithList(pool.slice(startIdx));
      });
    });
    Array.prototype.slice.call(grid.querySelectorAll("[data-peek]")).forEach(function (el) {
      el.addEventListener("click", function () {
        if (!el.classList.contains("is-masked")) return;
        el.classList.add("peek-open");
        setTimeout(function () { el.classList.remove("peek-open"); }, 2200);
      });
    });

    renderPrintSheet(curU, pool);
  }

  function renderPrintSheet(curU, pool) {
    var html =
      '<h1 style="font-size:20px;margin-bottom:4px">沪教五四版四年级上册英语 · Unit ' + curU.id + ' ' + escHtml(curU.title) + ' 必默词单</h1>' +
      '<div style="font-size:14px;color:#444">共 ' + pool.length + ' 项 ｜ 日期：____月____日 ｜ 用时：____分钟 ｜ 正确：____ / ' + pool.length + '</div>' +
      '<div class="ps-grid">' +
      pool.map(function (it, i) {
        return (
          '<div class="ps-item">' +
            '<div><b>' + (i + 1) + '.</b> ' + escHtml(it.zh) + (it.kind === "phrase" ? "（词组）" : "") + '</div>' +
            '<div class="ps-lines"></div>' +
          '</div>'
        );
      }).join("") +
      '</div>';
    $("printSheetMount").innerHTML = html;
  }

  function shuffleArray(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  // Normalize answer for typing check
  function normalizeEn(s) {
    return String(s || "")
      .normalize("NFKC")
      .toLowerCase()
      .replace(/[’‘]/g, "'")
      .replace(/\s*…\s*/g, " ... ")
      .replace(/\s*\.\.\.\s*/g, " ... ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function checkTypedMatch(typed, item) {
    var normTyped = normalizeEn(typed);
    if (!normTyped) return false;
    var hasUpperReq = /^[A-Z]/.test(item.en) || item.en.indexOf("North") !== -1;
    if (hasUpperReq) {
      // Check case-insensitive match first, but gently require proper noun capitalization if strict
      var exactPool = item.accepted || [item.en];
      for (var i = 0; i < exactPool.length; i++) {
        if (normalizeEn(exactPool[i]) === normTyped) return true;
      }
    }
    return (item.accepted || [item.en]).some(function (ans) {
      return normalizeEn(ans) === normTyped;
    });
  }

  function buildLetterDiffHtml(typed, target) {
    var t = String(typed || "").trim();
    var ans = target;
    var out = "";
    for (var i = 0; i < ans.length; i++) {
      var ch = ans[i];
      if (t[i] && t[i].toLowerCase() === ch.toLowerCase()) {
        out += escHtml(ch);
      } else {
        out += '<span class="diff-bad">' + escHtml(ch) + '</span>';
      }
    }
    return out;
  }

  function stopDictationTimer() {
    clearInterval(tickIntervalId);
    tickIntervalId = 0;
    stopAllAudio();
    stopKeepAlive();
  }

  function renderRepeatTrackPills() {
    var bar = $("repeatTrackBar");
    if (!bar || !round) return;
    var rep = clampRepeatCount(state.repeatCount);
    var pills = [];
    for (var r = 1; r <= rep; r++) {
      var cls = "rep-pill";
      var prefix = "第 " + r + " 遍";
      if (round.doneRep >= r) {
        cls += " is-done";
        prefix = "✓ 第 " + r + " 遍";
      } else if (round.activeRep === r && !round.paused) {
        cls += " is-speaking";
        prefix = "🔊 第 " + r + " 遍播报中";
      }
      pills.push('<span class="' + cls + '">' + prefix + '</span>');
    }
    var jumpCls = "rep-pill" + (round.subphase === "writing" && !round.paused ? " is-speaking" : "");
    var jumpTxt = round.subphase === "writing"
      ? ("⏳ " + Math.ceil(Math.max(0, round.itemLeftSec)) + "秒后自动报下一词")
      : "⏭ 报满" + rep + "遍自动跳下一词";
    pills.push('<span class="' + jumpCls + '">' + jumpTxt + '</span>');
    bar.innerHTML = pills.join("");
  }

  function startDictationWithList(list, customLabel) {
    if (!list || !list.length) {
      showToast("当前没有可默写的单词，请先选择单元范围");
      return;
    }
    unlockAudioEngine(true);
    stopAllAudio();
    clearInterval(tickIntervalId);
    tickIntervalId = 0;

    var queue = state.shuffle ? shuffleArray(list) : list.slice();
    prewarmWordListAudio(queue);

    var firstWriteSec = calcPostRepeatWriteSeconds(queue[0]);
    round = {
      label: customLabel || ("Unit " + state.selectedUnit),
      items: queue,
      index: 0,
      paused: false,
      elapsedSec: 0,
      subphase: "speaking", // "speaking" (3+ repeats in progress) | "writing" (post-3rd-repeat buffer before auto-jump)
      activeRep: 1,
      doneRep: 0,
      itemTotalSec: firstWriteSec,
      itemLeftSec: firstWriteSec,
      wrongMap: {},     // itemId -> true
      typedLog: {},     // itemId -> first typed string
      inRepair: false,
      capReached: false,
      earlySubmitted: false,
      completedCount: 0
    };
    switchPhase("dictate");
    beginCurrentDictationWord(false);
    tickIntervalId = setInterval(onDictationSecondTick, 200);
    round.lastTickMs = performance.now();
  }

  function updateRingVisual() {
    if (!round) return;
    var rep = clampRepeatCount(state.repeatCount);
    var bar = $("ringBarCircle");
    var txt = $("ringSecondsText");
    var circ = 477.5;

    if (round.paused) {
      txt.classList.remove("is-urgent");
      bar.classList.remove("is-urgent");
      $("ringSubLabel").textContent = "已暂停连报";
      renderRepeatTrackPills();
      return;
    }

    if (round.subphase === "speaking") {
      // During the 3+ repeats: ring smoothly fills by repeat progress and NEVER expires early!
      var repFrac = Math.max(0.15, Math.min(1, (round.doneRep + (round.activeRep ? 0.5 : 0)) / rep));
      bar.setAttribute("stroke-dashoffset", String((circ * (1 - repFrac)).toFixed(1)));
      bar.classList.remove("is-urgent");
      txt.classList.remove("is-urgent");
      var shownRep = round.activeRep > 0 ? round.activeRep : Math.min(rep, round.doneRep + 1);
      txt.textContent = shownRep + "/" + rep;
      $("ringSubLabel").textContent = "正在连报第 " + shownRep + " 遍";
    } else {
      // Post-3rd-repeat writing buffer countdown -> hits 0 -> auto-jumps to next word!
      var left = Math.max(0, round.itemLeftSec);
      var total = Math.max(1, round.itemTotalSec);
      var frac = Math.max(0, Math.min(1, left / total));
      bar.setAttribute("stroke-dashoffset", String((circ * (1 - frac)).toFixed(1)));
      var urgent = left <= 3.1 && !round.inRepair;
      bar.classList.toggle("is-urgent", urgent);
      txt.classList.toggle("is-urgent", urgent);
      txt.textContent = String(Math.ceil(left));
      $("ringSubLabel").textContent = (round.index + 1 < round.items.length)
        ? "秒后自动跳下一词"
        : "秒后自动收卷对答案";
    }
    renderRepeatTrackPills();
  }

  function startSpeakingCurrentWord(item, playTransitionChime) {
    if (!round || round.paused) return;
    var rep = clampRepeatCount(state.repeatCount);
    round.subphase = "speaking";
    round.activeRep = 1;
    round.doneRep = 0;
    round.itemTotalSec = calcPostRepeatWriteSeconds(item);
    round.itemLeftSec = round.itemTotalSec;
    round.lastWarnInt = 99;
    updateRingVisual();

    var steps = [];
    if (playTransitionChime) {
      playNextWordChime();
      steps.push({
        waitMs: Number(window.__TEST_FAST_GAP_MS__ ? 60 : 360),
        activeRep: 1,
        doneRep: 0,
        label: "🔔 自动进入第 " + (round.index + 1) + " 词 · 准备报第 1 / " + rep + " 遍…"
      });
    }
    steps = steps.concat(buildDictationSteps(item));

    playClipSequence(
      steps,
      $("liveAudioStrip"),
      $("liveSpeakStatus"),
      function (st) {
        if (!round) return;
        if (typeof st.activeRep === "number") round.activeRep = st.activeRep;
        if (typeof st.doneRep === "number") round.doneRep = st.doneRep;
        updateRingVisual();
      },
      function () {
        if (!round || round.paused || phase !== "dictate") return;
        // All 3+ repeats have 100% finished! Now run post-repeat writing countdown -> auto-jump!
        round.doneRep = rep;
        round.activeRep = 0;
        round.subphase = "writing";
        round.itemTotalSec = calcPostRepeatWriteSeconds(item);
        round.itemLeftSec = round.itemTotalSec;
        round.lastTickMs = performance.now();
        $("liveSpeakStatus").textContent =
          "✓ 已报满 " + rep + " 遍 · 留 " + Math.ceil(round.itemLeftSec) + " 秒收笔后自动报下一词";
        updateRingVisual();
      }
    );
  }

  function beginCurrentDictationWord(isAutoAdvance) {
    if (!round) return;
    if (round.index >= round.items.length) {
      finishDictationRound();
      return;
    }
    var item = round.items[round.index];
    var rep = clampRepeatCount(state.repeatCount);
    round.inRepair = false;

    window.__DICTATION_DIAG__.wordTransitions.push({
      index: round.index,
      itemId: item.id,
      auto: !!isAutoAdvance,
      tMs: Math.round(performance.now())
    });

    $("dsProgressText").textContent = "第 " + (round.index + 1) + " / " + round.items.length + " 词";
    $("autoFlowText").textContent = round.paused
      ? "⏸ 已暂停连报：点下方「继续连报」恢复每词 " + rep + " 遍自动推进"
      : ("🟢 全自动连报中：每词报满 " + rep + " 遍 → 自动跳下一词继续报，全程不用点屏幕");
    $("pauseResumeBtn").textContent = round.paused ? "▶ 继续连报" : "⏸ 暂停连报";
    $("replayWordBtn").textContent = "🔁 重报本词" + rep + "遍";
    $("prevWordBtn").disabled = round.index === 0;

    // Non-spoiler structural badges ONLY (never reveal spelling or Chinese meaning!)
    var badges = [];
    if (item.kind === "phrase") {
      var wc = item.en.replace("…", "").trim().split(/\s+/).length;
      badges.push("词组 · 共 " + wc + " 个词");
    } else {
      badges.push("单词");
    }
    if (item.en.indexOf("…") !== -1) badges.push("中间含省略号 …");
    if (item.en.indexOf("'") !== -1 || item.en.indexOf("’") !== -1) badges.push("含撇号 '");
    if (/^[A-Z]/.test(item.en) || item.en.indexOf("North") !== -1) badges.push("专有名词注意大写");
    $("nonSpoilerHints").innerHTML = badges.map(function (b) {
      return '<span class="ns-badge">' + escHtml(b) + '</span>';
    }).join("");

    // Optional visual Chinese cue
    $("toggleVisualZhBtn").textContent = state.showVisualZh
      ? "静音环境辅助：已开启屏幕中文提示（点此关闭）"
      : "静音环境辅助：屏幕不显中文（纯听老师报音）";
    if (state.showVisualZh && state.voiceMode !== "en") {
      $("visualZhBox").textContent = item.zh;
      $("visualZhBox").hidden = false;
    } else {
      $("visualZhBox").hidden = true;
    }

    // Typing vs Paper UI
    if (state.inputMode === "typing") {
      $("typingZone").hidden = false;
      $("paperControlsRow").hidden = false;
      $("typingForm").hidden = false;
      $("typingRepairBox").hidden = true;
      $("typingInput").value = "";
      setTimeout(function () { $("typingInput").focus(); }, 30);
    } else {
      $("typingZone").hidden = true;
      $("paperControlsRow").hidden = false;
    }

    startSpeakingCurrentWord(item, !!isAutoAdvance);
  }

  function onDictationSecondTick() {
    if (!round || phase !== "dictate") return;
    var now = performance.now();
    var dt = (now - (round.lastTickMs || now)) / 1000;
    round.lastTickMs = now;
    if (round.paused || round.inRepair) return;

    round.elapsedSec += dt;

    var capSec = state.capMinutes > 0 ? state.capMinutes * 60 : 0;
    if (capSec > 0) {
      var remCap = Math.max(0, capSec - round.elapsedSec);
      $("dsElapsedText").textContent = "用时 " + formatMMSS(round.elapsedSec) + " · 距封顶 " + formatMMSS(remCap);
      if (remCap <= 0) {
        round.capReached = true;
        round.completedCount = round.index + 1;
        finishDictationRound();
        return;
      }
    } else {
      $("dsElapsedText").textContent = "本轮用时 " + formatMMSS(round.elapsedSec);
    }

    // Countdown ticks ONLY in post-3rd-repeat "writing" subphase so 3 repeats are NEVER cut short!
    if (round.subphase !== "writing") {
      return;
    }

    round.itemLeftSec -= dt;
    var rep = clampRepeatCount(state.repeatCount);
    var ceilLeft = Math.ceil(Math.max(0, round.itemLeftSec));
    $("liveSpeakStatus").textContent = (round.index + 1 < round.items.length)
      ? ("✓ 已报满 " + rep + " 遍 · 还有 " + ceilLeft + " 秒自动跳下一词")
      : ("✓ 已报满 " + rep + " 遍 · 还有 " + ceilLeft + " 秒自动完成收卷");

    if (state.tickTone && ceilLeft <= 2 && ceilLeft >= 1 && ceilLeft !== round.lastWarnInt) {
      round.lastWarnInt = ceilLeft;
      playSoftTone(440, 0.06, 0.028);
    }

    updateRingVisual();

    if (round.itemLeftSec <= 0) {
      if (state.inputMode === "typing") {
        // Zero-stop auto-record in typing mode: record answer and immediately auto-jump to next word!
        autoRecordTypingAndAdvance();
      } else {
        advanceToNextWord(true);
      }
    }
  }

  function advanceToNextWord(isAuto) {
    if (!round) return;
    round.completedCount = Math.max(round.completedCount, round.index + 1);
    round.index += 1;
    if (round.index >= round.items.length) {
      finishDictationRound();
    } else {
      beginCurrentDictationWord(isAuto !== false);
    }
  }

  function autoRecordTypingAndAdvance() {
    if (!round) return;
    var item = round.items[round.index];
    var val = $("typingInput").value;
    if (round.typedLog[item.id] === undefined) {
      round.typedLog[item.id] = val;
    }
    if (checkTypedMatch(val, item)) {
      playSoftTone(660, 0.12, 0.045);
    } else {
      round.wrongMap[item.id] = true;
    }
    advanceToNextWord(true);
  }

  function handleTypingSubmit(forceGiveUp) {
    if (!round || round.inRepair) return;
    var item = round.items[round.index];
    var val = forceGiveUp ? "" : $("typingInput").value;
    if (round.typedLog[item.id] === undefined) {
      round.typedLog[item.id] = val;
    }

    if (!forceGiveUp && checkTypedMatch(val, item)) {
      playSoftTone(660, 0.14, 0.05);
      advanceToNextWord(true);
      return;
    }

    // If user explicitly clicked "不会写，看答案并记入重默", pause briefly to show diff; otherwise never block auto-flow!
    round.wrongMap[item.id] = true;
    if (!forceGiveUp) {
      showToast("已记录并记入待复默单，继续自动报下一词");
      advanceToNextWord(true);
      return;
    }
    round.inRepair = true;
    stopAllAudio();
    playSoftTone(240, 0.18, 0.05);
    $("typingForm").hidden = true;
    $("typingRepairBox").hidden = false;
    $("typingDiffWord").innerHTML = buildLetterDiffHtml(val, item.en);
    $("typingCorrectMeaning").textContent = item.zh + "（标准写法：" + item.en + "）";
    $("typingRepairTip").textContent = item.tip ? ("📝 记这句：" + item.tip) : ("出处：" + item.source);
    updateRingVisual();
    playClipSequence([{ file: item.enFile, durSec: item.enDur, label: "听准正确读音" }], $("liveAudioStrip"), $("liveSpeakStatus"), null, null);
  }

  function finishDictationRound() {
    stopDictationTimer();
    if (!round) return;
    var countUsed = (round.capReached || round.earlySubmitted) ? Math.min(round.items.length, Math.max(1, round.completedCount)) : round.items.length;
    round.checkedItems = round.items.slice(0, countUsed);
    state.historyRounds = (state.historyRounds || 0) + 1;
    saveState();
    switchPhase("check");
    renderCheckView();
  }

  function syncRoundResultsToStorage() {
    if (!round || !round.checkedItems) return;
    round.checkedItems.forEach(function (it) {
      if (round.wrongMap[it.id]) {
        state.mistakes[it.id] = true;
      } else {
        delete state.mistakes[it.id];
        state.mastered[it.id] = (state.mastered[it.id] || 0) + 1;
      }
    });
    saveState();
    _sessionHasActivity = true;
    reportV2Record("round");
    renderTopProgression();
    renderUnitRail();
  }

  function renderCheckView() {
    var box = $("checkListContainer");
    if (!round || !round.checkedItems || !round.checkedItems.length) {
      $("passSealMount").innerHTML = "";
      $("checkSummaryTitle").textContent = "还没有进行中的默写记录";
      $("checkSummarySub").textContent = "点上方「立刻开始报默」，默完一轮后在这里对答案和重默错词。";
      $("checkTopCtas").innerHTML = "";
      $("checkBottomCtas").innerHTML = '<button type="button" class="pill-btn is-accent" id="backToStudyEmptyBtn">返回默前速览</button>';
      box.innerHTML = "";
      var bBtn = $("backToStudyEmptyBtn");
      if (bBtn) bBtn.addEventListener("click", function () { switchPhase("study"); });
      return;
    }

    syncRoundResultsToStorage();

    var checked = round.checkedItems;
    var wrongList = checked.filter(function (it) { return !!round.wrongMap[it.id]; });
    var rightCnt = checked.length - wrongList.length;

    if (round.capReached) {
      $("checkSummaryTitle").textContent = "已到设定封顶时间 · 本轮先核对前 " + checked.length + " 词（正确 " + rightCnt + " / " + checked.length + "）";
    } else if (round.earlySubmitted) {
      $("checkSummaryTitle").textContent = "已提前交卷 · 本轮先核对前 " + checked.length + " 词（正确 " + rightCnt + " / " + checked.length + "）";
    } else {
      $("checkSummaryTitle").textContent = "本轮核对：写对 " + rightCnt + " / " + checked.length + " 词（用时 " + formatDurationCn(round.elapsedSec) + "）";
    }
    $("checkSummarySub").textContent = state.inputMode === "paper"
      ? "请对照弟弟纸面默写本：哪一题拼错、漏字母或没写出来，点右侧按钮标为「✗ 写错待重默」。"
      : "已按刚才屏幕输入自动判分，也可手动点右侧按钮调整对错状态。";

    // Celebratory Pass Seal when 0 wrong!
    if (wrongList.length === 0) {
      var unitClearedNow = isUnitCleared(state.selectedUnit);
      var nextUid = Math.min(10, state.selectedUnit + 1);
      $("passSealMount").innerHTML =
        '<div class="pass-seal-card">' +
          '<div style="font-size:24px;font-weight:800;color:var(--pine)">🎉 本组 ' + checked.length + ' 词全部默对清零！</div>' +
          '<p style="font-size:16px;color:var(--ink-muted);margin:6px 0 14px">' +
            (unitClearedNow
              ? ('Unit ' + state.selectedUnit + ' 全部必默词已 100% 过关！可以顺势推进下一单元了。')
              : '这一小批已经稳稳拿下，可继续默本单元剩余部分或进入下一单元。') +
          '</p>' +
          '<div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap">' +
            (state.selectedUnit < 10
              ? '<button type="button" class="pill-btn is-accent" id="advanceNextUnitCta" style="font-size:16.5px;padding:10px 22px">🚀 推进下一单元：Unit ' + nextUid + ' →</button>'
              : '<button type="button" class="pill-btn is-accent" id="advanceNextUnitCta" style="font-size:16.5px;padding:10px 22px">🏆 全册10单元圆满收官！回看脑图</button>') +
            '<button type="button" class="pill-btn" id="reDictateAllCta">再巩固默一遍本组</button>' +
          '</div>' +
        '</div>';
    } else {
      $("passSealMount").innerHTML = "";
    }

    var ctaHtml = wrongList.length > 0
      ? '<button type="button" class="pill-btn is-vermilion" data-action="redo-wrong" style="font-size:16px;padding:9px 20px">🔥 立刻只重默这 ' + wrongList.length + ' 个错词</button>' +
        '<button type="button" class="pill-btn" data-action="back-study">先回词表看看</button>'
      : '<button type="button" class="pill-btn" data-action="back-study">返回单元词表</button>';

    $("checkTopCtas").innerHTML = ctaHtml;
    $("checkBottomCtas").innerHTML = ctaHtml;

    box.innerHTML = checked.map(function (it, i) {
      var isW = !!round.wrongMap[it.id];
      var typedNote = (round.typedLog && round.typedLog[it.id] !== undefined)
        ? ('<div style="font-size:14.5px;color:var(--ink-muted)">刚才输入：<code>' + escHtml(round.typedLog[it.id] || "（留空）") + '</code></div>')
        : "";
      return (
        '<div class="check-row' + (isW ? " is-wrong" : "") + '" data-cid="' + it.id + '">' +
          '<div class="cr-main">' +
            '<div class="cr-word-line">' +
              '<span class="wc-idx tnum">#' + (i + 1) + '</span>' +
              '<span class="cr-en" lang="en">' + escHtml(it.en) + '</span>' +
              '<span class="cr-zh">' + escHtml(it.zh) + '</span>' +
            '</div>' +
            typedNote +
            (isW
              ? '<div class="wc-tip" style="margin-top:6px">📌 请在课本圈出此词' + (it.tip ? (' · ' + escHtml(it.tip)) : '') + '</div>'
              : (it.tip ? '<div style="font-size:14.5px;color:var(--ink-muted);margin-top:4px">📝 ' + escHtml(it.tip) + '</div>' : '')) +
          '</div>' +
          '<div class="cr-actions">' +
            '<div class="inline-audio-strip">' +
              '<button type="button" class="ia-play-btn" data-chk-en="' + it.id + '">🔊 英</button>' +
              '<button type="button" class="ia-play-btn zh-btn" data-chk-zh="' + it.id + '">🔊 中</button>' +
            '</div>' +
            '<button type="button" class="mark-toggle-btn" data-flip-wrong="' + it.id + '">' +
              (isW ? "✗ 写错待重默（点此改对）" : "✓ 写对了（点此标错）") +
            '</button>' +
          '</div>' +
        '</div>'
      );
    }).join("");

    Array.prototype.slice.call(box.querySelectorAll("[data-flip-wrong]")).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var iid = btn.getAttribute("data-flip-wrong");
        if (round.wrongMap[iid]) {
          delete round.wrongMap[iid];
        } else {
          round.wrongMap[iid] = true;
        }
        renderCheckView();
      });
    });

    Array.prototype.slice.call(box.querySelectorAll("[data-chk-en]")).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var item = ITEM_MAP[btn.getAttribute("data-chk-en")];
        unlockAudioEngine(false);
        if (item) playClipSequence([{ file: item.enFile, durSec: item.enDur }], btn.closest(".inline-audio-strip"), null, null, null);
      });
    });
    Array.prototype.slice.call(box.querySelectorAll("[data-chk-zh]")).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var item = ITEM_MAP[btn.getAttribute("data-chk-zh")];
        unlockAudioEngine(false);
        if (item) playClipSequence([{ file: item.zhFile, durSec: item.zhDur }], btn.closest(".inline-audio-strip"), null, null, null);
      });
    });

    Array.prototype.slice.call(document.querySelectorAll("[data-action='redo-wrong']")).forEach(function (btn) {
      btn.addEventListener("click", function () {
        startDictationWithList(wrongList, "错词重默清零");
      });
    });
    Array.prototype.slice.call(document.querySelectorAll("[data-action='back-study']")).forEach(function (btn) {
      btn.addEventListener("click", function () {
        switchPhase("study");
        renderAll();
      });
    });

    var advBtn = $("advanceNextUnitCta");
    if (advBtn) {
      advBtn.addEventListener("click", function () {
        if (state.selectedUnit < 10) {
          state.selectedUnit += 1;
          state.batchScope = "all";
          saveState();
          switchPhase("study");
          renderAll();
          window.scrollTo({ top: 0, behavior: "smooth" });
        } else {
          openMindMap();
        }
      });
    }
    var reAllBtn = $("reDictateAllCta");
    if (reAllBtn) {
      reAllBtn.addEventListener("click", function () {
        startDictationWithList(checked, "巩固复默");
      });
    }
  }

  function switchPhase(target) {
    if (phase === "dictate" && target !== "dictate") {
      stopDictationTimer();
    }
    phase = target;
    var inLive = (target === "dictate");
    $("progressLeadBanner").hidden = inLive;
    $("unitRailSection").hidden = inLive;
    $("configPanelSection").hidden = inLive;
    $("viewStudy").hidden = target !== "study";
    $("viewDictate").hidden = target !== "dictate";
    $("viewCheck").hidden = target !== "check";
    $("tabStudy").classList.toggle("is-current", target === "study");
    $("tabDictate").classList.toggle("is-current", target === "dictate");
    $("tabCheck").classList.toggle("is-current", target === "check");
    if (inLive) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }

  function renderMindMapSvg() {
    // Clean 10-Unit Interactive SVG Mind-Map
    var w = 880, h = 470;
    var leftUnits = UNITS.slice(0, 5);
    var rightUnits = UNITS.slice(5, 10);
    var paths = [];
    var nodes = [];

    leftUnits.forEach(function (u, i) {
      var ny = 52 + i * 84;
      paths.push('<path d="M 440 235 C 360 235, 345 ' + ny + ', 285 ' + ny + '" fill="none" stroke="rgba(180,90,60,0.35)" stroke-width="2.2"/>');
      var reqs = unitRequiredItems(u.id);
      var done = reqs.filter(function (it) { return (state.mastered[it.id] || 0) >= 1 && !state.mistakes[it.id]; }).length;
      var fill = done === reqs.length ? "#E6F4EE" : (u.id === state.selectedUnit ? "#FBF0EC" : "#FFFFFF");
      var stroke = done === reqs.length ? "#1E6B52" : (u.id === state.selectedUnit ? "#B45A3C" : "rgba(28,37,46,0.28)");
      nodes.push(
        '<g class="mm-node" data-mm-uid="' + u.id + '" style="cursor:pointer">' +
          '<rect x="18" y="' + (ny - 30) + '" width="268" height="62" rx="10" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2"/>' +
          '<text x="32" y="' + (ny - 6) + '" font-size="15" font-weight="800" fill="#1C252E">U' + u.id + ' ' + escHtml(u.title) + ' (' + done + '/' + reqs.length + ')</text>' +
          '<text x="32" y="' + (ny + 17) + '" font-size="14" fill="#4E5B68">' + escHtml(u.mmTag) + '</text>' +
        '</g>'
      );
    });

    rightUnits.forEach(function (u, i) {
      var ny = 52 + i * 84;
      paths.push('<path d="M 440 235 C 520 235, 535 ' + ny + ', 595 ' + ny + '" fill="none" stroke="rgba(24,88,142,0.35)" stroke-width="2.2"/>');
      var reqs = unitRequiredItems(u.id);
      var done = reqs.filter(function (it) { return (state.mastered[it.id] || 0) >= 1 && !state.mistakes[it.id]; }).length;
      var fill = done === reqs.length ? "#E6F4EE" : (u.id === state.selectedUnit ? "#FBF0EC" : "#FFFFFF");
      var stroke = done === reqs.length ? "#1E6B52" : (u.id === state.selectedUnit ? "#B45A3C" : "rgba(28,37,46,0.28)");
      nodes.push(
        '<g class="mm-node" data-mm-uid="' + u.id + '" style="cursor:pointer">' +
          '<rect x="595" y="' + (ny - 30) + '" width="268" height="62" rx="10" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2"/>' +
          '<text x="609" y="' + (ny - 6) + '" font-size="15" font-weight="800" fill="#1C252E">U' + u.id + ' ' + escHtml(u.title) + ' (' + done + '/' + reqs.length + ')</text>' +
          '<text x="609" y="' + (ny + 17) + '" font-size="14" fill="#4E5B68">' + escHtml(u.mmTag) + '</text>' +
        '</g>'
      );
    });

    var center =
      '<g>' +
        '<rect x="352" y="196" width="176" height="78" rx="14" fill="#B45A3C"/>' +
        '<text x="440" y="229" text-anchor="middle" font-size="16.5" font-weight="800" fill="#FFFFFF">沪教四上英语</text>' +
        '<text x="440" y="253" text-anchor="middle" font-size="14" font-weight="700" fill="#FBF0EC">10单元 · 148必默词</text>' +
      '</g>';

    $("mindMapSvgMount").innerHTML =
      '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;min-width:680px;height:auto;display:block">' +
      paths.join("") + center + nodes.join("") +
      '</svg>';

    Array.prototype.slice.call($("mindMapSvgMount").querySelectorAll("[data-mm-uid]")).forEach(function (g) {
      g.addEventListener("click", function () {
        state.selectedUnit = Number(g.getAttribute("data-mm-uid"));
        state.batchScope = "all";
        saveState();
        $("mindMapDialog").close();
        switchPhase("study");
        renderAll();
      });
    });
  }

  function openMindMap() {
    renderMindMapSvg();
    $("mindMapDialog").showModal();
  }

  function renderAll() {
    renderTopProgression();
    renderUnitRail();
    renderConfigControls();
    if (phase === "study") renderStudyView();
    if (phase === "check") renderCheckView();
  }

  // Bind UI Events
  $("openMindMapBtn").addEventListener("click", openMindMap);
  $("closeMindMapBtn").addEventListener("click", function () { $("mindMapDialog").close(); });

  $("openPrintBackupBtn").addEventListener("click", function () { $("printBackupDialog").showModal(); });
  $("closePrintBackupBtn").addEventListener("click", function () { $("printBackupDialog").close(); });
  $("triggerPrintBtn").addEventListener("click", function () {
    $("printBackupDialog").close();
    window.print();
  });

  $("testSoundBtn").addEventListener("click", function () {
    unlockAudioEngine(false);
    var sample = getActivePool()[0] || ALL_ITEMS[0];
    playSoftTone(587.33, 0.14, 0.05);
    var file = state.voiceMode === "en" ? sample.enFile : sample.zhFile;
    var dur = state.voiceMode === "en" ? sample.enDur : sample.zhDur;
    playClipSequence([{ file: file, durSec: dur }], null, null, null, function () {
      showToast("声音正常！当前正在使用真人老师语音（默写每词自动连报 " + clampRepeatCount(state.repeatCount) + " 遍）");
    });
  });

  $("mistakeBookBtn").addEventListener("click", function () {
    var mCnt = Object.keys(state.mistakes).filter(function (k) { return state.mistakes[k]; }).length;
    if (!mCnt) {
      showToast("太棒了！错词本目前是空的，没有积压错词");
      return;
    }
    state.batchScope = "mistakes_all";
    saveState();
    switchPhase("study");
    renderAll();
  });

  $("jumpNextUnitBtn").addEventListener("click", function () {
    state.selectedUnit = findRecommendedUnit();
    state.batchScope = "all";
    saveState();
    switchPhase("study");
    renderAll();
  });

  $("jumpFinalsU9Btn").addEventListener("click", function () {
    state.selectedUnit = 9;
    state.batchScope = "all";
    saveState();
    switchPhase("study");
    renderAll();
  });

  $("jumpFinalsU10Btn").addEventListener("click", function () {
    state.selectedUnit = 10;
    state.batchScope = "all";
    saveState();
    switchPhase("study");
    renderAll();
  });

  $("includeExtraToggle").addEventListener("change", function (e) {
    state.includeExtra = !!e.target.checked;
    saveState();
    renderAll();
  });

  $("shuffleToggle").addEventListener("change", function (e) {
    state.shuffle = !!e.target.checked;
    saveState();
  });

  $("tickToneToggle").addEventListener("change", function (e) {
    state.tickTone = !!e.target.checked;
    saveState();
  });

  $("capMinutesSelect").addEventListener("change", function (e) {
    state.capMinutes = Number(e.target.value);
    saveState();
    renderConfigControls();
  });

  Array.prototype.slice.call($("voiceModeGroup").querySelectorAll("[data-voice]")).forEach(function (b) {
    b.addEventListener("click", function () {
      state.voiceMode = b.getAttribute("data-voice");
      saveState();
      renderConfigControls();
    });
  });

  Array.prototype.slice.call($("repeatGroup").querySelectorAll("[data-rep]")).forEach(function (b) {
    b.addEventListener("click", function () {
      state.repeatCount = clampRepeatCount(b.getAttribute("data-rep"));
      saveState();
      renderConfigControls();
    });
  });

  Array.prototype.slice.call($("pacePresetGroup").querySelectorAll("[data-sec]")).forEach(function (b) {
    b.addEventListener("click", function () {
      state.baseSec = Number(b.getAttribute("data-sec"));
      saveState();
      renderConfigControls();
    });
  });

  $("secMinusBtn").addEventListener("click", function () {
    state.baseSec = Math.max(3, state.baseSec - 1);
    saveState();
    renderConfigControls();
  });

  $("secPlusBtn").addEventListener("click", function () {
    state.baseSec = Math.min(25, state.baseSec + 1);
    saveState();
    renderConfigControls();
  });

  Array.prototype.slice.call($("inputModeGroup").querySelectorAll("[data-imode]")).forEach(function (b) {
    b.addEventListener("click", function () {
      state.inputMode = b.getAttribute("data-imode");
      saveState();
      renderConfigControls();
    });
  });

  Array.prototype.slice.call($("batchScopeGroup").querySelectorAll("[data-scope]")).forEach(function (b) {
    b.addEventListener("click", function () {
      state.batchScope = b.getAttribute("data-scope");
      saveState();
      renderAll();
    });
  });

  $("maskEnBtn").addEventListener("click", function () {
    maskEn = !maskEn;
    renderStudyView();
  });

  $("maskZhBtn").addEventListener("click", function () {
    maskZh = !maskZh;
    renderStudyView();
  });

  $("quickStartDictationBtn").addEventListener("click", function () {
    startDictationWithList(getActivePool());
  });

  $("startFromStudyBtn").addEventListener("click", function () {
    startDictationWithList(getActivePool());
  });

  $("tabStudy").addEventListener("click", function () { switchPhase("study"); renderAll(); });
  $("tabDictate").addEventListener("click", function () {
    if (round && round.index < round.items.length) {
      switchPhase("dictate");
    } else {
      startDictationWithList(getActivePool());
    }
  });
  $("tabCheck").addEventListener("click", function () { switchPhase("check"); renderCheckView(); });

  // Dictation stage buttons
  $("replayWordBtn").addEventListener("click", function () {
    if (!round) return;
    unlockAudioEngine(true);
    var item = round.items[round.index];
    if (!item) return;
    round.paused = false;
    $("pauseResumeBtn").textContent = "⏸ 暂停连报";
    startSpeakingCurrentWord(item, false);
  });

  $("pauseResumeBtn").addEventListener("click", function () {
    if (!round) return;
    unlockAudioEngine(true);
    var rep = clampRepeatCount(state.repeatCount);
    round.paused = !round.paused;
    if (round.paused) {
      stopAllAudio();
      $("liveSpeakStatus").textContent = "已暂停连报 · 点「继续连报」恢复每词 " + rep + " 遍自动推进";
      $("autoFlowText").textContent = "⏸ 已暂停连报：点下方「继续连报」恢复每词 " + rep + " 遍自动推进";
    } else {
      $("autoFlowText").textContent = "🟢 全自动连报中：每词报满 " + rep + " 遍 → 自动跳下一词继续报，全程不用点屏幕";
      var item = round.items[round.index];
      if (item) {
        if (round.subphase === "speaking") {
          startSpeakingCurrentWord(item, false);
        } else {
          round.lastTickMs = performance.now();
        }
      }
    }
    $("pauseResumeBtn").textContent = round.paused ? "▶ 继续连报" : "⏸ 暂停连报";
    updateRingVisual();
  });

  $("prevWordBtn").addEventListener("click", function () {
    if (!round || round.index <= 0) return;
    unlockAudioEngine(true);
    round.paused = false;
    round.index -= 1;
    beginCurrentDictationWord(false);
  });

  $("nextWordNowBtn").addEventListener("click", function () {
    if (!round) return;
    unlockAudioEngine(true);
    round.paused = false;
    if (state.inputMode === "typing") {
      autoRecordTypingAndAdvance();
    } else {
      advanceToNextWord(false);
    }
  });

  $("earlyFinishBtn").addEventListener("click", function () {
    if (!round) return;
    round.earlySubmitted = true;
    round.completedCount = Math.max(1, round.index + 1);
    finishDictationRound();
  });

  $("toggleVisualZhBtn").addEventListener("click", function () {
    state.showVisualZh = !state.showVisualZh;
    saveState();
    if (round && round.items[round.index]) {
      var item = round.items[round.index];
      $("toggleVisualZhBtn").textContent = state.showVisualZh
        ? "静音环境辅助：已开启屏幕中文提示（点此关闭）"
        : "静音环境辅助：屏幕不显中文（纯听老师报音）";
      if (state.showVisualZh && state.voiceMode !== "en") {
        $("visualZhBox").textContent = item.zh;
        $("visualZhBox").hidden = false;
      } else {
        $("visualZhBox").hidden = true;
      }
    }
  });

  // Typing form handlers
  $("typingForm").addEventListener("submit", function (e) {
    e.preventDefault();
    handleTypingSubmit(false);
  });

  $("typingDontKnowBtn").addEventListener("click", function () {
    handleTypingSubmit(true);
  });

  $("typingRetryMaskBtn").addEventListener("click", function () {
    if (!round) return;
    unlockAudioEngine(true);
    round.inRepair = false;
    $("typingRepairBox").hidden = true;
    $("typingForm").hidden = false;
    $("typingInput").value = "";
    $("typingInput").focus();
    var item = round.items[round.index];
    if (item) startSpeakingCurrentWord(item, false);
  });

  $("typingNextAfterRepairBtn").addEventListener("click", function () {
    unlockAudioEngine(true);
    advanceToNextWord(true);
  });

  // Keyboard shortcut in paper mode: Space/Enter advances or replays cleanly
  document.addEventListener("keydown", function (e) {
    if (phase !== "dictate" || !round || state.inputMode !== "paper") return;
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "SELECT")) return;
    if (e.key === "ArrowRight" || e.key === "Enter") {
      e.preventDefault();
      advanceToNextWord();
    } else if (e.key === "r" || e.key === "R") {
      e.preventDefault();
      $("replayWordBtn").click();
    }
  });

  // Export / Import / Reset Progress
  $("exportProgressBtn").addEventListener("click", function () {
    var blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "grade4a-english-dictation-progress.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("进度文件已导出");
  });

  $("importProgressInput").addEventListener("change", function (e) {
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var incoming = JSON.parse(String(reader.result || "{}"));
        if (incoming && incoming.mastered) {
          Object.assign(state.mastered, incoming.mastered);
          if (incoming.mistakes) Object.assign(state.mistakes, incoming.mistakes);
          saveState();
          renderAll();
          showToast("学习进度已合并导入");
        }
      } catch (err) {
        showToast("文件格式不对，请选择导出的 JSON 文件");
      }
    };
    reader.readAsText(file);
  });

  $("resetUnitProgressBtn").addEventListener("click", function () {
    unitItems(state.selectedUnit).forEach(function (it) {
      delete state.mastered[it.id];
      delete state.mistakes[it.id];
    });
    saveState();
    renderAll();
    $("printBackupDialog").close();
    showToast("Unit " + state.selectedUnit + " 的过关记录已重置");
  });

  var _sessionRoundId = "eng-dict-4a-" + Date.now().toString(36);
  var _lastReportedSig = "";
  var _sessionHasActivity = false;

  function reportV2Record(kind) {
    if (!window.V2Records || typeof window.V2Records.enqueue !== "function") return;
    if (!_sessionHasActivity && kind === "leave") return;
    var checked = (round && round.checkedItems && round.checkedItems.length) ? round.checkedItems : [];
    var wrongList = checked.filter(function (it) { return !!(round && round.wrongMap && round.wrongMap[it.id]); });
    var total = checked.length;
    var wrong = wrongList.length;
    var right = Math.max(0, total - wrong);
    var clearedUnits = UNITS.filter(function (u) { return isUnitCleared(u.id); }).length;
    var sig = kind + ":" + state.selectedUnit + ":" + state.batchScope + ":" + total + ":" + right + ":" + wrong + ":" + clearedUnits;
    if (sig === _lastReportedSig) return;
    _lastReportedSig = sig;
    window.V2Records.enqueue({
      app: "english-dictation-4a",
      who: WHO,
      subject: "english",
      mode: IS_TEST ? "test" : "formal",
      roundId: _sessionRoundId + "-u" + state.selectedUnit,
      kind: kind || "round",
      total: total,
      right: right,
      wrong: wrong,
      summary: {
        selectedUnit: state.selectedUnit,
        batchScope: state.batchScope,
        clearedUnits: clearedUnits
      },
      items: checked.map(function (it) {
        return { id: it.id, word: it.en, result: (round && round.wrongMap && round.wrongMap[it.id]) ? "wrong" : "right" };
      })
    });
  }

  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") reportV2Record("leave");
  });
  window.addEventListener("pagehide", function () {
    reportV2Record("leave");
  });

  renderAll();
})();
