/* 《白鹭》 · 四幕水墨背诵舱 —— 五站渐进背诵主交互引擎（StudyPortal-V2，五上第22课）
   职责：顶部导航与总览仪表盘、五站事件委托、UTF-8 FNV-1a 真人神经语音播放器、
         L1~L4 四阶撤提示背诵验收、9词纸笔听写与8题两阶提示重做、双孩与正式/测试物理隔离上报。 */
(function () {
'use strict';

/* ---------- 1. 路由参数与物理隔离存储 ---------- */
var QS = new URLSearchParams(location.search);
var rawWho = QS.get('who') || QS.get('child') || 'kenton';
var WHO = rawWho === 'eddey' ? 'eddey' : 'kenton';
var TEST = QS.get('test') === '1' || QS.get('test') === 'true' || QS.get('mode') === 'test' || QS.get('parentTest') === '1';
var MODE = TEST ? 'test' : 'formal';
var STORAGE_KEY = 'sp2.bailu:' + WHO + ':' + MODE;
var CHILD_META = {
  kenton: { short: '哥', label: '哥哥 · Kenton', call: '哥哥' },
  eddey:  { short: '弟', label: '弟弟 · Eddey', call: '弟弟' }
};

var $ = function (sel, root) { return (root || document).querySelector(sel); };
var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
var esc = function (s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
};

function todayStr() {
  var d = new Date();
  var p = function (n) { return String(n).padStart(2, '0'); };
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}

function makeUid() {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') return window.crypto.randomUUID();
  return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9);
}

var roundId = makeUid();

function freshState() {
  return {
    v: 1,
    who: WHO,
    mode: MODE,
    createdAt: todayStr(),
    updatedAt: todayStr(),
    rate: 1,
    station: 'home',
    stationsDone: { st1: false, st2: false, st3: false, st4: false, st5: false },
    paraStatus: {},       // { '1'..'11': 'independent' | 'hinted' }
    retryBasket: [],      // [{ key, paraNo, clauseIdx, text, addedAt }]
    st1Quiz: {},          // { qid: { passed: true, wrongCount: 0, result: 'right'|'hinted' } }
    vocabVisited: {},     // { vid: true }
    dictation: { lastTotal: 0, lastRight: 0, wrongIds: [], allClear: false },
    quiz: {},             // { qid: { phase:'ask'|'hint1'|'explain_lock'|'redo'|'passed', attempts:0, grade:null, wrongOpts:[], lastVal:'' } }
    items: []             // 待上报流水 [{ id, kind, label, result, at, sent }]
  };
}

var storageOK = true;
function loadState() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    var parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || parsed.who !== WHO || (parsed.mode && parsed.mode !== MODE)) {
      return freshState();
    }
    var base = freshState();
    var merged = Object.assign(base, parsed);
    merged.who = WHO;
    merged.mode = MODE;
    merged.stationsDone = Object.assign(base.stationsDone, parsed.stationsDone || {});
    merged.paraStatus = Object.assign({}, parsed.paraStatus || {});
    merged.retryBasket = Array.isArray(parsed.retryBasket) ? parsed.retryBasket : [];
    merged.st1Quiz = Object.assign({}, parsed.st1Quiz || {});
    merged.vocabVisited = Object.assign({}, parsed.vocabVisited || {});
    merged.dictation = Object.assign(base.dictation, parsed.dictation || {});
    merged.quiz = Object.assign({}, parsed.quiz || {});
    merged.items = Array.isArray(parsed.items) ? parsed.items : [];
    if ([0.9, 1, 1.15].indexOf(Number(merged.rate)) === -1) merged.rate = 1;
    else merged.rate = Number(merged.rate);
    return merged;
  } catch (e) {
    storageOK = false;
    return freshState();
  }
}

var state = loadState();

function saveState() {
  state.updatedAt = todayStr();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    storageOK = true;
  } catch (e) {
    storageOK = false;
  }
}

/* ---------- 2. 临时会话 UI 状态（不进长期存档） ---------- */
var ui = {
  audioStatus: '尚未播放 · 点「测试声音」试听真人朗读',
  audioWarn: false,
  playingTag: '',
  // 第1站
  activeAct: 'opening',
  st1TryWrong: {}, // { qid: [optIdx...] }
  // 第2站
  compareBird: 'baihe',
  activePart: 'suomao',
  lengthDelta: 0,
  toneDelta: 0,
  flipStates: {},  // { vid: 0|1|2 }
  // 第3站
  activeScene: 'fishing',
  activeHotspot: 'egret',
  endingStep: 1,
  // 第4站
  scope: 'form',   // 'form' | 'scenes' | 'ending' | 'all' | 'retry'
  level: 'L1',     // 'L1' | 'L2' | 'L3' | 'L4'
  clozeOpen: {},   // { segId: true }
  l3Open: {},      // { paraNo: true }
  l4Mode: 'closed',// 'closed' | 'chain'
  l4Closed: {},    // { paraNo: { peeked:false, revealed:false, stuck:{}, doneMsg:'' } }
  l4Chain: { order: 'seq', pairs: [], index: 0, revealed: false, finished: false, rightCount: 0, stuckCount: 0 },
  retryTestKey: '',
  retryRevealed: false,
  // 回声跟读进度
  echo: { active: false, paused: false, paraNo: 0, clauseKey: '', label: '', pct: 0 },
  // 第5站 听写微舱
  dict: { phase: 'ready', previewOpen: false, paceSec: 5, wordIds: [], index: 0, paused: false, checkedWrong: {}, statusText: '' }
};

/* ---------- 3. 学情统计与 V2Records 上报 ---------- */
function countMastery() {
  var indep = 0, hinted = 0;
  for (var i = 1; i <= 11; i++) {
    var st = state.paraStatus[String(i)];
    if (st === 'independent') indep++;
    else if (st === 'hinted') hinted++;
  }
  var qRight = 0;
  var qItems = (getData().quizItems || []);
  qItems.forEach(function (it) {
    var rec = state.quiz[it.id];
    if (rec && rec.phase === 'passed' && rec.grade === 'right') qRight++;
  });
  return { independentParas: indep, hintedParas: hinted, quizRight: qRight, totalParas: 11 };
}

function logItem(id, kind, result, extra) {
  var entry = Object.assign({
    id: String(id),
    kind: kind,
    result: result,
    at: new Date().toISOString(),
    sent: false
  }, extra || {});
  state.items.push(entry);
  if (state.items.length > 350) state.items = state.items.slice(-350);
  saveState();
}

function sendReport(triggerKind, forceSend) {
  var unsent = state.items.filter(function (x) { return x && !x.sent; });
  if (!unsent.length && !forceSend) return;
  var summary = countMastery();
  var payloadItems = unsent.map(function (x) {
    var copy = Object.assign({}, x);
    delete copy.sent;
    return copy;
  });
  try {
    if (window.V2Records && typeof window.V2Records.enqueue === 'function') {
      window.V2Records.enqueue({
        app: 'bailu',
        who: WHO,
        subject: 'chinese',
        mode: MODE,
        roundId: roundId,
        kind: triggerKind || 'progress',
        summary: summary,
        items: payloadItems
      });
    }
  } catch (e) {}
  unsent.forEach(function (x) { x.sent = true; });
  saveState();
}

/* ---------- 4. 真人神经网络语音引擎（UTF-8 FNV-1a，严格零机械音回退） ---------- */
var AUDIO_BASE = '../../audio/v2-bailu/';
var manifestHashes = new Set();
var manifestReady = false;
var activeAudio = null;
var audioEpoch = 0;
var seqTimer = 0;
var barTimer = 0;

function fnv1a(str) {
  var x = 0x811c9dc5;
  var bytes = new TextEncoder().encode(str);
  for (var i = 0; i < bytes.length; i++) {
    x ^= bytes[i];
    x = Math.imul(x, 0x01000193) >>> 0;
  }
  return x.toString(16).padStart(8, '0');
}

function hashText(text) {
  var clean = String(text || '').trim();
  return clean ? fnv1a('zh|' + clean) : '';
}

function audioSrcFor(text) {
  var h = hashText(text);
  return h ? (AUDIO_BASE + h + '.mp3') : '';
}

function preloadManifest() {
  try {
    fetch(AUDIO_BASE + '_manifest.json', { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (cfg) {
        if (cfg && Array.isArray(cfg.items)) {
          cfg.items.forEach(function (it) {
            var lang = (it && it.lang) || 'zh';
            var txt = String((it && it.text) || '').trim();
            if (txt) manifestHashes.add(fnv1a(lang + '|' + txt));
          });
          manifestReady = manifestHashes.size > 0;
        }
      })
      .catch(function () {});
  } catch (e) {}
}

function hasRecordedHash(text) {
  var clean = String(text || '').trim();
  if (!clean) return false;
  if (!manifestReady) return true;
  return manifestHashes.has(hashText(clean));
}

function updateTopStopBtn(on) {
  var btn = $('#topStopBtn');
  if (!btn) return;
  if (on) btn.classList.remove('hide');
  else btn.classList.add('hide');
}

function setAudioFeedback(msg, isWarn) {
  ui.audioStatus = msg;
  ui.audioWarn = !!isWarn;
  var box = $('#audioStatusText');
  if (box) {
    box.textContent = msg;
    box.style.color = isWarn ? 'var(--seal)' : 'var(--me-d)';
  }
}

function stopAudio(opts) {
  audioEpoch++;
  if (seqTimer) { clearTimeout(seqTimer); seqTimer = 0; }
  if (barTimer) { clearInterval(barTimer); barTimer = 0; }
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.removeAttribute('src');
      activeAudio.load();
    } catch (e) {}
    activeAudio = null;
  }
  ui.playingTag = '';
  var wasEcho = ui.echo.active;
  ui.echo.active = false;
  ui.echo.paused = false;
  ui.echo.pct = 0;
  ui.echo.clauseKey = '';
  updateTopStopBtn(false);
  if (!(opts && opts.silent) && wasEcho) {
    refreshEchoDom();
  }
}

function waitMs(ms, myEpoch) {
  return new Promise(function (resolve) {
    if (myEpoch !== audioEpoch) { resolve(false); return; }
    seqTimer = setTimeout(function () {
      seqTimer = 0;
      resolve(myEpoch === audioEpoch);
    }, Math.max(0, ms));
  });
}

/* 播放单条文本 MP3，返回 Promise<{ ok, durationMs, cancelled }> */
function playSingleText(text, myEpoch) {
  return new Promise(function (resolve) {
    var clean = String(text || '').trim();
    if (!clean || myEpoch !== audioEpoch) {
      resolve({ ok: false, durationMs: 0, cancelled: true });
      return;
    }
    if (manifestReady && !manifestHashes.has(hashText(clean))) {
      setAudioFeedback('该句录音未加载', true);
      toast('该句录音未加载');
      resolve({ ok: false, durationMs: 0, cancelled: false });
      return;
    }
    var src = audioSrcFor(clean);
    var a = new Audio(src);
    var rate = Number(state.rate) || 1;
    try {
      a.defaultPlaybackRate = rate;
      a.playbackRate = rate;
    } catch (e) {}
    activeAudio = a;
    updateTopStopBtn(true);
    var settled = false;
    var t0 = Date.now();
    var guard = setTimeout(function () { finish(false, false); }, 35000);

    function finish(ok, cancelled) {
      if (settled) return;
      settled = true;
      clearTimeout(guard);
      var elapsed = Date.now() - t0;
      var dur = (a.duration && isFinite(a.duration) && a.duration > 0)
        ? Math.round((a.duration * 1000) / rate)
        : Math.max(1400, elapsed);
      if (myEpoch === audioEpoch && activeAudio === a) {
        activeAudio = null;
        updateTopStopBtn(false);
      }
      if (!ok && !cancelled && myEpoch === audioEpoch) {
        setAudioFeedback('该句录音未加载', true);
        toast('该句录音未加载');
      }
      resolve({ ok: ok, durationMs: dur, cancelled: !!cancelled });
    }

    a.addEventListener('loadedmetadata', function () {
      try { a.playbackRate = rate; } catch (e) {}
    });
    a.addEventListener('ended', function () {
      finish(true, myEpoch !== audioEpoch);
    });
    a.addEventListener('error', function () {
      finish(false, myEpoch !== audioEpoch);
    });
    var p = a.play();
    if (p && typeof p.catch === 'function') {
      p.catch(function () {
        finish(false, myEpoch !== audioEpoch);
      });
    }
  });
}

/* 从候选文本里选一条已合成文本播放 */
function resolveBestAudioText(candidates) {
  var list = (Array.isArray(candidates) ? candidates : [candidates])
    .map(function (t) { return String(t || '').trim(); })
    .filter(Boolean);
  if (!list.length) return '';
  if (manifestReady) {
    for (var i = 0; i < list.length; i++) {
      if (manifestHashes.has(hashText(list[i]))) return list[i];
    }
  }
  return list[0];
}

async function playCandidates(candidates, label) {
  stopAudio({ silent: true });
  var chosen = resolveBestAudioText(candidates);
  if (!chosen) {
    setAudioFeedback('该句录音未加载', true);
    toast('该句录音未加载');
    return false;
  }
  var my = ++audioEpoch;
  setAudioFeedback('正在朗读（' + formatRate(state.rate) + '）：' + (label || chosen.slice(0, 18)), false);
  var res = await playSingleText(chosen, my);
  if (res.ok && my === audioEpoch) {
    setAudioFeedback('✓ 朗读完成（' + formatRate(state.rate) + '）', false);
  }
  return res.ok;
}

/* 播放一段内一串文本（用于词块拼成的分句或连读） */
async function playTextQueue(texts, myEpoch) {
  var list = texts.map(function (t) { return String(t || '').trim(); }).filter(Boolean);
  if (!list.length) return { ok: false, durationMs: 0 };
  var totalMs = 0;
  for (var i = 0; i < list.length; i++) {
    if (myEpoch !== audioEpoch) return { ok: false, durationMs: totalMs, cancelled: true };
    var r = await playSingleText(list[i], myEpoch);
    if (!r.ok) return { ok: false, durationMs: totalMs, cancelled: r.cancelled };
    totalMs += r.durationMs;
  }
  return { ok: true, durationMs: totalMs };
}

/* 页面隐藏时自动暂停音频并补发进度 */
document.addEventListener('visibilitychange', function () {
  if (document.visibilityState === 'hidden') {
    if (ui.dict.phase === 'playing') ui.dict.paused = true;
    stopAudio({ silent: false });
    sendReport('leave', false);
  }
});
window.addEventListener('pagehide', function () {
  stopAudio({ silent: true });
  sendReport('leave', false);
});

/* ---------- 5. 数据契约防御层与分句解析 ---------- */
var FALLBACK_PARAS = [
  '白鹭是一首精巧的诗。',
  '色素的配合，身段的大小，一切都很适宜。',
  '白鹤太大而嫌生硬，即使如粉红的朱鹭或灰色的苍鹭，也觉得大了一些，而且太不寻常了。',
  '然而白鹭却因为它的常见，而被人忘却了它的美。',
  '那雪白的蓑毛，那全身的流线型结构，那铁色的长喙，那青色的脚，增之一分则嫌长，减之一分则嫌短，素之一忽则嫌白，黛之一忽则嫌黑。',
  '在清水田里，时有一只两只白鹭站着钓鱼，整个的田便成了一幅嵌在玻璃框里的画。田的大小好像是有心人为白鹭设计的镜匣。',
  '晴天的清晨，每每看见它孤独地站立于小树的绝顶，看来像是不安稳，而它却很悠然。这是别的鸟很难表现的一种嗜好。人们说它是在望哨，可它真是在望哨吗？',
  '黄昏的空中偶见白鹭的低飞，更是乡居生活中的一种恩惠。那是清澄的形象化，而且具有生命了。',
  '或许有人会感到美中不足，白鹭不会唱歌。',
  '但是白鹭本身不就是一首很优美的歌吗？——不，歌未免太铿锵了。',
  '白鹭实在是一首诗，一首韵在骨子里的散文诗。'
];

function getData() {
  var D = window.BAILU_DATA || {};
  var paras = Array.isArray(D.paragraphs) && D.paragraphs.length ? D.paragraphs : FALLBACK_PARAS.map(function (t, i) {
    var no = i + 1;
    var actId = no === 1 ? 'opening' : (no <= 5 ? 'form' : (no <= 8 ? 'scenes' : 'ending'));
    return { no: no, actId: actId, label: '第' + no + '段', text: t, audioText: t, leadCue: t.slice(0, 2) + '……', sceneHint: '', classNote: '', segments: [{ id: 'p' + no + 's1', text: t, audioText: t, cloze: false, role: 'plain' }] };
  });
  return {
    meta: D.meta || { lessonNo: 22, unit: '第七单元 · 自然之趣', title: '白鹭', author: '郭沫若', textbookNote: '本文作者郭沫若（1892—1978），选作课文时有改动。', totalParagraphs: 11 },
    testAudioText: D.testAudioText || '声音清楚，我们用四幕画境法一起背熟《白鹭》。',
    acts: Array.isArray(D.acts) ? D.acts : [],
    secrets: Array.isArray(D.secrets) ? D.secrets : [],
    skeletonQuiz: Array.isArray(D.skeletonQuiz) ? D.skeletonQuiz : [],
    paragraphs: paras,
    bodyParts: Array.isArray(D.bodyParts) ? D.bodyParts : [],
    scenes: Array.isArray(D.scenes) ? D.scenes : [],
    vocabCards: Array.isArray(D.vocabCards) ? D.vocabCards : [],
    mustWriteWords: Array.isArray(D.mustWriteWords) ? D.mustWriteWords : [],
    quizItems: Array.isArray(D.quizItems) ? D.quizItems : []
  };
}

function getPara(no) {
  var list = getData().paragraphs;
  for (var i = 0; i < list.length; i++) {
    if (Number(list[i].no) === Number(no)) return list[i];
  }
  return list[Number(no) - 1] || list[0];
}

function actLabelOf(actId) {
  var map = {
    opening: '第一幕 · 总起（第1段）',
    form:    '第二幕 · 外形与四嫌（第2–5段）',
    scenes:  '第三幕 · 三幅水墨画（第6–8段）',
    ending:  '第四幕 · 尾声升华（第9–11段）'
  };
  var acts = getData().acts;
  for (var i = 0; i < acts.length; i++) {
    if (acts[i].id === actId) return (acts[i].title || map[actId]) + (acts[i].range ? '（' + acts[i].range + '）' : '');
  }
  return map[actId] || '课文段落';
}

