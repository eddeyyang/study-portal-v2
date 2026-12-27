/* 原卷精准溯源(日期·卷名·题号·原卷错处) + 按卷抽查单 + 声文同步手动拖拽复习引擎 v4.1 */
(function () {
  "use strict";

  var LEGACY_STORAGE_KEY = "sp_v40_final_sprint_20261227";
  var CLAMPED_DPR = Math.min(window.devicePixelRatio || 1, 2);
  window.__APP_DPR__ = CLAMPED_DPR;

  var _urlParams = (function () {
    try { return new URLSearchParams(window.location.search); }
    catch (err) { void err; /* expected URL fallback */ return null; }
  })();
  var IS_TEST = !!(_urlParams && _urlParams.get("test") === "1");
  function storageKeyFor(w) {
    return "sp2.final-sprint:" + (w === "eddey" ? "eddey" : "kenton") + ":" + (IS_TEST ? "test" : "formal");
  }

  var state = {
    who: "kenton",
    subjIdx: 0,
    stepIdx: 0,
    subTabIdx: 0,
    doneSteps: {},
    qRecords: {},
    paperChecks: {},
    maskedMistakes: {},
    confLocks: {},
    tangles: { kmScale: 3, kcBirdLen: 45, emTons: 10 },
    audioRate: 1.0,
    mmSubj: "math",
    mmNodeId: "",
    binderWho: "kenton"
  };

  function loadSaved(targetWho) {
    var w = targetWho || state.who;
    state.doneSteps = {};
    state.qRecords = {};
    state.paperChecks = {};
    state.confLocks = {};
    try {
      var raw = window.localStorage.getItem(storageKeyFor(w));
      var parsed = raw ? JSON.parse(raw) : null;
      if (!parsed && !IS_TEST) {
        var legacyRaw = window.localStorage.getItem(LEGACY_STORAGE_KEY);
        if (legacyRaw) parsed = JSON.parse(legacyRaw);
      }
      if (parsed && typeof parsed === "object") {
        if (!targetWho && (parsed.who === "kenton" || parsed.who === "eddey")) state.who = parsed.who;
        if (typeof parsed.subjIdx === "number") state.subjIdx = Math.max(0, Math.min(2, parsed.subjIdx));
        if (typeof parsed.stepIdx === "number") state.stepIdx = Math.max(0, parsed.stepIdx);
        if (parsed.doneSteps && typeof parsed.doneSteps === "object") state.doneSteps = parsed.doneSteps;
        if (parsed.qRecords && typeof parsed.qRecords === "object") state.qRecords = parsed.qRecords;
        if (parsed.paperChecks && typeof parsed.paperChecks === "object") state.paperChecks = parsed.paperChecks;
        if (parsed.confLocks && typeof parsed.confLocks === "object") state.confLocks = parsed.confLocks;
      }
    } catch (err) {
      window.__storageReadFallback = String(err && err.message ? err.message : err);
    }
  }

  function saveState() {
    try {
      window.localStorage.setItem(storageKeyFor(state.who), JSON.stringify({
        who: state.who,
        subjIdx: state.subjIdx,
        stepIdx: state.stepIdx,
        doneSteps: state.doneSteps,
        qRecords: state.qRecords,
        paperChecks: state.paperChecks,
        confLocks: state.confLocks
      }));
    } catch (err) {
      window.__storageWriteFallback = String(err && err.message ? err.message : err);
    }
  }

  var _lastReportedSig = "";
  var _sessionRoundId = "fs41-" + Date.now().toString(36);
  function reportV2Record(kind) {
    if (!window.V2Records || typeof window.V2Records.enqueue !== "function") return;
    var subj = getSubject();
    var prefix = state.who + ":" + subj.id + ":q:";
    var items = [];
    var right = 0;
    var wrong = 0;
    Object.keys(state.qRecords || {}).forEach(function (k) {
      if (k.indexOf(prefix) !== 0) return;
      var r = state.qRecords[k];
      if (!r || !r.tries) return;
      var res = r.solved ? (r.tries === 1 ? "right" : "hinted") : "wrong";
      if (r.solved) right += 1; else wrong += 1;
      items.push({ id: k.slice(prefix.length), result: res, tries: r.tries });
    });
    var doneCnt = Object.keys(state.doneSteps || {}).filter(function (k) {
      return k.indexOf(state.who + ":" + subj.id + ":") === 0 && !!state.doneSteps[k];
    }).length;
    if (doneCnt === 0 && items.length === 0) return;
    var sig = [kind, state.who, subj.id, doneCnt, right, wrong].join(":");
    if (sig === _lastReportedSig) return;
    _lastReportedSig = sig;
    window.V2Records.enqueue({
      app: "final-sprint",
      who: state.who,
      subject: subj.id,
      mode: IS_TEST ? "test" : "formal",
      roundId: _sessionRoundId + "-" + state.who + "-" + subj.id,
      kind: kind || "progress",
      total: items.length || doneCnt,
      right: right,
      wrong: wrong,
      summary: { doneSteps: doneCnt, right: right, wrong: wrong },
      items: items
    });
  }

  /* 单实例原位音频播放器（EVO-HOOK-15：点新段自动停旧段，支持声文卡拉OK句级同步与点句跳播） */
  var activeAudio = null;
  var activeClipId = "";
  var rafId = 0;

  window.__QA_AUDIO_STATE__ = function () {
    return {
      paused: activeAudio ? activeAudio.paused : true,
      currentTime: activeAudio ? (activeAudio.currentTime || 0) : 0,
      duration: activeAudio ? (activeAudio.duration || 0) : 0,
      src: activeAudio ? (activeAudio.currentSrc || activeAudio.src || "") : ""
    };
  };

  function stopActiveAudio() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (activeAudio) {
      try {
        activeAudio.pause();
      } catch (err) {
        window.__audioStopNote = String(err);
      }
      activeAudio = null;
      activeClipId = "";
    }
  }

  function resolveAudioSrc(clipId) {
    if (window.EMBEDDED_AUDIO && window.EMBEDDED_AUDIO[clipId]) {
      return window.EMBEDDED_AUDIO[clipId];
    }
    return "../../audio/v2-final-sprint/" + clipId + ".mp3";
  }

  function fmtSec(sec) {
    var s = Math.max(0, Math.floor(sec || 0));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + ":" + (r < 10 ? "0" + r : r);
  }

  function showToast(msg) {
    var t = document.getElementById("spToast");
    if (!t) return;
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(function () {
      t.hidden = true;
    }, 2200);
  }

  function getProfile(whoOverride) {
    var w = whoOverride || state.who;
    return (window.SPRINT_DATA && window.SPRINT_DATA[w]) || window.SPRINT_DATA.kenton;
  }

  function getSubject() {
    var p = getProfile();
    return p.subjects[state.subjIdx] || p.subjects[0];
  }

  function buildStepList(subj, whoOverride) {
    var w = whoOverride || state.who;
    var list = [];
    (subj.labs || []).forEach(function (lab, idx) {
      list.push({ kind: "lab", idx: idx, key: w + ":" + subj.id + ":lab:" + lab.id, label: idx === 0 ? "🖐️ 动手台A" : "🖐️ 动手台B", data: lab });
    });
    (subj.questions || []).forEach(function (q, idx) {
      list.push({ kind: "q", idx: idx, key: w + ":" + subj.id + ":q:" + q.id, label: "真题" + (idx + 1), data: q });
    });
    list.push({ kind: "paper", idx: 0, key: w + ":" + subj.id + ":paper", label: "✏️ 纸笔落本", data: subj });
    return list;
  }

  /* 顶部三颗跨科防复发笔尖钉子条 */
  function renderHabitNailBar(activeHabitId, customRitual) {
    var mount = document.getElementById("habitNailMount");
    if (!mount) return;
    var prof = getProfile();
    var nails = prof.habitNails || [];
    if (!nails.length) {
      mount.innerHTML = "";
      return;
    }
    var activeNail = nails[0];
    nails.forEach(function (n) {
      if (n.id === activeHabitId) activeNail = n;
    });
    var ritualText = customRitual || (activeNail ? activeNail.ritual : "");
    mount.innerHTML =
      '<div class="habit-nail-strip">' +
      '<div class="habit-nail-pills">' +
      nails.map(function (n) {
        var hit = n.id === (activeHabitId || activeNail.id);
        return '<span class="habit-nail-pill ' + (hit ? "is-hit" : "") + '">' + (hit ? "🎯 " : "") + n.tag + '</span>';
      }).join("") +
      '</div>' +
      (ritualText ? '<div class="pen-ritual-line" id="topPenRitual">🎯 当前专治惯性病根（点右上📂按卷抽查单可回翻原卷）</div>' : '') +
      '</div>';
  }

  function bindInlineAudioAndStory(root, lab) {
    var playBtn = root.querySelector("#iaPlayBtn");
    var scrub = root.querySelector("#iaScrub");
    var timeEl = root.querySelector("#iaTime");
    var rateBtn = root.querySelector("#iaRateBtn");
    var sents = Array.prototype.slice.call(root.querySelectorAll(".gs-sent"));
    if (!playBtn || !lab.clipId) return;

    var totalFallback = (lab.storySentences && lab.storySentences.length)
      ? lab.storySentences[lab.storySentences.length - 1].end
      : 32;

    function syncHighlight(curT) {
      sents.forEach(function (el) {
        var st = Number(el.getAttribute("data-start") || 0);
        var ed = Number(el.getAttribute("data-end") || 999);
        el.classList.toggle("is-speaking", curT >= st && curT < ed);
      });
    }

    function ensureAudio() {
      if (activeAudio && activeClipId === lab.clipId) return activeAudio;
      stopActiveAudio();
      var a = new Audio(resolveAudioSrc(lab.clipId));
      a.preload = "auto";
      a.playbackRate = state.audioRate;
      activeAudio = a;
      activeClipId = lab.clipId;

      a.addEventListener("timeupdate", function () {
        var dur = (isFinite(a.duration) && a.duration > 0) ? a.duration : totalFallback;
        if (scrub) scrub.value = String(Math.min(100, (a.currentTime / dur) * 100));
        if (timeEl) timeEl.textContent = fmtSec(a.currentTime) + " / " + fmtSec(dur);
        syncHighlight(a.currentTime);
      });

      a.addEventListener("ended", function () {
        playBtn.textContent = "▶ 重听老师带讲";
        playBtn.classList.remove("is-playing");
        sents.forEach(function (el) { el.classList.remove("is-speaking"); });
        state.doneSteps[state.who + ":" + getSubject().id + ":lab:" + lab.id] = true;
        saveState();
        renderStepRail();
      });
      return a;
    }

    playBtn.addEventListener("click", function () {
      var a = ensureAudio();
      if (a.paused) {
        var p = a.play();
        if (p && typeof p.catch === "function") {
          p.catch(function (err) {
            showToast("请再点一次播放按钮解锁音频（" + (err && err.name ? err.name : "audio") + "）");
          });
        }
        playBtn.textContent = "⏸ 暂停讲解";
        playBtn.classList.add("is-playing");
      } else {
        a.pause();
        playBtn.textContent = "▶ 继续听讲";
        playBtn.classList.remove("is-playing");
      }
    });

    if (scrub) {
      scrub.addEventListener("input", function () {
        var a = ensureAudio();
        var dur = (isFinite(a.duration) && a.duration > 0) ? a.duration : totalFallback;
        a.currentTime = (Number(scrub.value) / 100) * dur;
        syncHighlight(a.currentTime);
      });
    }

    if (rateBtn) {
      rateBtn.textContent = state.audioRate < 0.95 ? "0.88x 慢听" : "1.0x 原速";
      rateBtn.addEventListener("click", function () {
        state.audioRate = state.audioRate < 0.95 ? 1.0 : 0.88;
        rateBtn.textContent = state.audioRate < 0.95 ? "0.88x 慢听" : "1.0x 原速";
        if (activeAudio) activeAudio.playbackRate = state.audioRate;
      });
    }

    sents.forEach(function (el) {
      el.addEventListener("click", function (ev) {
        if (ev.target && ev.target.closest && ev.target.closest(".tangle-num")) return;
        var st = Number(el.getAttribute("data-start") || 0);
        var a = ensureAudio();
        a.currentTime = st;
        syncHighlight(st);
        var p = a.play();
        if (p && typeof p.catch === "function") {
          p.catch(function (err) { window.__seekPlayNote = String(err); });
        }
        playBtn.textContent = "⏸ 暂停讲解";
        playBtn.classList.add("is-playing");
      });
    });
  }

  /* 句中可左右拖动数字 Tangle 控制器 + 子题原卷出处 1:1 双向同步钩子 */
  function createTangleApi(root, extraOpts) {
    extraOpts = extraOpts || {};
    var listeners = {};
    function setVal(name, val, silent) {
      state.tangles[name] = val;
      Array.prototype.slice.call(root.querySelectorAll('[data-tangle="' + name + '"]')).forEach(function (el) {
        el.textContent = String(val);
      });
      if (!silent && listeners[name]) {
        listeners[name].forEach(function (fn) { fn(val); });
      }
    }

    Array.prototype.slice.call(root.querySelectorAll(".tangle-num")).forEach(function (el) {
      var name = el.getAttribute("data-tangle");
      var min = Number(el.getAttribute("data-min") || 1);
      var max = Number(el.getAttribute("data-max") || 10);
      var step = Number(el.getAttribute("data-step") || 1);
      if (typeof state.tangles[name] === "number") {
        el.textContent = String(state.tangles[name]);
      }

      el.addEventListener("pointerdown", function (e) {
        e.preventDefault();
        e.stopPropagation();
        var startX = e.clientX;
        var startVal = typeof state.tangles[name] === "number" ? state.tangles[name] : Number(el.textContent || min);
        var dragged = false;
        try { el.setPointerCapture(e.pointerId); } catch (err) { window.__tErr = String(err); }

        function mv(ev) {
          var dx = ev.clientX - startX;
          if (Math.abs(dx) > 4) dragged = true;
          var steps = Math.round(dx / 11);
          var nv = Math.max(min, Math.min(max, startVal + steps * step));
          if (nv !== state.tangles[name]) {
            setVal(name, nv, false);
          }
        }
        function up() {
          el.removeEventListener("pointermove", mv);
          el.removeEventListener("pointerup", up);
          el.removeEventListener("pointercancel", up);
          if (!dragged) {
            var next = startVal + step > max ? min : startVal + step;
            setVal(name, next, false);
          }
        }
        el.addEventListener("pointermove", mv);
        el.addEventListener("pointerup", up);
        el.addEventListener("pointercancel", up);
      });
    });

    return {
      initialSubTab: extraOpts.initialSubTab || 0,
      onSubTab: extraOpts.onSubTab || null,
      registerTabSetter: extraOpts.registerTabSetter || null,
      getTangle: function (name, defVal) {
        return typeof state.tangles[name] === "number" ? state.tangles[name] : defVal;
      },
      setTangle: function (name, val) {
        setVal(name, val, false);
      },
      onTangle: function (name, fn) {
        listeners[name] = listeners[name] || [];
        listeners[name].push(fn);
      }
    };
  }

  function renderTopBar() {
    document.body.setAttribute("data-who", state.who);
    Array.prototype.slice.call(document.querySelectorAll(".who-btn")).forEach(function (btn) {
      var on = btn.getAttribute("data-who-btn") === state.who;
      btn.classList.toggle("active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });

    var subjBox = document.getElementById("subjPills");
    if (!subjBox) return;
    var prof = getProfile();
    subjBox.innerHTML = prof.subjects.map(function (s, idx) {
      var steps = buildStepList(s);
      var doneCnt = steps.filter(function (st) { return !!state.doneSteps[st.key]; }).length;
      return '<button type="button" class="subj-pill ' + (idx === state.subjIdx ? "is-active" : "") + '" data-subj-idx="' + idx + '">' +
        '<span>' + s.navTitle + '</span><span class="tnum">(' + doneCnt + '/' + steps.length + ')</span></button>';
    }).join("");

    Array.prototype.slice.call(subjBox.querySelectorAll("[data-subj-idx]")).forEach(function (b) {
      b.addEventListener("click", function () {
        stopActiveAudio();
        state.subjIdx = Number(b.getAttribute("data-subj-idx"));
        state.stepIdx = 0;
        state.subTabIdx = 0;
        saveState();
        renderAll();
      });
    });
  }

  function renderStepRail() {
    var rail = document.getElementById("stepRail");
    if (!rail) return;
    var subj = getSubject();
    var steps = buildStepList(subj);
    if (state.stepIdx >= steps.length) state.stepIdx = 0;

    rail.innerHTML = steps.map(function (st, idx) {
      var cls = "step-dot";
      if (idx === state.stepIdx) cls += " is-current";
      if (state.doneSteps[st.key]) cls += " is-done";
      return '<button type="button" class="' + cls + '" data-step-idx="' + idx + '">' +
        (state.doneSteps[st.key] ? "✓ " : "") + st.label + '</button>';
    }).join("");

    Array.prototype.slice.call(rail.querySelectorAll("[data-step-idx]")).forEach(function (b) {
      b.addEventListener("click", function () {
        stopActiveAudio();
        state.stepIdx = Number(b.getAttribute("data-step-idx"));
        state.subTabIdx = 0;
        saveState();
        renderStage();
        renderStepRail();
      });
    });
  }

  function goNextStep() {
    stopActiveAudio();
    var subj = getSubject();
    var steps = buildStepList(subj);
    state.subTabIdx = 0;
    if (state.stepIdx + 1 < steps.length) {
      state.stepIdx += 1;
      saveState();
      renderAll();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (state.subjIdx + 1 < getProfile().subjects.length) {
      state.subjIdx += 1;
      state.stepIdx = 0;
      saveState();
      renderAll();
      showToast("本学科通关，已进入下一科真原题！");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      showToast("🎉 周日上午语数英真原题闯关与纸笔清单全部完成！");
    }
  }

  function renderFooterAnchor(mm, noteLine, nextLabel) {
    return (
      '<div class="anchor-footer">' +
      '<div class="anchor-meta">' +
      (mm ? '<button type="button" class="mm-chip" data-open-mm="' + mm.subject + '" data-mm-node="' + mm.nodeId + '">🗺️ 脑图位置：' + mm.label + '</button>' : '') +
      (noteLine ? '<span class="short-note-pill">📝 本子短记：' + noteLine + '</span>' : '') +
      '</div>' +
      '<button type="button" class="primary-next-btn" id="stageNextBtn">' + nextLabel + '</button>' +
      '</div>'
    );
  }

  function bindFooterEvents(root, stepKey) {
    Array.prototype.slice.call(root.querySelectorAll("[data-open-mm]")).forEach(function (btn) {
      btn.addEventListener("click", function () {
        openMindMap(btn.getAttribute("data-open-mm"), btn.getAttribute("data-mm-node"));
      });
    });
    var nxt = root.querySelector("#stageNextBtn");
    if (nxt) {
      nxt.addEventListener("click", function () {
        if (stepKey) {
          state.doneSteps[stepKey] = true;
          saveState();
          reportV2Record("step-complete");
        }
        goNextStep();
      });
    }
  }

  function shortSubPillLabel(sp, idx) {
    if (sp.shortTag) return sp.shortTag;
    var mDate = (sp.paperSource || "").match(/\d{4}-\d{2}(?:-\d{2})?/);
    var dStr = mDate ? mDate[0].slice(5) : "";
    var mBook = (sp.paperSource || "").match(/《([^》]+)》|【([^】]+)】/);
    var bStr = mBook ? (mBook[1] || mBook[2] || "").split("·")[0] : "原卷";
    var mQ = (sp.paperSource || "").match(/(?:第\([^)]+\)题|第\d+题|[一二三四五六七八九十]+[-、][^\s（(]{1,8}|[IVX]+\.\d+)/);
    var qStr = mQ ? mQ[0] : "";
    return "原题" + (idx + 1) + " · " + (dStr ? dStr + " " : "") + bStr + (qStr ? " " + qStr : "");
  }

  function renderStage() {
    var main = document.getElementById("stageMount");
    if (!main) return;
    var subj = getSubject();
    var steps = buildStepList(subj);
    var cur = steps[state.stepIdx] || steps[0];

    if (cur.kind === "lab") {
      var lab = cur.data;
      var specs = (lab.subSpecs && lab.subSpecs.length) ? lab.subSpecs : null;
      var curSub = specs ? Math.max(0, Math.min(specs.length - 1, state.subTabIdx || 0)) : 0;
      var activeSpec = specs ? specs[curSub] : lab;

      renderHabitNailBar(lab.habitId, activeSpec.penRitual || lab.penRitual || "");

      var storyHtml = (lab.storySentences || []).map(function (s) {
        return '<span class="gs-sent" data-start="' + s.start + '" data-end="' + s.end + '">' + s.html + '</span> ';
      }).join("");

      var subBarHtml = specs ? (
        '<div class="rs-subspec-bar">' +
        '<span class="rs-subspec-label">📌 逐题核对原卷定位（共' + specs.length + '题）：</span>' +
        specs.map(function (sp, idx) {
          return '<button type="button" class="rs-subspec-pill ' + (idx === curSub ? "is-on" : "") + '" data-banner-sub="' + idx + '">' +
            shortSubPillLabel(sp, idx) + '</button>';
        }).join("") +
        '</div>'
      ) : "";

      main.innerHTML =
        '<div class="stage-top-head">' +
        '<h1 class="essence-title">' + lab.headline + '</h1>' +
        '<span class="drag-hint-pill">' + (lab.dragBadge || "👆 亲手拖动图形或磁贴") + '</span>' +
        '</div>' +
        '<div class="real-stem-banner" id="labProvenanceBanner">' +
        subBarHtml +
        '<div class="rs-meta-row">' +
        '<span class="rs-source-badge" id="labSourceBadge">📄 原卷出处：' + activeSpec.paperSource + '</span>' +
        '<span class="rs-mistake-badge" id="labMistakeBadge">⚠️ 原卷错处：' + activeSpec.origMistake + '</span>' +
        '</div>' +
        '<div class="rs-verbatim-text" id="labVerbatimText">' + (activeSpec.realStem || lab.realStem) + '</div>' +
        ((activeSpec.penRitual || lab.penRitual) ? '<div class="rs-ritual-row"><span id="labRitualText">✍️ 考场3秒防错动作：' + (activeSpec.penRitual || lab.penRitual) + '</span></div>' : '') +
        '</div>' +
        '<div class="audio-story-dock">' +
        '<div class="inline-audio-strip">' +
        '<button type="button" class="ia-play-btn" id="iaPlayBtn" data-audio-test="1">▶ 听老师带讲这段真原题</button>' +
        '<input type="range" class="ia-scrub" id="iaScrub" min="0" max="100" value="0" aria-label="本段语音进度"/>' +
        '<span class="ia-time tnum" id="iaTime">0:00</span>' +
        '<button type="button" class="ia-rate-btn" id="iaRateBtn">1.0x 原速</button>' +
        '</div>' +
        '<div class="guided-story">' + storyHtml + '</div>' +
        '</div>' +
        '<div class="playground-card"><div id="labCanvasMount"></div>' +
        renderFooterAnchor(lab.mm, lab.noteLine, "动手看懂了，去下一关 →") +
        '</div>';

      var stageTabSetter = null;
      function applySubSpecToBanner(idx) {
        if (!specs || !specs[idx]) return;
        state.subTabIdx = idx;
        var sp = specs[idx];
        var srcEl = main.querySelector("#labSourceBadge");
        var errEl = main.querySelector("#labMistakeBadge");
        var stmEl = main.querySelector("#labVerbatimText");
        var ritEl = main.querySelector("#labRitualText");
        if (srcEl) srcEl.innerHTML = "📄 原卷出处：" + sp.paperSource;
        if (errEl) errEl.innerHTML = "⚠️ 原卷错处：" + sp.origMistake;
        if (stmEl) stmEl.innerHTML = sp.realStem || lab.realStem;
        if (ritEl && (sp.penRitual || lab.penRitual)) {
          ritEl.textContent = "✍️ 考场3秒防错动作：" + (sp.penRitual || lab.penRitual);
        }
        Array.prototype.slice.call(main.querySelectorAll("[data-banner-sub]")).forEach(function (b) {
          b.classList.toggle("is-on", Number(b.getAttribute("data-banner-sub")) === idx);
        });
        renderHabitNailBar(lab.habitId, sp.penRitual || lab.penRitual || "");
      }

      bindInlineAudioAndStory(main, lab);
      var tangleApi = createTangleApi(main, {
        initialSubTab: curSub,
        onSubTab: function (idx) {
          applySubSpecToBanner(idx);
        },
        registerTabSetter: function (fn) {
          stageTabSetter = fn;
        }
      });
      window.renderLabPlayground(lab.id, main.querySelector("#labCanvasMount"), tangleApi);

      Array.prototype.slice.call(main.querySelectorAll("[data-banner-sub]")).forEach(function (btn) {
        btn.addEventListener("click", function () {
          var nextIdx = Number(btn.getAttribute("data-banner-sub"));
          applySubSpecToBanner(nextIdx);
          if (typeof stageTabSetter === "function") {
            stageTabSetter(nextIdx);
          }
        });
      });

      bindFooterEvents(main, cur.key);
      return;
    }

    if (cur.kind === "q") {
      var q = cur.data;
      var rec = state.qRecords[cur.key] || { tries: 0, solved: false, lastChoice: null, lastText: "" };
      var showFull = rec.solved || rec.tries >= 2;
      var showNudge = !rec.solved && rec.tries === 1;
      var isMasked = !!state.maskedMistakes[cur.key] && !showFull;
      var isLocked = !!state.confLocks[cur.key];
      var figSvg = q.figureId ? window.renderDrillFigure(q.figureId) : "";

      renderHabitNailBar(q.habitId, q.penRitual || "");

      var controlHtml = "";
      if (q.type === "input") {
        controlHtml =
          '<div class="input-row">' +
          '<input type="text" class="ans-input" id="drillInput" value="' + (rec.lastText || "").replace(/"/g, "&quot;") + '" placeholder="' + (q.placeholder || "输入答案") + '" autocomplete="off"/>' +
          '<button type="button" class="ans-btn" id="drillSubmitBtn">核对原题答案</button>' +
          '</div>';
      } else {
        controlHtml =
          '<div class="opt-grid">' +
          (q.options || []).map(function (opt, idx) {
            var cls = "opt-btn";
            if (showFull && idx === q.answer) cls += " is-correct";
            else if (rec.lastChoice === idx && idx !== q.answer) cls += " is-wrong";
            return '<button type="button" class="' + cls + '" data-opt-idx="' + idx + '">' + opt + '</button>';
          }).join("") +
          '</div>';
      }

      var confBarHtml = (state.who === "eddey" || (q.origMistake && q.origMistake.indexOf("改错") >= 0)) ? (
        '<div class="confidence-lock-bar">' +
        '<span class="conf-lock-tip">🛡️ 防橡皮擦改锁：先圈句中铁证词，没找到相反证据绝不把第一反应划掉！</span>' +
        '<button type="button" class="conf-lock-btn ' + (isLocked ? "is-locked" : "") + '" id="confLockBtn">' +
        (isLocked ? "🟢 已扣死第一反应笃定锁" : "🔒 点此扣上第一反应笃定锁") + '</button>' +
        '</div>'
      ) : "";

      main.innerHTML =
        '<div class="stage-top-head">' +
        '<h1 class="essence-title">真原题过关闯关 · 第 ' + (cur.idx + 1) + ' / ' + subj.questions.length + ' 题</h1>' +
        '<span class="drag-hint-pill">原卷日期·题号·旧错直查 ｜ 第1次选错给半步线索</span>' +
        '</div>' +
        '<div class="drill-card">' +
        '<div class="real-stem-banner" style="margin-bottom:14px">' +
        '<div class="rs-meta-row">' +
        '<span class="rs-source-badge">📄 原卷出处：' + q.paperSource + '</span>' +
        '<span class="rs-mistake-badge ' + (isMasked ? "is-masked" : "") + '">' +
        (isMasked ? "🙈 已临时遮住上次错写（独立做完自动揭晓）" : ("⚠️ 原卷错处：" + q.origMistake)) + '</span>' +
        (!showFull ? '<button type="button" class="mask-mistake-btn" id="toggleMaskMistakeBtn">' + (isMasked ? "👁️ 显示原卷错处" : "🙈 遮住旧错重做") + '</button>' : '') +
        '</div>' +
        '<div class="rs-verbatim-text">' + q.stem + '</div>' +
        '</div>' +
        (figSvg ? '<div class="q-figure-box">' + figSvg + '</div>' : '') +
        confBarHtml +
        controlHtml +
        (showNudge ? '<div class="nudge-strip">💡 差半步就对啦，顺着这个线索再试一次：' + q.hint + '</div>' : '') +
        (showFull ? (
          '<div class="step-solution-box">' +
          '<div class="ss-head">' + (rec.solved ? "✓ 原题过关通过！一步一行算理与依据：" : "📌 一步一行把原题彻底看透：") + '</div>' +
          (q.steps || []).map(function (line) { return '<div class="ss-line">' + line + '</div>'; }).join("") +
          (q.transferCheck ? '<div class="mini-transfer-box">' + q.transferCheck + '</div>' : '') +
          '</div>'
        ) : '') +
        renderFooterAnchor(q.mm, showFull ? q.noteLine : "答出后解锁15字本子短句", showFull ? "下一题 →" : "跳过看下一题 →") +
        '</div>';

      var maskBtn = main.querySelector("#toggleMaskMistakeBtn");
      if (maskBtn) {
        maskBtn.addEventListener("click", function () {
          state.maskedMistakes[cur.key] = !state.maskedMistakes[cur.key];
          renderStage();
        });
      }

      var lockBtn = main.querySelector("#confLockBtn");
      if (lockBtn) {
        lockBtn.addEventListener("click", function () {
          state.confLocks[cur.key] = !state.confLocks[cur.key];
          saveState();
          renderStage();
        });
      }

      if (q.type === "input") {
        var inp = main.querySelector("#drillInput");
        var subBtn = main.querySelector("#drillSubmitBtn");
        function checkInputAns() {
          var val = String((inp && inp.value) || "").trim();
          if (!val) {
            showToast("请先输入你的答案再核对哦！");
            return;
          }
          var norm = val.toLowerCase().replace(/\s+/g, "");
          var ok = (q.accepted || []).some(function (a) {
            return String(a).toLowerCase().replace(/\s+/g, "") === norm;
          });
          rec.lastText = val;
          rec.tries = (rec.tries || 0) + 1;
          if (ok) {
            rec.solved = true;
            state.doneSteps[cur.key] = true;
          } else if (rec.tries >= 2) {
            state.doneSteps[cur.key] = true;
          }
          state.qRecords[cur.key] = rec;
          saveState();
          reportV2Record("drill-input");
          renderTopBar();
          renderStepRail();
          renderStage();
        }
        if (subBtn) subBtn.addEventListener("click", checkInputAns);
        if (inp) {
          inp.addEventListener("keydown", function (ev) {
            if (ev.key === "Enter") checkInputAns();
          });
        }
      } else {
        Array.prototype.slice.call(main.querySelectorAll("[data-opt-idx]")).forEach(function (btn) {
          btn.addEventListener("click", function () {
            var idx = Number(btn.getAttribute("data-opt-idx"));
            rec.lastChoice = idx;
            rec.tries = (rec.tries || 0) + 1;
            if (idx === q.answer) {
              rec.solved = true;
              state.doneSteps[cur.key] = true;
            } else if (rec.tries >= 2) {
              state.doneSteps[cur.key] = true;
            }
            state.qRecords[cur.key] = rec;
            saveState();
            reportV2Record("drill-choice");
            renderTopBar();
            renderStepRail();
            renderStage();
          });
        });
      }

      bindFooterEvents(main, showFull ? cur.key : "");
      return;
    }

    /* 纸笔练习册落本 + 1分钟合书当小老师 */
    renderHabitNailBar("", "落到纸面上：算完题尾核对问法，零涂改一次写清");
    var pTasks = subj.paperTasks || [];
    main.innerHTML =
      '<div class="stage-top-head">' +
      '<h1 class="essence-title">' + subj.navTitle + ' · 翻开练习册动笔落本（10分钟封箱）</h1>' +
      '<span class="drag-hint-pill">屏幕看懂不算完，落到纸上不涂改才算真拿分</span>' +
      '</div>' +
      '<div class="paper-stage">' +
      pTasks.map(function (pt) {
        var ck = !!state.paperChecks[pt.id];
        return '<label class="paper-item">' +
          '<input type="checkbox" data-paper-id="' + pt.id + '" ' + (ck ? "checked" : "") + '/>' +
          '<div><div style="font-weight:800;color:var(--accent)">📘 ' + pt.book + '</div>' +
          '<div style="margin-top:3px">' + pt.task + '</div></div></label>';
      }).join("") +
      '<div class="oral-box">' + (subj.oralPrompt || "") + '</div>' +
      renderFooterAnchor(null, "做完勾上对勾，合上书讲1分钟当小老师", state.subjIdx < 2 ? "本学科封箱，进入下一科 →" : "全部完成，棒极了！") +
      '</div>';

    Array.prototype.slice.call(main.querySelectorAll("[data-paper-id]")).forEach(function (cb) {
      cb.addEventListener("change", function () {
        state.paperChecks[cb.getAttribute("data-paper-id")] = cb.checked;
        var allChecked = pTasks.every(function (pt) { return !!state.paperChecks[pt.id]; });
        if (allChecked) state.doneSteps[cur.key] = true;
        saveState();
        renderTopBar();
        renderStepRail();
      });
    });
    bindFooterEvents(main, cur.key);
  }

  /* =========================================================================
     📂 按实体卷夹抽查总单（按日期 + 实体卷名分组，精准翻卷找错 + 一键跳到该子题）
     ========================================================================= */
  function parseSheetKey(paperSource, subjTitle) {
    var src = String(paperSource || "");
    var dMatch = src.match(/\d{4}-\d{2}(?:-\d{2})?/);
    var dateStr = dMatch ? dMatch[0] : "2026-12";
    var bMatch = src.match(/《([^》]+)》|【([^】]+)】/);
    var sheetName = bMatch ? (bMatch[1] || bMatch[2]) : src.slice(0, 22);
    sheetName = sheetName.split("·")[0].trim();
    return {
      groupKey: dateStr + "｜" + sheetName,
      dateStr: dateStr,
      sheetTitle: dateStr + " · " + subjTitle.replace(/^[①②③]\s*/, "") + "《" + sheetName + "》"
    };
  }

  function detectAlertFlag(mistakeStr, sourceStr) {
    var combined = String(mistakeStr || "") + " " + String(sourceStr || "");
    if (combined.indexOf("漏批") >= 0 || combined.indexOf("漏抓") >= 0) return "🚨 老师漏批";
    if (combined.indexOf("二次复发") >= 0 || combined.indexOf("连错") >= 0 || combined.indexOf("两次") >= 0 || combined.indexOf("二次错") >= 0) return "🔁 二次复发";
    if (combined.indexOf("留空") >= 0) return "⬜ 原卷留空";
    if (combined.indexOf("改错") >= 0 || combined.indexOf("划掉") >= 0) return "✏️ 写对擦改错";
    return "";
  }

  function stripHtml(s) {
    return String(s || "").replace(/<[^>]+>/g, "").trim();
  }

  function buildBinderGroups(who) {
    var prof = getProfile(who);
    var groupsMap = {};
    var groupsList = [];
    var totalEntries = 0;
    var alertCount = 0;

    function addEntry(entry) {
      totalEntries += 1;
      if (entry.alertFlag) alertCount += 1;
      if (!groupsMap[entry.groupKey]) {
        groupsMap[entry.groupKey] = {
          groupKey: entry.groupKey,
          dateStr: entry.dateStr,
          sheetTitle: entry.sheetTitle,
          items: []
        };
        groupsList.push(groupsMap[entry.groupKey]);
      }
      groupsMap[entry.groupKey].items.push(entry);
    }

    (prof.subjects || []).forEach(function (subj, sIdx) {
      var steps = buildStepList(subj, who);
      steps.forEach(function (st, stIdx) {
        if (st.kind === "lab") {
          var lab = st.data;
          var specs = (lab.subSpecs && lab.subSpecs.length) ? lab.subSpecs : [
            { paperSource: lab.paperSource, origMistake: lab.origMistake, realStem: lab.realStem }
          ];
          specs.forEach(function (sp, subIdx) {
            var meta = parseSheetKey(sp.paperSource, subj.navTitle);
            var flag = detectAlertFlag(sp.origMistake, sp.paperSource);
            addEntry({
              groupKey: meta.groupKey,
              dateStr: meta.dateStr,
              sheetTitle: meta.sheetTitle,
              locator: sp.paperSource,
              stemSnippet: stripHtml(sp.realStem).slice(0, 56),
              mistake: sp.origMistake,
              alertFlag: flag,
              done: !!state.doneSteps[st.key],
              kindTag: "🖐️ 动手台子题" + (subIdx + 1),
              subjIdx: sIdx,
              stepIdx: stIdx,
              subTabIdx: subIdx
            });
          });
        } else if (st.kind === "q") {
          var q = st.data;
          var metaQ = parseSheetKey(q.paperSource, subj.navTitle);
          var flagQ = detectAlertFlag(q.origMistake, q.paperSource);
          addEntry({
            groupKey: metaQ.groupKey,
            dateStr: metaQ.dateStr,
            sheetTitle: metaQ.sheetTitle,
            locator: q.paperSource,
            stemSnippet: stripHtml(q.stem).slice(0, 56),
            mistake: q.origMistake,
            alertFlag: flagQ,
            done: !!state.doneSteps[st.key],
            kindTag: "🎯 真题闯关" + (st.idx + 1),
            subjIdx: sIdx,
            stepIdx: stIdx,
            subTabIdx: 0
          });
        }
      });
    });

    groupsList.sort(function (a, b) {
      return a.dateStr < b.dateStr ? -1 : (a.dateStr > b.dateStr ? 1 : 0);
    });

    return {
      whoLabel: prof.label,
      groups: groupsList,
      totalSheets: groupsList.length,
      totalEntries: totalEntries,
      alertCount: alertCount
    };
  }

  function openBinderDialog(whoOverride) {
    var dlg = document.getElementById("binderDialog");
    if (!dlg) return;
    state.binderWho = whoOverride || state.who;
    drawBinderDialog();
    if (!dlg.open) {
      if (typeof dlg.showModal === "function") dlg.showModal();
      else dlg.setAttribute("open", "open");
    }
  }

  function drawBinderDialog() {
    var tabsEl = document.getElementById("binderWhoTabs");
    var sumEl = document.getElementById("binderSummaryBar");
    var bodyEl = document.getElementById("binderBody");
    var titleEl = document.getElementById("binderTitle");
    if (!bodyEl) return;

    var bundle = buildBinderGroups(state.binderWho);
    if (titleEl) {
      titleEl.textContent = "📂 " + bundle.whoLabel + " · 按实体卷夹抽查总单（回翻试卷核对原错处）";
    }

    if (tabsEl) {
      tabsEl.innerHTML = [
        { k: "kenton", label: "哥哥 · 五上实体卷夹" },
        { k: "eddey", label: "弟弟 · 四上实体卷夹" }
      ].map(function (it) {
        return '<button type="button" class="mm-tab ' + (it.k === state.binderWho ? "is-on" : "") + '" data-binder-who="' + it.k + '">' + it.label + '</button>';
      }).join("");

      Array.prototype.slice.call(tabsEl.querySelectorAll("[data-binder-who]")).forEach(function (b) {
        b.addEventListener("click", function () {
          state.binderWho = b.getAttribute("data-binder-who");
          drawBinderDialog();
        });
      });
    }

    if (sumEl) {
      sumEl.innerHTML =
        '<span>📚 共定位 <b>' + bundle.totalSheets + '</b> 份实体试卷/练习册 · <b>' + bundle.totalEntries + '</b> 处真原题错点</span>' +
        '<span style="color:#B63B1B">🚨 含老师漏批 / 二次复发 / 留空 / 写对改错重点盯防：<b>' + bundle.alertCount + '</b> 处</span>';
    }

    bodyEl.innerHTML = bundle.groups.map(function (grp) {
      var rowsHtml = grp.items.map(function (it) {
        return '<tr>' +
          '<td><div style="font-weight:800;color:#18588E">' + it.locator + '</div>' +
          '<div style="color:#5C574F;margin-top:2px">' + it.stemSnippet + (it.stemSnippet.length >= 56 ? "…" : "") + '</div></td>' +
          '<td>' + (it.alertFlag ? '<span class="b-flag is-alert">' + it.alertFlag + '</span>' : '') +
          '<span>' + it.mistake + '</span></td>' +
          '<td><span class="b-flag ' + (it.done ? "is-done" : "is-todo") + '">' + (it.done ? "✓ 已复习" : it.kindTag) + '</span></td>' +
          '<td><button type="button" class="binder-jump-btn" data-bjump-who="' + state.binderWho + '" data-bjump-subj="' + it.subjIdx + '" data-bjump-step="' + it.stepIdx + '" data-bjump-sub="' + it.subTabIdx + '">↗ 直达该题</button></td>' +
          '</tr>';
      }).join("");

      return '<div class="binder-sheet-card">' +
        '<div class="binder-sheet-head">' +
        '<span class="binder-sheet-title">📄 ' + grp.sheetTitle + '</span>' +
        '<span class="binder-sheet-count">本卷共 ' + grp.items.length + ' 处</span>' +
        '</div>' +
        '<table class="binder-table">' +
        '<thead><tr><th style="width:36%">原卷精确题号与原题</th><th style="width:38%">当时原卷怎么错（含漏批/复发）</th><th style="width:14%">复习状态</th><th style="width:12%">操作</th></tr></thead>' +
        '<tbody>' + rowsHtml + '</tbody>' +
        '</table>' +
        '</div>';
    }).join("");

    Array.prototype.slice.call(bodyEl.querySelectorAll("[data-bjump-who]")).forEach(function (btn) {
      btn.addEventListener("click", function () {
        stopActiveAudio();
        state.who = btn.getAttribute("data-bjump-who");
        state.subjIdx = Number(btn.getAttribute("data-bjump-subj"));
        state.stepIdx = Number(btn.getAttribute("data-bjump-step"));
        state.subTabIdx = Number(btn.getAttribute("data-bjump-sub") || 0);
        saveState();
        var dlg = document.getElementById("binderDialog");
        if (dlg && typeof dlg.close === "function") dlg.close();
        renderAll();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });
  }

  /* 全册 U1-U6 可点看三态知识脑图弹窗 */
  function openMindMap(subjKey, focusNodeId) {
    var dlg = document.getElementById("mmDialog");
    if (!dlg || !window.SPRINT_MINDMAP) return;
    state.mmSubj = subjKey || getSubject().id || "math";
    state.mmNodeId = focusNodeId || "";
    drawMindMapInsideDialog();
    if (!dlg.open) {
      if (typeof dlg.showModal === "function") dlg.showModal();
      else dlg.setAttribute("open", "open");
    }
  }

  function drawMindMapInsideDialog() {
    var whoMap = window.SPRINT_MINDMAP[state.who];
    if (!whoMap) return;
    var subjTree = whoMap.subjects[state.mmSubj] || whoMap.subjects.math;
    var tabsBox = document.getElementById("mmTabs");
    var svgBox = document.getElementById("mmSvgBox");
    var detailBox = document.getElementById("mmDetail");
    var titleEl = document.getElementById("mmTitle");
    if (titleEl) titleEl.textContent = getProfile().label + " · 全册考纲与真题过关脑图";

    if (tabsBox) {
      tabsBox.innerHTML = ["math", "chinese", "english"].map(function (sk) {
        var label = whoMap.subjects[sk].label;
        return '<button type="button" class="mm-tab ' + (sk === state.mmSubj ? "is-on" : "") + '" data-mm-tab="' + sk + '">' + label + '</button>';
      }).join("");
      Array.prototype.slice.call(tabsBox.querySelectorAll("[data-mm-tab]")).forEach(function (b) {
        b.addEventListener("click", function () {
          state.mmSubj = b.getAttribute("data-mm-tab");
          state.mmNodeId = "";
          drawMindMapInsideDialog();
        });
      });
    }

    var leavesFlat = [];
    subjTree.branches.forEach(function (br) {
      br.leaves.forEach(function (lf) {
        leavesFlat.push({ branchLabel: br.label, leaf: lf });
      });
    });

    var activeLeaf = leavesFlat[0] ? leavesFlat[0].leaf : null;
    leavesFlat.forEach(function (item) {
      if (item.leaf.id === state.mmNodeId) activeLeaf = item.leaf;
    });
    if (activeLeaf && !state.mmNodeId) state.mmNodeId = activeLeaf.id;

    var rowH = 44;
    var svgH = Math.max(240, leavesFlat.length * rowH + 36);
    var nodesSvg = "";
    var yCursor = 24;

    subjTree.branches.forEach(function (br) {
      var brStart = yCursor;
      var brMid = brStart + ((br.leaves.length - 1) * rowH) / 2 + 14;
      nodesSvg += '<path d="M 132 ' + (svgH / 2) + ' C 165 ' + (svgH / 2) + ', 165 ' + brMid + ', 195 ' + brMid + '" fill="none" stroke="rgba(28,37,46,0.22)" stroke-width="2"/>';
      nodesSvg += '<rect x="195" y="' + (brMid - 17) + '" width="225" height="34" rx="8" fill="#F3EEE5" stroke="rgba(28,37,46,0.25)"/>';
      nodesSvg += '<text x="207" y="' + (brMid + 5) + '" font-size="14.5" font-weight="700" fill="#1C252E">' + br.label.slice(0, 15) + '</text>';

      br.leaves.forEach(function (lf) {
        var ly = yCursor + 14;
        var isSel = activeLeaf && activeLeaf.id === lf.id;
        var badgeBg = lf.status === "done" ? "#E6F4EE" : lf.status === "today" ? "#FCEEE9" : "#E7F1FA";
        var badgeFg = lf.status === "done" ? "#1E6B52" : lf.status === "today" ? "#D94E28" : "#18588E";
        var tag = lf.status === "done" ? "已稳" : lf.status === "today" ? "今日真题" : "后续排期";
        nodesSvg += '<path d="M 420 ' + brMid + ' C 448 ' + brMid + ', 448 ' + ly + ', 472 ' + ly + '" fill="none" stroke="rgba(28,37,46,0.2)" stroke-width="1.8"/>';
        nodesSvg += '<g class="svg-handle" data-leaf-id="' + lf.id + '">' +
          '<rect x="472" y="' + (ly - 17) + '" width="435" height="34" rx="8" fill="' + (isSel ? "#FFF2B8" : badgeBg) + '" stroke="' + (isSel ? "#D94E28" : badgeFg) + '" stroke-width="' + (isSel ? "2.6" : "1.5") + '"/>' +
          '<text x="484" y="' + (ly + 5) + '" font-size="14.5" font-weight="700" fill="#1C252E">[' + tag + '] ' + lf.title + '</text>' +
          '</g>';
        yCursor += rowH;
      });
    });

    if (svgBox) {
      svgBox.innerHTML =
        '<svg viewBox="0 0 925 ' + svgH + '" style="width:100%;min-width:680px;height:auto;display:block">' +
        '<rect x="14" y="' + (svgH / 2 - 22) + '" width="118" height="44" rx="10" fill="#18588E"/>' +
        '<text x="73" y="' + (svgH / 2 + 6) + '" text-anchor="middle" font-size="16" font-weight="800" fill="#FFFFFF">' + whoMap.grade + subjTree.label + '</text>' +
        nodesSvg +
        '</svg>';

      Array.prototype.slice.call(svgBox.querySelectorAll("[data-leaf-id]")).forEach(function (g) {
        g.addEventListener("click", function () {
          state.mmNodeId = g.getAttribute("data-leaf-id");
          drawMindMapInsideDialog();
        });
      });
    }

    if (detailBox && activeLeaf) {
      detailBox.innerHTML =
        '<div style="font-weight:800;color:var(--accent);margin-bottom:4px">📍 ' + activeLeaf.title + '</div>' +
        '<div>🔎 原卷考点线索：' + activeLeaf.cue + '</div>' +
        '<div style="margin-top:4px;font-weight:700;color:var(--pine)">📝 15字本子短记：' + activeLeaf.note + '</div>';
    }
  }

  function syncPortalBackLink() {
    var backEl = document.getElementById("backPortalLink");
    if (backEl) {
      backEl.setAttribute("href", "../../../index.html?who=" + state.who + (IS_TEST ? "&test=1" : ""));
    }
  }

  function applyUrlParams() {
    if (!_urlParams) return;
    var qWho = _urlParams.get("who");
    if (qWho === "kenton" || qWho === "eddey") {
      state.who = qWho;
    }
    loadSaved(state.who);
    var prof = getProfile();
    var qSubj = (_urlParams.get("subj") || _urlParams.get("subject") || "").toLowerCase();
    var qDay = _urlParams.get("day");
    var qStation = _urlParams.get("station");
    if (!qSubj && qStation !== null) {
      if (state.who === "kenton") {
        if (qStation === "1") qSubj = "english";
        else if (qStation === "2" || qStation === "3") qSubj = "chinese";
        else qSubj = "math";
      } else {
        if (qDay === "1" && qStation === "1") qSubj = "chinese";
        else if (qStation === "2" || qStation === "3") qSubj = "english";
        else qSubj = "math";
      }
    }
    if (qSubj && prof && Array.isArray(prof.subjects)) {
      prof.subjects.forEach(function (s, idx) {
        if (s.id === qSubj) {
          state.subjIdx = idx;
          state.stepIdx = 0;
          state.subTabIdx = 0;
        }
      });
    }
  }

  function renderAll() {
    syncPortalBackLink();
    renderTopBar();
    renderStepRail();
    renderStage();
  }

  function init() {
    loadSaved();
    applyUrlParams();
    if (IS_TEST) {
      var tools = document.querySelector(".top-tools");
      if (tools && !document.getElementById("testModePill")) {
        var tp = document.createElement("span");
        tp.id = "testModePill";
        tp.className = "tool-btn";
        tp.style.cursor = "default";
        tp.textContent = "家长测试中·不计入正式学情";
        tools.insertBefore(tp, tools.firstChild);
      }
    }

    Array.prototype.slice.call(document.querySelectorAll("[data-who-btn]")).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var nextWho = btn.getAttribute("data-who-btn");
        if (nextWho === state.who) return;
        reportV2Record("switch-who");
        stopActiveAudio();
        state.who = nextWho;
        loadSaved(nextWho);
        state.subjIdx = 0;
        state.stepIdx = 0;
        state.subTabIdx = 0;
        saveState();
        renderAll();
      });
    });

    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") reportV2Record("leave");
    });
    window.addEventListener("pagehide", function () {
      reportV2Record("leave");
    });

    var openBinderBtn = document.getElementById("openBinderBtn");
    if (openBinderBtn) {
      openBinderBtn.addEventListener("click", function () {
        openBinderDialog(state.who);
      });
    }

    var closeBinderBtn = document.getElementById("closeBinderBtn");
    if (closeBinderBtn) {
      closeBinderBtn.addEventListener("click", function () {
        var dlg = document.getElementById("binderDialog");
        if (dlg && typeof dlg.close === "function") dlg.close();
      });
    }

    var printBinderBtn = document.getElementById("printBinderBtn");
    if (printBinderBtn) {
      printBinderBtn.addEventListener("click", function () {
        window.print();
      });
    }

    var openMapBtn = document.getElementById("openMapBtn");
    if (openMapBtn) {
      openMapBtn.addEventListener("click", function () {
        openMindMap(getSubject().id, "");
      });
    }

    var closeMmBtn = document.getElementById("closeMmBtn");
    if (closeMmBtn) {
      closeMmBtn.addEventListener("click", function () {
        var dlg = document.getElementById("mmDialog");
        if (dlg && typeof dlg.close === "function") dlg.close();
      });
    }

    var resetBtn = document.getElementById("resetProgressBtn");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        stopActiveAudio();
        var prefix = state.who + ":";
        Object.keys(state.doneSteps).forEach(function (k) { if (k.indexOf(prefix) === 0) delete state.doneSteps[k]; });
        Object.keys(state.qRecords).forEach(function (k) { if (k.indexOf(prefix) === 0) delete state.qRecords[k]; });
        state.stepIdx = 0;
        state.subTabIdx = 0;
        saveState();
        renderAll();
        showToast("已重置当前档案的答题记录，可重新独立闯关！");
      });
    }

    renderAll();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
