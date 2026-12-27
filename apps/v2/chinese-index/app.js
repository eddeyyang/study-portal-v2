(function () {
  var DATA = window.CN_INDEX_DATA;
  var _sp = (function () {
    try { return new URLSearchParams(window.location.search); }
    catch (e) { void e; /* expected URL fallback */ return null; }
  })();
  var WHO = (_sp && (_sp.get("who") === "eddey" || _sp.get("who") === "kenton")) ? _sp.get("who") : "kenton";
  var IS_TEST = !!(_sp && _sp.get("test") === "1");
  var STORAGE_KEY = "sp2.chinese-index:" + WHO + ":" + (IS_TEST ? "test" : "formal");

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw && WHO === "kenton" && !IS_TEST) {
        raw = localStorage.getItem("sp2.chinese-index:kenton:v2") || localStorage.getItem("sp2.chinese-index:kenton:v1");
      }
      if (raw) return JSON.parse(raw);
    } catch (e) { void e; /* expected sandbox fallback */ }
    return {
      activeDay: 1,
      activeStep: 0,
      maskLevel: 1,
      showSlashes: true,
      partnerPause: false,
      playbackRate: 1.0,
      doneSteps: {},
      wrongDicts: {},
      polyAnswers: {},
      pinyinMasked: false,
      flippedAnnots: {},
      spotSeed: 0,
      spotRevealed: {}
    };
  }

  var state = loadState();
  if (!state.playbackRate) state.playbackRate = 1.0;

  var _lastReportedSig = "";
  var _sessionRoundId = "cn-idx-" + Date.now().toString(36);
  function reportV2Record(kind) {
    if (!window.V2Records || typeof window.V2Records.enqueue !== "function") return;
    var doneKeys = Object.keys(state.doneSteps || {}).filter(function (k) { return !!state.doneSteps[k]; });
    var wrongKeys = Object.keys(state.wrongDicts || {}).filter(function (k) { return !!state.wrongDicts[k]; });
    if (doneKeys.length === 0 && wrongKeys.length === 0) return;
    var sig = kind + ":" + doneKeys.length + ":" + wrongKeys.length + ":" + state.activeDay + ":" + state.activeStep;
    if (sig === _lastReportedSig) return;
    _lastReportedSig = sig;
    window.V2Records.enqueue({
      app: "chinese-index",
      who: WHO,
      subject: "chinese",
      mode: IS_TEST ? "test" : "formal",
      roundId: _sessionRoundId + "-" + state.activeDay,
      kind: kind || "step",
      total: doneKeys.length + wrongKeys.length,
      right: doneKeys.length,
      wrong: wrongKeys.length,
      summary: {
        activeDay: state.activeDay,
        doneSteps: doneKeys.length,
        wrongDicts: wrongKeys.length
      },
      items: wrongKeys.map(function (id) { return { id: id, result: "wrong" }; })
    });
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) { void e; /* expected sandbox fallback */ }
  }

  try {
    var backLink = document.querySelector(".back-link");
    if (backLink) {
      backLink.setAttribute("href", "../../../index.html?who=" + WHO + (IS_TEST ? "&test=1" : ""));
    }
    if (IS_TEST) {
      var topAct = document.querySelector(".top-actions");
      if (topAct && !document.getElementById("testModePill")) {
        var pill = document.createElement("span");
        pill.id = "testModePill";
        pill.style.cssText = "font-size:14px;color:#566370;background:#F3EEE5;padding:4px 10px;border-radius:999px;border:1px solid rgba(28,37,46,0.12);";
        pill.textContent = "家长测试中·不计入正式学情";
        topAct.insertBefore(pill, topAct.firstChild);
      }
    }
    if (_sp) {
      var qDay = parseInt(_sp.get("day") || "", 10);
      if (qDay >= 1 && qDay <= 6) state.activeDay = qDay;
      if (_sp.get("tab") === "parent") state.activeDay = 7;
    }
  } catch (e) { void e; /* expected URL fallback */ }

  function formatSec(s) {
    if (!isFinite(s) || s < 0) return "0:00";
    var m = Math.floor(s / 60);
    var sec = Math.floor(s % 60);
    return m + ":" + (sec < 10 ? "0" : "") + sec;
  }

  function getClipSrc(clipId) {
    if (window.INLINE_AUDIO_BUNDLE && window.INLINE_AUDIO_BUNDLE[clipId]) {
      return window.INLINE_AUDIO_BUNDLE[clipId];
    }
    return "../../audio/v2-chinese-index/" + clipId + ".mp3";
  }

  // Shared Single-Active Per-Section Inline Audio Engine
  var sharedAudio = new Audio();
  sharedAudio.preload = "none";
  window.__QA_AUDIO_STATE__ = function () {
    return {
      paused: sharedAudio.paused,
      currentTime: sharedAudio.currentTime || 0,
      duration: sharedAudio.duration || 0,
      src: sharedAudio.currentSrc || sharedAudio.src || ""
    };
  };
  var activeStripId = null;
  var activeClipId = null;
  var partnerTimer = null;
  var stripCounter = 0;

  function clearPartnerTimer() {
    if (partnerTimer) {
      clearTimeout(partnerTimer);
      partnerTimer = null;
    }
  }

  function stopInlineAudio() {
    clearPartnerTimer();
    try { sharedAudio.pause(); } catch (e) { void e; /* expected audio pause fallback */ }
    activeStripId = null;
    syncAllStripsUI();
  }

  function buildInlineAudioStrip(clipId, customLabel, allowPartnerPause) {
    stripCounter += 1;
    var uid = "ias-" + stripCounter + "-" + clipId;
    var meta = (DATA.clipMeta && DATA.clipMeta[clipId]) || { dur: 20, label: clipId };
    var label = customLabel || meta.label;
    var rateTxt = state.playbackRate === 0.9 ? "0.9x慢听" : "1.0x常速";
    return (
      '<div class="inline-audio-strip" id="' + uid + '" data-strip-id="' + uid + '" data-clip-id="' + clipId + '"' +
      (allowPartnerPause ? ' data-partner-ok="1"' : "") + ">" +
      '<button type="button" class="ia-play-btn" data-audio-test="1" data-ia-play="' + uid + '">▶ 听本段</button>' +
      '<span class="ia-title">' + label + "</span>" +
      '<div class="ia-prog-group">' +
      '<input type="range" class="ia-scrub" data-ia-scrub="' + uid + '" min="0" max="100" value="0" aria-label="' + label + '进度">' +
      '<span class="ia-time tnum" data-ia-time="' + uid + '">0:00 / ' + formatSec(meta.dur) + "</span>" +
      "</div>" +
      '<button type="button" class="ia-rate-btn" data-ia-rate="' + uid + '" title="切换常速与0.9倍慢听">' + rateTxt + "</button>" +
      "</div>"
    );
  }

  function syncAllStripsUI() {
    var strips = document.querySelectorAll(".inline-audio-strip");
    var rateTxt = state.playbackRate === 0.9 ? "0.9x慢听" : "1.0x常速";
    strips.forEach(function (el) {
      var sid = el.getAttribute("data-strip-id");
      var cid = el.getAttribute("data-clip-id");
      var meta = (DATA.clipMeta && DATA.clipMeta[cid]) || { dur: 20 };
      var isThisActive = sid === activeStripId && !sharedAudio.paused;
      el.classList.toggle("is-playing", isThisActive);
      var playBtn = el.querySelector("[data-ia-play]");
      if (playBtn) {
        playBtn.textContent = isThisActive ? "⏸ 暂停" : "▶ 听本段";
      }
      var rateBtn = el.querySelector("[data-ia-rate]");
      if (rateBtn) {
        rateBtn.textContent = rateTxt;
      }
      if (sid !== activeStripId) {
        var scrub = el.querySelector("[data-ia-scrub]");
        var tm = el.querySelector("[data-ia-time]");
        if (scrub && sid !== activeStripId) scrub.value = "0";
        if (tm && sid !== activeStripId) tm.textContent = "0:00 / " + formatSec(meta.dur);
      }
    });
  }

  function schedulePartnerPauseIfNeeded(stripEl) {
    clearPartnerTimer();
    if (!state.partnerPause || !stripEl || stripEl.getAttribute("data-partner-ok") !== "1") return;
    partnerTimer = setTimeout(function () {
      if (sharedAudio.paused) return;
      sharedAudio.pause();
      syncAllStripsUI();
      partnerTimer = setTimeout(function () {
        if (!activeStripId) return;
        var p = sharedAudio.play();
        if (p && p.catch) p.catch(function (err) { return String(err); });
      }, 4000);
    }, 7500);
  }

  function wireInlineAudioStrips(rootEl) {
    rootEl.querySelectorAll("[data-ia-play]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var sid = btn.getAttribute("data-ia-play");
        var strip = document.getElementById(sid);
        if (!strip) return;
        var cid = strip.getAttribute("data-clip-id");

        if (activeStripId === sid) {
          if (sharedAudio.paused) {
            sharedAudio.playbackRate = state.playbackRate || 1.0;
            var p1 = sharedAudio.play();
            if (p1 && p1.catch) p1.catch(function (err) { return String(err); });
            schedulePartnerPauseIfNeeded(strip);
          } else {
            clearPartnerTimer();
            sharedAudio.pause();
          }
          syncAllStripsUI();
          return;
        }

        clearPartnerTimer();
        activeStripId = sid;
        if (activeClipId !== cid || !sharedAudio.getAttribute("src")) {
          activeClipId = cid;
          sharedAudio.src = getClipSrc(cid);
        } else {
          try { sharedAudio.currentTime = 0; } catch (e) { void e; /* expected reset fallback */ }
        }
        sharedAudio.playbackRate = state.playbackRate || 1.0;
        var p2 = sharedAudio.play();
        if (p2 && p2.catch) p2.catch(function (err) { return String(err); });
        schedulePartnerPauseIfNeeded(strip);
        syncAllStripsUI();
      });
    });

    rootEl.querySelectorAll("[data-ia-scrub]").forEach(function (rng) {
      rng.addEventListener("input", function () {
        var sid = rng.getAttribute("data-ia-scrub");
        var strip = document.getElementById(sid);
        if (!strip) return;
        var cid = strip.getAttribute("data-clip-id");
        var meta = (DATA.clipMeta && DATA.clipMeta[cid]) || { dur: 20 };
        if (activeStripId === sid && sharedAudio.duration) {
          sharedAudio.currentTime = (parseFloat(rng.value) / 100) * sharedAudio.duration;
        } else {
          var targetSec = (parseFloat(rng.value) / 100) * meta.dur;
          var tm = strip.querySelector("[data-ia-time]");
          if (tm) tm.textContent = formatSec(targetSec) + " / " + formatSec(meta.dur);
        }
      });
    });

    rootEl.querySelectorAll("[data-ia-rate]").forEach(function (rBtn) {
      rBtn.addEventListener("click", function () {
        state.playbackRate = state.playbackRate === 0.9 ? 1.0 : 0.9;
        sharedAudio.playbackRate = state.playbackRate;
        saveState();
        syncAllStripsUI();
      });
    });
  }

  sharedAudio.addEventListener("timeupdate", function () {
    if (!activeStripId) return;
    var strip = document.getElementById(activeStripId);
    if (!strip) return;
    var cid = strip.getAttribute("data-clip-id");
    var meta = (DATA.clipMeta && DATA.clipMeta[cid]) || { dur: 20 };
    var cur = sharedAudio.currentTime || 0;
    var dur = (isFinite(sharedAudio.duration) && sharedAudio.duration > 0) ? sharedAudio.duration : meta.dur;
    var scrub = strip.querySelector("[data-ia-scrub]");
    var tm = strip.querySelector("[data-ia-time]");
    if (scrub) scrub.value = dur ? String(Math.min(100, (cur / dur) * 100)) : "0";
    if (tm) tm.textContent = formatSec(cur) + " / " + formatSec(dur);
  });

  sharedAudio.addEventListener("play", function () {
    syncAllStripsUI();
  });

  sharedAudio.addEventListener("pause", function () {
    syncAllStripsUI();
  });

  sharedAudio.addEventListener("ended", function () {
    clearPartnerTimer();
    if (activeStripId) {
      var strip = document.getElementById(activeStripId);
      if (strip) {
        var cid = strip.getAttribute("data-clip-id");
        var meta = (DATA.clipMeta && DATA.clipMeta[cid]) || { dur: 20 };
        var scrub = strip.querySelector("[data-ia-scrub]");
        var tm = strip.querySelector("[data-ia-time]");
        if (scrub) scrub.value = "0";
        if (tm) tm.textContent = "0:00 / " + formatSec(meta.dur);
      }
    }
    syncAllStripsUI();
  });

  // Mindmap Modal (<dialog closedby="any">)
  var mmDialog = document.getElementById("mindmapDialog");
  var activeBranchId = "b1";

  function openMindmap(branchId) {
    activeBranchId = branchId || "b1";
    renderMindmapSVG();
    if (typeof mmDialog.showModal === "function") {
      mmDialog.showModal();
    } else {
      mmDialog.setAttribute("open", "open");
    }
  }

  document.getElementById("openMindmapTopBtn").addEventListener("click", function () {
    var dObj = DATA.days.find(function (d) { return d.day === state.activeDay; });
    openMindmap(dObj ? dObj.mindmapBranchId : "b1");
  });

  document.getElementById("closeMindmapBtn").addEventListener("click", function () {
    if (typeof mmDialog.close === "function") mmDialog.close();
    else mmDialog.removeAttribute("open");
  });

  mmDialog.addEventListener("click", function (e) {
    if (e.target === mmDialog) {
      if (typeof mmDialog.close === "function") mmDialog.close();
      else mmDialog.removeAttribute("open");
    }
  });

  function renderMindmapSVG() {
    var wrap = document.getElementById("mmSvgWrap");
    var detail = document.getElementById("mmDetail");
    var svgNS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 860 360");
    svg.setAttribute("width", "100%");
    svg.setAttribute("height", "320");
    svg.style.minWidth = "640px";

    var rootG = document.createElementNS(svgNS, "g");
    var rootRect = document.createElementNS(svgNS, "rect");
    rootRect.setAttribute("x", "24");
    rootRect.setAttribute("y", "146");
    rootRect.setAttribute("width", "210");
    rootRect.setAttribute("height", "64");
    rootRect.setAttribute("rx", "12");
    rootRect.setAttribute("fill", "#18588E");
    rootG.appendChild(rootRect);

    var rootTxt = document.createElementNS(svgNS, "text");
    rootTxt.setAttribute("x", "129");
    rootTxt.setAttribute("y", "174");
    rootTxt.setAttribute("text-anchor", "middle");
    rootTxt.setAttribute("fill", "#FFFFFF");
    rootTxt.setAttribute("font-size", "17");
    rootTxt.setAttribute("font-weight", "700");
    rootTxt.textContent = "五上语文期末复习索引";
    rootG.appendChild(rootTxt);

    var rootSub = document.createElementNS(svgNS, "text");
    rootSub.setAttribute("x", "129");
    rootSub.setAttribute("y", "197");
    rootSub.setAttribute("text-anchor", "middle");
    rootSub.setAttribute("fill", "#E8F1F8");
    rootSub.setAttribute("font-size", "14");
    rootSub.textContent = "五大板块 · 点击节点看短笔记";
    rootG.appendChild(rootSub);
    svg.appendChild(rootG);

    DATA.mindmapBranches.forEach(function (br, idx) {
      var y = 22 + idx * 66;
      var cy = y + 26;
      var isAct = br.id === activeBranchId;

      var path = document.createElementNS(svgNS, "path");
      path.setAttribute("d", "M 234 178 C 290 178, 290 " + cy + ", 344 " + cy);
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", isAct ? "#D94E28" : "#9AA5B1");
      path.setAttribute("stroke-width", isAct ? "3" : "1.8");
      svg.appendChild(path);

      var g = document.createElementNS(svgNS, "g");
      g.style.cursor = "pointer";
      var rect = document.createElementNS(svgNS, "rect");
      rect.setAttribute("x", "344");
      rect.setAttribute("y", String(y));
      rect.setAttribute("width", "490");
      rect.setAttribute("height", "52");
      rect.setAttribute("rx", "10");
      rect.setAttribute("fill", isAct ? "#FCEEE9" : "#FBF9F5");
      rect.setAttribute("stroke", isAct ? "#D94E28" : "#CBD2D9");
      rect.setAttribute("stroke-width", isAct ? "2.5" : "1.2");
      g.appendChild(rect);

      var t1 = document.createElementNS(svgNS, "text");
      t1.setAttribute("x", "360");
      t1.setAttribute("y", String(y + 22));
      t1.setAttribute("fill", isAct ? "#D94E28" : "#1C252E");
      t1.setAttribute("font-size", "16");
      t1.setAttribute("font-weight", "700");
      t1.textContent = (isAct ? "★ 当前模块：" : "") + br.label;
      g.appendChild(t1);

      var t2 = document.createElementNS(svgNS, "text");
      t2.setAttribute("x", "360");
      t2.setAttribute("y", String(y + 42));
      t2.setAttribute("fill", "#4E5B68");
      t2.setAttribute("font-size", "14");
      t2.textContent = br.summary;
      g.appendChild(t2);

      g.addEventListener("click", function () {
        activeBranchId = br.id;
        renderMindmapSVG();
      });
      svg.appendChild(g);
    });

    wrap.innerHTML = "";
    wrap.appendChild(svg);

    var curBr = DATA.mindmapBranches.find(function (b) { return b.id === activeBranchId; }) || DATA.mindmapBranches[0];
    detail.innerHTML =
      "<div><b>当前定位：</b>语文 → " + curBr.label + "</div>" +
      '<div style="margin-top:4px;"><b>📝 本子记这句（20秒抄完）：</b><span>' + curBr.note + "</span></div>";
  }

  function renderDayStrip() {
    var strip = document.getElementById("dayStrip");
    strip.innerHTML = "";
    DATA.days.forEach(function (d) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "day-btn" + (state.activeDay === d.day ? " active" : "");
      btn.innerHTML =
        '<span class="d-top">' + (d.isToday ? "★ 今天必做" : "每日标准复习") + " · " + d.shortTab + "</span>" +
        '<span class="d-name">' + d.subTab + "</span>";
      btn.addEventListener("click", function () {
        stopInlineAudio();
        state.activeDay = d.day;
        state.activeStep = 0;
        saveState();
        renderAll();
      });
      strip.appendChild(btn);
    });

    var pBtn = document.createElement("button");
    pBtn.type = "button";
    pBtn.className = "day-btn parent-tab" + (state.activeDay === 7 ? " active" : "");
    var wrongCount = Object.keys(state.wrongDicts).filter(function (k) { return state.wrongDicts[k]; }).length;
    pBtn.innerHTML =
      '<span class="d-top">家长拿着索引纸</span>' +
      '<span class="d-name">3分钟抽查台' + (wrongCount ? " (待复查" + wrongCount + ")" : "") + "</span>";
    pBtn.addEventListener("click", function () {
      stopInlineAudio();
      state.activeDay = 7;
      saveState();
      renderAll();
    });
    strip.appendChild(pBtn);
  }

  function renderParentConsole(container) {
    var pool = DATA.spotCheckPool;
    var s = state.spotSeed || 0;
    var pItem = pool.pinyin[s % pool.pinyin.length];
    var aItem = pool.annotations[s % pool.annotations.length];
    var cItem = pool.characters[s % pool.characters.length];
    var tItem = pool.templates[s % pool.templates.length];

    var wrongIds = Object.keys(state.wrongDicts).filter(function (k) { return state.wrongDicts[k]; });
    var wrongListHtml = "";
    if (wrongIds.length > 0) {
      var items = [];
      DATA.days.forEach(function (d) {
        d.dictations.forEach(function (dt) {
          if (state.wrongDicts[dt.id]) {
            items.push("<li><b>" + dt.answer + "</b> — " + dt.prompt + "（提醒：" + dt.focus + "）</li>");
          }
        });
      });
      wrongListHtml =
        '<div class="short-notes-bar" style="border-left-color:var(--vermilion);margin-bottom:14px;">' +
        '<div class="sn-title" style="color:var(--vermilion);"><span>哥哥待返场重默清单（共 ' + items.length + ' 处）</span>' +
        '<button type="button" class="pill-btn" id="clearWrongBtn">全部已过关清空</button></div>' +
        '<ul class="sn-list">' + items.join("") + "</ul></div>";
    }

    container.innerHTML =
      '<div class="day-header">' +
      '<div class="day-kicker"><span class="badge-today">家长专用 · 零备课</span><span>手里拿着学校发的2页《五上语文期末复习索引》，每天只花3–5分钟按下面4步反抽</span></div>' +
      '<h1 class="day-headline">怎么用这张索引纸高效抽查哥哥（防“顺背假熟”与“会背写错字”）</h1>' +
      "</div>" +
      wrongListHtml +
      '<div class="spot-box">' +
      '<div class="sec-head"><h3>🎲 今日随机 3 分钟四步抽查单（第 ' + (s + 1) + ' 组）</h3>' +
      '<button type="button" class="pill-btn primary" id="nextSpotBtn">换一组随机抽查题</button></div>' +
      buildSpotCard("sp1", "第 1 步（30秒 · 折住拼音只露汉字）", pItem.q, pItem.a) +
      buildSpotCard("sp2", "第 2 步（1分钟 · 必抽古诗文单字注释 & 文学常识）", aItem.q, aItem.a) +
      buildSpotCard("sp3", "第 3 步（1.5分钟 · 不抄全文，白纸只写4个高频错字）", cItem.q, cItem.a) +
      buildSpotCard("sp4", "第 4 步（30秒 · 说明文/扩写模板口头踩点）", tItem.q, tItem.a) +
      "</div>" +
      '<div class="section-block" style="margin-top:22px;">' +
      '<div class="sec-head"><h3>📋 整张《复习索引》五大板块家长抽查方法速查表</h3></div>' +
      '<div class="clean-table-wrap"><table class="clean-table">' +
      "<thead><tr><th>索引板块</th><th>错误低效查法（费时易逆反）</th><th>3分钟高效抽查动作（直击扣分点）</th></tr></thead>" +
      "<tbody>" +
      "<tr><td><b>一、字词</b>（多音字+11易错音）</td><td>看着带拼音的原卷顺念一遍</td><td>把索引纸上那行拼音<b>往后折住或拿尺挡住</b>，打乱顺序指“栩、勉强、泥淖、皲裂、水浒传”，错1个圈出来明早再指一次。</td></tr>" +
      "<tr><td><b>二、词句</b>（词表+25四字词+P100/113）</td><td>25个四字词罚抄两遍</td><td>你念词义或念整个词，让他<b>只在草稿纸写最易错的那1个单字</b>（如念“心浮气躁”只写“躁”，念“一张一弛”只写“弛”）；P100画面口头说3个“一会儿”。</td></tr>" +
      "<tr><td><b>三、阅读</b>（三大答题模板）</td><td>只问“这是什么说明方法”</td><td>追问后半句作用踩分词：听到列数字必答<b>“具体准确”</b>，作比较必答<b>“突出强调”</b>，删词题必答齐<b>“不能删+本义+文中义删后不符+准确性严谨性”</b>4句。</td></tr>" +
      "<tr><td><b>四、积累 & 五、常识</b>（8篇+注释）</td><td>从头顺背全文、忽略小字注释</td><td>索引专门加粗了<b>“古诗、古文的注释都要复习”</b>：抽背中间1句，立刻反问句里1个单字意思（急=要紧、识zhì=记住、为=因为、鉴=镜子），再默“谢婉莹、朱熹”。</td></tr>" +
      "</tbody></table></div></div>";

    var nextBtn = document.getElementById("nextSpotBtn");
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        state.spotSeed = (state.spotSeed || 0) + 1;
        state.spotRevealed = {};
        saveState();
        renderAll();
      });
    }
    var clrBtn = document.getElementById("clearWrongBtn");
    if (clrBtn) {
      clrBtn.addEventListener("click", function () {
        state.wrongDicts = {};
        saveState();
        renderAll();
      });
    }
    container.querySelectorAll("[data-spot-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var k = btn.getAttribute("data-spot-toggle");
        state.spotRevealed[k] = !state.spotRevealed[k];
        saveState();
        renderAll();
      });
    });
  }

  function buildSpotCard(key, stepTag, q, a) {
    var shown = !!state.spotRevealed[key];
    return (
      '<div class="spot-card">' +
      '<div class="spot-tag">' + stepTag + "</div>" +
      '<div style="font-size:18.5px;font-weight:700;">问哥哥：' + q + "</div>" +
      '<div><button type="button" class="pill-btn" data-spot-toggle="' + key + '">' +
      (shown ? "收起标准答案" : "👁 查看家长核对底牌") + "</button></div>" +
      (shown ? '<div class="dict-ans-box"><b>满分核对点：</b>' + a + "</div>" : "") +
      "</div>"
    );
  }

  function renderDayModule(container, d) {
    var br = DATA.mindmapBranches.find(function (b) { return b.id === d.mindmapBranchId; }) || DATA.mindmapBranches[0];
    var stepMeta = [
      { title: "先学与讲解", sub: "每块自带精讲语音" },
      { title: "真人发音朗读", sub: "每篇原位跟读·接下句" },
      { title: "三阶遮字背诵", sub: "防假熟·必考单字注释" },
      { title: "听报动笔默写", sub: "每题独立报音·错词返场" }
    ];

    var notesHtml = d.shortNotes.map(function (n) { return "<li>" + n + "</li>"; }).join("");
    var tabsHtml = stepMeta.map(function (sm, idx) {
      var doneKey = d.day + "-" + idx;
      var cls = "step-tab" + (state.activeStep === idx ? " active" : "") + (state.doneSteps[doneKey] ? " done" : "");
      return (
        '<button type="button" class="' + cls + '" data-step="' + idx + '">' +
        '<span class="step-num">' + (idx + 1) + "</span>" +
        '<span class="step-label"><b>第' + (idx + 1) + "步 · " + sm.title + "</b><span>" + sm.sub + "</span></span>" +
        "</button>"
      );
    }).join("");

    container.innerHTML =
      '<div class="day-header">' +
      '<div class="day-kicker">' +
      (d.isToday ? '<span class="badge-today">今天下午 15:30–16:10 独立模块</span>' : "") +
      "<span>" + d.dateLabel + "</span>" +
      '<button type="button" class="mindmap-chip" id="dayMindmapBtn">🗺 脑图定位：语文 → ' + br.label + "（点看全图）</button>" +
      "</div>" +
      '<h1 class="day-headline">' + d.headline + "</h1>" +
      '<p style="color:var(--ink-secondary);font-size:16px;"><b>进度衔接：</b>' + d.progressLinkNote + "</p>" +
      '<div class="short-notes-bar">' +
      '<div class="sn-title"><span>📝 笔记核心点（短而直接 · 错题本只记这3句，20秒抄完）</span>' +
      '<button type="button" class="pill-btn" id="copyNotesBtn">复制本节短笔记</button></div>' +
      '<ul class="sn-list">' + notesHtml + "</ul></div>" +
      "</div>" +
      '<div class="step-tabs">' + tabsHtml + "</div>" +
      '<div class="stage-panel" id="stagePanel"></div>';

    document.getElementById("dayMindmapBtn").addEventListener("click", function () {
      openMindmap(d.mindmapBranchId);
    });

    document.getElementById("copyNotesBtn").addEventListener("click", function (e) {
      var text = d.shortNotes.join("\n");
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(function (err) { return String(err); });
      }
      e.target.textContent = "✓ 已复制3句短笔记";
    });

    container.querySelectorAll("[data-step]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        stopInlineAudio();
        state.activeStep = parseInt(btn.getAttribute("data-step"), 10) || 0;
        saveState();
        renderAll();
      });
    });

    var panel = document.getElementById("stagePanel");
    if (state.activeStep === 0) renderStep1Learn(panel, d);
    else if (state.activeStep === 1) renderStep2ReadAloud(panel, d);
    else if (state.activeStep === 2) renderStep3Recite(panel, d);
    else renderStep4Dictate(panel, d);
  }

  function renderDualClips(dualList) {
    if (!dualList || !dualList.length) return "";
    return (
      '<div class="ia-dual-grid">' +
      dualList.map(function (c) {
        return buildInlineAudioStrip(c.clipId, c.clipLabel, false);
      }).join("") +
      "</div>"
    );
  }

  function renderStep1Learn(panel, d) {
    stopInlineAudio();
    var html = "";
    d.learnBlocks.forEach(function (blk) {
      if (blk.type === "polyphone_only") {
        var polyCards = DATA.polyphones.map(function (p, pIdx) {
          var chosen = state.polyAnswers[pIdx];
          var opts = p.options.map(function (opt, oIdx) {
            var c = "opt-chip";
            if (typeof chosen === "number") {
              if (oIdx === p.answer) c += " correct";
              else if (oIdx === chosen) c += " wrong";
            }
            return '<button type="button" class="' + c + '" data-poly="' + pIdx + '" data-opt="' + oIdx + '">' + opt + "</button>";
          }).join("");
          return (
            '<div class="py-item">' +
            '<div class="py-word">多音字：【' + p.char + "】</div>" +
            '<div class="py-tip">' + p.rule + "</div>" +
            '<div style="font-size:16px;font-weight:600;margin-top:4px;">' + p.quiz + "</div>" +
            '<div class="opt-row">' + opts + "</div>" +
            "</div>"
          );
        }).join("");

        html +=
          '<div class="section-block">' +
          '<div class="sec-head"><h3>' + blk.title + "</h3></div>" +
          '<p class="sec-hint">' + blk.hint + "</p>" +
          buildInlineAudioStrip(blk.clipId, blk.clipLabel, false) +
          '<div class="pinyin-grid">' + polyCards + "</div>" +
          "</div>";
      } else if (blk.type === "hard_pinyin_only") {
        var pyCards = DATA.hardPronunciations.map(function (hp) {
          var masked = state.pinyinMasked;
          return (
            '<div class="py-item">' +
            '<div class="py-word">' + hp.word + "</div>" +
            '<div class="py-phonetic' + (masked ? " masked" : "") + '">' +
            (masked ? "点右上“显示全部拼音”核对" : hp.pinyin + "（防误读 " + hp.wrong + "）") +
            "</div>" +
            '<div class="py-tip">' + hp.tip + "</div>" +
            "</div>"
          );
        }).join("");

        html +=
          '<div class="section-block">' +
          '<div class="sec-head"><h3>' + blk.title + "</h3>" +
          '<button type="button" class="pill-btn" id="toggleMaskPyBtn">' +
          (state.pinyinMasked ? "显示全部拼音" : "遮住拼音自测读音") + "</button></div>" +
          '<p class="sec-hint">' + blk.hint + "</p>" +
          buildInlineAudioStrip(blk.clipId, blk.clipLabel, false) +
          '<div class="pinyin-grid">' + pyCards + "</div>" +
          "</div>";
      } else if (blk.type === "lit_commonsense") {
        var rows = DATA.litCommonsense.map(function (item) {
          return "<tr><td><b>" + item.work + "</b></td><td><b>" + item.author + "</b></td><td>" + item.key + "</td></tr>";
        }).join("");
        html +=
          '<div class="section-block">' +
          '<div class="sec-head"><h3>' + blk.title + '</h3><span class="sec-hint">' + blk.hint + "</span></div>" +
          renderDualClips(blk.dualClips) +
          '<div class="clean-table-wrap"><table class="clean-table">' +
          "<thead><tr><th>课文篇目</th><th>作者与朝代/原名</th><th>快速记忆线索与写字提醒</th></tr></thead>" +
          "<tbody>" + rows + "</tbody></table></div></div>";
      } else if (blk.type === "template_delete_word") {
        var stepsHtml = blk.steps.map(function (s) {
          return '<div class="spot-card" style="padding:10px 14px;"><b>' + s + "</b></div>";
        }).join("");
        html +=
          '<div class="section-block">' +
          '<div class="sec-head"><h3>' + blk.title + "</h3></div>" +
          '<p class="sec-hint"><b>【原题示例】</b>' + blk.exampleStem + "</p>" +
          buildInlineAudioStrip(blk.clipId, blk.clipLabel, false) +
          '<div style="display:grid;gap:8px;">' + stepsHtml + "</div></div>";
      } else if (blk.type === "idioms_chunk") {
        var idCards = blk.idioms.map(function (w) {
          return '<div class="py-item" style="font-size:17.5px;font-weight:600;">' + w + "</div>";
        }).join("");
        html +=
          '<div class="section-block">' +
          '<div class="sec-head"><h3>' + blk.title + "</h3></div>" +
          renderDualClips(blk.dualClips) +
          '<div class="pinyin-grid">' + idCards + "</div></div>";
      } else if (blk.type === "expository_table" || blk.type === "scene_expand") {
        var h1 = blk.type === "scene_expand" ? "索引原句（课本P100）" : "题型 / 说明方法";
        var h2 = blk.type === "scene_expand" ? "把画面写具体窍门" : "识别标志词";
        var h3 = blk.type === "scene_expand" ? "索引标准扩写范例" : "标准答题模板（踩分句）";
        var trs = blk.rows.map(function (r) {
          return "<tr><td><b>" + r[0] + "</b></td><td>" + r[1] + "</td><td>" + r[2] + "</td></tr>";
        }).join("");
        html +=
          '<div class="section-block">' +
          '<div class="sec-head"><h3>' + blk.title + "</h3></div>" +
          (blk.clipId ? buildInlineAudioStrip(blk.clipId, blk.clipLabel, false) : "") +
          '<div class="clean-table-wrap"><table class="clean-table">' +
          "<thead><tr><th>" + h1 + "</th><th>" + h2 + "</th><th>" + h3 + "</th></tr></thead>" +
          "<tbody>" + trs + "</tbody></table></div></div>";
      }
    });

    html += buildStepFooter(d, 0, "已经看懂规律，进入第 2 步：真人发音朗读 →");
    panel.innerHTML = html;

    wireInlineAudioStrips(panel);

    panel.querySelectorAll("[data-poly]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var pIdx = parseInt(btn.getAttribute("data-poly"), 10);
        var oIdx = parseInt(btn.getAttribute("data-opt"), 10);
        state.polyAnswers[pIdx] = oIdx;
        saveState();
        renderStep1Learn(panel, d);
      });
    });

    var togglePy = document.getElementById("toggleMaskPyBtn");
    if (togglePy) {
      togglePy.addEventListener("click", function () {
        state.pinyinMasked = !state.pinyinMasked;
        saveState();
        renderStep1Learn(panel, d);
      });
    }
    wireStepFooter(panel, d, 0);
  }

  function renderStep2ReadAloud(panel, d) {
    stopInlineAudio();
    var sheets = d.readTexts.map(function (rt) {
      var linesHtml = rt.lines.map(function (ln) {
        var displayLn = state.showSlashes ? ln : ln.replace(/\s*\/\s*/g, "");
        return "<div>" + displayLn + "</div>";
      }).join("");
      return (
        '<div class="text-sheet">' +
        '<div class="sheet-title-row">' +
        '<span class="sheet-title">' + rt.title + "</span>" +
        '<span class="sec-hint">音频紧贴本篇正文，边看字形边出声跟读</span>' +
        "</div>" +
        buildInlineAudioStrip(rt.clipId, rt.clipLabel, true) +
        '<div class="sheet-lines">' + linesHtml + "</div>" +
        "</div>"
      );
    }).join("");

    panel.innerHTML =
      '<div class="section-block">' +
      '<div class="sec-head"><h3>第 2 步 · 跟着每段框内真人老师大声朗读（眼看字形、耳听声调、口读节奏）</h3></div>' +
      '<div class="recite-toolbar">' +
      '<button type="button" class="pill-btn" id="toggleSlashesBtn">朗读停顿斜线：' + (state.showSlashes ? "开" : "关") + "</button>" +
      '<button type="button" class="pill-btn vermilion" id="partnerModeBtn">读上句·留4秒接下句陪练：' + (state.partnerPause ? "已开启" : "关") + "</button>" +
      "</div>" +
      (state.partnerPause
        ? '<p class="sec-hint" style="color:var(--vermilion);font-weight:600;">陪练已开启：点击任一篇框内的“▶ 听本段”，老师每读约 8 秒会自动暂停 4 秒等你出声接下句！</p>'
        : '<p class="sec-hint">提示：每篇古诗文的朗读音轨就在它自己的框里，不用往顶上翻；先跟着出声读 2 遍再进下一步遮字背诵。</p>') +
      sheets +
      "</div>" +
      buildStepFooter(d, 1, "已经大声读顺，进入第 3 步：三阶遮字背诵与注释关 →");

    wireInlineAudioStrips(panel);

    document.getElementById("toggleSlashesBtn").addEventListener("click", function () {
      state.showSlashes = !state.showSlashes;
      saveState();
      renderStep2ReadAloud(panel, d);
    });
    document.getElementById("partnerModeBtn").addEventListener("click", function () {
      state.partnerPause = !state.partnerPause;
      saveState();
      renderStep2ReadAloud(panel, d);
    });

    wireStepFooter(panel, d, 1);
  }

  function renderStep3Recite(panel, d) {
    stopInlineAudio();
    var lvl = state.maskLevel || 1;
    var sheets = d.readTexts.map(function (rt, rIdx) {
      var clausesHtml = rt.clauses.map(function (cl) {
        var maskText = "";
        if (lvl === 0) {
          maskText = cl.body;
        } else if (lvl === 1) {
          maskText = "【提示：" + cl.cue + " · 点此核对】";
        } else if (lvl === 2) {
          maskText = cl.body.slice(0, 1) + "……（点此核对全文）";
        } else {
          maskText = "＿＿＿＿＿＿（全遮盲背 · 点此核对）";
        }
        return (
          '<div style="margin-bottom:8px;">' +
          "<span>" + (lvl === 3 ? "（上句亦遮）" : cl.prefix) + "</span>" +
          (lvl === 0
            ? "<b>" + cl.body + "</b>"
            : '<button type="button" class="clause-blank" data-full="' + cl.prefix + cl.body + '">' + maskText + "</button>") +
          "</div>"
        );
      }).join("");

      var annotsHtml = rt.annotations.map(function (an, aIdx) {
        var key = d.day + "-" + rIdx + "-" + aIdx;
        var open = !!state.flippedAnnots[key];
        return (
          '<button type="button" class="annot-card" data-annot="' + key + '">' +
          '<span class="annot-key">重点注释：' + an.k + "</span>" +
          '<span class="annot-val">' + (open ? an.v : "先自己说意思 → 点此翻看标准注释") + "</span>" +
          "</button>"
        );
      }).join("");

      return (
        '<div class="text-sheet">' +
        '<div class="sheet-title-row"><span class="sheet-title">' + rt.title + "</span>" +
        '<span class="sec-hint">索引硬要求：古诗、古文的注释都要复习</span></div>' +
        buildInlineAudioStrip(rt.clipId, "背卡壳时点此听本篇原声提示：" + rt.title, false) +
        '<div class="sheet-lines">' + clausesHtml + "</div>" +
        '<div class="annot-grid">' + annotsHtml + "</div>" +
        "</div>"
      );
    }).join("");

    panel.innerHTML =
      '<div class="section-block">' +
      '<div class="sec-head"><h3>第 3 步 · 三阶遮字推骨牌背诵 + 必考单字注释翻牌</h3></div>' +
      '<div class="recite-toolbar">' +
      '<button type="button" class="mask-btn' + (lvl === 1 ? " active" : "") + '" data-lvl="1">第1阶 · 骨架提示导背</button>' +
      '<button type="button" class="mask-btn' + (lvl === 2 ? " active" : "") + '" data-lvl="2">第2阶 · 仅留首字</button>' +
      '<button type="button" class="mask-btn' + (lvl === 3 ? " active" : "") + '" data-lvl="3">第3阶 · 全遮脱稿盲背</button>' +
      '<button type="button" class="mask-btn' + (lvl === 0 ? " active" : "") + '" data-lvl="0">显示原文核对</button>' +
      "</div>" +
      sheets +
      "</div>" +
      buildStepFooter(d, 2, "背诵与注释已过关，进入第 4 步：听报动笔默写 →");

    wireInlineAudioStrips(panel);

    panel.querySelectorAll("[data-lvl]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.maskLevel = parseInt(btn.getAttribute("data-lvl"), 10);
        saveState();
        renderStep3Recite(panel, d);
      });
    });

    panel.querySelectorAll(".clause-blank").forEach(function (btn) {
      btn.addEventListener("click", function () {
        btn.classList.add("revealed");
        btn.textContent = btn.getAttribute("data-full");
      });
    });

    panel.querySelectorAll("[data-annot]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var k = btn.getAttribute("data-annot");
        state.flippedAnnots[k] = !state.flippedAnnots[k];
        saveState();
        renderStep3Recite(panel, d);
      });
    });

    wireStepFooter(panel, d, 2);
  }

  function renderStep4Dictate(panel, d) {
    stopInlineAudio();
    var rowsHtml = d.dictations.map(function (dt, idx) {
      var isWrong = !!state.wrongDicts[dt.id];
      return (
        '<div class="dict-row">' +
        '<div class="dict-prompt">第 ' + (idx + 1) + " 题：" + dt.prompt + "</div>" +
        buildInlineAudioStrip(dt.clipId, dt.clipLabel || ("听第 " + (idx + 1) + " 题独立报默"), false) +
        '<div class="dict-input-row">' +
        '<input type="text" class="dict-input" placeholder="先在纸上写，也可在此输入核对" aria-label="默写核对输入">' +
        '<button type="button" class="pill-btn primary" data-dict-reveal="' + dt.id + '">核对红笔答案</button>' +
        '<button type="button" class="pill-btn' + (isWrong ? " vermilion" : "") + '" data-dict-wrong="' + dt.id + '">' +
        (isWrong ? "★ 已记入待重默" : "写错了·记入重默") + "</button>" +
        "</div>" +
        '<div class="dict-ans-box" id="ans-' + dt.id + '" hidden>' +
        '<span class="dict-ans-char">' + dt.answer + "</span>" +
        "<span><b>防错笔画：</b>" + dt.focus + "</span>" +
        "</div>" +
        "</div>"
      );
    }).join("");

    panel.innerHTML =
      '<div class="section-block">' +
      '<div class="sec-head"><h3>第 4 步 · 每题原位听音动笔默写（不罚抄全文，听哪题点哪题）</h3></div>' +
      '<div class="short-notes-bar" style="margin-bottom:14px;border-left-color:var(--pine);">' +
      "<b>✍️ 配套纸笔任务：</b>" + d.paperHomework +
      "</div>" +
      '<div class="dict-list">' + rowsHtml + "</div>" +
      "</div>" +
      buildStepFooter(d, 3, "✓ 完成本节四步通关，去家长3分钟抽查台核验 →");

    wireInlineAudioStrips(panel);

    panel.querySelectorAll("[data-dict-reveal]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-dict-reveal");
        var box = document.getElementById("ans-" + id);
        if (box) box.hidden = !box.hidden;
      });
    });

    panel.querySelectorAll("[data-dict-wrong]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-dict-wrong");
        state.wrongDicts[id] = !state.wrongDicts[id];
        saveState();
        renderDayStrip();
        renderStep4Dictate(panel, d);
      });
    });

    wireStepFooter(panel, d, 3);
  }

  function buildStepFooter(d, stepIdx, nextLabel) {
    return (
      '<div class="step-footer-nav">' +
      (stepIdx > 0
        ? '<button type="button" class="pill-btn" data-prev-step="' + (stepIdx - 1) + '">← 返回上一步</button>'
        : "<span></span>") +
      '<button type="button" class="pill-btn primary" data-next-step="' + stepIdx + '">' + nextLabel + "</button>" +
      "</div>"
    );
  }

  function wireStepFooter(panel, d, stepIdx) {
    var prev = panel.querySelector("[data-prev-step]");
    if (prev) {
      prev.addEventListener("click", function () {
        stopInlineAudio();
        state.activeStep = stepIdx - 1;
        saveState();
        renderAll();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
    var nxt = panel.querySelector("[data-next-step]");
    if (nxt) {
      nxt.addEventListener("click", function () {
        stopInlineAudio();
        state.doneSteps[d.day + "-" + stepIdx] = true;
        if (stepIdx < 3) {
          state.activeStep = stepIdx + 1;
        } else {
          state.activeDay = 7;
        }
        saveState();
        reportV2Record(stepIdx === 3 ? "day-complete" : "step-complete");
        renderAll();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
  }

  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") reportV2Record("leave");
  });
  window.addEventListener("pagehide", function () {
    reportV2Record("leave");
  });

  function renderAll() {
    renderDayStrip();
    var ws = document.getElementById("workspace");
    if (state.activeDay === 7) {
      renderParentConsole(ws);
    } else {
      var d = DATA.days.find(function (x) { return x.day === state.activeDay; }) || DATA.days[0];
      renderDayModule(ws, d);
    }
  }

  renderAll();
})();