/* 把 para.segments 聚合成自然分句（兼容词块级 segments 与分句级 segments） */
function getClauses(para) {
  var segs = Array.isArray(para.segments) && para.segments.length
    ? para.segments
    : [{ id: 'p' + para.no + '_0', text: para.text, audioText: para.audioText || para.text, cloze: false, role: 'plain' }];
  var clauses = [];
  var bucket = [];
  for (var i = 0; i < segs.length; i++) {
    var seg = segs[i];
    bucket.push(seg);
    var t = String(seg.text || '');
    var isEnd = /[，。？！；：][”’）)]*$/.test(t) || i === segs.length - 1;
    if (isEnd) {
      var joined = bucket.map(function (s) { return s.text || ''; }).join('');
      var idx = clauses.length;
      clauses.push({
        key: 'p' + para.no + 'c' + idx,
        paraNo: Number(para.no),
        clauseIdx: idx,
        text: joined,
        segs: bucket.slice()
      });
      bucket = [];
    }
  }
  return clauses;
}

/* 为一个分句挑选 100% 存在于语音库里的播放队列 */
function audioQueueForClause(clause, para) {
  var full = String(clause.text || '').trim();
  var stripped = full.replace(/^[——\s]+|[，。？！；：、“”‘’\s]+$/g, '').trim();
  if (manifestReady) {
    if (full && manifestHashes.has(hashText(full))) return [full];
    if (stripped && manifestHashes.has(hashText(stripped))) return [stripped];
    var segTexts = [];
    clause.segs.forEach(function (s) {
      var st = String(s.audioText || s.text || '').trim();
      var stClean = st.replace(/[，。？！；：、“”‘’\s]+$/g, '').trim();
      var hit = manifestHashes.has(hashText(st)) ? st : (manifestHashes.has(hashText(stClean)) ? stClean : '');
      if (hit && segTexts[segTexts.length - 1] !== hit) segTexts.push(hit);
    });
    if (segTexts.length) return segTexts;
    var pText = resolveBestAudioText([para.audioText, para.text]);
    return pText ? [pText] : [];
  }
  if (clause.segs.length === 1 && clause.segs[0].audioText) {
    return [String(clause.segs[0].audioText).trim()];
  }
  var fallback = [];
  clause.segs.forEach(function (s) {
    var at = String(s.audioText || '').trim();
    if (at.length >= 2 && fallback[fallback.length - 1] !== at) fallback.push(at);
  });
  if (fallback.length) return fallback;
  return [String(para.audioText || para.text || '').trim()].filter(Boolean);
}

/* ---------- 6. 图标与小工具 ---------- */
var MINI_FALLBACK = {
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
  sound: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l10.5-6.5z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
  stop: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
  repeat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>',
  eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.8-7 10-7 10 7 10 7-3.8 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>',
  eyeOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.9 17.9A10.9 10.9 0 0 1 12 19c-6.2 0-10-7-10-7a18.5 18.5 0 0 1 5.1-5.9"/><path d="M9.9 4.2A10.4 10.4 0 0 1 12 4c6.2 0 10 8 10 8a18.5 18.5 0 0 1-2.2 3.2"/><path d="M1 1l22 22"/></svg>',
  seal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 15h8M12 7v10"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17v3z"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
  spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z"/></svg>'
};

function ico(name) {
  try {
    if (window.BAILU_ART && typeof window.BAILU_ART.renderMiniIcon === 'function') {
      var out = window.BAILU_ART.renderMiniIcon(name);
      if (out) return out;
    }
  } catch (e) {}
  return MINI_FALLBACK[name] || '';
}

var toastTimer = 0;
function toast(msg) {
  var t = $('.toast');
  if (!t) {
    t = document.createElement('div');
    t.className = 'toast';
    t.setAttribute('role', 'status');
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { t.classList.remove('on'); }, 2500);
}

function formatRate(r) {
  var n = Number(r) || 1;
  return n === 1 ? '1.0x' : (n + 'x');
}

function renderSpeedControls() {
  var rates = [
    { v: 0.9, label: '慢 0.9x' },
    { v: 1,   label: '标准 1.0x' },
    { v: 1.15,label: '熟背 1.15x' }
  ];
  return '<div class="row" role="group" aria-label="语速切换">' +
    rates.map(function (r) {
      var on = Number(state.rate) === r.v;
      return '<button type="button" class="pill-btn' + (on ? ' on active' : '') + '" data-action="set-rate" data-rate="' + r.v + '" aria-pressed="' + on + '">' + esc(r.label) + '</button>';
    }).join('') +
  '</div>';
}

function renderColoredSegments(para, opts) {
  opts = opts || {};
  var segs = Array.isArray(para.segments) && para.segments.length
    ? para.segments
    : [{ id: 'p' + para.no + 's0', text: para.text, role: 'plain', cloze: false }];
  return segs.map(function (seg, idx) {
    var roleCls = seg.role && seg.role !== 'plain' ? ('role-' + seg.role) : '';
    var sid = seg.id || ('p' + para.no + '_' + idx);
    if (opts.cloze && seg.cloze) {
      var raw = String(seg.text || '');
      var m = raw.match(/^([\s\S]*?)([，。？！；：、“”‘’（）《》——…]+)?$/);
      var core = (m && m[1]) ? m[1] : raw;
      var tail = (m && m[1] && m[2]) ? m[2] : '';
      var isOpen = !!ui.clozeOpen[sid];
      var mask = '＿'.repeat(Math.max(2, Math.min(8, core.length)));
      return '<button type="button" class="cloze-slot ' + (isOpen ? 'open revealed is-open ' + roleCls : 'masked is-hidden') + '" data-action="toggle-cloze" data-seg-id="' + esc(sid) + '" data-open="' + (isOpen ? '1' : '0') + '" aria-label="' + (isOpen ? '点击遮住关键词' : '点击翻开核对关键词') + '">' +
        esc(isOpen ? core : mask) +
      '</button>' + esc(tail);
    }
    return roleCls
      ? '<span class="' + esc(roleCls) + '">' + esc(seg.text) + '</span>'
      : esc(seg.text);
  }).join('');
}

function paraBadgeHtml(no) {
  var st = state.paraStatus[String(no)];
  if (st === 'independent') return '<span class="jade-stamp">' + ico('seal') + ' 独立背熟</span>';
  if (st === 'hinted') return '<span class="hint-badge">提示下完成</span>';
  return '<span class="tag" style="background:var(--bg);color:var(--ink3)">待验收</span>';
}

/* ---------- 7. 回声跟背引擎（1.3倍留白倒数，零无限动画） ---------- */
function renderEchoBar(paraNo) {
  var isThis = ui.echo.active && Number(ui.echo.paraNo) === Number(paraNo);
  if (!isThis) return '<div id="echoWrap-' + paraNo + '" class="hide"></div>';
  return '<div id="echoWrap-' + paraNo + '" class="card" style="background:var(--me-soft);margin:10px 0;padding:12px 14px">' +
    '<div class="row between"><strong id="echoLabel-' + paraNo + '">' + esc(ui.echo.label) + '</strong>' +
      '<div class="row">' +
        '<button type="button" class="btn ghost" style="min-height:40px;padding:4px 12px" data-action="pause-echo">' + (ui.echo.paused ? (ico('play') + ' 继续') : (ico('pause') + ' 暂停')) + '</button>' +
        '<button type="button" class="btn cinnabar" style="min-height:40px;padding:4px 12px" data-action="stop-audio">' + ico('stop') + ' 停止</button>' +
      '</div>' +
    '</div>' +
    '<div class="echo-bar"><i id="echoFill-' + paraNo + '" style="width:' + ui.echo.pct + '%"></i></div>' +
  '</div>';
}

function refreshEchoDom() {
  $$('[id^="echoWrap-"]').forEach(function (el) {
    var pno = Number(el.id.split('-')[1]);
    var active = ui.echo.active && Number(ui.echo.paraNo) === pno;
    if (!active) {
      el.className = 'hide';
      el.innerHTML = '';
      return;
    }
    el.className = 'card';
    el.style.cssText = 'background:var(--me-soft);margin:10px 0;padding:12px 14px';
    el.innerHTML =
      '<div class="row between"><strong>' + esc(ui.echo.label) + '</strong>' +
        '<div class="row">' +
          '<button type="button" class="btn ghost" style="min-height:40px;padding:4px 12px" data-action="pause-echo">' + (ui.echo.paused ? (ico('play') + ' 继续') : (ico('pause') + ' 暂停')) + '</button>' +
          '<button type="button" class="btn cinnabar" style="min-height:40px;padding:4px 12px" data-action="stop-audio">' + ico('stop') + ' 停止</button>' +
        '</div>' +
      '</div>' +
      '<div class="echo-bar"><i id="echoFill-' + pno + '" style="width:' + ui.echo.pct + '%"></i></div>';
  });
}

function waitWhilePaused(myEpoch) {
  return new Promise(function (resolve) {
    function check() {
      if (myEpoch !== audioEpoch) { resolve(false); return; }
      if (!ui.echo.paused) { resolve(true); return; }
      seqTimer = setTimeout(check, 150);
    }
    check();
  });
}

function runEchoCountdown(waitDurationMs, paraNo, myEpoch) {
  return new Promise(function (resolve) {
    var elapsed = 0;
    var step = 100;
    if (barTimer) clearInterval(barTimer);
    barTimer = setInterval(function () {
      if (myEpoch !== audioEpoch) {
        clearInterval(barTimer);
        barTimer = 0;
        resolve(false);
        return;
      }
      if (ui.echo.paused) return;
      elapsed += step;
      var pct = Math.min(100, Math.round((elapsed / waitDurationMs) * 100));
      ui.echo.pct = pct;
      var fill = $('#echoFill-' + paraNo);
      if (fill) fill.style.width = pct + '%';
      if (elapsed >= waitDurationMs) {
        clearInterval(barTimer);
        barTimer = 0;
        resolve(true);
      }
    }, step);
  });
}

async function startEchoForParas(paraNos) {
  stopAudio({ silent: true });
  var my = ++audioEpoch;
  for (var pIdx = 0; pIdx < paraNos.length; pIdx++) {
    var para = getPara(paraNos[pIdx]);
    var clauses = getClauses(para);
    for (var cIdx = 0; cIdx < clauses.length; cIdx++) {
      if (my !== audioEpoch) return;
      var okPause = await waitWhilePaused(my);
      if (!okPause) return;
      var cl = clauses[cIdx];
      ui.echo.active = true;
      ui.echo.paraNo = para.no;
      ui.echo.clauseKey = cl.key;
      ui.echo.pct = 0;
      ui.echo.label = '第' + para.no + '段（' + (cIdx + 1) + '/' + clauses.length + '）真人领读：' + cl.text;
      refreshEchoDom();

      var queue = audioQueueForClause(cl, para);
      var res = await playTextQueue(queue, my);
      if (!res.ok || my !== audioEpoch) {
        stopAudio({ silent: false });
        return;
      }
      var gapMs = Math.max(1800, Math.round(res.durationMs * 1.3));
      ui.echo.label = '轮到' + CHILD_META[WHO].call + '开口跟背（留出 1.3 倍时间）…';
      ui.echo.pct = 0;
      refreshEchoDom();
      updateTopStopBtn(true);

      var doneGap = await runEchoCountdown(gapMs, para.no, my);
      if (!doneGap || my !== audioEpoch) return;
    }
  }
  if (my === audioEpoch) {
    stopAudio({ silent: false });
    setAudioFeedback('✓ 回声跟背完成！可以切到下一阶遮词试试', false);
    toast('回声跟背完成！');
  }
}

async function playParaList(paraNos) {
  stopAudio({ silent: true });
  var my = ++audioEpoch;
  for (var i = 0; i < paraNos.length; i++) {
    if (my !== audioEpoch) return;
    var p = getPara(paraNos[i]);
    var txt = resolveBestAudioText([p.audioText, p.text]);
    setAudioFeedback('正在连播第 ' + p.no + ' 段（' + formatRate(state.rate) + '）…', false);
    var r = await playSingleText(txt, my);
    if (!r.ok || my !== audioEpoch) return;
    if (i < paraNos.length - 1) {
      var okW = await waitMs(380, my);
      if (!okW) return;
    }
  }
  if (my === audioEpoch) {
    setAudioFeedback('✓ 段落连播完成', false);
  }
}

/* ---------- 8. 顶部栏与五站导航条 ---------- */
var STATIONS = [
  { id: 'home', label: '总览',       full: '总览与仪表盘' },
  { id: 'st1',  label: '① 四幕骨架', full: '第1站 · 四幕电影骨架法' },
  { id: 'st2',  label: '② 外形四嫌', full: '第2站 · 外形与四嫌实验室' },
  { id: 'st3',  label: '③ 三幅水墨', full: '第3站 · 三幅水墨画与尾声' },
  { id: 'st4',  label: '④ 四阶快背', full: '第4站 · 四阶撤提示背诵闯关' },
  { id: 'st5',  label: '⑤ 默写过关', full: '第5站 · 必考默写与理解过关' }
];

function initTopChrome() {
  document.body.dataset.who = WHO;
  var back = $('#backLink');
  if (back) back.href = '../../../subject.html?subject=chinese&who=' + WHO + (TEST ? '&test=1' : '');
  var wi = $('#whoI'), wn = $('#whoName'), tt = $('#testTag');
  if (wi) wi.textContent = CHILD_META[WHO].short;
  if (wn) wn.textContent = CHILD_META[WHO].label;
  if (tt) {
    tt.textContent = '家长测试·不计正式记录';
    if (TEST) tt.classList.remove('hide');
    else tt.classList.add('hide');
  }
}

function renderStationNav() {
  var nav = $('#stationNav');
  if (!nav) return;
  nav.innerHTML = STATIONS.map(function (st) {
    var cur = state.station === st.id;
    var done = st.id !== 'home' && !!state.stationsDone[st.id];
    var cls = (cur ? 'on active is-active ' : '') + (done ? 'done is-done' : '');
    return '<button type="button" class="' + cls.trim() + '" data-go="' + st.id + '" aria-current="' + (cur ? 'step' : 'false') + '">' +
      (done && !cur ? (ico('check') + ' ') : '') + esc(st.label) +
    '</button>';
  }).join('');
}

function markStationDone(stId, noteLabel) {
  if (!state.stationsDone[stId]) {
    state.stationsDone[stId] = true;
    logItem('station-' + stId, 'station', 'done', { label: noteLabel || stId });
    sendReport('station', true);
    renderStationNav();
  }
}

/* ---------- 9. 首页总览渲染 ---------- */
function renderHome() {
  var D = getData();
  var m = countMastery();
  var stationCards = [
    { id: 'st1', no: '1', title: '先懂方法：四幕电影骨架法', sub: '1-4-3-3 四幕长卷 + 课本荧光笔笔记 + 三大防背串密码 + 3道骨架拼图' },
    { id: 'st2', no: '2', title: '外形与四嫌实验室（第1–5段）', sub: '白鹤/朱鹭/苍鹭/白鹭同框比身高 + 背到脚四部位点读 + 长短黑白双滑杆 + 8张正音翻翻卡' },
    { id: 'st3', no: '3', title: '三幅水墨画与尾声（第6–11段）', sub: '水田钓鱼·清晨望哨·黄昏低飞热区画境 + 欲扬先抑三阶梯 + 首尾双诗同屏对照' },
    { id: 'st4', no: '4', title: '四阶撤提示背诵闯关（核心快背舱）', sub: 'L1彩词回声 → L2关键词挖空 → L3首字路标 → L4闭书纯背 & 听上句接下句' },
    { id: 'st5', no: '5', title: '必考默写与理解过关', sub: '9个必写词无字纸笔报读 + 错词一键重默 + 8道易错字填空与理解题' }
  ];

  var sealCells = [];
  for (var i = 1; i <= 11; i++) {
    var st = state.paraStatus[String(i)] || 'none';
    var mark = st === 'independent' ? '玉印' : (st === 'hinted' ? '提示' : '待背');
    sealCells.push(
      '<button type="button" class="seal-cell ' + st + '" data-action="jump-para-l4" data-para="' + i + '" title="第' + i + '段：点击去第4站背诵">' +
        '<span>第' + i + '段</span><small style="font-size:12px;opacity:.9">' + mark + '</small>' +
      '</button>'
    );
  }

  return '' +
    '<section class="card">' +
      '<span class="tag">' + esc(D.meta.unit || '第七单元 · 自然之趣') + ' · 第' + esc(D.meta.lessonNo || 22) + '课</span>' +
      '<h1>《' + esc(D.meta.title || '白鹭') + '》四幕水墨背诵舱</h1>' +
      '<p style="color:var(--ink2)">作者：' + esc(D.meta.author || '郭沫若') + ' ｜ 不用死记硬背：先把11段装进 <b>“1-4-3-3 四幕电影画卷”</b>，再按四阶撤提示一气呵成背下来。</p>' +
      '<div class="card" style="background:var(--bg);margin:14px 0 12px;padding:16px">' +
        '<div class="row between">' +
          '<div class="row">' +
            '<button type="button" class="btn" data-action="test-audio">' + ico('sound') + ' 🔊 测试声音</button>' +
            '<a class="btn ghost" href="../../../materials/kenton-bailu-memory-card.pdf" target="_blank" rel="noopener">' + ico('book') + ' 《白鹭·四幕大字彩色背诵手卡 PDF》</a>' +
          '</div>' +
          renderSpeedControls() +
        '</div>' +
        '<p id="audioStatusText" style="margin:10px 0 0;font-size:15px;color:' + (ui.audioWarn ? 'var(--seal)' : 'var(--me-d)') + '">' + esc(ui.audioStatus) + '</p>' +
      '</div>' +
    '</section>' +

    '<section class="card">' +
      '<div class="row between">' +
        '<div>' +
          '<span class="tag">背诵进度仪表盘</span>' +
          '<h2>独立背熟 <span style="color:var(--me);font-size:28px">' + m.independentParas + ' / 11</span> 段</h2>' +
        '</div>' +
        '<div class="row">' +
          '<span class="jade-stamp">' + ico('seal') + ' 青玉印 ' + m.independentParas + ' 段</span>' +
          '<span class="hint-badge">提示完成 ' + m.hintedParas + ' 段</span>' +
          (state.retryBasket.length ? '<button type="button" class="pill-btn" style="border-color:var(--seal);color:var(--seal)" data-action="go-retry-scope">卡壳重练篮 ' + state.retryBasket.length + ' 句</button>' : '') +
        '</div>' +
      '</div>' +
      '<p style="color:var(--ink2);font-size:15px;margin-top:4px">零偷看提示且全句顺畅点亮「青玉印」；点任意段号可直达第4站验收：</p>' +
      '<div class="seal-strip">' + sealCells.join('') + '</div>' +
      '<div class="row between" style="margin-top:14px;padding-top:12px;border-top:1px solid var(--line)">' +
        '<span style="font-size:14px;color:var(--ink3)">' +
          (storageOK ? ('本机独立存档：' + esc(CHILD_META[WHO].label) + (TEST ? '（测试沙盒）' : '（正式记录）')) : '当前浏览器限制本地存储') +
        '</span>' +
        '<div class="row">' +
          '<button type="button" class="btn ghost" style="min-height:42px;padding:6px 14px;font-size:15px" data-action="export-save">导出存档</button>' +
          '<button type="button" class="btn ghost" style="min-height:42px;padding:6px 14px;font-size:15px" data-action="import-save">导入存档</button>' +
        '</div>' +
      '</div>' +
    '</section>' +

    '<section class="card">' +
      '<h2>五站渐进快背路线</h2>' +
      '<div style="display:grid;gap:10px;margin-top:10px">' +
        stationCards.map(function (sc) {
          var done = !!state.stationsDone[sc.id];
          return '<button type="button" class="act-card" style="display:flex;align-items:center;gap:14px" data-go="' + sc.id + '">' +
            '<span style="flex:none;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font-weight:700;background:' + (done ? 'var(--me)' : 'var(--me-soft)') + ';color:' + (done ? '#fff' : 'var(--me-d)') + '">' + (done ? '✓' : sc.no) + '</span>' +
            '<span style="flex:1;min-width:0">' +
              '<strong style="display:block;font-size:18px;color:var(--ink)">' + esc(sc.title) + '</strong>' +
              '<span style="display:block;font-size:15px;color:var(--ink2);margin-top:2px">' + esc(sc.sub) + '</span>' +
            '</span>' +
            '<span style="flex:none;color:var(--me-d);font-weight:600;font-size:15px">' + (done ? '已打卡 →' : '进入 →') + '</span>' +
          '</button>';
        }).join('') +
      '</div>' +
    '</section>';
}

