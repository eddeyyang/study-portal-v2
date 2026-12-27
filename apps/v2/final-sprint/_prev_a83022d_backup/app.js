(function () {
  "use strict";

  var params = new URLSearchParams(window.location.search);
  var rawWho = String(params.get("who") || params.get("child") || "kenton").trim().toLowerCase();
  var who = rawWho === "eddey" ? "eddey" : "kenton";
  var isExplicitTest = params.get("test") === "1" || params.get("mode") === "test" || params.get("parentTest") === "1";
  var isLocalPreview = window.location.hostname !== "eddeyyang.github.io" && params.get("formal") !== "1";
  var isTestMode = isExplicitTest || isLocalPreview;
  var storageKey = "sp2.final-sprint:" + who + ":" + (isTestMode ? "test" : "formal");

  var DATA = (window.SPRINT_DATA || {})[who];
  if (!DATA) return;

  document.body.setAttribute("data-who", who);
  var backLink = document.getElementById("backPortalLink");
  if (backLink) backLink.href = "../../../index.html?who=" + encodeURIComponent(who);
  var brandSub = document.getElementById("brandSub");
  if (brandSub) brandSub.textContent = DATA.gradeLabel;
  var slotBadge = document.getElementById("slotBadge");
  if (slotBadge) slotBadge.textContent = isTestMode ? "家长测试中 · 不计正式记录" : DATA.slotTag;
  var examMapLink = document.getElementById("examMapLink");
  if (examMapLink) examMapLink.href = "../exam-map/index.html?who=" + encodeURIComponent(who) + "&subject=math";
  var mistakesLink = document.getElementById("mistakesLink");
  if (mistakesLink) mistakesLink.href = "../core-clinic/index.html?who=" + encodeURIComponent(who);

  var initStation = 0;
  if (params.has("station")) {
    var sn = Number(params.get("station"));
    if (sn >= 0 && sn <= 4) initStation = sn;
  } else if (params.get("day") === "2") {
    initStation = 2;
  }

  var state = {
    current: initStation,
    guessed: {},
    unlocked: {},
    activeNode: { 0: 0, 1: 0, 2: 0, 3: 0 },
    recalled: {},
    liteMode: false,
    soundOn: true,
    stage: {
      divMode: "only233",
      limit: 100,
      enCase: 0,
      decMode: "rem",
      divPair: 0,
      clozeLvl: 0,
      barMode: "drink",
      denomA: 5,
      ropeLen: 2,
      ropeSegs: 5,
      angMode: "lines",
      angle1: 45,
      angleStep: 0,
      rectLen: 15,
      calcMode: "steps",
      crMode: "clock",
      clockMin: 50
    },
    roundId: "r-" + Date.now().toString(36),
    quiz: DATA.quiz.map(function () {
      return { variant: 0, attempts: 0, status: "pending", picked: null, selfChecked: false };
    })
  };

  function loadState() {
    try {
      var raw = window.localStorage.getItem(storageKey);
      if (!raw) return;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return;
      if (parsed.guessed) state.guessed = parsed.guessed;
      if (parsed.unlocked) state.unlocked = parsed.unlocked;
      if (parsed.recalled) state.recalled = parsed.recalled;
      if (typeof parsed.liteMode === "boolean") state.liteMode = parsed.liteMode;
      if (Array.isArray(parsed.quiz) && parsed.quiz.length === DATA.quiz.length) {
        state.quiz = parsed.quiz;
      }
    } catch (e) {
      /* sandbox fallback */
    }
  }

  function saveState() {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify({
        guessed: state.guessed,
        unlocked: state.unlocked,
        recalled: state.recalled,
        liteMode: state.liteMode,
        quiz: state.quiz,
        updatedAt: Date.now()
      }));
    } catch (e) {
      /* sandbox fallback */
    }
  }

  function report(kind) {
    if (!window.V2Records || typeof window.V2Records.enqueue !== "function") return;
    var items = state.quiz.map(function (q, i) {
      return {
        id: DATA.quiz[i].id,
        q: DATA.quiz[i].subject + "_v" + q.variant,
        result: q.status === "pending" ? "unanswered" : q.status
      };
    });
    window.V2Records.enqueue({
      app: "final-sprint",
      who: who,
      subject: "review",
      mode: isTestMode ? "test" : "formal",
      roundId: state.roundId,
      kind: kind,
      total: items.length,
      right: items.filter(function (x) { return x.result === "right"; }).length,
      wrong: items.filter(function (x) { return x.result === "wrong"; }).length,
      items: items
    });
  }

  loadState();

  /* Gentle WebAudio Chimes */
  var audioCtx = null;
  function playChime(kind) {
    if (!state.soundOn) return;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var now = audioCtx.currentTime;
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = kind === "hint" ? "triangle" : "sine";
      if (kind === "ok") {
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.09);
      } else if (kind === "hint") {
        osc.frequency.setValueAtTime(360, now);
        osc.frequency.exponentialRampToValueAtTime(300, now + 0.12);
      } else {
        osc.frequency.setValueAtTime(440, now);
      }
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.22);
    } catch (e) {
      /* ignore autoplay restriction */
    }
  }

  /* Neural Teacher Audio Player */
  var coachAudio = document.getElementById("coachAudio");
  var activeTrack = "";

  function resetVoiceBtns() {
    document.querySelectorAll("[data-action='play-coach']").forEach(function (b) {
      b.classList.remove("is-playing");
      b.textContent = "🔊 听讲解";
    });
  }

  function stopVoice() {
    if (coachAudio) {
      try { coachAudio.pause(); } catch (e) {}
    }
    activeTrack = "";
    resetVoiceBtns();
  }

  function toggleVoice(btn) {
    var track = btn.getAttribute("data-track") || "";
    if (!coachAudio || !track) return;
    if (!coachAudio.paused && activeTrack === track) {
      stopVoice();
      return;
    }
    if (!state.soundOn) {
      state.soundOn = true;
      updateSoundBtn();
    }
    var url = "../../audio/v2-final-sprint/" + track + ".mp3";
    activeTrack = track;
    resetVoiceBtns();
    btn.classList.add("is-playing");
    btn.textContent = "⏹ 停止讲解";
    if (coachAudio.getAttribute("data-src") !== url) {
      coachAudio.src = url;
      coachAudio.setAttribute("data-src", url);
    }
    try { coachAudio.currentTime = 0; } catch (e) {}
    var p = coachAudio.play();
    if (p && typeof p.catch === "function") {
      p.catch(function () {
        resetVoiceBtns();
        showToast("声音尚未加载完成，可稍后再试。");
      });
    }
  }

  if (coachAudio) {
    coachAudio.addEventListener("ended", stopVoice);
    coachAudio.addEventListener("error", stopVoice);
  }

  window.__QA_AUDIO_STATE__ = function () {
    if (!coachAudio) return null;
    return {
      paused: coachAudio.paused,
      currentTime: coachAudio.currentTime || 0,
      duration: coachAudio.duration || 0,
      src: coachAudio.currentSrc || coachAudio.src || "",
      track: activeTrack
    };
  };

  function updateSoundBtn() {
    var btn = document.getElementById("soundBtn");
    if (!btn) return;
    btn.setAttribute("aria-pressed", state.soundOn ? "true" : "false");
    document.getElementById("soundIconOn").hidden = !state.soundOn;
    document.getElementById("soundIconOff").hidden = state.soundOn;
  }

  var toastTimer = 0;
  function showToast(msg) {
    var el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 2200);
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function updateNav() {
    document.querySelectorAll("#stationNav .nav-step").forEach(function (btn) {
      var idx = Number(btn.getAttribute("data-goto"));
      if (idx === state.current) {
        btn.setAttribute("aria-current", "step");
      } else {
        btn.removeAttribute("aria-current");
      }
      var done = idx < 4 ? !!state.recalled[idx] : state.quiz.every(function (q) { return q.status === "right" || q.status === "hinted"; });
      btn.classList.toggle("is-done", done);
    });
  }

  function renderChoiceBar() {
    var dayIdx = state.current >= 2 && state.current <= 3 ? 1 : 0;
    var dayCfg = DATA.days[dayIdx];
    var promptEl = document.getElementById("choicePrompt");
    var btnsEl = document.getElementById("choiceBtns");
    if (!promptEl || !btnsEl) return;
    if (state.current === 4) {
      promptEl.textContent = "现在进入混练总闯关：语数英打乱练 6 题";
      btnsEl.innerHTML = '<button type="button" class="choice-pill" data-goto="0">回看周六</button><button type="button" class="choice-pill" data-goto="2">回看周日</button>';
      return;
    }
    promptEl.textContent = dayCfg.title + (state.liteMode ? "（轻量模式：今天只练这一站）" : "");
    btnsEl.innerHTML = dayCfg.stations.map(function (stIdx) {
      var st = DATA.stations[stIdx];
      return '<button type="button" class="choice-pill' + (state.current === stIdx ? " active" : "") + '" data-goto="' + stIdx + '">' + esc(st.navLabel + " · " + st.kicker.split(" · ")[1]) + "</button>";
    }).join("");
  }

  function renderSpeedStrip() {
    var el = document.getElementById("speedSteps");
    if (!el) return;
    var items = state.current < 4
      ? DATA.stations[state.current].speedStrip
      : [
          "<b>1. 先圈信号：</b>动笔前先圈“只含有 / Did / 剩得多 / 每段长 / ° / 无引号”。",
          "<b>2. 混练防蒙对：</b>答完顺口说一句“为什么不选旁边错项”。",
          "<b>3. 错两次换新题：</b>第 1 次看提示，第 2 次看步骤并自动切同类新变式。"
        ];
    el.innerHTML = items.map(function (h) { return "<span>" + h + "</span>"; }).join("");
  }

  function stageControlsHtml(mode) {
    if (mode === "kenton-divisibility") {
      return '<div class="seg-switch" role="tablist" aria-label="切换条件">' +
        [['only233', '只含2,3,3'], ['has233', '含2,3,3'], ['only25', '只含2,5'], ['bundle30', '30个一捆']].map(function (p) {
          return '<button type="button" class="seg-btn" role="tab" data-stage-set="divMode" data-val="' + p[0] + '" aria-selected="' + (state.stage.divMode === p[0]) + '">' + p[1] + "</button>";
        }).join("") +
        "</div>";
    }
    if (mode === "kenton-english-xray") {
      return '<div class="seg-switch" role="tablist" aria-label="切换例句">' +
        [['0', 'Did句'], ['1', '否定并列'], ['2', '介词+ing'], ['3', '副词变形']].map(function (p) {
          return '<button type="button" class="seg-btn" role="tab" data-stage-set="enCase" data-val="' + p[0] + '" aria-selected="' + (String(state.stage.enCase) === p[0]) + '">' + p[1] + "</button>";
        }).join("") +
        "</div>";
    }
    if (mode === "kenton-decimal-area") {
      return '<div class="seg-switch" role="tablist" aria-label="切换演示">' +
        [['rem', '余数对齐'], ['area', '钝角画高']].map(function (p) {
          return '<button type="button" class="seg-btn" role="tab" data-stage-set="decMode" data-val="' + p[0] + '" aria-selected="' + (state.stage.decMode === p[0]) + '">' + p[1] + "</button>";
        }).join("") +
        "</div>";
    }
    if (mode === "kenton-classical-domino") {
      return '<div class="seg-switch" role="tablist" aria-label="遮字等级">' +
        [['0', '全显'], ['1', '遮关键词'], ['2', '合书口述']].map(function (p) {
          return '<button type="button" class="seg-btn" role="tab" data-stage-set="clozeLvl" data-val="' + p[0] + '" aria-selected="' + (String(state.stage.clozeLvl) === p[0]) + '">' + p[1] + "</button>";
        }).join("") +
        "</div>";
    }
    if (mode === "eddey-fraction-bars") {
      return '<div class="seg-switch" role="tablist" aria-label="切换图解">' +
        [['drink', '比谁剩得多'], ['rope', '2米剪5段']].map(function (p) {
          return '<button type="button" class="seg-btn" role="tab" data-stage-set="barMode" data-val="' + p[0] + '" aria-selected="' + (state.stage.barMode === p[0]) + '">' + p[1] + "</button>";
        }).join("") +
        "</div>";
    }
    if (mode === "eddey-angle-detective") {
      return '<div class="seg-switch" role="tablist" aria-label="切换几何">' +
        [['lines', '平角顺推'], ['circle', '圆与长方形']].map(function (p) {
          return '<button type="button" class="seg-btn" role="tab" data-stage-set="angMode" data-val="' + p[0] + '" aria-selected="' + (state.stage.angMode === p[0]) + '">' + p[1] + "</button>";
        }).join("") +
        "</div>";
    }
    if (mode === "eddey-calc-grader") {
      return '<div class="seg-switch" role="tablist" aria-label="切换内容">' +
        [['steps', '递等式改错'], ['digits', '73亿分级']].map(function (p) {
          return '<button type="button" class="seg-btn" role="tab" data-stage-set="calcMode" data-val="' + p[0] + '" aria-selected="' + (state.stage.calcMode === p[0]) + '">' + p[1] + "</button>";
        }).join("") +
        "</div>";
    }
    if (mode === "eddey-clock-retell") {
      return '<div class="seg-switch" role="tablist" aria-label="切换内容">' +
        [['clock', '钟面刻度'], ['retell', '语文转述']].map(function (p) {
          return '<button type="button" class="seg-btn" role="tab" data-stage-set="crMode" data-val="' + p[0] + '" aria-selected="' + (state.stage.crMode === p[0]) + '">' + p[1] + "</button>";
        }).join("") +
        "</div>";
    }
    return "";
  }

  function liveBarHtml(mode) {
    if (mode === "kenton-divisibility") {
      if (state.stage.divMode === "bundle30") {
        return '<div>左右拖数或点按钮：范围上限 <span class="tangle-num tnum" id="tangleCtrl" data-tangle="limit" data-min="60" data-max="300" data-step="10" tabindex="0">' + state.stage.limit + '</span></div>' +
          '<div class="stage-controls"><button type="button" class="ctrl-btn" data-bump="limit:-30">−30</button><button type="button" class="ctrl-btn" data-bump="limit:30">+30</button></div>';
      }
      return '<div>试试点上方 4 个切换钮，对比“含有”和“只含有”的底座与淘汰数。</div>';
    }
    if (mode === "kenton-decimal-area" && state.stage.decMode === "rem") {
      return '<div class="stage-controls"><button type="button" class="ctrl-btn' + (state.stage.divPair === 0 ? " is-on" : "") + '" data-stage-set="divPair" data-val="0">0.46 ÷ 0.6</button>' +
        '<button type="button" class="ctrl-btn' + (state.stage.divPair === 1 ? " is-on" : "") + '" data-stage-set="divPair" data-val="1">0.53 ÷ 0.7</button></div>';
    }
    if (mode === "eddey-fraction-bars") {
      if (state.stage.barMode === "rope") {
        return '<div>绳长 <span class="tangle-num tnum" id="tangleCtrl" data-tangle="ropeLen" data-min="2" data-max="5" data-step="1" tabindex="0">' + state.stage.ropeLen + '</span> 米，段数 <span class="tnum"><b>' + state.stage.ropeSegs + '</b></span></div>' +
          '<div class="stage-controls"><button type="button" class="ctrl-btn" data-bump="ropeSegs:-1">少1段</button><button type="button" class="ctrl-btn" data-bump="ropeSegs:1">多1段</button></div>';
      }
      return '<div>试试改小胖分母 <span class="tangle-num tnum" id="tangleCtrl" data-tangle="denomA" data-min="3" data-max="8" data-step="1" tabindex="0">' + state.stage.denomA + '</span>：喝得多，剩得少</div>' +
        '<div class="stage-controls"><button type="button" class="ctrl-btn" data-bump="denomA:-1">分母−1</button><button type="button" class="ctrl-btn" data-bump="denomA:1">分母+1</button></div>';
    }
    if (mode === "eddey-angle-detective") {
      if (state.stage.angMode === "circle") {
        return '<div>长方形总长 <span class="tangle-num tnum" id="tangleCtrl" data-tangle="rectLen" data-min="9" data-max="30" data-step="3" tabindex="0">' + state.stage.rectLen + '</span> 厘米</div>' +
          '<div class="stage-controls"><button type="button" class="ctrl-btn" data-bump="rectLen:-3">−3</button><button type="button" class="ctrl-btn" data-bump="rectLen:3">+3</button></div>';
      }
      return '<div>拖动 ∠1 = <span class="tangle-num tnum" id="tangleCtrl" data-tangle="angle1" data-min="25" data-max="65" data-step="5" tabindex="0">' + state.stage.angle1 + '°</span></div>' +
        '<div class="stage-controls">' +
        '<button type="button" class="ctrl-btn' + (state.stage.angleStep === 2 ? " is-on" : "") + '" data-stage-set="angleStep" data-val="2">遮下看∠2</button>' +
        '<button type="button" class="ctrl-btn' + (state.stage.angleStep === 3 ? " is-on" : "") + '" data-stage-set="angleStep" data-val="3">遮上看∠4</button>' +
        '<button type="button" class="ctrl-btn' + (state.stage.angleStep === 0 ? " is-on" : "") + '" data-stage-set="angleStep" data-val="0">全显</button></div>';
    }
    if (mode === "eddey-clock-retell" && state.stage.crMode === "clock") {
      return '<div>分钟数 <span class="tangle-num tnum" id="tangleCtrl" data-tangle="clockMin" data-min="5" data-max="55" data-step="5" tabindex="0">' + state.stage.clockMin + '</span></div>' +
        '<div class="stage-controls"><button type="button" class="ctrl-btn" data-bump="clockMin:-5">−5分</button><button type="button" class="ctrl-btn" data-bump="clockMin:5">+5分</button></div>';
    }
    return "<div>点上面按钮切换示例，边听语音边看关键位置高亮。</div>";
  }

  function renderStation(idx) {
    var st = DATA.stations[idx];
    var mount = document.getElementById("stationMount");
    var picked = state.guessed[idx];
    var unlocked = !!state.unlocked[idx];
    var activeNode = state.activeNode[idx] || 0;

    var guessHtml = '<div class="guess-block">' +
      '<div class="block-title"><span>第一步：先盲猜激活大脑（约 30 秒）</span>' + (unlocked ? '<span style="color:var(--pine);">已激活 ✓</span>' : "") + "</div>" +
      '<div class="guess-q">' + esc(st.preGuess.prompt) + "</div>" +
      '<div class="guess-options">' + st.preGuess.options.map(function (opt, oi) {
        var cls = "opt-btn";
        if (picked === oi) cls += oi === st.preGuess.answer ? " is-picked-ok" : " is-picked-try";
        return '<button type="button" class="' + cls + '" data-guess="' + oi + '">' + esc(opt) + "</button>";
      }).join("") + "</div>" +
      (picked !== undefined
        ? '<div class="guess-feedback' + (picked === st.preGuess.answer ? "" : " is-nudge") + '">' + esc(picked === st.preGuess.answer ? st.preGuess.okMsg : st.preGuess.nudgeMsg) + "</div>"
        : "") +
      "</div>";

    var treeHtml = '<div class="tree-head"><h2>第二步：亲手点亮 3 步判断树</h2>' +
      (unlocked && activeNode > 0 ? '<button type="button" class="reset-link" id="resetTreeBtn">还原到第1步</button>' : "") +
      "</div>" +
      (!unlocked
        ? '<div class="tree-lock-note">先在上方盲猜一个答案，不管猜对猜错都会立刻解锁做题判断树。</div>'
        : '<div class="tree-nodes">' + st.logicTree.map(function (nd, ni) {
            var isOpen = ni === activeNode;
            return '<div class="tree-node' + (isOpen ? " is-active" : "") + '">' +
              '<button type="button" class="tree-trigger" data-tree="' + ni + '" aria-expanded="' + isOpen + '">' +
              '<span class="node-idx">' + (ni + 1) + "</span><span>" + esc(nd.title) + "</span></button>" +
              (isOpen ? '<div class="tree-body"><div class="pair-bad"><b>常见错法：</b>' + esc(nd.bad) + '</div><div class="pair-good"><b>正确做法：</b>' + esc(nd.good) + "</div></div>" : "") +
              "</div>";
          }).join("") + "</div>");

    mount.innerHTML =
      '<div class="station-head">' +
        '<div><span class="station-kicker">' + esc(st.kicker) + "</span>" +
        '<h1 class="station-headline">' + esc(st.headline) + "</h1></div>" +
        '<div class="head-actions"><button type="button" class="voice-pill" data-action="play-coach" data-track="' + esc(st.voiceTrack) + '">🔊 听讲解</button></div>' +
      "</div>" +
      '<div class="split-stage">' +
        '<div class="left-pane">' + guessHtml + treeHtml + "</div>" +
        '<div class="right-pane">' +
          '<div class="stage-top-row"><span class="stage-title">' + esc(st.stageTitle) + "</span>" + stageControlsHtml(st.canvasMode) + "</div>" +
          '<div class="canvas-box"><canvas id="stageCanvas" data-animated-stage aria-label="' + esc(st.stageTitle) + '"></canvas></div>' +
          '<div class="live-bar">' + liveBarHtml(st.canvasMode) + "</div>" +
        "</div>" +
      "</div>" +
      '<details class="recall-gate" name="recall-gate">' +
        '<summary><span>第三步：合书 1 分钟自检（点击展开核对答案）</span><span style="color:var(--accent);">' + (state.recalled[idx] ? "已完成 ✓" : "展开自检") + "</span></summary>" +
        '<div class="recall-content"><p><b>先闭眼或遮屏口述：</b>' + esc(st.recallPrompt) + '</p><p style="color:var(--pine);"><b>核对参考：</b>' + esc(st.recallAnswer) + "</p>" +
        '<label class="recall-check"><input type="checkbox" id="recallCheckBox"' + (state.recalled[idx] ? " checked" : "") + '><span>我已合书讲出这一站关键一步</span></label></div>' +
      "</details>" +
      '<div class="station-foot">' +
        '<button type="button" class="secondary-btn" data-goto="' + (idx > 0 ? idx - 1 : 0) + '"' + (idx === 0 ? " disabled" : "") + ">← 上一站</button>" +
        '<button type="button" class="primary-next-btn" data-goto="' + (idx < 3 ? idx + 1 : 4) + '">' + (idx < 3 ? "下一站：" + DATA.stations[idx + 1].navLabel + " →" : "去混练总闯关（6题）→") + "</button>" +
      "</div>";

    var canvas = document.getElementById("stageCanvas");
    if (canvas && window.SprintStages) {
      window.SprintStages.mount(canvas, st.canvasMode, state.stage);
    }
    bindTangleDrag();
  }

  function renderQuiz() {
    if (window.SprintStages) window.SprintStages.stop();
    var mount = document.getElementById("stationMount");
    var rightN = state.quiz.filter(function (q) { return q.status === "right"; }).length;
    var hintedN = state.quiz.filter(function (q) { return q.status === "hinted"; }).length;
    var wrongN = state.quiz.filter(function (q) { return q.status === "wrong"; }).length;

    var itemsHtml = DATA.quiz.map(function (qDef, qi) {
      var qSt = state.quiz[qi];
      var v = qDef.variants[qSt.variant] || qDef.variants[0];
      var badge = "";
      if (qSt.status === "right") badge = '<span class="status-tag right">一次独立做对</span>';
      else if (qSt.status === "hinted") badge = '<span class="status-tag hinted">看提示后做对</span>';
      else if (qSt.status === "wrong") badge = '<span class="status-tag wrong">已换同类新题再验</span>';

      var fbHtml = "";
      if (qSt.attempts === 1 && qSt.status !== "right") {
        fbHtml = '<div class="hint-box"><b>先给你 1 句线索再试：</b>' + esc(v.hint) + "</div>";
      } else if (qSt.lastSwapNote) {
        fbHtml = '<div class="hint-box is-steps"><b>上题步骤说明：</b>' + esc(qSt.lastSwapNote) + "　已自动换成同类新题，再独立做一次！</div>";
      }

      var selfHtml = (qSt.status === "right" || qSt.status === "hinted")
        ? '<div class="self-explain-box"><p>一步自问：为什么不选旁边容易混的选项？</p><div>' + esc(qDef.selfAsk) + '</div><div class="self-check-btns" style="margin-top:8px;"><button type="button" class="ctrl-btn' + (qSt.selfChecked ? " is-on" : "") + '" data-self="' + qi + '">' + (qSt.selfChecked ? "已讲明白 ✓" : "我能讲出来") + "</button></div></div>"
        : "";

      return '<article class="quiz-item">' +
        '<div class="quiz-meta"><span class="subj-tag">' + (qi + 1) + ". " + esc(qDef.subject) + (qSt.variant > 0 ? " · 新变式" : "") + "</span>" + badge + "</div>" +
        '<div class="quiz-prompt">' + esc(v.prompt) + "</div>" +
        '<div class="quiz-options">' + v.options.map(function (opt, oi) {
          var cls = "opt-btn";
          if (qSt.picked === oi) cls += oi === v.answer ? " is-picked-ok" : " is-picked-try";
          return '<button type="button" class="' + cls + '" data-q="' + qi + '" data-opt="' + oi + '">' + esc(opt) + "</button>";
        }).join("") + "</div>" +
        fbHtml + selfHtml +
      "</article>";
    }).join("");

    mount.innerHTML =
      '<div class="station-head">' +
        '<div><span class="station-kicker">周末第 5 站 · 跨科打乱混练与一步自问</span>' +
        '<h1 class="station-headline">6 题混排闯关，练出考场第一眼找准信号</h1></div>' +
        '<div class="head-actions"><button type="button" class="voice-pill" data-action="play-coach" data-track="' + esc(who === "eddey" ? "e-s5" : "k-s5") + '">🔊 听讲解</button></div>' +
      "</div>" +
      '<div class="quiz-summary-bar tnum">' +
        '<span>一次做对 <b>' + rightN + '</b> ｜ 看提示对 <b>' + hintedN + '</b> ｜ 换新题重练 <b>' + wrongN + "</b> / 6</span>" +
        '<button type="button" class="secondary-btn" id="resetQuizBtn">重新打乱练习</button>' +
      "</div>" +
      '<div class="quiz-list">' + itemsHtml + "</div>" +
      '<div class="station-foot">' +
        '<button type="button" class="secondary-btn" data-goto="3">← 回第 4 站</button>' +
        '<button type="button" class="primary-next-btn" id="finishBtn">记录本次周末复习进度 ✓</button>' +
      "</div>";
  }

  function bindTangleDrag() {
    var el = document.getElementById("tangleCtrl");
    if (!el) return;
    var key = el.getAttribute("data-tangle");
    var min = Number(el.getAttribute("data-min"));
    var max = Number(el.getAttribute("data-max"));
    var step = Number(el.getAttribute("data-step")) || 1;
    var startX = 0, startVal = 0;
    el.addEventListener("pointerdown", function (ev) {
      startX = ev.clientX;
      startVal = Number(state.stage[key]);
      el.setPointerCapture && el.setPointerCapture(ev.pointerId);
    });
    el.addEventListener("pointermove", function (ev) {
      if (!ev.buttons) return;
      var delta = Math.round((ev.clientX - startX) / 14) * step;
      var next = Math.max(min, Math.min(max, startVal + delta));
      if (next !== state.stage[key]) {
        state.stage[key] = next;
        el.textContent = key === "angle1" ? next + "°" : String(next);
        window.SprintStages && window.SprintStages.update(state.stage);
      }
    });
  }

  function render() {
    updateNav();
    renderChoiceBar();
    renderSpeedStrip();
    if (state.current < 4) renderStation(state.current);
    else renderQuiz();
  }

  /* Global Event Delegation */
  document.addEventListener("click", function (ev) {
    var voiceBtn = ev.target.closest("[data-action='play-coach']");
    if (voiceBtn) { toggleVoice(voiceBtn); return; }

    var goBtn = ev.target.closest("[data-goto]");
    if (goBtn && !goBtn.disabled) {
      stopVoice();
      var toastEl = document.getElementById("toast");
      if (toastEl) toastEl.hidden = true;
      state.current = Number(goBtn.getAttribute("data-goto"));
      playChime("tap");
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    var guessBtn = ev.target.closest("[data-guess]");
    if (guessBtn) {
      var oi = Number(guessBtn.getAttribute("data-guess"));
      var st = DATA.stations[state.current];
      state.guessed[state.current] = oi;
      state.unlocked[state.current] = true;
      saveState();
      playChime(oi === st.preGuess.answer ? "ok" : "hint");
      renderStation(state.current);
      return;
    }

    var treeBtn = ev.target.closest("[data-tree]");
    if (treeBtn) {
      state.activeNode[state.current] = Number(treeBtn.getAttribute("data-tree"));
      playChime("tap");
      renderStation(state.current);
      return;
    }

    if (ev.target.id === "resetTreeBtn") {
      state.activeNode[state.current] = 0;
      renderStation(state.current);
      return;
    }

    var stageSetBtn = ev.target.closest("[data-stage-set]");
    if (stageSetBtn) {
      var k = stageSetBtn.getAttribute("data-stage-set");
      var rawV = stageSetBtn.getAttribute("data-val");
      state.stage[k] = /^\d+$/.test(rawV) ? Number(rawV) : rawV;
      playChime("tap");
      renderStation(state.current);
      return;
    }

    var bumpBtn = ev.target.closest("[data-bump]");
    if (bumpBtn) {
      var parts = bumpBtn.getAttribute("data-bump").split(":");
      var bk = parts[0], bd = Number(parts[1]);
      var lim = { limit: [60, 300], ropeSegs: [3, 8], denomA: [3, 8], rectLen: [9, 30], clockMin: [5, 55] }[bk];
      if (lim) {
        state.stage[bk] = Math.max(lim[0], Math.min(lim[1], Number(state.stage[bk]) + bd));
        playChime("tap");
        renderStation(state.current);
      }
      return;
    }

    var qBtn = ev.target.closest("[data-q]");
    if (qBtn) {
      var qi = Number(qBtn.getAttribute("data-q"));
      var pick = Number(qBtn.getAttribute("data-opt"));
      var qDef = DATA.quiz[qi];
      var qSt = state.quiz[qi];
      var v = qDef.variants[qSt.variant] || qDef.variants[0];
      qSt.picked = pick;
      if (pick === v.answer) {
        qSt.status = qSt.attempts === 0 && !qSt.lastSwapNote ? "right" : "hinted";
        qSt.attempts = 0;
        playChime("ok");
        showToast("答对了！顺手看一眼下面的“一步自问”。");
      } else {
        qSt.attempts += 1;
        playChime("hint");
        if (qSt.attempts >= 2) {
          qSt.lastSwapNote = v.steps;
          qSt.variant = (qSt.variant + 1) % qDef.variants.length;
          qSt.attempts = 0;
          qSt.picked = null;
          qSt.status = "wrong";
          showToast("看过步骤啦，已自动换一道同类新题再试！");
        } else {
          showToast("差一点点，先看蓝色线索再试一次！");
        }
      }
      saveState();
      report("quiz_answer");
      renderQuiz();
      return;
    }

    var selfBtn = ev.target.closest("[data-self]");
    if (selfBtn) {
      var si = Number(selfBtn.getAttribute("data-self"));
      state.quiz[si].selfChecked = !state.quiz[si].selfChecked;
      saveState();
      playChime("ok");
      renderQuiz();
      return;
    }

    if (ev.target.id === "resetQuizBtn") {
      state.quiz = DATA.quiz.map(function () {
        return { variant: 0, attempts: 0, status: "pending", picked: null, selfChecked: false };
      });
      state.roundId = "r-" + Date.now().toString(36);
      saveState();
      renderQuiz();
      return;
    }

    if (ev.target.id === "finishBtn") {
      saveState();
      report("weekend_finish");
      playChime("ok");
      showToast("本次周末复习进度已保存并准备同步！");
    }
  });

  document.addEventListener("change", function (ev) {
    if (ev.target.id === "recallCheckBox") {
      state.recalled[state.current] = !!ev.target.checked;
      saveState();
      updateNav();
      report("station_recall");
      if (ev.target.checked) playChime("ok");
    }
    if (ev.target.id === "liteModeToggle") {
      state.liteMode = !!ev.target.checked;
      saveState();
      renderChoiceBar();
    }
  });

  /* Corner Drawer & Sound Toggle */
  var drawer = document.getElementById("methodDrawer");
  var drawerBtn = document.getElementById("drawerToggleBtn");
  var drawerClose = document.getElementById("drawerCloseBtn");
  var liteToggle = document.getElementById("liteModeToggle");
  if (liteToggle) liteToggle.checked = state.liteMode;

  drawerBtn.addEventListener("click", function () {
    var open = drawer.hidden;
    drawer.hidden = !open;
    drawerBtn.setAttribute("aria-expanded", String(open));
  });
  drawerClose.addEventListener("click", function () {
    drawer.hidden = true;
    drawerBtn.setAttribute("aria-expanded", "false");
  });

  document.getElementById("soundBtn").addEventListener("click", function () {
    state.soundOn = !state.soundOn;
    updateSoundBtn();
    if (!state.soundOn) stopVoice();
    else playChime("tap");
  });

  /* Scroll-direction topbar auto-collapse */
  var lastY = window.scrollY;
  var topbar = document.getElementById("topbar");
  window.addEventListener("scroll", function () {
    var y = window.scrollY;
    if (y > 96 && y > lastY + 12) topbar.classList.add("is-hidden");
    else if (y < lastY - 8 || y <= 40) topbar.classList.remove("is-hidden");
    lastY = y;
  }, { passive: true });

  window.addEventListener("pagehide", function () { report("pagehide"); });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) report("visibility_hidden");
  });

  render();
})();