/* ---------- 10. 第1站 · 四幕电影骨架法 ---------- */
function normSecret(s, idx) {
  if (typeof s === 'string') return { title: '防背串密码 ' + (idx + 1), tag: '记忆锁 ' + (idx + 1), body: s, tip: '' };
  s = s || {};
  return {
    title: s.title || s.name || s.label || ('防背串密码 ' + (idx + 1)),
    tag: s.tag || s.badge || s.code || ('密码锁 ①②③'.charAt(4 + idx) || ('密码 ' + (idx + 1))),
    body: s.mnemonic || s.summary || s.detail || s.desc || s.text || s.content || s.rule || '',
    tip: s.tip || s.note || s.cue || (Array.isArray(s.points) ? s.points.join(' ｜ ') : '')
  };
}

function isSkeletonAnswer(q, optIdx) {
  if (typeof q.answer === 'number') return optIdx === q.answer;
  var ans = String(q.answer || '').trim();
  if (/^[0-3]$/.test(ans)) return optIdx === Number(ans);
  if (/^[A-Da-d]$/.test(ans)) return optIdx === (ans.toUpperCase().charCodeAt(0) - 65);
  var optText = String((q.options || [])[optIdx] || '').trim();
  return optText === ans;
}

function renderStation1() {
  var D = getData();
  var defaultActs = [
    { id: 'opening', no: 1, title: '第一幕 · 总起定调', range: '第1段（共1段）', tag: '1段总起', mnemonic: '开口一句定诗眼：精巧的诗！', summary: '开门见山把白鹭比作一首精巧的诗。', paraNos: [1] },
    { id: 'form',    no: 2, title: '第二幕 · 外形适宜', range: '第2–5段（共4段）', tag: '4段外形', mnemonic: '总说适宜 → 三鸟对比 → 常见忘却 → 四那四嫌（背身嘴脚·长短黑白）', summary: '先总说色素身段适宜，用白鹤朱鹭苍鹭对比，再从上到下写蓑毛、流线型、长喙、青脚与增减素黛。', paraNos: [2, 3, 4, 5] },
    { id: 'scenes',  no: 3, title: '第三幕 · 三幅水墨画', range: '第6–8段（共3段）', tag: '3幅画境', mnemonic: '白天水田时有钓 → 晴晨树顶每每站 → 黄昏空中偶见飞', summary: '按时间从早到晚、空间从低到高再到飞、频率从时有到每每再到偶见展开三幅画。', paraNos: [6, 7, 8] },
    { id: 'ending',  no: 4, title: '第四幕 · 尾声升华', range: '第9–11段（共3段）', tag: '3段升华', mnemonic: '不会唱歌（抑）→ 本身是歌？（扬）→ ——不，太铿锵 → 韵在骨子里的散文诗！', summary: '欲扬先抑连拐三道弯，与开头“精巧的诗”首尾呼应。', paraNos: [9, 10, 11] }
  ];
  var acts = D.acts.length ? D.acts : defaultActs;
  var curAct = acts.find(function (a) { return a.id === ui.activeAct; }) || acts[0];
  var pNos = Array.isArray(curAct.paraNos) && curAct.paraNos.length
    ? curAct.paraNos
    : ({ opening: [1], form: [2, 3, 4, 5], scenes: [6, 7, 8], ending: [9, 10, 11] }[curAct.id] || [1]);

  var mapSvg = '';
  try {
    if (window.BAILU_ART && typeof window.BAILU_ART.renderMapSVG === 'function') {
      mapSvg = window.BAILU_ART.renderMapSVG(curAct.id);
    }
  } catch (e) {}

  var quizList = D.skeletonQuiz;
  var allQuizDone = quizList.length > 0 && quizList.every(function (q) { return state.st1Quiz[q.id] && state.st1Quiz[q.id].passed; });

  return '' +
    '<section class="card">' +
      '<div class="row between">' +
        '<div><span class="tag">第1站 · 先懂方法再开口</span><h1>1-4-3-3 四幕电影骨架法</h1></div>' +
        (allQuizDone || state.stationsDone.st1 ? '<span class="jade-stamp">' + ico('seal') + ' 骨架已装进脑子</span>' : '') +
      '</div>' +
      '<p style="color:var(--ink2)">整篇11段千万别硬啃！按 <b>1 + 4 + 3 + 3 = 11段</b> 切成四幕电影。点画卷上的四幕节点或下方卡片，看每一幕的记忆口诀和课本笔记：</p>' +
      '<div class="stage-box" id="mapStageBox">' + (mapSvg || '<p style="padding:16px;color:var(--ink2)">四幕导览画卷加载中…</p>') + '</div>' +
      '<div class="act-grid">' +
        acts.map(function (a) {
          var on = a.id === curAct.id;
          return '<button type="button" class="act-card' + (on ? ' on active' : '') + '" data-action="pick-act" data-act="' + esc(a.id) + '" aria-pressed="' + on + '">' +
            '<span class="tag" style="margin-bottom:4px">' + esc(a.range || a.tag || ('第' + a.no + '幕')) + '</span>' +
            '<strong style="display:block;font-size:18px">' + esc(a.title) + '</strong>' +
            '<span style="display:block;font-size:15px;color:var(--ink2);margin-top:4px">' + esc(a.mnemonic || a.summary || '') + '</span>' +
          '</button>';
        }).join('') +
      '</div>' +

      '<div class="card" style="background:var(--bg);margin:12px 0 0">' +
        '<div class="row between">' +
          '<div><span class="tag cinnabar">当前选中 · ' + esc(curAct.range || curAct.tag || '') + '</span><h2>' + esc(curAct.title) + '</h2></div>' +
          '<button type="button" class="btn ghost" data-action="play-act-paras" data-paras="' + esc(pNos.join(',')) + '">' + ico('sound') + ' 连读本幕</button>' +
        '</div>' +
        (curAct.mnemonic ? '<p style="font-size:18px;font-weight:700;color:var(--me-d)">口诀：' + esc(curAct.mnemonic) + '</p>' : '') +
        (curAct.summary ? '<p style="color:var(--ink2)">' + esc(curAct.summary) + '</p>' : '') +
        '<div style="display:grid;gap:10px;margin-top:12px">' +
          pNos.map(function (no) {
            var p = getPara(no);
            return '<div class="para-card" style="margin:0;padding:14px 16px">' +
              '<div class="row between">' +
                '<strong>第 ' + p.no + ' 段 ' + (p.label ? ('· ' + esc(p.label)) : '') + '</strong>' +
                '<button type="button" class="pill-btn" style="min-height:40px" data-action="play-para" data-para="' + p.no + '">' + ico('sound') + ' 听本段</button>' +
              '</div>' +
              '<div class="para-text">' + renderColoredSegments(p) + '</div>' +
              (p.classNote ? '<div style="font-size:15px;padding:8px 12px;border-radius:10px;background:var(--me-soft);color:var(--me-d)"><b>课本笔记：</b>' + esc(p.classNote) + '</div>' : '') +
            '</div>';
          }).join('') +
        '</div>' +
      '</div>' +
    '</section>' +

    '<section class="card">' +
      '<span class="tag">防背串锦囊</span>' +
      '<h2>三大防背串记忆密码</h2>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;margin-top:12px">' +
        D.secrets.map(function (raw, idx) {
          var s = normSecret(raw, idx);
          return '<div class="card" style="margin:0;background:var(--bg);padding:16px">' +
            '<span class="tag cinnabar">密码 ' + (idx + 1) + '</span>' +
            '<h3>' + esc(s.title) + '</h3>' +
            '<p style="color:var(--ink)">' + esc(s.body) + '</p>' +
            (s.tip ? '<p style="font-size:15px;color:var(--me-d);margin:0">' + esc(s.tip) + '</p>' : '') +
          '</div>';
        }).join('') +
      '</div>' +
    '</section>' +

    '<section class="card">' +
      '<div class="row between">' +
        '<div><span class="tag">热身拼图问答</span><h2>3道骨架小问答（全部答对解锁印记）</h2></div>' +
        (allQuizDone ? '<span class="jade-stamp">' + ico('seal') + ' 骨架已装进脑子</span>' : '') +
      '</div>' +
      '<div style="display:grid;gap:16px;margin-top:12px">' +
        quizList.map(function (q, qIdx) {
          var saved = state.st1Quiz[q.id];
          var passed = !!(saved && saved.passed);
          var tried = ui.st1TryWrong[q.id] || [];
          return '<div class="card" style="margin:0;background:var(--bg);padding:16px">' +
            '<div style="font-size:14px;color:var(--ink3)">第 ' + (qIdx + 1) + ' / ' + quizList.length + ' 题</div>' +
            '<div style="font-size:18px;font-weight:700;margin:4px 0 10px">' + esc(q.q || q.prompt || '') + '</div>' +
            '<div class="opts">' +
              (q.options || []).map(function (opt, oIdx) {
                var isRightOpt = isSkeletonAnswer(q, oIdx);
                var wasWrong = tried.indexOf(oIdx) !== -1;
                var cls = 'opt' + (passed && isRightOpt ? ' right' : (wasWrong ? ' wrong' : ''));
                var dis = passed || wasWrong ? ' disabled' : '';
                return '<button type="button" class="' + cls + '" data-action="st1-quiz" data-qid="' + esc(q.id) + '" data-opt="' + oIdx + '"' + dis + '>' +
                  esc(opt) +
                '</button>';
              }).join('') +
            '</div>' +
            (passed
              ? '<div class="fb ok"><b>✓ 答对了！</b> ' + esc(q.explain || '骨架顺序记准啦！') + '</div>'
              : (tried.length ? '<div class="fb hint"><b>💡 先看提示再选一次：</b>' + esc(q.hint || '回想 1-4-3-3 四幕顺序与时间空间变化。') + '</div>' : '')) +
          '</div>';
        }).join('') +
      '</div>' +
      '<div class="row between" style="margin-top:18px">' +
        '<button type="button" class="btn ghost" data-go="home">← 回总览</button>' +
        '<button type="button" class="btn" data-go="st2">下一站：外形与四嫌实验室 →</button>' +
      '</div>' +
    '</section>';
}

/* ---------- 11. 第2站 · 外形与四嫌实验室（第1–5段） ---------- */
var BIRD_NOTES = {
  baihe:  { label: '白鹤', tag: '太大·生硬', quote: '白鹤太大而嫌生硬，', paraNo: 3 },
  zhulu:  { label: '朱鹭', tag: '粉红·大·不寻常', quote: '即使如粉红的朱鹭……也觉得大了一些，而且太不寻常了。', paraNo: 3 },
  canglu: { label: '苍鹭', tag: '灰色·大·不寻常', quote: '或灰色的苍鹭，也觉得大了一些，而且太不寻常了。', paraNo: 3 },
  bailu:  { label: '白鹭', tag: '一切适宜·常见被忘', quote: '色素的配合，身段的大小，一切都很适宜。然而白鹭却因为它的常见，而被人忘却了它的美。', paraNo: 2 }
};

function renderFormStageSVG() {
  try {
    if (window.BAILU_ART && typeof window.BAILU_ART.renderFormLabSVG === 'function') {
      return window.BAILU_ART.renderFormLabSVG({
        compareBird: ui.compareBird,
        activePart: ui.activePart,
        lengthDelta: Number(ui.lengthDelta) || 0,
        toneDelta: Number(ui.toneDelta) || 0
      });
    }
  } catch (e) {}
  return '<p style="padding:16px">外形实验室画布准备中…</p>';
}

function renderPara5InteractiveBox() {
  var D = getData();
  var parts = D.bodyParts;
  var curPart = parts.find(function (p) { return p.id === ui.activePart; }) || parts[0] || {
    id: 'suomao', name: '雪白的蓑毛', colorLabel: '雪白', quote: '那雪白的蓑毛，', tip: '从背部开始往下背：先背蓑毛，再全身流线型，再长喙，最后青脚。'
  };
  var ld = Number(ui.lengthDelta) || 0;
  var td = Number(ui.toneDelta) || 0;

  var p5Clauses = [
    { key: 'suomao',  text: '那雪白的蓑毛，',       on: ui.activePart === 'suomao',  kind: 'part' },
    { key: 'liuxian', text: '那全身的流线型结构，', on: ui.activePart === 'liuxian', kind: 'part' },
    { key: 'changhui',text: '那铁色的长喙，',       on: ui.activePart === 'changhui',kind: 'part' },
    { key: 'jiao',    text: '那青色的脚，',         on: ui.activePart === 'jiao',    kind: 'part' },
    { key: 'long',    text: '增之一分则嫌长，',     on: ld > 0,                      kind: 'delta' },
    { key: 'short',   text: '减之一分则嫌短，',     on: ld < 0,                      kind: 'delta' },
    { key: 'white',   text: '素之一忽则嫌白，',     on: td < 0,                      kind: 'delta' },
    { key: 'dark',    text: '黛之一忽则嫌黑。',     on: td > 0,                      kind: 'delta' }
  ];

  var lenState = ld > 0 ? '当前拉长（+' + ld + '）→ 触发原句「增之一分则嫌长」' : (ld < 0 ? '当前缩矮（' + ld + '）→ 触发原句「减之一分则嫌短」' : '当前身段 0 偏差 → 恰到好处·适宜');
  var toneState = td < 0 ? '当前过白（' + td + '）→ 触发原句「素之一忽则嫌白」' : (td > 0 ? '当前过黑（+' + td + '）→ 触发原句「黛之一忽则嫌黑」' : '当前色素 0 偏差 → 温润雪白·适宜');

  return '' +
    '<div style="font-size:21px;line-height:1.95;padding:12px 14px;border-radius:12px;background:var(--paper);border:1px solid var(--line)">' +
      p5Clauses.map(function (c) {
        if (!c.on) return '<span>' + esc(c.text) + '</span>';
        var bg = c.kind === 'delta' ? 'background:var(--seal-soft);color:var(--seal);font-weight:700;padding:2px 6px;border-radius:8px' : 'background:var(--me-soft);color:var(--me-d);font-weight:700;padding:2px 6px;border-radius:8px;border-bottom:2px solid var(--me)';
        return '<span style="' + bg + '">' + esc(c.text) + '</span>';
      }).join('') +
    '</div>' +
    '<div style="display:grid;gap:6px;margin-top:10px;font-size:16px">' +
      '<div><span class="tag" style="margin:0 8px 0 0">当前部位 · ' + esc(curPart.name || '') + '</span>' +
        '<b>' + esc(curPart.quote || '') + '</b> ' +
        '<span style="color:var(--ink2)">' + esc(curPart.tip || '') + '</span>' +
      '</div>' +
      '<div style="color:var(--ink2);font-size:15px">身段滑杆：<b>' + esc(lenState) + '</b> ｜ 色素滑杆：<b>' + esc(toneState) + '</b></div>' +
    '</div>';
}

function refreshFormLabInPlace() {
  var stage = $('#formStageBox');
  if (stage) stage.innerHTML = renderFormStageSVG();
  var box = $('#para5LiveBox');
  if (box) box.innerHTML = renderPara5InteractiveBox();
  $$('[data-action="pick-body-part"]').forEach(function (btn) {
    var on = btn.dataset.part === ui.activePart;
    btn.classList.toggle('on', on);
    btn.classList.toggle('active', on);
    btn.setAttribute('aria-pressed', String(on));
  });
}

function renderStation2() {
  var D = getData();
  var bInfo = BIRD_NOTES[ui.compareBird] || BIRD_NOTES.baihe;
  var defaultParts = [
    { id: 'suomao',   order: 1, name: '① 雪白的蓑毛',   audioText: '那雪白的蓑毛' },
    { id: 'liuxian',  order: 2, name: '② 流线型结构',   audioText: '那全身的流线型结构' },
    { id: 'changhui', order: 3, name: '③ 铁色的长喙',   audioText: '那铁色的长喙' },
    { id: 'jiao',     order: 4, name: '④ 青色的脚',     audioText: '那青色的脚' }
  ];
  var parts = D.bodyParts.length ? D.bodyParts : defaultParts;

  return '' +
    '<section class="card">' +
      '<span class="tag">第2站 · 第1–5段 · 外形与四嫌实验室</span>' +
      '<h1>三鸟对比 + 从背到脚“四那”与“四嫌”滑杆</h1>' +
      '<p style="color:var(--ink2)">点上方四只鸟比体态，点白鹭身上的 <b>4个部位</b> 听原句发音，再拖动下方两条滑杆亲眼看什么叫“增减一分、素黛一忽”：</p>' +

      '<div class="row" role="group" aria-label="对比鸟切换" style="margin:10px 0">' +
        ['baihe', 'zhulu', 'canglu', 'bailu'].map(function (bid) {
          var b = BIRD_NOTES[bid];
          var on = ui.compareBird === bid;
          return '<button type="button" class="pill-btn' + (on ? ' on active' : '') + '" data-action="pick-bird" data-bird="' + bid + '" aria-pressed="' + on + '">' +
            esc(b.label) + ' · ' + esc(b.tag) +
          '</button>';
        }).join('') +
      '</div>' +
      '<div style="font-size:16px;padding:10px 14px;border-radius:10px;background:var(--bg);color:var(--ink2);margin-bottom:10px">' +
        '<b>对比原句（第' + bInfo.paraNo + '段）：</b>' + esc(bInfo.quote) +
      '</div>' +

      '<div class="stage-box" id="formStageBox">' + renderFormStageSVG() + '</div>' +

      '<div class="row" role="group" aria-label="从上到下四部位点读" style="margin-bottom:12px">' +
        parts.map(function (pt, idx) {
          var on = ui.activePart === pt.id;
          return '<button type="button" class="pill-btn' + (on ? ' on active' : '') + '" data-action="pick-body-part" data-part="' + esc(pt.id) + '" aria-pressed="' + on + '">' +
            ico('sound') + ' ' + (pt.order || (idx + 1)) + '. ' + esc(pt.name) +
          '</button>';
        }).join('') +
      '</div>' +

      '<div class="slider-box">' +
        '<div class="row between">' +
          '<strong>四嫌动态滑杆（拖动实时看形变与第5段原句对照）</strong>' +
          '<button type="button" class="pill-btn" style="min-height:38px;padding:4px 12px" data-action="reset-sliders">回到适宜 (0)</button>' +
        '</div>' +
        '<div class="slider-row">' +
          '<label for="lenSlider"><b>身段长短：</b>减一分（嫌短） ↔ 适宜 ↔ 增一分（嫌长）</label>' +
          '<input id="lenSlider" type="range" min="-2" max="2" step="1" value="' + ui.lengthDelta + '" data-slider="lengthDelta">' +
          '<div class="slider-labels"><span>-2 减一分则嫌短</span><span>0 身段适宜</span><span>+2 增之一分则嫌长</span></div>' +
        '</div>' +
        '<div class="slider-row">' +
          '<label for="toneSlider"><b>色素明暗：</b>素一忽（嫌白） ↔ 适宜 ↔ 黛一忽（嫌黑）</label>' +
          '<input id="toneSlider" type="range" min="-2" max="2" step="1" value="' + ui.toneDelta + '" data-slider="toneDelta">' +
          '<div class="slider-labels"><span>-2 素之一忽则嫌白</span><span>0 色素适宜</span><span>+2 黛之一忽则嫌黑</span></div>' +
        '</div>' +
      '</div>' +

      '<div id="para5LiveBox" style="margin-top:12px">' + renderPara5InteractiveBox() + '</div>' +
    '</section>' +

    '<section class="card">' +
      '<div class="row between">' +
        '<div><span class="tag">第1–5段 · 点读与回声跟读</span><h2>开头与外形 5 段有声精读</h2></div>' +
        '<button type="button" class="btn ghost" data-action="play-act-paras" data-paras="1,2,3,4,5">' + ico('sound') + ' 1–5段连播</button>' +
      '</div>' +
      '<div style="display:grid;gap:12px;margin-top:12px">' +
        [1, 2, 3, 4, 5].map(function (no) {
          var p = getPara(no);
          return '<div class="para-card" style="margin:0">' +
            '<div class="row between">' +
              '<div><strong>第 ' + no + ' 段</strong> ' + (p.label ? '<span class="tag" style="margin:0 0 0 6px">' + esc(p.label) + '</span>' : '') + '</div>' +
              '<div class="row">' +
                '<button type="button" class="pill-btn" style="min-height:42px" data-action="play-para" data-para="' + no + '">' + ico('sound') + ' 点读</button>' +
                '<button type="button" class="pill-btn" style="min-height:42px" data-action="echo-para" data-para="' + no + '">' + ico('repeat') + ' 回声跟读</button>' +
              '</div>' +
            '</div>' +
            renderEchoBar(no) +
            '<div class="para-text">' + renderColoredSegments(p) + '</div>' +
            (p.classNote ? '<div style="font-size:15px;color:var(--me-d);background:var(--me-soft);padding:8px 12px;border-radius:10px"><b>课本笔记：</b>' + esc(p.classNote) + '</div>' : '') +
          '</div>';
        }).join('') +
      '</div>' +
    '</section>' +

    '<section class="card">' +
      '<span class="tag">难字正音 · 三态翻翻卡</span>' +
      '<h2>8张难字正音翻翻卡（点第1下看意思 → 点第2下看原句 → 点第3下回原词）</h2>' +
      '<div class="flip-grid">' +
        D.vocabCards.map(function (vc) {
          var st = ui.flipStates[vc.id] || 0;
          var bodyHtml = '';
          var stepHint = '';
          if (st === 0) {
            bodyHtml = '<div style="font-size:24px;font-weight:700;margin-top:4px">' + esc(vc.word) + '</div>' +
                       '<div style="font-size:17px;color:var(--me-d);font-weight:600">' + esc(vc.pinyin || '') + '</div>';
            stepHint = '点卡片第1下 → 看意思';
          } else if (st === 1) {
            bodyHtml = '<div style="font-size:19px;font-weight:700">' + esc(vc.word) + ' <small style="color:var(--me-d)">' + esc(vc.pinyin || '') + '</small></div>' +
                       '<div style="font-size:16px;color:var(--ink)"><b>意思：</b>' + esc(vc.meaning || '') + '</div>' +
                       (vc.trapNote ? '<div style="font-size:14px;color:var(--seal)">易错提醒：' + esc(vc.trapNote) + '</div>' : '');
            stepHint = '点卡片第2下 → 看原句例句';
          } else {
            bodyHtml = '<div style="font-size:18px;font-weight:700;color:var(--seal)">' + esc(vc.word) + ' · 课文原句</div>' +
                       '<div style="font-size:16px;color:var(--ink)">' + esc(vc.example || '') + '</div>' +
                       (vc.trapNote ? '<div style="font-size:14px;color:var(--ink2)">' + esc(vc.trapNote) + '</div>' : '');
            stepHint = '点卡片第3下 → 回原词正面';
          }
          return '<div class="flip-card state-' + st + '" data-flip-state="' + st + '" data-action="flip-vocab" data-vid="' + esc(vc.id) + '" role="button" tabindex="0" aria-label="' + esc(vc.word) + ' 翻翻卡">' +
            '<div>' + bodyHtml + '</div>' +
            '<div class="row between" style="margin-top:6px">' +
              '<span style="font-size:14px;color:var(--ink3)">' + esc(stepHint) + '</span>' +
              '<button type="button" class="pill-btn" style="min-height:40px;padding:4px 10px" data-action="play-vocab" data-vid="' + esc(vc.id) + '" aria-label="朗读 ' + esc(vc.word) + '">' + ico('sound') + ' 发音</button>' +
            '</div>' +
          '</div>';
        }).join('') +
      '</div>' +
      '<div class="row between" style="margin-top:18px">' +
        '<button type="button" class="btn ghost" data-go="st1">← 上一站：四幕骨架</button>' +
        '<button type="button" class="btn" data-action="finish-st2">本站学完，去第3站看三幅水墨画 →</button>' +
      '</div>' +
    '</section>';
}

/* ---------- 12. 第3站 · 三幅水墨画与尾声（第6–11段） ---------- */
function renderStation3() {
  var D = getData();
  var defaultScenes = [
    { id: 'fishing', paraNo: 6, title: '水田钓鱼图（第6段）', timeTag: '白天·清水田', spaceTag: '低处水镜', freqWord: '时有', metaphor: '整个的田便成了一幅嵌在玻璃框里的画（镜匣）', hotspots: [
      { id: 'water', label: '清水田·时有', quote: '在清水田里，时有一只两只白鹭站着钓鱼，', audioText: '在清水田里，时有一只两只白鹭站着钓鱼', note: '频率词第一级：时有' },
      { id: 'egret', label: '站着钓鱼', quote: '时有一只两只白鹭站着钓鱼，', audioText: '时有一只两只白鹭站着钓鱼', note: '拟人写法：把觅食写成安静垂钓' },
      { id: 'frame', label: '嵌在玻璃框里的画·镜匣', quote: '整个的田便成了一幅嵌在玻璃框里的画。田的大小好像是有心人为白鹭设计的镜匣。', audioText: '整个的田便成了一幅嵌在玻璃框里的画。田的大小好像是有心人为白鹭设计的镜匣。', note: '必考原文：是“画。”绝不是“画面”！' }
    ] },
    { id: 'treetop', paraNo: 7, title: '清晨望哨图（第7段）', timeTag: '晴天的清晨', spaceTag: '高处·小树绝顶', freqWord: '每每', metaphor: '看似不安稳却很悠然·望哨吗？', hotspots: [
      { id: 'dawn', label: '晴天的清晨·每每', quote: '晴天的清晨，每每看见它孤独地站立于小树的绝顶，', audioText: '晴天的清晨，每每看见它孤独地站立于小树的绝顶', note: '频率词第二级：每每' },
      { id: 'crown', label: '小树的绝顶', quote: '孤独地站立于小树的绝顶，看来像是不安稳，而它却很悠然。', audioText: '看来像是不安稳，而它却很悠然', note: '空间升到高处树顶，转折词“而它却很悠然”' },
      { id: 'egret', label: '嗜好·望哨吗？', quote: '这是别的鸟很难表现的一种嗜好。人们说它是在望哨，可它真是在望哨吗？', audioText: '人们说它是在望哨，可它真是在望哨吗？', note: '反问收尾，留下悠然遐想' }
    ] },
    { id: 'dusk', paraNo: 8, title: '黄昏低飞图（第8段）', timeTag: '黄昏的空中', spaceTag: '空中低飞', freqWord: '偶见', metaphor: '乡居恩惠·清澄的形象化且具有生命', hotspots: [
      { id: 'sky', label: '黄昏的空中·清澄', quote: '那是清澄的形象化，而且具有生命了。', audioText: '那是清澄的形象化，而且具有生命了', note: '把抽象的清澄写活了' },
      { id: 'flight', label: '偶见白鹭的低飞', quote: '黄昏的空中偶见白鹭的低飞，', audioText: '黄昏的空中偶见白鹭的低飞', note: '频率词第三级：偶见；空间从静到飞' },
      { id: 'village', label: '乡居生活中的恩惠', quote: '更是乡居生活中的一种恩惠。', audioText: '更是乡居生活中的一种恩惠', note: '给乡居傍晚带来灵动诗意' }
    ] }
  ];
  var scenes = D.scenes.length ? D.scenes : defaultScenes;
  var curScene = scenes.find(function (s) { return s.id === ui.activeScene; }) || scenes[0];
  var hotspots = Array.isArray(curScene.hotspots) ? curScene.hotspots : [];
  var curHot = hotspots.find(function (h) { return h.id === ui.activeHotspot; }) || hotspots[0];
  var curHotId = curHot ? curHot.id : '';

  var sceneSvg = '';
  try {
    if (window.BAILU_ART && typeof window.BAILU_ART.renderSceneSVG === 'function') {
      sceneSvg = window.BAILU_ART.renderSceneSVG(curScene.id, curHotId);
    }
  } catch (e) {}

  var scenePara = getPara(curScene.paraNo || 6);
  var p1 = getPara(1), p9 = getPara(9), p10 = getPara(10), p11 = getPara(11);

  var endingSteps = [
    { step: 1, badge: '第1阶 · 先抑（第9段）', title: '① 不会唱歌 · 美中不足', quote: p9.text, note: '先退一步写“美中不足，白鹭不会唱歌”，为后面的猛然翻转蓄力。', paraNo: 9, audio: p9.audioText || p9.text },
    { step: 2, badge: '第2阶 · 反问扬起（第10段前半）', title: '② 反问：本身不就是优美的歌？', quote: '但是白鹭本身不就是一首很优美的歌吗？', note: '“但是”先拐第一道弯：白鹭的身姿与画境本身就是优美的歌！', paraNo: 10, audio: '但是白鹭本身不就是一首很优美的歌吗？' },
    { step: 3, badge: '第3阶 · 破折号急转（第10段后半）', title: '③ 破折号急转：——不，歌太铿锵', quote: '——不，歌未免太铿锵了。', note: '破折号“——不”再拐第二道弯：歌的声音太响太硬，配不上白鹭清澄静谧的韵味！', paraNo: 10, audio: p10.audioText || p10.text },
    { step: 4, badge: '第4阶 · 首尾呼应（第11段）', title: '④ 升华定格：韵在骨子里的散文诗', quote: p11.text, note: '最后用“实在是一首诗，一首韵在骨子里的散文诗”收束全文，比第1段更深一层！', paraNo: 11, audio: p11.audioText || p11.text }
  ];

  return '' +
    '<section class="card">' +
      '<span class="tag">第3站 · 第6–8段 · 三幅水墨画</span>' +
      '<h1>点水墨画热区，秒记时间、空间与频率三阶梯</h1>' +
      '<div style="padding:12px 16px;border-radius:12px;background:var(--me-soft);color:var(--me-d);font-weight:700;font-size:16px;margin:10px 0 14px">' +
        '时间：白天水田 → 晴天清晨 → 黄昏空中 ｜ 空间：低 → 高 → 飞 ｜ 频率词：时有 → 每每 → 偶见' +
      '</div>' +

      '<div class="row" role="group" aria-label="切换三幅水墨画" style="margin-bottom:10px">' +
        scenes.map(function (sc) {
          var on = sc.id === curScene.id;
          return '<button type="button" class="pill-btn' + (on ? ' on active' : '') + '" data-action="pick-scene" data-scene="' + esc(sc.id) + '" aria-pressed="' + on + '">' +
            esc(sc.title || ('第' + sc.paraNo + '段')) + ' · ' + esc(sc.freqWord || '') +
          '</button>';
        }).join('') +
      '</div>' +

      '<div class="stage-box" id="sceneStageBox">' + (sceneSvg || '<p style="padding:16px">水墨画境加载中…</p>') + '</div>' +

      '<div class="row" role="group" aria-label="画中景物热区" style="margin-bottom:10px">' +
        hotspots.map(function (h) {
          var on = h.id === curHotId;
          return '<button type="button" class="pill-btn' + (on ? ' on active' : '') + '" data-action="pick-hotspot" data-hotspot-id="' + esc(h.id) + '" aria-pressed="' + on + '">' +
            ico('sound') + ' ' + esc(h.label) +
          '</button>';
        }).join('') +
      '</div>' +

      (curHot ? (
        '<div class="card" style="background:var(--bg);margin:0 0 14px;padding:14px 16px">' +
          '<div class="row between">' +
            '<span class="tag cinnabar">画境热区 · ' + esc(curHot.label) + '</span>' +
            '<button type="button" class="pill-btn" style="min-height:38px" data-action="pick-hotspot" data-hotspot-id="' + esc(curHot.id) + '">' + ico('sound') + ' 听这句</button>' +
          '</div>' +
          '<p style="font-size:20px;font-weight:700;margin:6px 0">' + esc(curHot.quote || '') + '</p>' +
          (curHot.note ? '<p style="font-size:15px;color:var(--ink2);margin:0">' + esc(curHot.note) + '</p>' : '') +
        '</div>'
      ) : '') +

      '<div class="para-card" style="margin:0">' +
        '<div class="row between">' +
          '<div><strong>第 ' + scenePara.no + ' 段全文 · ' + esc(curScene.title || '') + '</strong></div>' +
          '<div class="row">' +
            '<button type="button" class="pill-btn" style="min-height:42px" data-action="play-para" data-para="' + scenePara.no + '">' + ico('sound') + ' 朗读本段</button>' +
            '<button type="button" class="pill-btn" style="min-height:42px" data-action="echo-para" data-para="' + scenePara.no + '">' + ico('repeat') + ' 回声跟读</button>' +
          '</div>' +
        '</div>' +
        renderEchoBar(scenePara.no) +
        '<div class="para-text">' + renderColoredSegments(scenePara) + '</div>' +
        (scenePara.classNote ? '<div style="font-size:15px;color:var(--me-d);background:var(--me-soft);padding:8px 12px;border-radius:10px"><b>记忆提示：</b>' + esc(scenePara.classNote) + '</div>' : '') +
      '</div>' +
    '</section>' +

    '<section class="card">' +
      '<div class="row between">' +
        '<div><span class="tag cinnabar">第9–11段 · 尾声欲扬先抑三阶梯</span><h2>连拐三道弯，首尾双诗遥相呼应</h2></div>' +
        '<button type="button" class="btn ghost" data-action="play-act-paras" data-paras="9,10,11">' + ico('sound') + ' 9–11段连播</button>' +
      '</div>' +
      '<div style="display:grid;gap:10px;margin-top:12px">' +
        endingSteps.map(function (es) {
          var on = ui.endingStep === es.step;
          return '<div class="para-card" style="margin:0;padding:14px 16px;border-color:' + (on ? 'var(--me)' : 'var(--line)') + ';background:' + (on ? 'var(--me-soft)' : 'var(--paper)') + '">' +
            '<div class="row between">' +
              '<div><span class="tag' + (es.step === 3 ? ' cinnabar' : '') + '" style="margin-bottom:4px">' + esc(es.badge) + '</span>' +
              '<h3 style="margin:0">' + esc(es.title) + '</h3></div>' +
              '<button type="button" class="pill-btn' + (on ? ' on active' : '') + '" data-action="pick-ending-step" data-step="' + es.step + '">' + ico('sound') + ' 点读第' + es.paraNo + '段</button>' +
            '</div>' +
            '<div class="para-text" style="margin:8px 0 4px">' + esc(es.quote) + '</div>' +
            '<p style="font-size:15px;color:var(--ink2);margin:0">' + esc(es.note) + '</p>' +
          '</div>';
        }).join('') +
      '</div>' +

      '<div class="card" style="margin:16px 0 0;background:var(--bg)">' +
        '<div class="row between">' +
          '<h3>首尾呼应同屏对照（防漏词必看！）</h3>' +
          '<button type="button" class="btn ghost" style="min-height:42px" data-action="play-echo-pair">' + ico('sound') + ' 首尾两句连读对照</button>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px;margin-top:10px">' +
          '<div class="para-card" style="margin:0;padding:14px">' +
            '<div class="row between"><span class="tag">开头 · 第1段</span><button type="button" class="pill-btn" style="min-height:38px" data-action="play-para" data-para="1">' + ico('sound') + ' 点读</button></div>' +
            '<div class="para-text">' + renderColoredSegments(p1) + '</div>' +
            '<p style="font-size:14px;color:var(--ink2);margin:0">总起：赞美白鹭外形的<b>精巧</b>。</p>' +
          '</div>' +
          '<div class="para-card" style="margin:0;padding:14px">' +
            '<div class="row between"><span class="tag cinnabar">结尾 · 第11段</span><button type="button" class="pill-btn" style="min-height:38px" data-action="play-para" data-para="11">' + ico('sound') + ' 点读</button></div>' +
            '<div class="para-text">' + renderColoredSegments(p11) + '</div>' +
            '<p style="font-size:14px;color:var(--ink2);margin:0">升华：多了<b>“实在”</b>与<b>“韵在骨子里的散文诗”</b>。</p>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="row between" style="margin-top:18px">' +
        '<button type="button" class="btn ghost" data-go="st2">← 上一站：外形四嫌</button>' +
        '<button type="button" class="btn" data-action="finish-st3">进入第4站：四阶撤提示快背闯关 →</button>' +
      '</div>' +
    '</section>';
}

/* ---------- 13. 第4站 · 四阶撤提示背诵闯关 ---------- */
function retryParaNos() {
  var set = {};
  state.retryBasket.forEach(function (it) {
    if (it && it.paraNo >= 1 && it.paraNo <= 11) set[it.paraNo] = true;
  });
  return Object.keys(set).map(Number).sort(function (a, b) { return a - b; });
}

function getScopeParaNos() {
  if (ui.scope === 'form') return [1, 2, 3, 4, 5];
  if (ui.scope === 'scenes') return [6, 7, 8];
  if (ui.scope === 'ending') return [9, 10, 11];
  if (ui.scope === 'retry') return retryParaNos();
  return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
}

function getL4Session(paraNo) {
  var k = String(paraNo);
  if (!ui.l4Closed[k]) {
    ui.l4Closed[k] = { peeked: false, revealed: false, stuck: {}, doneMsg: '' };
  }
  return ui.l4Closed[k];
}

function addClauseToRetry(paraNo, clauseIdx, text) {
  var key = 'p' + paraNo + 'c' + clauseIdx;
  var exists = state.retryBasket.some(function (x) { return x.key === key; });
  if (!exists) {
    state.retryBasket.push({ key: key, paraNo: Number(paraNo), clauseIdx: Number(clauseIdx), text: text, addedAt: todayStr() });
    saveState();
  }
}

function removeClauseFromRetry(key) {
  state.retryBasket = state.retryBasket.filter(function (x) { return x.key !== key; });
  saveState();
}

function buildChainPairs(paraNos) {
  var pairs = [];
  for (var i = 0; i < paraNos.length; i++) {
    var p = getPara(paraNos[i]);
    var cls = getClauses(p);
    for (var c = 0; c < cls.length - 1; c++) {
      pairs.push({
        id: p.no + '-' + c,
        label: '第 ' + p.no + ' 段内接句',
        prevPara: p,
        prevClause: cls[c],
        nextPara: p,
        nextClause: cls[c + 1]
      });
    }
    if (i < paraNos.length - 1 && paraNos[i + 1] === paraNos[i] + 1) {
      var nextP = getPara(paraNos[i + 1]);
      var nextCls = getClauses(nextP);
      if (cls.length && nextCls.length) {
        pairs.push({
          id: p.no + '-to-' + nextP.no,
          label: '跨段衔接：第 ' + p.no + ' 段 → 第 ' + nextP.no + ' 段',
          prevPara: p,
          prevClause: cls[cls.length - 1],
          nextPara: nextP,
          nextClause: nextCls[0]
        });
      }
    }
  }
  if (ui.l4Chain.order === 'random') {
    for (var j = pairs.length - 1; j > 0; j--) {
      var r = Math.floor(Math.random() * (j + 1));
      var tmp = pairs[j]; pairs[j] = pairs[r]; pairs[r] = tmp;
    }
  }
  return pairs;
}

function ensureChainPairs() {
  var pNos = getScopeParaNos();
  if (!ui.l4Chain.pairs.length && pNos.length) {
    ui.l4Chain.pairs = buildChainPairs(pNos);
    ui.l4Chain.index = 0;
    ui.l4Chain.revealed = false;
    ui.l4Chain.finished = false;
  }
}

function renderL4ClosedCards(paraNos) {
  return paraNos.map(function (no) {
    var p = getPara(no);
    var sess = getL4Session(no);
    var clauses = getClauses(p);
    var stuckKeys = Object.keys(sess.stuck).filter(function (k) { return sess.stuck[k]; });
    var savedStatus = state.paraStatus[String(no)];

    return '<div class="para-card">' +
      '<div class="row between">' +
        '<div>' +
          '<strong>第 ' + no + ' 段</strong> · <span style="font-size:15px;color:var(--ink2)">' + esc(actLabelOf(p.actId)) + '</span>' +
        '</div>' +
        paraBadgeHtml(no) +
      '</div>' +

      (!sess.revealed ? (
        '<div style="padding:16px;margin:12px 0;border-radius:12px;background:var(--bg);border:1px dashed var(--line2)">' +
          '<p style="margin:0 0 8px;font-weight:600;color:var(--ink)">正文已 100% 隐藏 —— 请看着段号与幕名直接开口背出整段：</p>' +
          (sess.peeked ? (
            '<div class="fb hint" style="margin:8px 0">' +
              '<b>👀 首字提示：</b>' + esc(p.leadCue || (p.text.slice(0, 3) + '……')) +
              '<div style="font-size:14px;margin-top:4px;color:var(--seal)">（已偷看提示：本轮最多记为「提示下完成」，不点亮独立背熟青玉印章）</div>' +
            '</div>'
          ) : '') +
          '<div class="row" style="margin-top:12px">' +
            '<button type="button" class="btn" data-action="l4-reveal" data-para="' + no + '">' + ico('eye') + ' 我背完了 · 翻开原文核对</button>' +
            (!sess.peeked ? '<button type="button" class="btn ghost" data-action="l4-peek" data-para="' + no + '">偷看一眼首字提示</button>' : '') +
          '</div>' +
        '</div>'
      ) : (
        '<div style="margin:12px 0">' +
          '<div class="row between" style="margin-bottom:6px">' +
            '<span style="font-size:15px;color:var(--ink2)">请对照原文：哪一句刚才卡壳或背错，<b>点那一句</b>收入「卡壳重练篮」：</span>' +
            '<button type="button" class="pill-btn" style="min-height:38px" data-action="play-para" data-para="' + no + '">' + ico('sound') + ' 听原音核对</button>' +
          '</div>' +
          '<div style="padding:12px 14px;border-radius:12px;background:var(--bg);line-height:2">' +
            clauses.map(function (cl) {
              var isStuck = !!sess.stuck[cl.key];
              return '<button type="button" class="clause-btn' + (isStuck ? ' stuck' : '') + '" data-action="l4-toggle-stuck" data-para="' + no + '" data-cidx="' + cl.clauseIdx + '" aria-pressed="' + isStuck + '">' +
                esc(cl.text) + (isStuck ? ' [卡壳]' : '') +
              '</button>';
            }).join(' ') +
          '</div>' +

          (sess.peeked ? (
            '<div class="fb hint" style="margin-top:10px">' +
              '<b>本轮曾点过“偷看一眼首字提示”：</b>按规则最高只能记为「提示下完成」，不能标为独立背熟。想拿青玉印章请点右侧“盖上重背（零提示挑战）”！' +
            '</div>'
          ) : '') +

          '<div class="row" style="margin-top:12px">' +
            (!sess.peeked && stuckKeys.length === 0 ? (
              '<button type="button" class="btn jade" data-action="l4-pass-independent" data-para="' + no + '">' + ico('seal') + ' 零提示全句顺畅 · 点亮「独立背熟」青玉印章</button>'
            ) : '') +
            (sess.peeked && stuckKeys.length === 0 ? (
              '<button type="button" class="btn cinnabar" data-action="l4-mark-hinted" data-para="' + no + '">记为「提示下完成」</button>'
            ) : '') +
            (stuckKeys.length > 0 ? (
              '<button type="button" class="btn cinnabar" data-action="l4-save-stuck" data-para="' + no + '">已选 ' + stuckKeys.length + ' 句进卡壳重练篮 · 记待重练</button>'
            ) : '') +
            (!sess.peeked && stuckKeys.length === 0 ? (
              '<button type="button" class="btn ghost" data-action="l4-mark-hinted" data-para="' + no + '">还不够稳 · 先记提示完成</button>'
            ) : '') +
            '<button type="button" class="btn ghost" data-action="l4-reset-para" data-para="' + no + '">' + ico('repeat') + ' 盖上重背' + (sess.peeked || savedStatus !== 'independent' ? '（冲青玉印章）' : '') + '</button>' +
          '</div>' +
          (sess.doneMsg ? '<div class="fb ok" style="margin-top:10px">' + esc(sess.doneMsg) + '</div>' : '') +
        '</div>'
      )) +
    '</div>';
  }).join('');
}

function renderL4ChainBox() {
  ensureChainPairs();
  var pairs = ui.l4Chain.pairs;
  if (!pairs.length) {
    return '<div class="card"><p>当前范围分句不足，请切换到「全文11段连背」或其他范围。</p></div>';
  }
  if (ui.l4Chain.finished || ui.l4Chain.index >= pairs.length) {
    return '<div class="para-card">' +
      '<span class="tag">听上句接下句 · 本轮完成</span>' +
      '<h3>已完成全部 ' + pairs.length + ' 组听接挑战！</h3>' +
      '<p>顺畅接上 <b>' + ui.l4Chain.rightCount + '</b> 句 ｜ 卡壳收入重练篮 <b>' + ui.l4Chain.stuckCount + '</b> 句。</p>' +
      '<div class="row">' +
        '<button type="button" class="btn" data-action="l4-chain-restart">' + ico('repeat') + ' 再来一轮听上句接下句</button>' +
      '</div>' +
    '</div>';
  }
  var cur = pairs[ui.l4Chain.index];
  return '<div class="para-card">' +
    '<div class="row between">' +
      '<div>' +
        '<span class="tag">' + esc(cur.label) + ' · 第 ' + (ui.l4Chain.index + 1) + ' / ' + pairs.length + ' 组</span>' +
      '</div>' +
      '<div class="row" role="group" aria-label="出题顺序">' +
        '<button type="button" class="pill-btn' + (ui.l4Chain.order === 'seq' ? ' on active' : '') + '" data-action="l4-chain-order" data-order="seq">按序听接</button>' +
        '<button type="button" class="pill-btn' + (ui.l4Chain.order === 'random' ? ' on active' : '') + '" data-action="l4-chain-order" data-order="random">随机抽考</button>' +
      '</div>' +
    '</div>' +

    '<div style="padding:16px;margin:12px 0;border-radius:12px;background:var(--bg)">' +
      '<div class="row between">' +
        '<strong>第一步：点按钮听「上一分句」真人录音，开口接出下一句</strong>' +
        '<button type="button" class="btn" data-action="l4-play-prev">' + ico('sound') + ' 🔊 播放上句录音</button>' +
      '</div>' +
      '<p style="font-size:15px;color:var(--ink2);margin:8px 0 0">上句位置：第 ' + cur.prevPara.no + ' 段（听完先大声背出紧接着的下一句，背完再点揭晓！）</p>' +
    '</div>' +

    (!ui.l4Chain.revealed ? (
      '<div style="padding:18px;border-radius:12px;border:1.5px dashed var(--me);background:var(--me-soft);text-align:center">' +
        '<p style="font-size:18px;font-weight:700;color:var(--me-d);margin:0 0 10px">下一句文字已隐藏 —— 开口接出后再揭晓！</p>' +
        '<button type="button" class="btn" data-action="l4-chain-reveal">' + ico('eye') + ' 揭晓并听下句</button>' +
      '</div>'
    ) : (
      '<div style="padding:16px;border-radius:12px;border:1.5px solid var(--me);background:var(--paper)">' +
        '<div style="font-size:14px;color:var(--ink3)">上句：' + esc(cur.prevClause.text) + '</div>' +
        '<div class="para-text" style="font-weight:700;color:var(--me-d);margin:8px 0">下句答案：' + esc(cur.nextClause.text) + '</div>' +
        (cur.nextPara.sceneHint ? '<div style="font-size:15px;color:var(--ink2);margin-bottom:10px">画境线索：' + esc(cur.nextPara.sceneHint) + '</div>' : '') +
        '<div class="row">' +
          '<button type="button" class="btn jade" data-action="l4-chain-verdict" data-ok="1">' + ico('check') + ' 接上了！下一组</button>' +
          '<button type="button" class="btn cinnabar" data-action="l4-chain-verdict" data-ok="0">卡壳了 · 进重练篮带线索重教</button>' +
          '<button type="button" class="btn ghost" data-action="l4-play-next">' + ico('sound') + ' 再听一遍下句</button>' +
        '</div>' +
      '</div>'
    )) +
  '</div>';
}

function renderRetryTray() {
  if (!state.retryBasket.length) return '';
  return '<section class="retry-tray">' +
    '<div class="row between">' +
      '<div><span class="tag cinnabar">卡壳重练篮 · 共 ' + state.retryBasket.length + ' 句</span>' +
      '<h2 style="margin:0">带画境线索重教 → 闭眼复测移出</h2></div>' +
      '<button type="button" class="pill-btn" data-action="set-scope" data-scope="retry">只练这 ' + retryParaNos().length + ' 个卡壳段</button>' +
    '</div>' +
    '<div style="display:grid;gap:12px;margin-top:12px">' +
      state.retryBasket.map(function (item) {
        var p = getPara(item.paraNo);
        var testing = ui.retryTestKey === item.key;
        return '<div class="para-card" style="margin:0;padding:14px 16px">' +
          '<div class="row between">' +
            '<strong>第 ' + item.paraNo + ' 段 · 卡壳分句</strong>' +
            '<div class="row">' +
              '<button type="button" class="pill-btn" style="min-height:38px" data-action="retry-listen" data-key="' + esc(item.key) + '">' + ico('sound') + ' 听示范跟读</button>' +
              (!testing
                ? '<button type="button" class="pill-btn" style="min-height:38px;border-color:var(--me);color:var(--me-d)" data-action="retry-start-test" data-key="' + esc(item.key) + '">闭眼复测这句</button>'
                : '') +
            '</div>' +
          '</div>' +
          '<div style="font-size:15px;color:var(--me-d);background:var(--me-soft);padding:8px 12px;border-radius:10px;margin:8px 0">' +
            '<b>画境重教线索：</b>' + esc(p.sceneHint || p.classNote || actLabelOf(p.actId)) +
            (p.leadCue ? (' ｜ <b>本段首字路标：</b>' + esc(p.leadCue)) : '') +
          '</div>' +
          (!testing ? (
            '<div class="para-text" style="margin:6px 0">' + esc(item.text) + '</div>'
          ) : (
            !ui.retryRevealed ? (
              '<div style="padding:12px;border-radius:10px;background:var(--bg);margin-top:8px">' +
                '<p style="margin:0 0 8px;font-weight:600">原句已遮住！看着上面的画境线索大声背出这一句：</p>' +
                '<button type="button" class="btn" style="min-height:42px" data-action="retry-reveal-test">背出来了 · 揭晓核对</button>' +
              '</div>'
            ) : (
              '<div style="padding:12px;border-radius:10px;background:var(--bg);margin-top:8px">' +
                '<div class="para-text" style="font-weight:700;color:var(--me-d)">' + esc(item.text) + '</div>' +
                '<div class="row">' +
                  '<button type="button" class="btn jade" style="min-height:42px" data-action="retry-pass" data-key="' + esc(item.key) + '">' + ico('check') + ' 一字不差 · 移出重练篮</button>' +
                  '<button type="button" class="btn ghost" style="min-height:42px" data-action="retry-keep">还差一点 · 留着再练</button>' +
                '</div>' +
              '</div>'
            )
          )) +
        '</div>';
      }).join('') +
    '</div>' +
  '</section>';
}

function renderStation4() {
  var retryNos = retryParaNos();
  var scopes = [
    { id: 'form',   label: '开头与外形(1-5段)' },
    { id: 'scenes', label: '三幅水墨画(6-8段)' },
    { id: 'ending', label: '尾声升华(9-11段)' },
    { id: 'all',    label: '全文11段连背' },
    { id: 'retry',  label: '卡壳段专练(' + retryNos.length + ')' }
  ];
  var levels = [
    { id: 'L1', label: 'L1 彩词领读' },
    { id: 'L2', label: 'L2 关键词挖空' },
    { id: 'L3', label: 'L3 首字路标' },
    { id: 'L4', label: 'L4 闭书纯背验收' }
  ];
  var paraNos = getScopeParaNos();
  var m = countMastery();

  var bodyContent = '';
  if (!paraNos.length) {
    bodyContent = '<div class="para-card"><p>当前「卡壳段专练」是空的（没有卡壳段落）！去切到 <b>全文11段连背</b> + <b>L4 闭书纯背验收</b> 挑战青玉印章吧。</p>' +
      '<button type="button" class="btn" data-action="set-scope" data-scope="all">切换到全文11段连背</button></div>';
  } else if (ui.level === 'L1') {
    bodyContent =
      '<div class="card" style="background:var(--me-soft);padding:14px 16px">' +
        '<div class="row between">' +
          '<div><strong>L1 彩词领读：</strong>看着四色助记词块听真人示范，或开启「回声跟背」（播一句 → 留 1.3 倍时长让你开口跟背）。</div>' +
          '<div class="row">' +
            '<button type="button" class="btn" data-action="echo-scope">' + ico('repeat') + ' 本组回声跟背</button>' +
            '<button type="button" class="btn ghost" data-action="play-scope">' + ico('sound') + ' 本组整段连播</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      paraNos.map(function (no) {
        var p = getPara(no);
        return '<div class="para-card">' +
          '<div class="row between">' +
            '<div><strong>第 ' + no + ' 段</strong> <span style="font-size:15px;color:var(--ink2)">' + esc(p.label || actLabelOf(p.actId)) + '</span></div>' +
            '<div class="row">' +
              paraBadgeHtml(no) +
              '<button type="button" class="pill-btn" style="min-height:40px" data-action="play-para" data-para="' + no + '">' + ico('sound') + ' 整段连播</button>' +
              '<button type="button" class="pill-btn" style="min-height:40px" data-action="echo-para" data-para="' + no + '">' + ico('repeat') + ' 回声跟背</button>' +
            '</div>' +
          '</div>' +
          renderEchoBar(no) +
          '<div class="para-text">' + renderColoredSegments(p, { cloze: false }) + '</div>' +
        '</div>';
      }).join('');
  } else if (ui.level === 'L2') {
    bodyContent =
      '<div class="card" style="background:var(--me-soft);padding:14px 16px">' +
        '<div class="row between">' +
          '<strong>L2 关键词挖空：核心词块已遮住，先开口背出槽位里的词，再点槽位单独翻开核对！</strong>' +
          '<div class="row">' +
            '<button type="button" class="pill-btn" data-action="cloze-all" data-open="0">全部重新遮住</button>' +
            '<button type="button" class="pill-btn" data-action="cloze-all" data-open="1">全部翻开核对</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      paraNos.map(function (no) {
        var p = getPara(no);
        return '<div class="para-card">' +
          '<div class="row between">' +
            '<strong>第 ' + no + ' 段 · 关键词挖空</strong>' +
            '<button type="button" class="pill-btn" style="min-height:40px" data-action="play-para" data-para="' + no + '">' + ico('sound') + ' 听本段录音</button>' +
          '</div>' +
          '<div class="para-text">' + renderColoredSegments(p, { cloze: true }) + '</div>' +
        '</div>';
      }).join('');
  } else if (ui.level === 'L3') {
    bodyContent =
      '<div class="card" style="background:var(--me-soft);padding:14px 16px">' +
        '<strong>L3 首字路标：正文隐藏，只看「首字路标 + 画境提示」背出整段，背完点“翻开核对”！</strong>' +
      '</div>' +
      paraNos.map(function (no) {
        var p = getPara(no);
        var open = !!ui.l3Open[no];
        return '<div class="para-card">' +
          '<div class="row between">' +
            '<strong>第 ' + no + ' 段 · ' + esc(p.label || actLabelOf(p.actId)) + '</strong>' +
            '<div class="row">' +
              '<button type="button" class="pill-btn" style="min-height:40px" data-action="toggle-l3" data-para="' + no + '">' + (open ? (ico('eyeOff') + ' 重新遮住') : (ico('eye') + ' 翻开核对')) + '</button>' +
              '<button type="button" class="pill-btn" style="min-height:40px" data-action="play-para" data-para="' + no + '">' + ico('sound') + ' 听音</button>' +
            '</div>' +
          '</div>' +
          '<div style="padding:12px 14px;border-radius:10px;background:var(--bg);margin-top:10px">' +
            '<div style="font-size:18px;font-weight:700;color:var(--me-d)">首字路标：' + esc(p.leadCue || (p.text.slice(0, 3) + '……')) + '</div>' +
            (p.sceneHint ? '<div style="font-size:15px;color:var(--ink2);margin-top:4px">画境提示：' + esc(p.sceneHint) + '</div>' : '') +
          '</div>' +
          (open ? '<div class="para-text" style="margin-top:12px;padding-top:10px;border-top:1px dashed var(--line2)">' + renderColoredSegments(p) + '</div>' : '') +
        '</div>';
      }).join('');
  } else {
    bodyContent =
      '<div class="card" style="background:var(--bg);padding:14px 16px">' +
        '<div class="row between">' +
          '<div><strong>L4 闭书纯背验收：</strong>零提示全句顺畅才点亮「独立背熟」青玉印章（偷看提示本轮最高记为提示完成）！</div>' +
          '<div class="row" role="group" aria-label="L4验收模式切换">' +
            '<button type="button" class="pill-btn' + (ui.l4Mode === 'closed' ? ' on active' : '') + '" data-action="set-l4-mode" data-mode="closed">① 整段闭书背</button>' +
            '<button type="button" class="pill-btn' + (ui.l4Mode === 'chain' ? ' on active' : '') + '" data-action="set-l4-mode" data-mode="chain">② 听上句接下句</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      (ui.l4Mode === 'closed' ? renderL4ClosedCards(paraNos) : renderL4ChainBox());
  }

  return '' +
    '<section class="card">' +
      '<div class="row between">' +
        '<div><span class="tag">第4站 · 核心背诵加速器</span><h1>四阶撤提示背诵闯关（独立背熟 ' + m.independentParas + ' / 11 段）</h1></div>' +
        renderSpeedControls() +
      '</div>' +

      '<div class="row" role="group" aria-label="背诵范围选择" style="margin:10px 0">' +
        scopes.map(function (sc) {
          var on = ui.scope === sc.id;
          return '<button type="button" class="pill-btn' + (on ? ' on active' : '') + '" data-action="set-scope" data-scope="' + sc.id + '" aria-pressed="' + on + '">' + esc(sc.label) + '</button>';
        }).join('') +
      '</div>' +

      '<div class="level-tabs" role="tablist" aria-label="四级撤提示标签">' +
        levels.map(function (lv) {
          var on = ui.level === lv.id;
          return '<button type="button" class="' + (on ? 'on active' : '') + '" role="tab" aria-selected="' + on + '" data-action="set-level" data-level="' + lv.id + '">' + esc(lv.label) + '</button>';
        }).join('') +
      '</div>' +
    '</section>' +

    bodyContent +
    renderRetryTray() +

    '<div class="card"><div class="row between">' +
      '<button type="button" class="btn ghost" data-go="st3">← 上一站：三幅水墨画</button>' +
      '<button type="button" class="btn" data-go="st5">下一站：必考默写与理解过关 →</button>' +
    '</div></div>';
}

/* ---------- 14. 第5站 · 必考默写与理解过关 ---------- */
async function runDictationLoop(startIndex) {
  stopAudio({ silent: true });
  var my = ++audioEpoch;
  var D = getData();
  var wordMap = {};
  D.mustWriteWords.forEach(function (w) { wordMap[w.id] = w; });

  for (var i = startIndex; i < ui.dict.wordIds.length; i++) {
    if (my !== audioEpoch || ui.dict.phase !== 'playing') return;
    while (ui.dict.paused) {
      var okP = await waitMs(200, my);
      if (!okP || ui.dict.phase !== 'playing') return;
    }
    ui.dict.index = i;
    ui.dict.statusText = '正在报第 ' + (i + 1) + ' / ' + ui.dict.wordIds.length + ' 个词（读两遍，请在纸上写，屏幕不露字）';
    renderDictCabinInPlace();

    var w = wordMap[ui.dict.wordIds[i]];
    if (w) {
      var txt = resolveBestAudioText([w.audioText, w.word]);
      await playSingleText(txt, my);
      if (my !== audioEpoch || ui.dict.phase !== 'playing') return;
      var okGap = await waitMs(1100, my);
      if (!okGap || ui.dict.phase !== 'playing') return;
      if (!ui.dict.paused) await playSingleText(txt, my);
    }
    if (my !== audioEpoch || ui.dict.phase !== 'playing') return;
    var waitWriteMs = Math.round((Number(ui.dict.paceSec) || 5) * 1000);
    var waited = 0;
    while (waited < waitWriteMs) {
      if (my !== audioEpoch || ui.dict.phase !== 'playing') return;
      var okStep = await waitMs(250, my);
      if (!okStep) return;
      if (!ui.dict.paused) waited += 250;
    }
  }
  if (my === audioEpoch && ui.dict.phase === 'playing') {
    ui.dict.statusText = '✓ 全部 ' + ui.dict.wordIds.length + ' 个词已报读完毕！请点下方「对答案」逐个核对纸上的字。';
    renderDictCabinInPlace();
  }
}

function renderDictCabinHtml() {
  var D = getData();
  var words = D.mustWriteWords;
  var savedWrong = state.dictation.wrongIds || [];
  var wordMap = {};
  words.forEach(function (w) { wordMap[w.id] = w; });

  if (ui.dict.phase === 'playing') {
    /* 铁律：听写进行中屏幕绝不露任何字词与拼音！ */
    var total = ui.dict.wordIds.length || words.length;
    var curNo = Math.min(total, ui.dict.index + 1);
    return '' +
      '<div style="padding:20px;border-radius:14px;background:var(--me-soft);border:1.5px solid var(--me);text-align:center">' +
        '<span class="tag">纸笔听写进行中 · 屏幕严格隐藏字词</span>' +
        '<div style="font-size:34px;font-weight:800;color:var(--me-d);margin:6px 0">第 ' + curNo + ' / ' + total + ' 词</div>' +
        '<p style="font-size:16px;color:var(--ink2);margin:6px 0 14px">' + esc(ui.dict.statusText || '请听真人报读，在练习纸上工整写出词语') + '</p>' +
        '<div class="row" style="justify-content:center">' +
          '<button type="button" class="btn ghost" data-action="dict-replay">' + ico('sound') + ' 重听当前词</button>' +
          '<button type="button" class="btn ghost" data-action="dict-pause">' + (ui.dict.paused ? (ico('play') + ' 继续报读') : (ico('pause') + ' 暂停')) + '</button>' +
          (ui.dict.index < total - 1 ? '<button type="button" class="btn ghost" data-action="dict-next">下一个词 →</button>' : '') +
          '<button type="button" class="btn" data-action="dict-go-check">' + ico('check') + ' 写完了 · 对答案</button>' +
        '</div>' +
      '</div>';
  }

  if (ui.dict.phase === 'checking') {
    var checkList = ui.dict.wordIds.map(function (id) { return wordMap[id]; }).filter(Boolean);
    var wrongCount = Object.keys(ui.dict.checkedWrong).filter(function (k) { return ui.dict.checkedWrong[k]; }).length;
    return '' +
      '<div style="padding:16px;border-radius:14px;background:var(--bg)">' +
        '<p style="font-weight:700;margin:0 0 10px">对照纸上写的字：<b>写错或不会写的词请点一下标红</b>（默认算写对）：</p>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(185px,1fr));gap:10px">' +
          checkList.map(function (w, idx) {
            var isW = !!ui.dict.checkedWrong[w.id];
            return '<div class="para-card" style="margin:0;padding:12px 14px;border-color:' + (isW ? 'var(--seal)' : 'var(--good)') + ';background:' + (isW ? 'var(--seal-soft)' : 'var(--paper)') + '">' +
              '<div class="row between">' +
                '<span style="font-size:14px;color:var(--ink3)">#' + (idx + 1) + '</span>' +
                '<button type="button" class="pill-btn" style="min-height:36px;padding:2px 8px;font-size:13px" data-action="play-must-word" data-wid="' + esc(w.id) + '">' + ico('sound') + '</button>' +
              '</div>' +
              '<div style="font-size:24px;font-weight:700;margin:4px 0">' + esc(w.word) + '</div>' +
              '<div style="font-size:15px;color:var(--ink2)">' + esc(w.pinyin || '') + '</div>' +
              (w.tip ? '<div style="font-size:14px;color:var(--ink2);margin-top:4px">' + esc(w.tip) + '</div>' : '') +
              '<button type="button" class="pill-btn" style="width:100%;margin-top:8px;min-height:40px;border-color:' + (isW ? 'var(--seal)' : 'var(--line2)') + ';color:' + (isW ? 'var(--seal)' : 'var(--good)') + '" data-action="dict-toggle-wrong" data-wid="' + esc(w.id) + '">' +
                (isW ? '✗ 已标为错词（点此改对）' : '✓ 写对了（写错点此）') +
              '</button>' +
            '</div>';
          }).join('') +
        '</div>' +
        '<div class="row between" style="margin-top:14px">' +
          '<span>当前勾选错词：<b>' + wrongCount + '</b> 个</span>' +
          '<button type="button" class="btn" data-action="dict-submit">' + ico('check') + ' 保存批改结果</button>' +
        '</div>' +
      '</div>';
  }

  if (ui.dict.phase === 'done') {
    var rightN = state.dictation.lastRight;
    var totalN = state.dictation.lastTotal;
    return '' +
      '<div style="padding:16px;border-radius:14px;background:var(--bg)">' +
        '<div class="row between">' +
          '<h3>本轮听写结果：写对 <span style="color:var(--me);font-size:26px">' + rightN + ' / ' + totalN + '</span> 词</h3>' +
          (savedWrong.length === 0 ? '<span class="jade-stamp">' + ico('seal') + ' 必写词全对过关</span>' : '<span class="hint-badge">待重默错词 ' + savedWrong.length + ' 个</span>') +
        '</div>' +
        (savedWrong.length > 0 ? (
          '<p style="color:var(--seal);margin:8px 0">错词提示：' +
            savedWrong.map(function (id) {
              var w = wordMap[id];
              return w ? (w.word + '（' + (w.tip || w.pinyin || '') + '）') : '';
            }).filter(Boolean).join(' ； ') +
          '</p>'
        ) : '<p style="color:var(--good)">太棒了！课内必写词全部一字不差！</p>') +
        '<div class="row" style="margin-top:10px">' +
          (savedWrong.length > 0 ? '<button type="button" class="btn cinnabar" data-action="dict-start" data-mode="wrong">' + ico('repeat') + ' 只重默错词（' + savedWrong.length + ' 词）</button>' : '') +
          '<button type="button" class="btn ghost" data-action="dict-start" data-mode="all">' + ico('sound') + ' 重新报读全部 ' + words.length + ' 词</button>' +
          '<button type="button" class="btn ghost" data-action="dict-reset">返回听写准备台</button>' +
        '</div>' +
      '</div>';
  }

  /* ready 态 */
  return '' +
    '<div style="padding:16px;border-radius:14px;background:var(--bg)">' +
      '<p style="margin:0 0 10px">准备好纸和笔：点「逐词报读」后<b>屏幕绝不露字词</b>，每个词读两遍并留出写字间隔；写完点「对答案」勾选错词，可一键只重默错词。</p>' +
      '<div class="row between" style="margin-bottom:12px">' +
        '<div class="row" role="group" aria-label="写字间隔">' +
          [{ s: 7, l: '从容 7秒/词' }, { s: 5, l: '标准 5秒/词' }, { s: 3.5, l: '快默 3.5秒/词' }].map(function (p) {
            var on = Number(ui.dict.paceSec) === p.s;
            return '<button type="button" class="pill-btn' + (on ? ' on active' : '') + '" data-action="dict-pace" data-sec="' + p.s + '">' + p.l + '</button>';
          }).join('') +
        '</div>' +
        '<button type="button" class="pill-btn" data-action="dict-toggle-preview">' + (ui.dict.previewOpen ? '收起报读前预习词表' : '报读前先看一眼9个词') + '</button>' +
      '</div>' +
      (ui.dict.previewOpen ? (
        '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px;padding:10px;border-radius:10px;background:var(--paper);border:1px solid var(--line)">' +
          words.map(function (w) {
            return '<button type="button" class="pill-btn" style="min-height:40px" data-action="play-must-word" data-wid="' + esc(w.id) + '">' +
              ico('sound') + ' <b>' + esc(w.word) + '</b> <small style="color:var(--ink2)">' + esc(w.pinyin || '') + '</small>' +
            '</button>';
          }).join('') +
        '</div>'
      ) : '') +
      '<div class="row">' +
        '<button type="button" class="btn" data-action="dict-start" data-mode="all">' + ico('pen') + ' 🔊 逐词报读（全部 ' + words.length + ' 词）</button>' +
        (savedWrong.length > 0 ? '<button type="button" class="btn cinnabar" data-action="dict-start" data-mode="wrong">' + ico('repeat') + ' 只重默上次错词（' + savedWrong.length + ' 词）</button>' : '') +
      '</div>' +
    '</div>';
}

function renderDictCabinInPlace() {
  var wrap = $('#dictCabinWrap');
  if (wrap) wrap.innerHTML = renderDictCabinHtml();
}

function getQuizRec(qid) {
  if (!state.quiz[qid]) {
    state.quiz[qid] = { phase: 'ask', attempts: 0, grade: null, wrongOpts: [], lastVal: '' };
  }
  return state.quiz[qid];
}

function checkQuizAnswer(item, userChoiceIdx, userFillText) {
  if (item.type === 'fill') {
    var cleanUser = String(userFillText || '').replace(/[，。？！；：、“”‘’《》（）\s]/g, '').trim();
    if (!cleanUser) return false;
    var targets = [item.answer].concat(Array.isArray(item.aliases) ? item.aliases : [])
      .map(function (a) { return String(a || '').replace(/[，。？！；：、“”‘’《》（）\s]/g, '').trim(); })
      .filter(Boolean);
    return targets.indexOf(cleanUser) !== -1;
  }
  var ans = item.answer;
  if (typeof ans === 'number') return userChoiceIdx === ans;
  var s = String(ans == null ? '' : ans).trim();
  if (/^[0-9]+$/.test(s)) return userChoiceIdx === Number(s);
  if (/^[A-Da-d]$/.test(s)) return userChoiceIdx === (s.toUpperCase().charCodeAt(0) - 65);
  var optStr = String((item.options || [])[userChoiceIdx] || '').trim();
  var strippedOpt = optStr.replace(/^[A-Da-d][.、．\s]+/, '').trim();
  return optStr === s || strippedOpt === s;
}

function answerDisplayOf(item) {
  if (item.type === 'fill') return String(item.answer || '');
  var ans = item.answer;
  var opts = item.options || [];
  if (typeof ans === 'number' && opts[ans]) return opts[ans];
  if (/^[0-3]$/.test(String(ans || '').trim())) return opts[Number(ans)] || String(ans);
  if (/^[A-Da-d]$/.test(String(ans || '').trim())) {
    var idx = String(ans).trim().toUpperCase().charCodeAt(0) - 65;
    return opts[idx] || String(ans);
  }
  return String(ans || '');
}

function renderQuizCardHtml(item, idx, total) {
  var rec = getQuizRec(item.id);
  var locked = rec.phase === 'explain_lock' || rec.phase === 'passed';
  var gradeBadge = '';
  if (rec.phase === 'passed') {
    if (rec.grade === 'right') gradeBadge = '<span class="jade-stamp">一次做对</span>';
    else if (rec.grade === 'hinted') gradeBadge = '<span class="hint-badge">提示后做对</span>';
    else gradeBadge = '<span class="hint-badge">看解析后回做过关</span>';
  } else if (rec.phase === 'redo') {
    gradeBadge = '<span class="tag cinnabar">回原题重做中</span>';
  }

  var inputArea = '';
  if (item.type === 'fill') {
    var hasBlank = item.blankBefore != null || item.blankAfter != null;
    inputArea =
      '<div style="margin:10px 0">' +
        (item.prompt ? '<div style="font-size:17px;font-weight:600;margin-bottom:8px">' + esc(item.prompt) + '</div>' : '') +
        '<div class="row" style="font-size:20px;line-height:1.8">' +
          (hasBlank ? '<span>' + esc(item.blankBefore || '') + '</span>' : '') +
          '<input type="text" class="fill-input" id="fill-' + esc(item.id) + '" data-fill-qid="' + esc(item.id) + '" value="' + esc(rec.phase === 'passed' ? answerDisplayOf(item) : (rec.lastVal || '')) + '" placeholder="填原文词语" autocomplete="off"' + (locked ? ' disabled' : '') + '>' +
          (hasBlank ? '<span>' + esc(item.blankAfter || '') + '</span>' : '') +
          (!locked ? '<button type="button" class="btn" style="min-height:44px;padding:6px 16px" data-action="quiz-fill-submit" data-qid="' + esc(item.id) + '">提交</button>' : '') +
        '</div>' +
      '</div>';
  } else {
    inputArea =
      '<div style="font-size:18px;font-weight:700;margin:6px 0 10px">' + esc(item.prompt || item.q || '') + '</div>' +
      '<div class="opts">' +
        (item.options || []).map(function (opt, oIdx) {
          var isRight = checkQuizAnswer(item, oIdx, '');
          var isWrongTried = Array.isArray(rec.wrongOpts) && rec.wrongOpts.indexOf(oIdx) !== -1;
          var cls = 'opt';
          if (rec.phase === 'passed' && isRight) cls += ' right';
          else if (rec.phase === 'explain_lock' && isRight) cls += ' right';
          else if (isWrongTried) cls += ' wrong';
          var dis = (locked || isWrongTried) ? ' disabled' : '';
          return '<button type="button" class="' + cls + '" data-action="quiz-choice" data-qid="' + esc(item.id) + '" data-opt="' + oIdx + '"' + dis + '>' +
            esc(opt) +
          '</button>';
        }).join('') +
      '</div>';
  }

  var fbArea = '';
  if (rec.phase === 'hint1') {
    fbArea = '<div class="fb hint"><b>💡 第1次答错 · 画面关键线索：</b>' + esc(item.hint1 || '回想课本对应幕的画面与关键词，当场再试一次！') + '</div>';
  } else if (rec.phase === 'explain_lock') {
    fbArea = '<div class="fb no">' +
      '<div><b>📖 第2次答错 · 详细解析：</b>' + esc(item.explain || '') + '</div>' +
      '<div style="margin-top:4px">正确答案：<b>' + esc(answerDisplayOf(item)) + '</b></div>' +
      '<div style="margin-top:10px">' +
        '<button type="button" class="btn cinnabar" data-action="quiz-redo" data-qid="' + esc(item.id) + '">' + ico('repeat') + ' 回原题重做一遍（答对才算过关）</button>' +
      '</div>' +
    '</div>';
  } else if (rec.phase === 'redo') {
    fbArea = '<div class="fb hint"><b>↺ 已回到原题：</b>刚才看懂解析了吗？请不看答案独立作答一遍完成过关！</div>';
  } else if (rec.phase === 'passed') {
    fbArea = '<div class="fb ok"><b>✓ 过关！</b> ' + esc(item.explain || '') + '</div>';
  }

  return '<div class="para-card" id="qcard-' + esc(item.id) + '">' +
    '<div class="row between">' +
      '<span style="font-size:14px;color:var(--ink3)">第 ' + (idx + 1) + ' / ' + total + ' 题 · ' + (item.type === 'fill' ? '原文易错字填空' : '课文理解选择') + '</span>' +
      gradeBadge +
    '</div>' +
    inputArea +
    fbArea +
  '</div>';
}

function renderStation5() {
  var D = getData();
  var qList = D.quizItems;
  var passedCount = 0, cRight = 0, cHinted = 0, cWrong = 0;
  qList.forEach(function (it) {
    var r = state.quiz[it.id];
    if (r && r.phase === 'passed') {
      passedCount++;
      if (r.grade === 'right') cRight++;
      else if (r.grade === 'hinted') cHinted++;
      else cWrong++;
    }
  });

  return '' +
    '<section class="card">' +
      '<div class="row between">' +
        '<div><span class="tag">第5站 · A区 · 纸笔听写微舱</span><h1>9个课内必写词真机报读听写</h1></div>' +
        (state.dictation.allClear ? '<span class="jade-stamp">' + ico('seal') + ' 9词全对</span>' : '') +
      '</div>' +
      '<div id="dictCabinWrap" style="margin-top:10px">' + renderDictCabinHtml() + '</div>' +
    '</section>' +

    '<section class="card">' +
      '<div class="row between">' +
        '<div>' +
          '<span class="tag">第5站 · B区 · 名句填空与课文理解</span>' +
          '<h2>8道必考过关题（已过关 ' + passedCount + ' / ' + qList.length + '）</h2>' +
        '</div>' +
        (qList.length && passedCount === qList.length ? '<span class="jade-stamp">' + ico('seal') + ' 全部过关</span>' : '') +
      '</div>' +
      '<p style="color:var(--ink2);font-size:15px">规则：第1次错只给画面关键线索当场再试；第2次错看详细解析，并点「回原题重做一遍」答对才算通过（自动区分：一次做对 ' + cRight + ' / 提示后对 ' + cHinted + ' / 看解析回做 ' + cWrong + '）。</p>' +
    '</section>' +

    qList.map(function (it, idx) {
      return renderQuizCardHtml(it, idx, qList.length);
    }).join('') +

    (qList.length && passedCount === qList.length ? (
      '<section class="card" style="border-color:var(--me);background:var(--me-soft)">' +
        '<h2>🎉 第5站8道检测题全部过关！</h2>' +
        '<p>一次做对 <b>' + cRight + '</b> 题 ｜ 提示后做对 <b>' + cHinted + '</b> 题 ｜ 看解析后回做通过 <b>' + cWrong + '</b> 题。</p>' +
        '<div class="row">' +
          '<button type="button" class="btn ghost" data-action="quiz-reset-all">' + ico('repeat') + ' 清空重测这8题</button>' +
          '<button type="button" class="btn" data-go="home">回总览查看11段青玉印章仪表盘 →</button>' +
        '</div>' +
      '</section>'
    ) : '') +

    '<div class="card"><div class="row between">' +
      '<button type="button" class="btn ghost" data-go="st4">← 上一站：四阶撤提示背诵</button>' +
      '<button type="button" class="btn ghost" data-go="home">回首页总览</button>' +
    '</div></div>';
}

/* ---------- 15. 主视图挂载 ---------- */
function renderApp(keepScroll) {
  initTopChrome();
  renderStationNav();
  var main = $('#app');
  if (!main) return;
  var html = '';
  if (state.station === 'st1') html = renderStation1();
  else if (state.station === 'st2') html = renderStation2();
  else if (state.station === 'st3') html = renderStation3();
  else if (state.station === 'st4') html = renderStation4();
  else if (state.station === 'st5') html = renderStation5();
  else html = renderHome();

  main.innerHTML = html;
  if (!keepScroll) {
    try { window.scrollTo({ top: 0, behavior: 'instant' }); } catch (e) { window.scrollTo(0, 0); }
  }
}

/* ---------- 16. 题库判分与存档导入导出动作 ---------- */
function handleQuizAttempt(qid, choiceIdx, fillVal) {
  var D = getData();
  var item = D.quizItems.find(function (x) { return x.id === qid; });
  if (!item) return;
  var rec = getQuizRec(qid);
  if (rec.phase === 'passed' || rec.phase === 'explain_lock') return;

  if (item.type === 'fill') {
    var trimmed = String(fillVal || '').trim();
    if (!trimmed) {
      toast('请先在空格里输入答案再提交');
      return;
    }
    rec.lastVal = trimmed;
  }

  var ok = checkQuizAnswer(item, choiceIdx, fillVal);
  if (ok) {
    var grade = rec.phase === 'redo' ? 'wrong' : (rec.attempts === 0 ? 'right' : 'hinted');
    rec.phase = 'passed';
    rec.grade = grade;
    logItem('quiz-' + item.id, 'st5-quiz', grade, { prompt: String(item.prompt || '').slice(0, 60) });
    saveState();

    var allPassed = D.quizItems.length > 0 && D.quizItems.every(function (q) {
      return state.quiz[q.id] && state.quiz[q.id].phase === 'passed';
    });
    if (allPassed) {
      state.stationsDone.st5 = true;
      saveState();
      sendReport('st5-quiz', true);
      renderApp(true);
      toast('8道理解与名句填空全部过关！');
      return;
    }
  } else {
    if (item.type !== 'fill' && typeof choiceIdx === 'number') {
      if (!Array.isArray(rec.wrongOpts)) rec.wrongOpts = [];
      if (rec.wrongOpts.indexOf(choiceIdx) === -1) rec.wrongOpts.push(choiceIdx);
    }
    if (rec.phase === 'redo') {
      rec.phase = 'explain_lock';
    } else if (rec.attempts === 0) {
      rec.attempts = 1;
      rec.phase = 'hint1';
    } else {
      rec.attempts = 2;
      rec.phase = 'explain_lock';
    }
    saveState();
  }

  var idx = D.quizItems.indexOf(item);
  var cardEl = document.getElementById('qcard-' + item.id);
  if (cardEl) {
    cardEl.outerHTML = renderQuizCardHtml(item, idx, D.quizItems.length);
  } else {
    renderApp(true);
  }
}

function exportArchive() {
  var payload = {
    app: 'bailu',
    schema: 1,
    who: WHO,
    mode: MODE,
    exportedAt: new Date().toISOString(),
    data: state
  };
  var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = 'bailu-save-' + WHO + '-' + MODE + '-' + todayStr() + '.json';
  document.body.appendChild(a);
  a.click();
  setTimeout(function () {
    a.remove();
    URL.revokeObjectURL(url);
  }, 500);
  toast('已导出 ' + CHILD_META[WHO].label + ' 的《白鹭》存档');
}

function importArchiveFile(file) {
  if (!file) return;
  var reader = new FileReader();
  reader.onload = function () {
    try {
      var parsed = JSON.parse(String(reader.result || ''));
      var fileWho = parsed && (parsed.who || (parsed.data && parsed.data.who));
      var fileMode = parsed && (parsed.mode || (parsed.data && parsed.data.mode));
      var inner = (parsed && parsed.data && typeof parsed.data === 'object') ? parsed.data : parsed;
      if (!inner || typeof inner !== 'object' || !fileWho) {
        toast('存档格式不正确，未导入');
        return;
      }
      if (fileWho !== WHO) {
        var ownerName = fileWho === 'eddey' ? '弟弟 Eddey' : '哥哥 Kenton';
        toast('导入已拦截：该存档属于 ' + ownerName + '，不能覆盖当前孩子记录！');
        setAudioFeedback('导入已拦截：该存档属于 ' + ownerName + '，严格防止跨孩覆盖', true);
        return;
      }
      if (fileMode && fileMode !== MODE) {
        toast('导入已拦截：测试存档与正式存档物理隔离，不能互相覆盖！');
        setAudioFeedback('导入已拦截：测试模式与正式模式严格隔离', true);
        return;
      }
      var base = freshState();
      state = Object.assign(base, inner, { who: WHO, mode: MODE });
      saveState();
      renderApp(false);
      toast('✓ 存档导入成功！已恢复背诵进度');
    } catch (e) {
      toast('存档文件无法解析，请检查 JSON 文件');
    }
  };
  reader.readAsText(file, 'utf-8');
}

/* ---------- 17. 全局事件委托（[data-go] / [data-action] / SVG 热区 / 滑杆） ---------- */
document.addEventListener('click', function (e) {
  var target = e.target && e.target.nodeType === 1 ? e.target : (e.target && e.target.parentElement);
  if (!target || typeof target.closest !== 'function') return;

  /* 1) [data-go] 五站切换：立即停止旧音频防叠音 */
  var goEl = target.closest('[data-go]');
  if (goEl) {
    e.preventDefault();
    var dest = goEl.getAttribute('data-go') || 'home';
    stopAudio({ silent: true });
    if (ui.dict.phase === 'playing') ui.dict.paused = true;
    state.station = dest;
    saveState();
    renderApp(false);
    return;
  }

  /* 2) [data-action] 动作需要优先拦截卡片内子按钮（如翻翻卡内的独立发音按钮） */
  var actEl = target.closest('[data-action]');
  if (actEl) {
    var action = actEl.getAttribute('data-action');

    if (action === 'stop-audio') {
      stopAudio({ silent: false });
      setAudioFeedback('已停止朗读', false);
      return;
    }

    if (action === 'test-audio') {
      var D = getData();
      playCandidates([D.testAudioText, '白鹭是一首精巧的诗。'], '试音：' + D.testAudioText);
      return;
    }

    if (action === 'set-rate') {
      var nr = Number(actEl.getAttribute('data-rate')) || 1;
      /* 铁律：切语速立即停止旧音频防叠音 */
      stopAudio({ silent: false });
      state.rate = nr;
      saveState();
      setAudioFeedback('已切换语速为 ' + formatRate(nr) + '（旧音频已停止，点任一句按新语速朗读）', false);
      renderApp(true);
      toast('语速已设为 ' + formatRate(nr));
      return;
    }

    if (action === 'export-save') {
      exportArchive();
      return;
    }

    if (action === 'import-save') {
      var inp = $('#saveFileInput');
      if (inp) { inp.value = ''; inp.click(); }
      return;
    }

    if (action === 'jump-para-l4') {
      stopAudio({ silent: true });
      var pno = Number(actEl.getAttribute('data-para')) || 1;
      ui.scope = pno <= 5 ? 'form' : (pno <= 8 ? 'scenes' : 'ending');
      ui.level = 'L4';
      ui.l4Mode = 'closed';
      state.station = 'st4';
      saveState();
      renderApp(false);
      return;
    }

    if (action === 'go-retry-scope') {
      stopAudio({ silent: true });
      ui.scope = 'retry';
      ui.level = 'L4';
      state.station = 'st4';
      saveState();
      renderApp(false);
      return;
    }

    /* --- 第1站动作 --- */
    if (action === 'pick-act') {
      stopAudio({ silent: true });
      ui.activeAct = actEl.getAttribute('data-act') || 'opening';
      renderApp(true);
      return;
    }

    if (action === 'play-para') {
      var para = getPara(Number(actEl.getAttribute('data-para')) || 1);
      playCandidates([para.audioText, para.text], '第' + para.no + '段');
      return;
    }

    if (action === 'play-act-paras') {
      var list = String(actEl.getAttribute('data-paras') || '')
        .split(',').map(Number).filter(Boolean);
      if (list.length) playParaList(list);
      return;
    }

    if (action === 'st1-quiz') {
      var qid = actEl.getAttribute('data-qid');
      var optIdx = Number(actEl.getAttribute('data-opt'));
      var sqList = getData().skeletonQuiz;
      var qObj = sqList.find(function (q) { return q.id === qid; });
      if (!qObj) return;
      if (isSkeletonAnswer(qObj, optIdx)) {
        var wrongTries = (ui.st1TryWrong[qid] || []).length;
        var resGrade = wrongTries === 0 ? 'right' : 'hinted';
        state.st1Quiz[qid] = { passed: true, wrongCount: wrongTries, result: resGrade };
        logItem('st1-' + qid, 'skeleton-quiz', resGrade);
        saveState();
        var allOk = sqList.every(function (q) { return state.st1Quiz[q.id] && state.st1Quiz[q.id].passed; });
        if (allOk) {
          markStationDone('st1', '第1站四幕骨架拼图通关');
          toast('✓ 骨架已装进脑子！印记已解锁');
        }
      } else {
        if (!ui.st1TryWrong[qid]) ui.st1TryWrong[qid] = [];
        if (ui.st1TryWrong[qid].indexOf(optIdx) === -1) ui.st1TryWrong[qid].push(optIdx);
      }
      renderApp(true);
      return;
    }

    /* --- 第2站动作 --- */
    if (action === 'pick-bird') {
      stopAudio({ silent: true });
      ui.compareBird = actEl.getAttribute('data-bird') || 'baihe';
      renderApp(true);
      return;
    }

    if (action === 'pick-body-part') {
      var pid = actEl.getAttribute('data-part') || 'suomao';
      ui.activePart = pid;
      refreshFormLabInPlace();
      var bp = getData().bodyParts.find(function (b) { return b.id === pid; });
      if (bp) playCandidates([bp.audioText, bp.quote, bp.name], bp.name);
      return;
    }

    if (action === 'reset-sliders') {
      ui.lengthDelta = 0;
      ui.toneDelta = 0;
      var ls = $('#lenSlider'), ts = $('#toneSlider');
      if (ls) ls.value = '0';
      if (ts) ts.value = '0';
      refreshFormLabInPlace();
      return;
    }

    if (action === 'echo-para') {
      var epNo = Number(actEl.getAttribute('data-para')) || 1;
      startEchoForParas([epNo]);
      return;
    }

    if (action === 'pause-echo') {
      ui.echo.paused = !ui.echo.paused;
      if (activeAudio) {
        try {
          if (ui.echo.paused) activeAudio.pause();
          else activeAudio.play();
        } catch (err) {}
      }
      refreshEchoDom();
      return;
    }

    if (action === 'play-vocab') {
      e.stopPropagation();
      var vid = actEl.getAttribute('data-vid');
      var vc = getData().vocabCards.find(function (v) { return v.id === vid; });
      if (vc) {
        state.vocabVisited[vid] = true;
        saveState();
        playCandidates([vc.audioText, vc.word], vc.word);
      }
      return;
    }

    if (action === 'flip-vocab') {
      var fvid = actEl.getAttribute('data-vid');
      ui.flipStates[fvid] = ((ui.flipStates[fvid] || 0) + 1) % 3;
      state.vocabVisited[fvid] = true;
      saveState();
      renderApp(true);
      return;
    }

    if (action === 'finish-st2') {
      stopAudio({ silent: true });
      markStationDone('st2', '第2站外形与四嫌实验室完成');
      state.station = 'st3';
      saveState();
      renderApp(false);
      return;
    }

    /* --- 第3站动作 --- */
    if (action === 'pick-scene') {
      stopAudio({ silent: true });
      var scId = actEl.getAttribute('data-scene') || 'fishing';
      ui.activeScene = scId;
      var scObj = getData().scenes.find(function (s) { return s.id === scId; });
      ui.activeHotspot = (scObj && scObj.hotspots && scObj.hotspots[0]) ? scObj.hotspots[0].id : 'egret';
      renderApp(true);
      return;
    }

    if (action === 'pick-hotspot') {
      var hid = actEl.getAttribute('data-hotspot-id');
      ui.activeHotspot = hid;
      var curSc = getData().scenes.find(function (s) { return s.id === ui.activeScene; });
      var hot = curSc && Array.isArray(curSc.hotspots) ? curSc.hotspots.find(function (h) { return h.id === hid; }) : null;
      renderApp(true);
      if (hot) playCandidates([hot.audioText, hot.quote], hot.label);
      return;
    }

    if (action === 'pick-ending-step') {
      var stepNo = Number(actEl.getAttribute('data-step')) || 1;
      ui.endingStep = stepNo;
      var pMap = { 1: 9, 2: 10, 3: 10, 4: 11 };
      var ep = getPara(pMap[stepNo] || 9);
      renderApp(true);
      playCandidates([ep.audioText, ep.text], '尾声第' + ep.no + '段');
      return;
    }

    if (action === 'play-echo-pair') {
      playParaList([1, 11]);
      return;
    }

    if (action === 'finish-st3') {
      stopAudio({ silent: true });
      markStationDone('st3', '第3站三幅水墨画与尾声完成');
      state.station = 'st4';
      saveState();
      renderApp(false);
      return;
    }

    /* --- 第4站动作 --- */
    if (action === 'set-scope') {
      stopAudio({ silent: true });
      ui.scope = actEl.getAttribute('data-scope') || 'form';
      ui.l4Chain.pairs = [];
      ui.l4Chain.index = 0;
      ui.l4Chain.revealed = false;
      ui.l4Chain.finished = false;
      renderApp(true);
      return;
    }

    if (action === 'set-level') {
      stopAudio({ silent: true });
      ui.level = actEl.getAttribute('data-level') || 'L1';
      renderApp(true);
      return;
    }

    if (action === 'play-scope') {
      var spNos = getScopeParaNos();
      if (spNos.length) playParaList(spNos);
      return;
    }

    if (action === 'echo-scope') {
      var epNos = getScopeParaNos();
      if (epNos.length) startEchoForParas(epNos);
      return;
    }

    if (action === 'toggle-cloze') {
      var segId = actEl.getAttribute('data-seg-id');
      ui.clozeOpen[segId] = !ui.clozeOpen[segId];
      renderApp(true);
      return;
    }

    if (action === 'cloze-all') {
      var openAll = actEl.getAttribute('data-open') === '1';
      getScopeParaNos().forEach(function (no) {
        var p = getPara(no);
        (p.segments || []).forEach(function (s, idx) {
          if (s.cloze) ui.clozeOpen[s.id || ('p' + no + '_' + idx)] = openAll;
        });
      });
      renderApp(true);
      return;
    }

    if (action === 'toggle-l3') {
      var l3No = Number(actEl.getAttribute('data-para'));
      ui.l3Open[l3No] = !ui.l3Open[l3No];
      renderApp(true);
      return;
    }

    if (action === 'set-l4-mode') {
      stopAudio({ silent: true });
      ui.l4Mode = actEl.getAttribute('data-mode') === 'chain' ? 'chain' : 'closed';
      if (ui.l4Mode === 'chain') {
        ui.l4Chain.pairs = buildChainPairs(getScopeParaNos());
        ui.l4Chain.index = 0;
        ui.l4Chain.revealed = false;
        ui.l4Chain.finished = false;
      }
      renderApp(true);
      return;
    }

    if (action === 'l4-peek') {
      var pkNo = Number(actEl.getAttribute('data-para'));
      var pkSess = getL4Session(pkNo);
      /* 铁律：一旦点过提示，本轮 peeked 永久锁定为 true，绝不允许标为独立掌握 */
      pkSess.peeked = true;
      pkSess.doneMsg = '';
      renderApp(true);
      return;
    }

    if (action === 'l4-reveal') {
      stopAudio({ silent: true });
      var rvNo = Number(actEl.getAttribute('data-para'));
      var rvSess = getL4Session(rvNo);
      rvSess.revealed = true;
      renderApp(true);
      return;
    }

    if (action === 'l4-toggle-stuck') {
      var stNo = Number(actEl.getAttribute('data-para'));
      var cIdx = Number(actEl.getAttribute('data-cidx'));
      var stSess = getL4Session(stNo);
      var stPara = getPara(stNo);
      var stClauses = getClauses(stPara);
      var clObj = stClauses[cIdx];
      if (!clObj) return;
      var nextVal = !stSess.stuck[clObj.key];
      stSess.stuck[clObj.key] = nextVal;
      if (nextVal) addClauseToRetry(stNo, cIdx, clObj.text);
      else removeClauseFromRetry(clObj.key);
      renderApp(true);
      return;
    }

    if (action === 'l4-pass-independent') {
      var indNo = Number(actEl.getAttribute('data-para'));
      var indSess = getL4Session(indNo);
      var hasStuck = Object.keys(indSess.stuck).some(function (k) { return indSess.stuck[k]; });
      /* 双重硬校验：任何偷看提示或存在卡壳分句，严禁写入 independent */
      if (indSess.peeked || hasStuck) {
        state.paraStatus[String(indNo)] = 'hinted';
        indSess.doneMsg = '本轮用过提示或有卡壳句，已记为「提示下完成」。点“盖上重背”零提示通过即可点亮青玉印章！';
        logItem('para-' + indNo, 'l4-recite', 'hinted');
      } else {
        state.paraStatus[String(indNo)] = 'independent';
        indSess.doneMsg = '✓ 已点亮第 ' + indNo + ' 段「独立背熟」青玉印章！';
        logItem('para-' + indNo, 'l4-recite', 'independent');
        toast('✓ 第 ' + indNo + ' 段点亮「独立背熟」青玉印章！');
      }
      if (countMastery().independentParas > 0) state.stationsDone.st4 = true;
      saveState();
      sendReport('l4-recite', true);
      renderApp(true);
      return;
    }

    if (action === 'l4-mark-hinted') {
      var hNo = Number(actEl.getAttribute('data-para'));
      var hSess = getL4Session(hNo);
      if (state.paraStatus[String(hNo)] !== 'independent') {
        state.paraStatus[String(hNo)] = 'hinted';
      } else if (hSess.peeked) {
        /* 历史已独立背熟的不降级，若尚未独立则最高只记 hinted */
      }
      if (!state.paraStatus[String(hNo)]) state.paraStatus[String(hNo)] = 'hinted';
      /* 若本段之前未取得 independent，确保记为 hinted */
      if (hSess.peeked && state.paraStatus[String(hNo)] !== 'independent') {
        state.paraStatus[String(hNo)] = 'hinted';
      }
      hSess.doneMsg = '已记为「提示下完成」。准备好后点“盖上重背”挑战零提示青玉印章！';
      logItem('para-' + hNo, 'l4-recite', 'hinted');
      saveState();
      sendReport('l4-recite', true);
      renderApp(true);
      return;
    }

    if (action === 'l4-save-stuck') {
      var skNo = Number(actEl.getAttribute('data-para'));
      var skSess = getL4Session(skNo);
      skSess.doneMsg = '卡壳句已放入下方「卡壳重练篮」，先看画境线索重教再复测！';
      logItem('para-' + skNo, 'l4-recite', 'wrong');
      saveState();
      sendReport('l4-recite', true);
      renderApp(true);
      toast('已加入卡壳重练篮');
      return;
    }

    if (action === 'l4-reset-para') {
      stopAudio({ silent: true });
      var rsNo = Number(actEl.getAttribute('data-para'));
      ui.l4Closed[String(rsNo)] = { peeked: false, revealed: false, stuck: {}, doneMsg: '' };
      renderApp(true);
      return;
    }

    if (action === 'l4-chain-order') {
      stopAudio({ silent: true });
      ui.l4Chain.order = actEl.getAttribute('data-order') === 'random' ? 'random' : 'seq';
      ui.l4Chain.pairs = buildChainPairs(getScopeParaNos());
      ui.l4Chain.index = 0;
      ui.l4Chain.revealed = false;
      ui.l4Chain.finished = false;
      ui.l4Chain.rightCount = 0;
      ui.l4Chain.stuckCount = 0;
      renderApp(true);
      return;
    }

    if (action === 'l4-play-prev') {
      ensureChainPairs();
      var cp = ui.l4Chain.pairs[ui.l4Chain.index];
      if (!cp) return;
      stopAudio({ silent: true });
      var myPrev = ++audioEpoch;
      playTextQueue(audioQueueForClause(cp.prevClause, cp.prevPara), myPrev);
      return;
    }

    if (action === 'l4-play-next') {
      ensureChainPairs();
      var cn = ui.l4Chain.pairs[ui.l4Chain.index];
      if (!cn) return;
      stopAudio({ silent: true });
      var myNext = ++audioEpoch;
      playTextQueue(audioQueueForClause(cn.nextClause, cn.nextPara), myNext);
      return;
    }

    if (action === 'l4-chain-reveal') {
      ensureChainPairs();
      var cr = ui.l4Chain.pairs[ui.l4Chain.index];
      if (!cr) return;
      ui.l4Chain.revealed = true;
      renderApp(true);
      stopAudio({ silent: true });
      var myRev = ++audioEpoch;
      playTextQueue(audioQueueForClause(cr.nextClause, cr.nextPara), myRev);
      return;
    }

    if (action === 'l4-chain-verdict') {
      stopAudio({ silent: true });
      ensureChainPairs();
      var cv = ui.l4Chain.pairs[ui.l4Chain.index];
      if (!cv) return;
      var isOk = actEl.getAttribute('data-ok') === '1';
      if (isOk) {
        ui.l4Chain.rightCount++;
        logItem('chain-' + cv.id, 'l4-chain', 'right');
      } else {
        ui.l4Chain.stuckCount++;
        addClauseToRetry(cv.nextPara.no, cv.nextClause.clauseIdx, cv.nextClause.text);
        logItem('chain-' + cv.id, 'l4-chain', 'wrong');
        toast('已加入下方卡壳重练篮，配画境线索重教！');
      }
      ui.l4Chain.index++;
      ui.l4Chain.revealed = false;
      if (ui.l4Chain.index >= ui.l4Chain.pairs.length) {
        ui.l4Chain.finished = true;
        sendReport('l4-recite', true);
      }
      renderApp(true);
      return;
    }

    if (action === 'l4-chain-restart') {
      stopAudio({ silent: true });
      ui.l4Chain.pairs = buildChainPairs(getScopeParaNos());
      ui.l4Chain.index = 0;
      ui.l4Chain.revealed = false;
      ui.l4Chain.finished = false;
      ui.l4Chain.rightCount = 0;
      ui.l4Chain.stuckCount = 0;
      renderApp(true);
      return;
    }

    if (action === 'retry-listen') {
      var rKey = actEl.getAttribute('data-key');
      var rItem = state.retryBasket.find(function (x) { return x.key === rKey; });
      if (!rItem) return;
      var rp = getPara(rItem.paraNo);
      var rClauses = getClauses(rp);
      var rCl = rClauses[rItem.clauseIdx] || rClauses[0];
      stopAudio({ silent: true });
      var myR = ++audioEpoch;
      playTextQueue(audioQueueForClause(rCl, rp), myR);
      return;
    }

    if (action === 'retry-start-test') {
      stopAudio({ silent: true });
      ui.retryTestKey = actEl.getAttribute('data-key') || '';
      ui.retryRevealed = false;
      renderApp(true);
      return;
    }

    if (action === 'retry-reveal-test') {
      ui.retryRevealed = true;
      renderApp(true);
      return;
    }

    if (action === 'retry-pass') {
      var passKey = actEl.getAttribute('data-key');
      removeClauseFromRetry(passKey);
      ui.retryTestKey = '';
      ui.retryRevealed = false;
      toast('✓ 复测通过，已移出卡壳重练篮！');
      renderApp(true);
      return;
    }

    if (action === 'retry-keep') {
      ui.retryTestKey = '';
      ui.retryRevealed = false;
      renderApp(true);
      return;
    }

    /* --- 第5站动作 --- */
    if (action === 'dict-pace') {
      ui.dict.paceSec = Number(actEl.getAttribute('data-sec')) || 5;
      renderDictCabinInPlace();
      return;
    }

    if (action === 'dict-toggle-preview') {
      ui.dict.previewOpen = !ui.dict.previewOpen;
      renderDictCabinInPlace();
      return;
    }

    if (action === 'play-must-word') {
      var wid = actEl.getAttribute('data-wid');
      var mw = getData().mustWriteWords.find(function (w) { return w.id === wid; });
      if (mw) playCandidates([mw.audioText, mw.word], mw.word);
      return;
    }

    if (action === 'dict-start') {
      var dMode = actEl.getAttribute('data-mode') || 'all';
      var allWords = getData().mustWriteWords;
      var ids = (dMode === 'wrong' && state.dictation.wrongIds && state.dictation.wrongIds.length)
        ? state.dictation.wrongIds.slice()
        : allWords.map(function (w) { return w.id; });
      if (!ids.length) return;
      ui.dict.wordIds = ids;
      ui.dict.index = 0;
      ui.dict.paused = false;
      ui.dict.previewOpen = false;
      ui.dict.checkedWrong = {};
      ui.dict.phase = 'playing';
      renderDictCabinInPlace();
      runDictationLoop(0);
      return;
    }

    if (action === 'dict-replay') {
      var curWid = ui.dict.wordIds[ui.dict.index];
      var curW = getData().mustWriteWords.find(function (w) { return w.id === curWid; });
      if (curW) {
        ui.dict.paused = true;
        renderDictCabinInPlace();
        playCandidates([curW.audioText, curW.word], '重播第' + (ui.dict.index + 1) + '词');
      }
      return;
    }

    if (action === 'dict-pause') {
      ui.dict.paused = !ui.dict.paused;
      if (ui.dict.paused && activeAudio) {
        try { activeAudio.pause(); } catch (err) {}
      } else if (!ui.dict.paused) {
        runDictationLoop(ui.dict.index);
        return;
      }
      renderDictCabinInPlace();
      return;
    }

    if (action === 'dict-next') {
      if (ui.dict.index < ui.dict.wordIds.length - 1) {
        ui.dict.paused = false;
        runDictationLoop(ui.dict.index + 1);
      }
      return;
    }

    if (action === 'dict-go-check') {
      stopAudio({ silent: true });
      ui.dict.phase = 'checking';
      ui.dict.paused = false;
      renderDictCabinInPlace();
      return;
    }

    if (action === 'dict-toggle-wrong') {
      var twId = actEl.getAttribute('data-wid');
      ui.dict.checkedWrong[twId] = !ui.dict.checkedWrong[twId];
      renderDictCabinInPlace();
      return;
    }

    if (action === 'dict-submit') {
      var wrongList = ui.dict.wordIds.filter(function (id) { return !!ui.dict.checkedWrong[id]; });
      var rightCount = ui.dict.wordIds.length - wrongList.length;
      state.dictation.lastTotal = ui.dict.wordIds.length;
      state.dictation.lastRight = rightCount;
      state.dictation.wrongIds = wrongList;
      if (wrongList.length === 0 && ui.dict.wordIds.length >= getData().mustWriteWords.length) {
        state.dictation.allClear = true;
      }
      ui.dict.wordIds.forEach(function (id) {
        logItem('dict-' + id, 'dictation', ui.dict.checkedWrong[id] ? 'wrong' : 'right');
      });
      saveState();
      sendReport('dictation', true);
      ui.dict.phase = 'done';
      renderApp(true);
      return;
    }

    if (action === 'dict-reset') {
      stopAudio({ silent: true });
      ui.dict.phase = 'ready';
      renderDictCabinInPlace();
      return;
    }

    if (action === 'quiz-choice') {
      var cQid = actEl.getAttribute('data-qid');
      var cOpt = Number(actEl.getAttribute('data-opt'));
      handleQuizAttempt(cQid, cOpt, '');
      return;
    }

    if (action === 'quiz-fill-submit') {
      var fQid = actEl.getAttribute('data-qid');
      var inpEl = document.getElementById('fill-' + fQid);
      handleQuizAttempt(fQid, -1, inpEl ? inpEl.value : '');
      return;
    }

    if (action === 'quiz-redo') {
      var rQid = actEl.getAttribute('data-qid');
      var qRec = getQuizRec(rQid);
      qRec.phase = 'redo';
      qRec.wrongOpts = [];
      qRec.lastVal = '';
      saveState();
      var Dq = getData().quizItems;
      var qItem = Dq.find(function (x) { return x.id === rQid; });
      var qCard = document.getElementById('qcard-' + rQid);
      if (qCard && qItem) {
        qCard.outerHTML = renderQuizCardHtml(qItem, Dq.indexOf(qItem), Dq.length);
        var reInp = document.getElementById('fill-' + rQid);
        if (reInp) reInp.focus();
      } else {
        renderApp(true);
      }
      return;
    }

    if (action === 'quiz-reset-all') {
      state.quiz = {};
      saveState();
      renderApp(true);
      return;
    }
  }

  /* 3) SVG 内部节点委托：第1站 [data-act-id] / 第2站 [data-body-part] / 第3站 [data-hotspot] */
  var svgAct = target.closest('[data-act-id]');
  if (svgAct && state.station === 'st1') {
    stopAudio({ silent: true });
    ui.activeAct = svgAct.getAttribute('data-act-id') || 'opening';
    renderApp(true);
    return;
  }

  var svgPart = target.closest('[data-body-part]');
  if (svgPart && state.station === 'st2') {
    var partId = svgPart.getAttribute('data-body-part') || 'suomao';
    ui.activePart = partId;
    refreshFormLabInPlace();
    var partObj = getData().bodyParts.find(function (p) { return p.id === partId; });
    if (partObj) playCandidates([partObj.audioText, partObj.quote, partObj.name], partObj.name);
    return;
  }

  var svgHot = target.closest('[data-hotspot]');
  if (svgHot && state.station === 'st3') {
    var hotId = svgHot.getAttribute('data-hotspot');
    ui.activeHotspot = hotId;
    var scNow = getData().scenes.find(function (s) { return s.id === ui.activeScene; });
    var hotObj = scNow && Array.isArray(scNow.hotspots) ? scNow.hotspots.find(function (h) { return h.id === hotId; }) : null;
    renderApp(true);
    if (hotObj) playCandidates([hotObj.audioText, hotObj.quote], hotObj.label);
  }
});

/* 滑杆拖动实时形变（原地更新 SVG 与第5段对照，保持滑杆拖动焦点不中断） */
document.addEventListener('input', function (e) {
  var t = e.target;
  if (!t || !t.getAttribute) return;
  var sliderKey = t.getAttribute('data-slider');
  if (sliderKey === 'lengthDelta' || sliderKey === 'toneDelta') {
    ui[sliderKey] = Number(t.value) || 0;
    refreshFormLabInPlace();
  }
});

/* 填空题回车快速提交 */
document.addEventListener('keydown', function (e) {
  var t = e.target;
  if (!t || !t.getAttribute) return;
  if (e.key === 'Enter' && t.getAttribute('data-fill-qid')) {
    e.preventDefault();
    handleQuizAttempt(t.getAttribute('data-fill-qid'), -1, t.value);
  }
});

/* 存档文件选择导入 */
var fileInput = $('#saveFileInput');
if (fileInput) {
  fileInput.addEventListener('change', function () {
    var f = fileInput.files && fileInput.files[0];
    if (f) importArchiveFile(f);
  });
}

/* ---------- 18. 启动（首页绝不自动出声） ---------- */
preloadManifest();
renderApp(false);

})();
