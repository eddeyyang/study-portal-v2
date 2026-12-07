/* 《白鹭》东方水墨互动 SVG 画境引擎 (window.BAILU_ART)
   原创多层次山水淡彩工笔手绘 SVG · 零无限循环动画 · 双视口自适应 */
window.BAILU_ART = (function () {
  'use strict';

  var uid = 0;
  function nextId(prefix) {
    uid = (uid + 1) % 999999;
    return (prefix || 'bl') + uid;
  }

  function clamp(val, min, max) {
    var n = Number(val);
    if (Number.isNaN(n)) return 0;
    return Math.max(min, Math.min(max, n));
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* 朱砂小印章绘制器 */
  function renderCinnabarSeal(x, y, text, size) {
    var s = size || 26;
    var r = 4;
    var chars = String(text || '印');
    var fontSize = chars.length > 1 ? Math.round(s * 0.40) : Math.round(s * 0.56);
    if (chars.length === 2) {
      return (
        '<g class="ink-seal" transform="translate(' + x + ',' + y + ')">' +
          '<rect x="0" y="0" width="' + s + '" height="' + (s + 8) + '" rx="' + r + '" fill="#BF4A30" opacity="0.93"/>' +
          '<rect x="2" y="2" width="' + (s - 4) + '" height="' + (s + 4) + '" rx="2.5" fill="none" stroke="#FFFDF9" stroke-width="1" opacity="0.78"/>' +
          '<text x="' + (s / 2) + '" y="' + Math.round(s * 0.48) + '" text-anchor="middle" fill="#FFFDF9" font-size="' + fontSize + '" font-weight="700">' + esc(chars.charAt(0)) + '</text>' +
          '<text x="' + (s / 2) + '" y="' + Math.round(s * 0.92) + '" text-anchor="middle" fill="#FFFDF9" font-size="' + fontSize + '" font-weight="700">' + esc(chars.charAt(1)) + '</text>' +
        '</g>'
      );
    }
    return (
      '<g class="ink-seal" transform="translate(' + x + ',' + y + ')">' +
        '<rect x="0" y="0" width="' + s + '" height="' + s + '" rx="' + r + '" fill="#BF4A30" opacity="0.93"/>' +
        '<rect x="2.2" y="2.2" width="' + (s - 4.4) + '" height="' + (s - 4.4) + '" rx="2.5" fill="none" stroke="#FFFDF9" stroke-width="1" opacity="0.78"/>' +
        '<text x="' + (s / 2) + '" y="' + Math.round(s * 0.69) + '" text-anchor="middle" fill="#FFFDF9" font-size="' + fontSize + '" font-weight="700">' + esc(chars) + '</text>' +
      '</g>'
    );
  }

  /* 芦苇丛水墨笔触 */
  function renderReeds(x, y, scale, flip, color) {
    var sc = scale || 1;
    var dir = flip ? -sc : sc;
    var stroke = color || '#6E7F7D';
    return (
      '<g transform="translate(' + x + ',' + y + ') scale(' + dir + ',' + sc + ')" opacity="0.72">' +
        '<path d="M0 0 Q-8 -36 -18 -72" fill="none" stroke="' + stroke + '" stroke-width="1.8" stroke-linecap="round"/>' +
        '<path d="M6 0 Q4 -42 16 -84" fill="none" stroke="' + stroke + '" stroke-width="1.6" stroke-linecap="round"/>' +
        '<path d="M12 0 Q20 -30 34 -56" fill="none" stroke="' + stroke + '" stroke-width="1.5" stroke-linecap="round"/>' +
        '<path d="M-6 -26 Q-24 -36 -36 -30 Q-22 -22 -6 -22" fill="' + stroke + '" opacity="0.55"/>' +
        '<path d="M9 -42 Q26 -54 40 -48 Q26 -38 9 -38" fill="' + stroke + '" opacity="0.5"/>' +
        '<path d="M15 -82 Q18 -94 24 -98 Q21 -86 16 -80" fill="#A69682" opacity="0.75"/>' +
      '</g>'
    );
  }

  /* ==================== 1. 四幕记忆长卷导览 SVG (viewBox 0 0 800 320) ==================== */
  function renderMapSVG(activeActId) {
    var id = nextId('map');
    var cur = activeActId || 'opening';

    var acts = [
      {
        id: 'opening',
        x: 118,
        no: '第一幕 · 1段',
        count: '1',
        title: '总起：精巧的诗',
        cue: '第1段 · 一句定调',
        seal: '诗'
      },
      {
        id: 'form',
        x: 306,
        no: '第二幕 · 4段',
        count: '4',
        title: '外形：色素与身段',
        cue: '第2-5段 · 三鸟对比+四那四嫌',
        seal: '形'
      },
      {
        id: 'scenes',
        x: 494,
        no: '第三幕 · 3段',
        count: '3',
        title: '画境：三幅水墨画',
        cue: '第6-8段 · 钓鱼·望哨·低飞',
        seal: '画'
      },
      {
        id: 'ending',
        x: 682,
        no: '第四幕 · 3段',
        count: '3',
        title: '升华：骨子里的散文诗',
        cue: '第9-11段 · 欲扬先抑三拐弯',
        seal: '韵'
      }
    ];

    var defs =
      '<defs>' +
        '<linearGradient id="' + id + '_paper" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="#FCF9F2"/>' +
          '<stop offset="52%" stop-color="#F7F1E5"/>' +
          '<stop offset="100%" stop-color="#F1E9D9"/>' +
        '</linearGradient>' +
        '<linearGradient id="' + id + '_mtn" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="#BACACA" stop-opacity="0.45"/>' +
          '<stop offset="100%" stop-color="#FAF7F2" stop-opacity="0"/>' +
        '</linearGradient>' +
        '<linearGradient id="' + id + '_brocade" x1="0" y1="0" x2="1" y2="0">' +
          '<stop offset="0%" stop-color="#D7CEC0"/>' +
          '<stop offset="50%" stop-color="#EAE3D6"/>' +
          '<stop offset="100%" stop-color="#CFC4B3"/>' +
        '</linearGradient>' +
      '</defs>';

    /* 手卷衬底、远山淡墨与左右卷轴轴头 */
    var bg =
      '<rect x="0" y="0" width="800" height="320" rx="16" fill="url(#' + id + '_paper)"/>' +
      '<rect x="0" y="0" width="18" height="320" rx="6" fill="url(#' + id + '_brocade)"/>' +
      '<rect x="782" y="0" width="18" height="320" rx="6" fill="url(#' + id + '_brocade)"/>' +
      '<line x1="22" y1="10" x2="778" y2="10" stroke="#DFD6C7" stroke-width="1"/>' +
      '<line x1="22" y1="310" x2="778" y2="310" stroke="#DFD6C7" stroke-width="1"/>' +
      /* 远山与水波纹 */
      '<path d="M20 265 Q120 198 235 242 T465 228 T690 240 L780 222 L780 308 L20 308 Z" fill="url(#' + id + '_mtn)"/>' +
      '<path d="M48 288 Q118 282 188 288 T330 288" fill="none" stroke="#C7D5D4" stroke-width="1.3" stroke-linecap="round"/>' +
      '<path d="M475 292 Q560 286 645 292 T750 290" fill="none" stroke="#C7D5D4" stroke-width="1.3" stroke-linecap="round"/>' +
      renderReeds(52, 306, 0.58, false, '#7C8E8C') +
      renderReeds(748, 306, 0.55, true, '#7C8E8C');

    /* 顶部首尾呼应柔和弧线：第一幕 <-> 第四幕 */
    var echoActive = (cur === 'opening' || cur === 'ending');
    var echoStroke = echoActive ? '#BF4A30' : '#9B6555';
    var echoArc =
      '<g class="echo-arc">' +
        '<path d="M118 82 C230 16, 570 16, 682 82" fill="none" stroke="' + echoStroke + '" stroke-width="' + (echoActive ? '2.4' : '1.8') + '" stroke-dasharray="6 5" stroke-linecap="round"/>' +
        '<circle cx="118" cy="82" r="4.5" fill="#BF4A30"/>' +
        '<circle cx="682" cy="82" r="4.5" fill="#BF4A30"/>' +
        '<rect x="218" y="16" width="364" height="28" rx="14" fill="#FFFDF9" stroke="#E4C8BE" stroke-width="1.2"/>' +
        '<text x="400" y="35" text-anchor="middle" fill="#9E3820" font-size="13.5" font-weight="700">首尾呼应：精巧的诗 ↔ 韵在骨子里的散文诗</text>' +
      '</g>';

    /* 四幕递进连线：1 - 4 - 3 - 3 节奏锁 */
    var connectors = '';
    for (var c = 0; c < 3; c++) {
      var x1 = acts[c].x + 76;
      var x2 = acts[c + 1].x - 76;
      var mx = (x1 + x2) / 2;
      connectors +=
        '<line x1="' + x1 + '" y1="184" x2="' + x2 + '" y2="184" stroke="#9AB4B6" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M' + (mx - 3) + ' 179 L' + (mx + 4) + ' 184 L' + (mx - 3) + ' 189" fill="none" stroke="#3F7D84" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
    }

    /* 各幕微缩水墨意象小景 */
    function miniVignette(actId, cx, cy) {
      if (actId === 'opening') {
        /* 立于清波的一只精巧白鹭 + 诗卷线 */
        return (
          '<g transform="translate(' + cx + ',' + cy + ')">' +
            '<ellipse cx="0" cy="18" rx="34" ry="5" fill="#DCE8E7"/>' +
            '<path d="M-8 6 C-16 -2 -10 -14 2 -12 C10 -11 16 -4 20 4 C10 7 -1 8 -8 6 Z" fill="#FFFFFF" stroke="#3F7D84" stroke-width="1.4"/>' +
            '<path d="M-7 -8 C-12 -18 -8 -26 -2 -26" fill="none" stroke="#3F7D84" stroke-width="2" stroke-linecap="round"/>' +
            '<circle cx="-1" cy="-26" r="3.2" fill="#FFFFFF" stroke="#3F7D84" stroke-width="1.3"/>' +
            '<path d="M-4 -26 L-15 -24" stroke="#374044" stroke-width="1.5" stroke-linecap="round"/>' +
            '<path d="M1 7 L-1 18 M6 7 L5 18" stroke="#4D7870" stroke-width="1.4" stroke-linecap="round"/>' +
          '</g>'
        );
      }
      if (actId === 'form') {
        /* 高矮对比标尺 + 流线羽翼 */
        return (
          '<g transform="translate(' + cx + ',' + cy + ')">' +
            '<line x1="-28" y1="-24" x2="-28" y2="18" stroke="#B7ADA0" stroke-width="1.3"/>' +
            '<line x1="-32" y1="-20" x2="-24" y2="-20" stroke="#B7ADA0" stroke-width="1.3"/>' +
            '<line x1="-32" y1="-4" x2="-20" y2="-4" stroke="#3F7D84" stroke-width="1.6"/>' +
            '<path d="M-16 18 L-14 -18 C-10 -22 -6 -16 -8 -6 L-10 18" fill="#D5D0C8" opacity="0.7"/>' +
            '<path d="M4 10 C0 0 6 -12 18 -9 C25 -7 30 0 33 7 C22 11 11 12 4 10 Z" fill="#FFFFFF" stroke="#2C5D63" stroke-width="1.5"/>' +
            '<path d="M6 -5 C3 -14 7 -20 12 -20 L21 -19" fill="none" stroke="#2C5D63" stroke-width="1.6" stroke-linecap="round"/>' +
            '<path d="M12 10 L11 19 M17 10 L17 19" stroke="#4D7870" stroke-width="1.4"/>' +
          '</g>'
        );
      }
      if (actId === 'scenes') {
        /* 水镜·枝头·暮飞三叠意境 */
        return (
          '<g transform="translate(' + cx + ',' + cy + ')">' +
            '<rect x="-34" y="4" width="36" height="14" rx="2" fill="#DCE9E8" stroke="#6E999E" stroke-width="1.1"/>' +
            '<path d="M8 18 Q14 -6 26 -22" fill="none" stroke="#6F6357" stroke-width="1.6" stroke-linecap="round"/>' +
            '<circle cx="26" cy="-24" r="3" fill="#FFFFFF" stroke="#3F7D84" stroke-width="1.2"/>' +
            '<path d="M-24 -16 Q-14 -24 -4 -15 Q6 -24 16 -16" fill="none" stroke="#3F7D84" stroke-width="1.8" stroke-linecap="round"/>' +
          '</g>'
        );
      }
      /* ending: 暮云清韵与飞羽朱印 */
      return (
        '<g transform="translate(' + cx + ',' + cy + ')">' +
          '<circle cx="-8" cy="-4" r="18" fill="#F9EAE4" opacity="0.85"/>' +
          '<path d="M-26 2 Q-10 -14 4 -2 Q18 -14 32 0" fill="none" stroke="#2C5D63" stroke-width="2" stroke-linecap="round"/>' +
          '<path d="M-18 12 Q0 6 22 12" fill="none" stroke="#BF4A30" stroke-width="1.4" stroke-dasharray="3 3"/>' +
        '</g>'
      );
    }

    var nodesHtml = '';
    for (var i = 0; i < acts.length; i++) {
      var a = acts[i];
      var isOn = a.id === cur;
      var cardX = a.x - 78;
      var cardY = 86;
      var cardW = 156;
      var cardH = 192;
      var borderCol = isOn ? '#3F7D84' : '#DDD4C5';
      var borderW = isOn ? '2.4' : '1.3';
      var cardBg = isOn ? '#FFFDF9' : '#FAF6EE';

      nodesHtml +=
        '<g class="map-node' + (isOn ? ' on active is-active' : '') + '" data-act-id="' + a.id + '" role="button" tabindex="0" aria-label="' + esc(a.no + ' ' + a.title) + '">' +
          (isOn
            ? '<rect class="node-ring" x="' + (cardX - 4) + '" y="' + (cardY - 4) + '" width="' + (cardW + 8) + '" height="' + (cardH + 8) + '" rx="18" fill="none" stroke="#3F7D84" stroke-width="2" stroke-opacity="0.26"/>'
            : '') +
          '<rect x="' + cardX + '" y="' + cardY + '" width="' + cardW + '" height="' + cardH + '" rx="14" fill="' + cardBg + '" stroke="' + borderCol + '" stroke-width="' + borderW + '"/>' +
          /* 幕号胶囊与段落数徽标 */
          '<rect x="' + (cardX + 10) + '" y="' + (cardY + 10) + '" width="92" height="24" rx="12" fill="' + (isOn ? '#3F7D84' : '#EBF2F1') + '"/>' +
          '<text x="' + (cardX + 56) + '" y="' + (cardY + 26) + '" text-anchor="middle" fill="' + (isOn ? '#FFFFFF' : '#2C5D63') + '" font-size="12.5" font-weight="700">' + esc(a.no) + '</text>' +
          renderCinnabarSeal(cardX + cardW - 34, cardY + 10, a.seal, 24) +
          /* 微缩水墨意象画心 */
          '<rect x="' + (cardX + 12) + '" y="' + (cardY + 42) + '" width="' + (cardW - 24) + '" height="66" rx="10" fill="#F5F0E6" stroke="#EAE2D3" stroke-width="1"/>' +
          miniVignette(a.id, a.x, cardY + 78) +
          /* 标题与记忆锚点 */
          '<text x="' + a.x + '" y="' + (cardY + 132) + '" text-anchor="middle" fill="#23211E" font-size="14.5" font-weight="700">' + esc(a.title) + '</text>' +
          '<text x="' + a.x + '" y="' + (cardY + 154) + '" text-anchor="middle" fill="#55504A" font-size="11.5">' + esc(a.cue) + '</text>' +
          '<rect x="' + (a.x - 42) + '" y="' + (cardY + 164) + '" width="84" height="20" rx="10" fill="' + (isOn ? '#E3F2EA' : '#F1ECE2') + '"/>' +
          '<text x="' + a.x + '" y="' + (cardY + 178) + '" text-anchor="middle" fill="' + (isOn ? '#1F6340' : '#7C746A') + '" font-size="11.5" font-weight="700">' + (isOn ? '当前展开幕' : '点击看本幕') + '</text>' +
        '</g>';
    }

    var bottomHint =
      '<text x="400" y="302" text-anchor="middle" fill="#6E665D" font-size="12.5" font-weight="600">全篇 11 段骨架口诀：1（总起诗）— 4（外形适宜）— 3（水墨三画）— 3（散文诗升华）</text>';

    return (
      '<svg class="bailu-svg bailu-map-svg" viewBox="0 0 800 320" role="img" aria-label="白鹭 1-4-3-3 四幕记忆长卷导览图">' +
        defs +
        bg +
        echoArc +
        connectors +
        nodesHtml +
        bottomHint +
      '</svg>'
    );
  }

  /* ==================== 2. 外形与四嫌工笔实验室 SVG (viewBox 0 0 800 430) ==================== */
  function renderFormLabSVG(opts) {
    var o = opts || {};
    var compareBird = o.compareBird || 'baihe';
    var activePart = o.activePart || 'suomao';
    var lengthDelta = clamp(o.lengthDelta, -2, 2);
    var toneDelta = clamp(o.toneDelta, -2, 2);
    var id = nextId('lab');

    /* 根据 toneDelta (-2..2) 计算白鹭羽毛水墨明暗色阶 */
    var plumeTop = '#FFFFFF';
    var plumeMid = '#F6F3EC';
    var plumeShade = '#DCE7E6';
    var plumeStroke = '#4B6B6E';
    var innerFeather = '#B7CACA';
    if (toneDelta <= -2) {
      /* 素之一忽则嫌白：惨白刺眼无层次 */
      plumeTop = '#FFFFFF';
      plumeMid = '#FFFFFF';
      plumeShade = '#F7FAFB';
      plumeStroke = '#B8C4C6';
      innerFeather = '#EDF2F3';
    } else if (toneDelta === -1) {
      plumeTop = '#FFFFFF';
      plumeMid = '#FCFCFA';
      plumeShade = '#EEF3F3';
      plumeStroke = '#8BA1A4';
      innerFeather = '#DAE4E5';
    } else if (toneDelta === 1) {
      /* 偏黛：灰暗失润 */
      plumeTop = '#CBD1D2';
      plumeMid = '#AEB7B9';
      plumeShade = '#899497';
      plumeStroke = '#3C4649';
      innerFeather = '#6E7A7D';
    } else if (toneDelta >= 2) {
      /* 黛之一忽则嫌黑：灰黑暗沉 */
      plumeTop = '#8E979A';
      plumeMid = '#6F797D';
      plumeShade = '#4D575B';
      plumeStroke = '#262D30';
      innerFeather = '#3B4448';
    }

    /* 根据 lengthDelta (-2..2) 计算白鹭动态骨骼坐标（双脚稳立水面 y=366） */
    var waterY = 366;
    var legLen = 84 + lengthDelta * 17;            /* -2->50, 0->84, +2->118 */
    var bodyX = 528;
    var bodyY = waterY - legLen - 26;              /* 躯干中心随腿长自然升降 */
    var bellyDrop = lengthDelta < 0 ? (28 - lengthDelta * 5) : Math.max(18, 25 - lengthDelta * 2);
    var neckLen = 76 + lengthDelta * 16;           /* -2->44, 0->76, +2->108 */
    var headX = bodyX - 42 - lengthDelta * 2;
    var headY = bodyY - neckLen;
    var beakLen = 58 + lengthDelta * 11;           /* -2->36, 0->58, +2->80 */
    var beakTipX = headX - beakLen;
    var beakTipY = headY + 7;

    var defs =
      '<defs>' +
        '<linearGradient id="' + id + '_bg" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="#FCF9F2"/>' +
          '<stop offset="72%" stop-color="#F6F0E4"/>' +
          '<stop offset="100%" stop-color="#E6EFEE"/>' +
        '</linearGradient>' +
        '<linearGradient id="' + id + '_plume" x1="0.2" y1="0" x2="0.8" y2="1">' +
          '<stop offset="0%" stop-color="' + plumeTop + '"/>' +
          '<stop offset="62%" stop-color="' + plumeMid + '"/>' +
          '<stop offset="100%" stop-color="' + plumeShade + '"/>' +
        '</linearGradient>' +
        '<linearGradient id="' + id + '_beak" x1="1" y1="0" x2="0" y2="0.3">' +
          '<stop offset="0%" stop-color="#4A5258"/>' +
          '<stop offset="100%" stop-color="#22272B"/>' +
        '</linearGradient>' +
      '</defs>';

    /* 背景与左右分区（左侧：三鸟对比标尺台 x:18..276；右侧：白鹭主舞台 x:290..782） */
    var stageBg =
      '<rect x="0" y="0" width="800" height="430" rx="16" fill="url(#' + id + '_bg)"/>' +
      /* 远景淡墨山影与水面波纹 */
      '<path d="M286 336 Q410 292 540 326 T788 312 L788 416 L286 416 Z" fill="#DCE8E7" opacity="0.52"/>' +
      '<ellipse cx="534" cy="' + (waterY + 4) + '" rx="168" ry="18" fill="#CFE0DF" opacity="0.68"/>' +
      '<ellipse cx="530" cy="' + (waterY + 4) + '" rx="96" ry="8" fill="none" stroke="#8FB0B2" stroke-width="1.3" opacity="0.7"/>' +
      renderReeds(744, 386, 0.85, true, '#6D8583') +
      renderReeds(318, 388, 0.65, false, '#7C9290') +
      /* 左侧对比框宣纸屏风 */
      '<rect x="18" y="18" width="256" height="394" rx="14" fill="#FAF5EB" stroke="#E2D9C8" stroke-width="1.3"/>';

    /* 左侧三鸟同框比身高体态标尺 */
    var birdMeta = {
      baihe: {
        name: '白鹤',
        badge: '太大而嫌生硬',
        note: '第3段：身形高大挺直，少了一份柔顺精巧',
        fill: '#ECEAE4',
        stroke: '#5C6164',
        accent: '#2F3336'
      },
      zhulu: {
        name: '粉红的朱鹭',
        badge: '大了一些 · 太不寻常',
        note: '第3段：羽带粉红、体型偏大，不如白鹭清雅常见',
        fill: '#ECC2BC',
        stroke: '#A45E56',
        accent: '#BF4A30'
      },
      canglu: {
        name: '灰色的苍鹭',
        badge: '大了一些 · 太不寻常',
        note: '第3段：灰羽厚重、身架偏大，不如白鹭恰到好处',
        fill: '#A9B2B6',
        stroke: '#525B60',
        accent: '#394246'
      },
      bailu: {
        name: '白鹭（适宜基准）',
        badge: '身段大小 · 一切适宜',
        note: '第2段：不偏大也不偏小，恰在黄金基准线上',
        fill: '#FFFFFF',
        stroke: '#3F7D84',
        accent: '#2C5D63'
      }
    };
    var bm = birdMeta[compareBird] || birdMeta.baihe;

    /* 标尺刻度与左侧对比鸟剪影 + 同框白鹭基准剪影 */
    var compareSilhouette = '';
    if (compareBird === 'baihe') {
      /* 高大生硬的白鹤（头顶高至 y=104，颈腿僵直） */
      compareSilhouette =
        '<g class="cmp-bird cmp-baihe">' +
          '<line x1="112" y1="252" x2="108" y2="346" stroke="#4D5256" stroke-width="3"/>' +
          '<line x1="126" y1="252" x2="128" y2="346" stroke="#4D5256" stroke-width="3"/>' +
          '<path d="M84 236 L112 204 L154 224 L168 256 L100 256 Z" fill="' + bm.fill + '" stroke="' + bm.stroke + '" stroke-width="2" stroke-linejoin="round"/>' +
          '<path d="M142 222 L166 254 L150 256 Z" fill="#3A3F42"/>' +
          '<line x1="102" y1="210" x2="96" y2="118" stroke="' + bm.stroke + '" stroke-width="8" stroke-linecap="round"/>' +
          '<circle cx="95" cy="112" r="10" fill="' + bm.fill + '" stroke="' + bm.stroke + '" stroke-width="1.8"/>' +
          '<circle cx="96" cy="104" r="4.5" fill="#BF4A30" opacity="0.85"/>' +
          '<path d="M86 112 L54 117" stroke="#3B4043" stroke-width="3.2" stroke-linecap="round"/>' +
        '</g>';
    } else if (compareBird === 'zhulu') {
      /* 粉红偏大的朱鹭（弯喙、身躯偏宽厚，高至 y=144） */
      compareSilhouette =
        '<g class="cmp-bird cmp-zhulu">' +
          '<line x1="114" y1="268" x2="110" y2="346" stroke="#9B564E" stroke-width="2.8"/>' +
          '<line x1="128" y1="268" x2="130" y2="346" stroke="#9B564E" stroke-width="2.8"/>' +
          '<ellipse cx="124" cy="244" rx="42" ry="27" transform="rotate(10 124 244)" fill="' + bm.fill + '" stroke="' + bm.stroke + '" stroke-width="2"/>' +
          '<path d="M96 228 C86 196 88 168 98 152" fill="none" stroke="' + bm.fill + '" stroke-width="13" stroke-linecap="round"/>' +
          '<path d="M96 228 C86 196 88 168 98 152" fill="none" stroke="' + bm.stroke + '" stroke-width="2" stroke-linecap="round"/>' +
          '<circle cx="99" cy="148" r="10.5" fill="#E39B93" stroke="' + bm.stroke + '" stroke-width="1.8"/>' +
          '<path d="M90 149 Q64 154 54 174" fill="none" stroke="#8C3D35" stroke-width="3" stroke-linecap="round"/>' +
        '</g>';
    } else if (compareBird === 'canglu') {
      /* 灰色偏大的苍鹭（厚肩曲颈，高至 y=126） */
      compareSilhouette =
        '<g class="cmp-bird cmp-canglu">' +
          '<line x1="114" y1="262" x2="110" y2="346" stroke="#596266" stroke-width="3"/>' +
          '<line x1="128" y1="262" x2="132" y2="346" stroke="#596266" stroke-width="3"/>' +
          '<path d="M82 236 C88 206 134 204 166 244 C172 256 164 268 148 266 C120 266 92 256 82 236 Z" fill="' + bm.fill + '" stroke="' + bm.stroke + '" stroke-width="2"/>' +
          '<path d="M96 222 C82 192 92 158 96 134" fill="none" stroke="' + bm.stroke + '" stroke-width="9" stroke-linecap="round"/>' +
          '<circle cx="96" cy="130" r="10.5" fill="#C4CCCF" stroke="' + bm.stroke + '" stroke-width="1.8"/>' +
          '<path d="M102 124 Q116 120 124 128" fill="none" stroke="#363E42" stroke-width="2.2" stroke-linecap="round"/>' +
          '<path d="M86 131 L52 136" stroke="#454E52" stroke-width="3.4" stroke-linecap="round"/>' +
        '</g>';
    } else {
      /* 白鹭自身适宜基准像（头顶恰在适宜线 y=182） */
      compareSilhouette =
        '<g class="cmp-bird cmp-bailu">' +
          '<line x1="114" y1="286" x2="111" y2="346" stroke="#4B7870" stroke-width="2.3"/>' +
          '<line x1="125" y1="286" x2="127" y2="346" stroke="#4B7870" stroke-width="2.3"/>' +
          '<path d="M94 266 C98 248 128 248 152 276 C136 286 108 284 94 266 Z" fill="#FFFFFF" stroke="#3F7D84" stroke-width="2"/>' +
          '<path d="M100 258 C90 234 94 206 102 190" fill="none" stroke="#3F7D84" stroke-width="5" stroke-linecap="round"/>' +
          '<circle cx="102" cy="188" r="8" fill="#FFFFFF" stroke="#3F7D84" stroke-width="1.8"/>' +
          '<path d="M94 188 L68 192" stroke="#363E42" stroke-width="2.3" stroke-linecap="round"/>' +
        '</g>';
    }

    /* 左侧右侧紧邻一个半透明“白鹭适宜身高参考影”方便哥哥一眼比高矮 */
    var refMiniEgret =
      '<g opacity="' + (compareBird === 'bailu' ? '0.22' : '0.88') + '">' +
        '<line x1="204" y1="288" x2="202" y2="346" stroke="#3F7D84" stroke-width="1.8"/>' +
        '<line x1="213" y1="288" x2="215" y2="346" stroke="#3F7D84" stroke-width="1.8"/>' +
        '<path d="M188 270 C192 254 216 254 236 278 C222 286 198 285 188 270 Z" fill="#FFFFFF" stroke="#3F7D84" stroke-width="1.6"/>' +
        '<path d="M194 262 C186 240 190 212 196 194" fill="none" stroke="#3F7D84" stroke-width="4" stroke-linecap="round"/>' +
        '<circle cx="196" cy="190" r="6.8" fill="#FFFFFF" stroke="#3F7D84" stroke-width="1.5"/>' +
        '<path d="M190 190 L168 193" stroke="#374044" stroke-width="1.8" stroke-linecap="round"/>' +
        '<text x="210" y="362" text-anchor="middle" fill="#2C5D63" font-size="11.5" font-weight="700">白鹭适宜身高</text>' +
      '</g>';

    var leftPanel =
      '<g class="compare-panel">' +
        renderCinnabarSeal(32, 30, '对比', 26) +
        '<text x="68" y="47" fill="#23211E" font-size="15" font-weight="700">第3段 · 三鸟体态标尺</text>' +
        '<text x="68" y="65" fill="#6E665D" font-size="12">同框比身高，一眼记住谁偏大</text>' +
        /* 身高标尺轴与白鹭适宜基准虚线 */
        '<line x1="42" y1="92" x2="42" y2="346" stroke="#C9BFB0" stroke-width="1.4"/>' +
        '<line x1="38" y1="104" x2="48" y2="104" stroke="#C9BFB0" stroke-width="1.4"/>' +
        '<line x1="38" y1="144" x2="48" y2="144" stroke="#C9BFB0" stroke-width="1.4"/>' +
        '<line x1="38" y1="182" x2="256" y2="182" stroke="#3F7D84" stroke-width="1.4" stroke-dasharray="5 4"/>' +
        '<rect x="164" y="164" width="94" height="18" rx="9" fill="#EBF2F1"/>' +
        '<text x="211" y="177" text-anchor="middle" fill="#2C5D63" font-size="11" font-weight="700">适宜基准线</text>' +
        '<line x1="34" y1="346" x2="258" y2="346" stroke="#CFC5B4" stroke-width="1.6"/>' +
        compareSilhouette +
        refMiniEgret +
        '<text x="114" y="362" text-anchor="middle" fill="#55504A" font-size="11.5" font-weight="700">' + esc(bm.name) + '</text>' +
        /* 底部评语签 */
        '<rect x="30" y="372" width="232" height="30" rx="9" fill="' + (compareBird === 'bailu' ? '#E3F2EA' : '#F9EAE4') + '"/>' +
        '<text x="146" y="391" text-anchor="middle" fill="' + (compareBird === 'bailu' ? '#1F6340' : '#9E3820') + '" font-size="12.5" font-weight="700">' + esc(bm.name + '：' + bm.badge) + '</text>' +
      '</g>';

    /* ==================== 主舞台工笔白鹭与 4 个 [data-body-part] 热区 ==================== */
    var isSuomao = activePart === 'suomao';
    var isLiuxian = activePart === 'liuxian';
    var isChanghui = activePart === 'changhui';
    var isJiao = activePart === 'jiao';

    /* 颈部优雅 S 曲线控制点 */
    var neckPath =
      'M ' + (headX + 5) + ' ' + (headY + 8) +
      ' C ' + (headX - 10) + ' ' + (headY + neckLen * 0.42) + ', ' +
              (bodyX - 48) + ' ' + (bodyY - neckLen * 0.30) + ', ' +
              (bodyX - 30) + ' ' + (bodyY - 4);
    var neckBackPath =
      'M ' + (headX + 14) + ' ' + (headY + 6) +
      ' C ' + (headX + 2) + ' ' + (headY + neckLen * 0.40) + ', ' +
              (bodyX - 32) + ' ' + (bodyY - neckLen * 0.32) + ', ' +
              (bodyX - 10) + ' ' + (bodyY - 12);

    /* 躯干流线型轮廓 */
    var tailX = bodyX + 94;
    var tailY = bodyY + 20;
    var bodyPath =
      'M ' + (bodyX - 34) + ' ' + (bodyY - 2) +
      ' C ' + (bodyX - 18) + ' ' + (bodyY - 26) + ', ' +
              (bodyX + 46) + ' ' + (bodyY - 22) + ', ' +
              tailX + ' ' + tailY +
      ' C ' + (bodyX + 52) + ' ' + (bodyY + bellyDrop + 4) + ', ' +
              (bodyX - 16) + ' ' + (bodyY + bellyDrop) + ', ' +
              (bodyX - 34) + ' ' + (bodyY - 2) + ' Z';

    /* 背部蓑毛披羽多层次丝羽 */
    var suomaoX = bodyX + 24;
    var suomaoY = bodyY - 8;
    var plumesMarkup =
      '<path d="M' + (bodyX - 8) + ' ' + (bodyY - 16) + ' Q' + (bodyX + 42) + ' ' + (bodyY - 26) + ' ' + (tailX + 16) + ' ' + (tailY - 2) + ' Q' + (bodyX + 52) + ' ' + (bodyY + 4) + ' ' + (bodyX - 8) + ' ' + (bodyY - 2) + ' Z" fill="url(#' + id + '_plume)" stroke="' + plumeStroke + '" stroke-width="' + (isSuomao ? '2.2' : '1.4') + '"/>' +
      '<path d="M' + (bodyX + 4) + ' ' + (bodyY - 14) + ' Q' + (bodyX + 54) + ' ' + (bodyY - 18) + ' ' + (tailX + 22) + ' ' + (tailY + 6) + '" fill="none" stroke="' + innerFeather + '" stroke-width="1.6" stroke-linecap="round"/>' +
      '<path d="M' + (bodyX + 10) + ' ' + (bodyY - 8) + ' Q' + (bodyX + 58) + ' ' + (bodyY - 9) + ' ' + (tailX + 18) + ' ' + (tailY + 13) + '" fill="none" stroke="' + innerFeather + '" stroke-width="1.5" stroke-linecap="round"/>' +
      '<path d="M' + (bodyX + 16) + ' ' + (bodyY - 2) + ' Q' + (bodyX + 54) + ' ' + (bodyY + 2) + ' ' + (tailX + 10) + ' ' + (tailY + 18) + '" fill="none" stroke="' + innerFeather + '" stroke-width="1.4" stroke-linecap="round"/>';

    /* 青色细脚坐标 */
    var hip1X = bodyX + 8;
    var hip2X = bodyX + 24;
    var hipY = bodyY + bellyDrop - 6;
    var knee1X = hip1X + 8;
    var knee2X = hip2X + 10;
    var kneeY = hipY + (waterY - hipY) * 0.48;
    var foot1X = hip1X - 4;
    var foot2X = hip2X + 4;

    var mainEgret =
      '<g class="main-egret">' +
        /* 若素之一忽则嫌白 (-2)，加冷白刺眼光晕提示失层次 */
        (toneDelta <= -2
          ? '<ellipse cx="' + (bodyX + 10) + '" cy="' + bodyY + '" rx="122" ry="74" fill="#FFFFFF" opacity="0.55"/>'
          : '') +

        /* ④ 青色的脚 (data-body-part="jiao") */
        '<g class="body-hotspot' + (isJiao ? ' on active is-active' : '') + '" data-body-part="jiao" role="button" tabindex="0" aria-label="那青色的脚">' +
          (isJiao
            ? '<ellipse class="part-halo" cx="' + (hip1X + 10) + '" cy="' + ((hipY + waterY) / 2) + '" rx="34" ry="' + Math.max(32, (waterY - hipY) * 0.56) + '" fill="#EBF2F1" fill-opacity="0.55" stroke="#3F7D84" stroke-width="2" stroke-dasharray="5 3"/>'
            : '') +
          '<path d="M' + hip1X + ' ' + hipY + ' L' + knee1X + ' ' + kneeY + ' L' + foot1X + ' ' + waterY + '" fill="none" stroke="' + (isJiao ? '#2E6A5E' : '#4A7870') + '" stroke-width="' + (isJiao ? '4' : '3') + '" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="M' + hip2X + ' ' + hipY + ' L' + knee2X + ' ' + kneeY + ' L' + foot2X + ' ' + waterY + '" fill="none" stroke="' + (isJiao ? '#2E6A5E' : '#58867E') + '" stroke-width="' + (isJiao ? '3.8' : '2.8') + '" stroke-linecap="round" stroke-linejoin="round"/>' +
          /* 脚趾轻点水面 */
          '<path d="M' + (foot1X - 14) + ' ' + (waterY + 2) + ' L' + foot1X + ' ' + waterY + ' L' + (foot1X + 10) + ' ' + (waterY + 3) + ' M' + foot1X + ' ' + waterY + ' L' + (foot1X - 9) + ' ' + (waterY + 5) + '" fill="none" stroke="#3F6E66" stroke-width="2.1" stroke-linecap="round"/>' +
          '<path d="M' + (foot2X - 12) + ' ' + (waterY + 2) + ' L' + foot2X + ' ' + waterY + ' L' + (foot2X + 10) + ' ' + (waterY + 3) + '" fill="none" stroke="#4D7B73" stroke-width="2" stroke-linecap="round"/>' +
          /* 引线标签 ④ */
          '<line x1="' + (knee2X + 4) + '" y1="' + (kneeY + 12) + '" x2="646" y2="334" stroke="' + (isJiao ? '#3F7D84' : '#9BB0AE') + '" stroke-width="' + (isJiao ? '2' : '1.3') + '"/>' +
          '<rect x="646" y="317" width="124" height="34" rx="17" fill="' + (isJiao ? '#3F7D84' : '#FFFDF9') + '" stroke="' + (isJiao ? '#2C5D63' : '#C9D6D5') + '" stroke-width="1.5"/>' +
          '<text x="708" y="339" text-anchor="middle" fill="' + (isJiao ? '#FFFFFF' : '#245359') + '" font-size="13.5" font-weight="700">④ 那青色的脚</text>' +
          '<rect x="' + (hip1X - 24) + '" y="' + hipY + '" width="72" height="' + Math.max(48, waterY - hipY + 12) + '" fill="transparent"/>' +
        '</g>' +

        /* ② 全身的流线型结构 (data-body-part="liuxian") */
        '<g class="body-hotspot' + (isLiuxian ? ' on active is-active' : '') + '" data-body-part="liuxian" role="button" tabindex="0" aria-label="那全身的流线型结构">' +
          /* 颈部填充带与躯干 */
          '<path d="' + neckPath + ' L ' + (bodyX - 10) + ' ' + (bodyY - 12) + ' C ' + (bodyX - 32) + ' ' + (bodyY - neckLen * 0.32) + ', ' + (headX + 2) + ' ' + (headY + neckLen * 0.40) + ', ' + (headX + 14) + ' ' + (headY + 6) + ' Z" fill="url(#' + id + '_plume)"/>' +
          '<path d="' + bodyPath + '" fill="url(#' + id + '_plume)" stroke="' + plumeStroke + '" stroke-width="1.6"/>' +
          '<path d="' + neckPath + '" fill="none" stroke="' + plumeStroke + '" stroke-width="1.6" stroke-linecap="round"/>' +
          '<path d="' + neckBackPath + '" fill="none" stroke="' + plumeStroke + '" stroke-width="1.4" stroke-linecap="round"/>' +
          /* 头部与冠羽、眼眸 */
          '<ellipse cx="' + (headX + 6) + '" cy="' + (headY + 2) + '" rx="14" ry="11" fill="url(#' + id + '_plume)" stroke="' + plumeStroke + '" stroke-width="1.5"/>' +
          '<path d="M' + (headX + 16) + ' ' + (headY - 4) + ' Q' + (headX + 34) + ' ' + (headY - 12) + ' ' + (headX + 44) + ' ' + (headY - 3) + '" fill="none" stroke="' + plumeStroke + '" stroke-width="1.5" stroke-linecap="round"/>' +
          '<path d="M' + (headX + 17) + ' ' + (headY - 1) + ' Q' + (headX + 31) + ' ' + (headY - 5) + ' ' + (headX + 38) + ' ' + (headY + 2) + '" fill="none" stroke="' + plumeStroke + '" stroke-width="1.2" stroke-linecap="round"/>' +
          '<circle cx="' + (headX + 1) + '" cy="' + (headY + 1) + '" r="2.6" fill="#23211E"/>' +
          '<circle cx="' + (headX + 0.3) + '" cy="' + (headY + 0.3) + '" r="0.9" fill="#FFFFFF"/>' +
          /* 流线型 S 弧高亮导引线 */
          '<path class="part-halo" d="M' + (headX + 6) + ' ' + (headY - 11) + ' C' + (headX - 18) + ' ' + (headY + neckLen * 0.45) + ', ' + (bodyX - 54) + ' ' + (bodyY + 10) + ', ' + (tailX + 8) + ' ' + (tailY + 10) + '" fill="none" stroke="' + (isLiuxian ? '#3F7D84' : '#7EA9AE') + '" stroke-width="' + (isLiuxian ? '3' : '1.6') + '" stroke-dasharray="6 4" stroke-linecap="round"/>' +
          /* 引线标签 ② */
          '<line x1="' + (bodyX - 24) + '" y1="' + (bodyY + 14) + '" x2="424" y2="294" stroke="' + (isLiuxian ? '#3F7D84' : '#9BB0AE') + '" stroke-width="' + (isLiuxian ? '2' : '1.3') + '"/>' +
          '<rect x="296" y="277" width="142" height="34" rx="17" fill="' + (isLiuxian ? '#3F7D84' : '#FFFDF9') + '" stroke="' + (isLiuxian ? '#2C5D63' : '#C9D6D5') + '" stroke-width="1.5"/>' +
          '<text x="367" y="299" text-anchor="middle" fill="' + (isLiuxian ? '#FFFFFF' : '#245359') + '" font-size="13.5" font-weight="700">② 流线型结构</text>' +
        '</g>' +

        /* ① 那雪白的蓑毛 (data-body-part="suomao") */
        '<g class="body-hotspot' + (isSuomao ? ' on active is-active' : '') + '" data-body-part="suomao" role="button" tabindex="0" aria-label="那雪白的蓑毛">' +
          (isSuomao
            ? '<ellipse class="part-halo" cx="' + (suomaoX + 20) + '" cy="' + (suomaoY + 4) + '" rx="66" ry="26" transform="rotate(11 ' + (suomaoX + 20) + ' ' + (suomaoY + 4) + ')" fill="#EBF2F1" fill-opacity="0.45" stroke="#3F7D84" stroke-width="2" stroke-dasharray="5 3"/>'
            : '') +
          plumesMarkup +
          /* 引线标签 ① */
          '<line x1="' + (suomaoX + 18) + '" y1="' + (suomaoY - 12) + '" x2="640" y2="188" stroke="' + (isSuomao ? '#3F7D84' : '#9BB0AE') + '" stroke-width="' + (isSuomao ? '2' : '1.3') + '"/>' +
          '<rect x="634" y="171" width="136" height="34" rx="17" fill="' + (isSuomao ? '#3F7D84' : '#FFFDF9') + '" stroke="' + (isSuomao ? '#2C5D63' : '#C9D6D5') + '" stroke-width="1.5"/>' +
          '<text x="702" y="193" text-anchor="middle" fill="' + (isSuomao ? '#FFFFFF' : '#245359') + '" font-size="13.5" font-weight="700">① 雪白的蓑毛</text>' +
          '<rect x="' + (bodyX - 8) + '" y="' + (bodyY - 26) + '" width="128" height="52" fill="transparent"/>' +
        '</g>' +

        /* ③ 那铁色的长喙 (data-body-part="changhui") */
        '<g class="body-hotspot' + (isChanghui ? ' on active is-active' : '') + '" data-body-part="changhui" role="button" tabindex="0" aria-label="那铁色的长喙">' +
          (isChanghui
            ? '<ellipse class="part-halo" cx="' + ((headX + beakTipX) / 2) + '" cy="' + (headY + 4) + '" rx="' + (beakLen * 0.62 + 10) + '" ry="16" fill="#EBF2F1" fill-opacity="0.55" stroke="#3F7D84" stroke-width="2" stroke-dasharray="4 3"/>'
            : '') +
          '<path d="M' + (headX - 6) + ' ' + (headY - 2) + ' L' + beakTipX + ' ' + beakTipY + ' L' + (headX - 4) + ' ' + (headY + 6) + ' Z" fill="url(#' + id + '_beak)" stroke="#1E2327" stroke-width="1"/>' +
          '<line x1="' + (headX - 6) + '" y1="' + (headY + 2.5) + '" x2="' + (beakTipX + 4) + '" y2="' + (beakTipY - 0.3) + '" stroke="#6E7880" stroke-width="0.9"/>' +
          /* 引线标签 ③ */
          '<line x1="' + ((headX + beakTipX) / 2) + '" y1="' + (headY + 9) + '" x2="386" y2="162" stroke="' + (isChanghui ? '#3F7D84' : '#9BB0AE') + '" stroke-width="' + (isChanghui ? '2' : '1.3') + '"/>' +
          '<rect x="296" y="145" width="136" height="34" rx="17" fill="' + (isChanghui ? '#3F7D84' : '#FFFDF9') + '" stroke="' + (isChanghui ? '#2C5D63' : '#C9D6D5') + '" stroke-width="1.5"/>' +
          '<text x="364" y="167" text-anchor="middle" fill="' + (isChanghui ? '#FFFFFF' : '#245359') + '" font-size="13.5" font-weight="700">③ 铁色的长喙</text>' +
          '<rect x="' + (beakTipX - 8) + '" y="' + (headY - 16) + '" width="' + (beakLen + 20) + '" height="44" fill="transparent"/>' +
        '</g>' +
      '</g>';

    /* 动态形变与色素印章浮标（严格浮现课本“四嫌”原句 vs 青玉适宜章） */
    var lenIsGood = lengthDelta === 0;
    var lenText = lenIsGood
      ? '身段恰到好处·适宜'
      : (lengthDelta > 0 ? '增之一分则嫌长（颈脚拉长失衡）' : '减之一分则嫌短（颈脚缩矮显胖）');

    var toneIsGood = toneDelta === 0;
    var toneText = toneIsGood
      ? '色素恰到好处·适宜'
      : (toneDelta < 0 ? '素之一忽则嫌白（惨白无层次）' : '黛之一忽则嫌黑（灰黑暗沉）');

    var statusStamps =
      '<g class="lab-stamps">' +
        /* 身段长短状态签 */
        '<rect x="296" y="24" width="232" height="34" rx="10" fill="' + (lenIsGood ? '#E3F2EA' : '#F9EAE4') + '" stroke="' + (lenIsGood ? '#2F8A5B' : '#BF4A30') + '" stroke-width="1.5"/>' +
        '<text x="412" y="46" text-anchor="middle" fill="' + (lenIsGood ? '#1F6340' : '#9E3820') + '" font-size="13" font-weight="700">' + esc(lenText) + '</text>' +
        /* 色素明暗状态签 */
        '<rect x="538" y="24" width="236" height="34" rx="10" fill="' + (toneIsGood ? '#E3F2EA' : '#F9EAE4') + '" stroke="' + (toneIsGood ? '#2F8A5B' : '#BF4A30') + '" stroke-width="1.5"/>' +
        '<text x="656" y="46" text-anchor="middle" fill="' + (toneIsGood ? '#1F6340' : '#9E3820') + '" font-size="13" font-weight="700">' + esc(toneText) + '</text>' +
        /* 双适宜青玉方章 */
        (lenIsGood && toneIsGood
          ? '<g transform="translate(722, 70)">' +
              '<rect x="0" y="0" width="48" height="48" rx="8" fill="#E3F2EA" stroke="#2F8A5B" stroke-width="1.8"/>' +
              '<rect x="3" y="3" width="42" height="42" rx="5" fill="none" stroke="#2F8A5B" stroke-width="0.9" opacity="0.6"/>' +
              '<text x="24" y="22" text-anchor="middle" fill="#1F6340" font-size="13" font-weight="700">一切</text>' +
              '<text x="24" y="39" text-anchor="middle" fill="#1F6340" font-size="13" font-weight="700">适宜</text>' +
            '</g>'
          : '') +
        '<text x="535" y="410" text-anchor="middle" fill="#55504A" font-size="12.5" font-weight="600">点击白鹭身上 ①蓑毛 → ②流线型 → ③长喙 → ④青脚（从背到脚顺序不背串）</text>' +
      '</g>';

    return (
      '<svg class="bailu-svg bailu-form-svg" viewBox="0 0 800 430" role="img" aria-label="白鹭外形四部位点读与长短黑白四嫌实验室">' +
        defs +
        stageBg +
        leftPanel +
        mainEgret +
        statusStamps +
      '</svg>'
    );
  }

  /* ==================== 3. 三幅东方水墨意境画 SVG (viewBox 0 0 800 420) ==================== */
  function renderSceneSVG(sceneId, activeHotspotId) {
    var sid = sceneId || 'fishing';
    var hot = activeHotspotId || '';
    var id = nextId('sc');

    /* 热点标牌通用渲染器 */
    function hotspotBadge(hid, x, y, title, quote, alignLeft) {
      var isOn = hot === hid;
      var w = Math.max(142, title.length * 14 + 28);
      var bx = alignLeft ? x - w : x;
      return (
        '<g class="scene-hotspot' + (isOn ? ' on active is-active' : '') + '" data-hotspot="' + hid + '" role="button" tabindex="0" aria-label="' + esc(title) + '">' +
          (isOn
            ? '<circle class="hot-halo" cx="' + x + '" cy="' + y + '" r="28" fill="#FFFDF9" fill-opacity="0.45" stroke="#BF4A30" stroke-width="2" stroke-dasharray="4 3"/>'
            : '') +
          '<circle cx="' + x + '" cy="' + y + '" r="13" fill="' + (isOn ? '#BF4A30' : '#3F7D84') + '" stroke="#FFFDF9" stroke-width="2"/>' +
          '<circle cx="' + x + '" cy="' + y + '" r="4.5" fill="#FFFDF9"/>' +
          '<rect x="' + bx + '" y="' + (y - 38) + '" width="' + w + '" height="30" rx="15" fill="' + (isOn ? '#FFFDF9' : 'rgba(255,253,249,0.92)') + '" stroke="' + (isOn ? '#BF4A30' : '#3F7D84') + '" stroke-width="' + (isOn ? '2' : '1.3') + '"/>' +
          '<text x="' + (bx + w / 2) + '" y="' + (y - 18) + '" text-anchor="middle" fill="' + (isOn ? '#9E3820' : '#245359') + '" font-size="13" font-weight="700">' + esc(title) + '</text>' +
        '</g>'
      );
    }

    /* 底部浮现原词画签 */
    function renderBottomQuote(quoteMap, defaultText) {
      var activeQuote = quoteMap[hot] || defaultText;
      var hasActive = Boolean(quoteMap[hot]);
      return (
        '<g class="scene-quote-bar">' +
          '<rect x="34" y="366" width="732" height="40" rx="12" fill="rgba(255, 253, 249, 0.94)" stroke="' + (hasActive ? '#3F7D84' : '#DED5C6') + '" stroke-width="' + (hasActive ? '1.8' : '1.2') + '"/>' +
          '<text x="400" y="391" text-anchor="middle" fill="' + (hasActive ? '#23211E' : '#55504A') + '" font-size="14" font-weight="' + (hasActive ? '700' : '600') + '">' + esc(activeQuote) + '</text>' +
        '</g>'
      );
    }

    /* 右上角古典竖排画题笺 */
    function renderScrollCartouche(title, subTag, sealChar) {
      return (
        '<g transform="translate(718, 22)">' +
          '<rect x="0" y="0" width="58" height="154" rx="10" fill="rgba(255, 253, 249, 0.90)" stroke="#DED4C4" stroke-width="1.2"/>' +
          '<text x="29" y="26" text-anchor="middle" fill="#23211E" font-size="14.5" font-weight="700" writing-mode="vertical-rl" style="writing-mode:vertical-rl">' + esc(title) + '</text>' +
          '<text x="13" y="28" text-anchor="middle" fill="#6E655C" font-size="11" writing-mode="vertical-rl" style="writing-mode:vertical-rl">' + esc(subTag) + '</text>' +
          renderCinnabarSeal(17, 118, sealChar, 24) +
        '</g>'
      );
    }

    /* ---------- 场景一：第6段《水田钓鱼图》（清晓青瓷水镜色调） ---------- */
    if (sid === 'fishing') {
      var fDefs =
        '<defs>' +
          '<linearGradient id="' + id + '_sky" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#F6FAF9"/>' +
            '<stop offset="55%" stop-color="#E4F0EE"/>' +
            '<stop offset="100%" stop-color="#CFE1DF"/>' +
          '</linearGradient>' +
          '<linearGradient id="' + id + '_mirror" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="#EAF3F2"/>' +
            '<stop offset="50%" stop-color="#D3E4E3"/>' +
            '<stop offset="100%" stop-color="#BDD4D2"/>' +
          '</linearGradient>' +
        '</defs>';

      var fQuotes = {
        water: '【清水田 · 时有】在清水田里，时有一只两只白鹭站着钓鱼……',
        egret: '【一只两只站着钓鱼】时有一只两只白鹭站着钓鱼（凝神垂钓，倒影入画）',
        frame: '【嵌在玻璃框里的画】整个的田便成了一幅嵌在玻璃框里的画。田的大小好像是有心人为白鹭设计的镜匣。'
      };

      return (
        '<svg class="bailu-svg bailu-scene-svg" viewBox="0 0 800 420" role="img" aria-label="第6段 水田钓鱼图">' +
          fDefs +
          '<rect x="0" y="0" width="800" height="420" rx="16" fill="url(#' + id + '_sky)"/>' +
          /* 远山青黛与薄雾 */
          '<path d="M0 132 Q110 74 235 112 T490 96 T710 116 L800 94 L800 170 L0 170 Z" fill="#C4D7D5" opacity="0.58"/>' +
          '<path d="M0 154 Q165 114 320 144 T640 132 L800 148 L800 185 L0 185 Z" fill="#D7E5E3" opacity="0.82"/>' +

          /* 热区 frame: 嵌在田埂玻璃框里的明镜水田（镜匣透视田埂框） */
          '<g class="scene-area" data-hotspot="frame">' +
            /* 外田埂暖土框（有心人设计的镜匣） */
            '<polygon points="118,162 672,162 746,342 54,342" fill="#B5A690" stroke="' + (hot === 'frame' ? '#BF4A30' : '#8D7E69') + '" stroke-width="' + (hot === 'frame' ? '3' : '1.8') + '" stroke-linejoin="round"/>' +
            /* 内嵌清澈水镜面 */
            '<polygon points="138,174 652,174 714,326 86,326" fill="url(#' + id + '_mirror)" stroke="#FFFDF9" stroke-width="2"/>' +
            /* 田埂横纵分格倒影与镜面高光斜纹 */
            '<line x1="180" y1="186" x2="255" y2="238" stroke="#FFFFFF" stroke-width="2" opacity="0.45" stroke-linecap="round"/>' +
            '<line x1="210" y1="186" x2="310" y2="255" stroke="#FFFFFF" stroke-width="1.4" opacity="0.38" stroke-linecap="round"/>' +
            /* 水镜里的远山倒影 */
            '<path d="M138 196 Q260 226 390 202 T652 210 L658 178 L138 178 Z" fill="#B7CECC" opacity="0.35"/>' +
          '</g>' +

          /* 热区 water: 水波清涟与水草 */
          '<g class="scene-area" data-hotspot="water">' +
            '<ellipse cx="386" cy="274" rx="140" ry="26" fill="none" stroke="' + (hot === 'water' ? '#2C5D63' : '#8EB1B0') + '" stroke-width="' + (hot === 'water' ? '2.2' : '1.3') + '" opacity="0.72"/>' +
            '<ellipse cx="446" cy="282" rx="64" ry="12" fill="none" stroke="#7EA4A4" stroke-width="1.4" opacity="0.8"/>' +
            '<path d="M168 296 Q216 290 264 296" fill="none" stroke="#8FB0AF" stroke-width="1.4" stroke-linecap="round"/>' +
            '<path d="M530 248 Q576 243 622 248" fill="none" stroke="#8FB0AF" stroke-width="1.3" stroke-linecap="round"/>' +
            renderReeds(112, 326, 0.72, false, '#5A7874') +
            renderReeds(692, 324, 0.68, true, '#5A7874') +
          '</g>' +

          /* 热区 egret: 一只两只站着钓鱼的白鹭 + 水中倒影 */
          '<g class="scene-area" data-hotspot="egret">' +
            /* 远处第二只伴侣小鹭（呼应“一只两只”） */
            '<g transform="translate(306, 224) scale(0.58)">' +
              '<path d="M0 30 L-2 58 M9 30 L10 58" stroke="#4D7870" stroke-width="2.4"/>' +
              '<path d="M-18 16 C-12 0 16 2 34 24 C18 32 -6 30 -18 16 Z" fill="#FFFFFF" stroke="#3F7D84" stroke-width="2"/>' +
              '<path d="M-12 8 C-22 -12 -16 -28 -6 -30" fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round"/>' +
              '<path d="M-12 8 C-22 -12 -16 -28 -6 -30" fill="none" stroke="#3F7D84" stroke-width="1.8" stroke-linecap="round"/>' +
              '<circle cx="-5" cy="-30" r="6.5" fill="#FFFFFF" stroke="#3F7D84" stroke-width="1.6"/>' +
              '<path d="M-11 -29 L-34 -18" stroke="#2D3438" stroke-width="2.4" stroke-linecap="round"/>' +
            '</g>' +
            /* 主白鹭水中倒影 */
            '<g transform="translate(454, 284) scale(1, -0.58)" opacity="0.30">' +
              '<path d="M0 -34 L-3 0 M12 -34 L14 0" stroke="#4D7870" stroke-width="2.6"/>' +
              '<path d="M-24 -52 C-16 -74 24 -72 52 -42 C30 -30 -8 -32 -24 -52 Z" fill="#FFFFFF"/>' +
              '<path d="M-18 -60 C-34 -88 -26 -112 -12 -112" fill="none" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round"/>' +
            '</g>' +
            /* 主白鹭俯首凝神垂钓 */
            '<g transform="translate(454, 282)">' +
              '<path d="M0 -36 L-3 0 M12 -36 L14 0" stroke="#45726A" stroke-width="2.6" stroke-linecap="round"/>' +
              '<path d="M-26 -52 C-16 -76 26 -74 58 -40 C32 -28 -8 -30 -26 -52 Z" fill="#FFFFFF" stroke="#3F7D84" stroke-width="1.8"/>' +
              '<path d="M-4 -66 Q28 -68 64 -36" fill="none" stroke="#B7CACA" stroke-width="1.5" stroke-linecap="round"/>' +
              '<path d="M-18 -60 C-36 -90 -24 -116 -10 -114" fill="none" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round"/>' +
              '<path d="M-18 -60 C-36 -90 -24 -116 -10 -114" fill="none" stroke="#3F7D84" stroke-width="1.7" stroke-linecap="round"/>' +
              '<circle cx="-8" cy="-113" r="8.5" fill="#FFFFFF" stroke="#3F7D84" stroke-width="1.6"/>' +
              '<circle cx="-10" cy="-114" r="2" fill="#23211E"/>' +
              /* 俯视水面的铁色长喙 */
              '<path d="M-16 -111 L-48 -93 L-14 -106 Z" fill="#2F363A"/>' +
            '</g>' +
          '</g>' +

          renderScrollCartouche('水田钓鱼图', '第六段·镜匣', '清') +
          hotspotBadge('water', 228, 278, '清水田 · 时有', fQuotes.water, false) +
          hotspotBadge('egret', 466, 166, '一只两只站着钓鱼', fQuotes.egret, false) +
          hotspotBadge('frame', 628, 326, '嵌在玻璃框里的画·镜匣', fQuotes.frame, true) +
          renderBottomQuote(fQuotes, '点击画中 3 处水墨景物点（清水田 / 钓鱼白鹭 / 玻璃框镜匣），看原句助记') +
        '</svg>'
      );
    }

    /* ---------- 场景二：第7段《清晨望哨图》（晴晨暖杏晨曦色调） ---------- */
    if (sid === 'treetop') {
      var tDefs =
        '<defs>' +
          '<linearGradient id="' + id + '_dawn" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="#FEF8EF"/>' +
            '<stop offset="52%" stop-color="#F8E7D1"/>' +
            '<stop offset="100%" stop-color="#EDE1D1"/>' +
          '</linearGradient>' +
          '<radialGradient id="' + id + '_sun" cx="50%" cy="50%" r="50%">' +
            '<stop offset="0%" stop-color="#F3BC8C" stop-opacity="0.88"/>' +
            '<stop offset="65%" stop-color="#F6CFA8" stop-opacity="0.38"/>' +
            '<stop offset="100%" stop-color="#FEF8EF" stop-opacity="0"/>' +
          '</radialGradient>' +
        '</defs>';

      var tQuotes = {
        dawn: '【晴天的清晨 · 每每】晴天的清晨，每每看见它孤独地站立于小树的绝顶……',
        crown: '【孤独站立于小树的绝顶】纤细枝头高耸入晨雾，位置最高却独自静立',
        egret: '【看似不安稳却很悠然】看来像是不安稳，而它却很悠然……可它真是在望哨吗？'
      };

      return (
        '<svg class="bailu-svg bailu-scene-svg" viewBox="0 0 800 420" role="img" aria-label="第7段 清晨望哨图">' +
          tDefs +
          '<rect x="0" y="0" width="800" height="420" rx="16" fill="url(#' + id + '_dawn)"/>' +

          /* 热区 dawn: 暖杏晨曦朝阳与晨雾流云 */
          '<g class="scene-area" data-hotspot="dawn">' +
            '<circle cx="218" cy="128" r="88" fill="url(#' + id + '_sun)"/>' +
            '<circle cx="218" cy="128" r="38" fill="#F4C396" opacity="0.72"/>' +
            /* 远山与层叠晨雾 */
            '<path d="M0 296 Q150 232 320 274 T660 250 L800 272 L800 420 L0 420 Z" fill="#D8CFC2" opacity="0.52"/>' +
            '<path d="M40 156 Q160 142 290 156 T520 150" fill="none" stroke="#FFFFFF" stroke-width="16" stroke-linecap="round" opacity="0.58"/>' +
            '<path d="M120 206 Q260 194 420 208 T680 198" fill="none" stroke="#FFFFFF" stroke-width="20" stroke-linecap="round" opacity="0.52"/>' +
          '</g>' +

          /* 热区 crown: 小树主干与绝顶纤细枝头 */
          '<g class="scene-area" data-hotspot="crown">' +
            /* 树干自晨雾拔起，渐细至绝顶 */
            '<path d="M406 392 C402 332 422 276 414 218 C409 182 396 156 384 142" fill="none" stroke="#5A4F45" stroke-width="7.5" stroke-linecap="round"/>' +
            '<path d="M413 246 C442 224 474 212 508 206" fill="none" stroke="#685C51" stroke-width="3.4" stroke-linecap="round"/>' +
            '<path d="M409 204 C374 186 344 182 316 186" fill="none" stroke="#685C51" stroke-width="2.8" stroke-linecap="round"/>' +
            /* 绝顶纤细微弯树梢 */
            '<path d="M384 142 Q408 130 436 136 Q456 140 472 134" fill="none" stroke="' + (hot === 'crown' ? '#BF4A30' : '#5A4F45') + '" stroke-width="2.4" stroke-linecap="round"/>' +
            /* 疏朗清雅春叶点染 */
            '<ellipse cx="508" cy="204" rx="9" ry="4" transform="rotate(-18 508 204)" fill="#7A9486" opacity="0.8"/>' +
            '<ellipse cx="486" cy="212" rx="8" ry="3.5" transform="rotate(14 486 212)" fill="#7A9486" opacity="0.72"/>' +
            '<ellipse cx="316" cy="185" rx="9" ry="4" transform="rotate(15 316 185)" fill="#7A9486" opacity="0.78"/>' +
            '<ellipse cx="342" cy="182" rx="7.5" ry="3.4" transform="rotate(-22 342 182)" fill="#7A9486" opacity="0.7"/>' +
            '<ellipse cx="472" cy="133" rx="7.5" ry="3.2" transform="rotate(-15 472 133)" fill="#7A9486" opacity="0.85"/>' +
          '</g>' +

          /* 热区 egret: 小树绝顶单足悠然独立的白鹭 */
          '<g class="scene-area" data-hotspot="egret" transform="translate(424, 134)">' +
            /* 单足稳立纤枝，另一足微收 */
            '<line x1="0" y1="-26" x2="-2" y2="1" stroke="#49766E" stroke-width="2.4" stroke-linecap="round"/>' +
            '<path d="M6 -26 L10 -14 L3 -11" fill="none" stroke="#49766E" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>' +
            /* 悠然挺立的雪白身姿 */
            '<path d="M-16 -46 C-12 -66 18 -64 36 -34 C20 -24 -4 -26 -16 -46 Z" fill="#FFFFFF" stroke="#3F7D84" stroke-width="1.8"/>' +
            '<path d="M0 -56 Q22 -54 42 -28" fill="none" stroke="#BFD0CF" stroke-width="1.4" stroke-linecap="round"/>' +
            /* 昂首远眺的修长S颈与铁喙 */
            '<path d="M-10 -54 C-18 -76 -10 -96 -2 -98" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round"/>' +
            '<path d="M-10 -54 C-18 -76 -10 -96 -2 -98" fill="none" stroke="#3F7D84" stroke-width="1.7" stroke-linecap="round"/>' +
            '<circle cx="-1" cy="-98" r="8" fill="#FFFFFF" stroke="#3F7D84" stroke-width="1.6"/>' +
            '<path d="M6 -102 Q18 -106 25 -99" fill="none" stroke="#3F7D84" stroke-width="1.3" stroke-linecap="round"/>' +
            '<circle cx="-3" cy="-99" r="1.9" fill="#23211E"/>' +
            '<path d="M-8 -99 L-36 -96 L-8 -94 Z" fill="#2F363A"/>' +
          '</g>' +

          renderScrollCartouche('清晨望哨图', '第七段·悠然', '晨') +
          hotspotBadge('dawn', 176, 128, '晴天的清晨 · 每每', tQuotes.dawn, false) +
          hotspotBadge('crown', 378, 174, '孤独站立于小树的绝顶', tQuotes.crown, true) +
          hotspotBadge('egret', 442, 68, '看似不安稳却很悠然·望哨吗？', tQuotes.egret, false) +
          renderBottomQuote(tQuotes, '点击画中 3 处水墨景物点（晴天清晨 / 小树绝顶 / 悠然望哨白鹭），看原句助记') +
        '</svg>'
      );
    }

    /* ---------- 场景三：第8段《黄昏低飞图》（暮霞藕荷清澄色调） ---------- */
    var dDefs =
      '<defs>' +
        '<linearGradient id="' + id + '_dusk" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="#EDF1F2"/>' +
          '<stop offset="38%" stop-color="#EAD9DC"/>' +
          '<stop offset="72%" stop-color="#E4CAC9"/>' +
          '<stop offset="100%" stop-color="#D7DFE0"/>' +
        '</linearGradient>' +
      '</defs>';

    var dQuotes = {
      sky: '【黄昏的空中 · 清澄】黄昏的空中……那是清澄的形象化，而且具有生命了。',
      flight: '【偶见白鹭的低飞】黄昏的空中偶见白鹭的低飞（舒展雪白双翼掠过暮空）',
      village: '【乡居生活中的一种恩惠】更是乡居生活中的一种恩惠（粉墙黛瓦间的清雅生机）'
    };

    return (
      '<svg class="bailu-svg bailu-scene-svg" viewBox="0 0 800 420" role="img" aria-label="第8段 黄昏低飞图">' +
        dDefs +
        '<rect x="0" y="0" width="800" height="420" rx="16" fill="url(#' + id + '_dusk)"/>' +

        /* 热区 sky: 澄澈暮霞藕荷天空与远黛 */
        '<g class="scene-area" data-hotspot="sky">' +
          '<path d="M70 86 Q190 74 310 88" fill="none" stroke="#FFFDF9" stroke-width="10" stroke-linecap="round" opacity="0.48"/>' +
          '<path d="M470 112 Q580 100 680 114" fill="none" stroke="#F8EAE8" stroke-width="12" stroke-linecap="round" opacity="0.55"/>' +
          '<path d="M0 248 Q160 198 330 232 T660 214 L800 232 L800 320 L0 320 Z" fill="#BFC7CA" opacity="0.58"/>' +
        '</g>' +

        /* 热区 village: 江南粉墙黛瓦乡居屋檐、竹影与暮溪 */
        '<g class="scene-area" data-hotspot="village">' +
          /* 暮溪水岸 */
          '<path d="M0 304 Q240 288 480 308 T800 298 L800 420 L0 420 Z" fill="#CFDAD9"/>' +
          '<path d="M0 334 Q180 320 340 348 L340 420 L0 420 Z" fill="#C2B8A8" opacity="0.65"/>' +
          /* 乡居错落粉墙黛瓦 */
          '<g transform="translate(86, 236)">' +
            '<rect x="14" y="34" width="96" height="58" fill="#FAF7F0" stroke="#BEB5A7" stroke-width="1.3"/>' +
            '<path d="M0 38 Q62 6 124 38 L114 42 Q62 16 10 42 Z" fill="#434A4E"/>' +
            '<rect x="46" y="52" width="18" height="18" rx="2" fill="#F2C89B" stroke="#8C7B68" stroke-width="1.2"/>' +
            /* 邻舍偏屋 */
            '<rect x="104" y="46" width="76" height="46" fill="#F5F1E7" stroke="#BEB5A7" stroke-width="1.3"/>' +
            '<path d="M94 50 Q142 24 192 50 L184 54 Q142 32 102 54 Z" fill="#4E565A"/>' +
            '<rect x="134" y="60" width="14" height="14" rx="2" fill="#F2C89B" stroke="#8C7B68" stroke-width="1.1"/>' +
          '</g>' +
          renderReeds(68, 336, 0.72, false, '#5E6E6C') +
          renderReeds(656, 344, 0.75, true, '#5E6E6C') +
        '</g>' +

        /* 热区 flight: 舒展双翼低飞掠过乡居屋檐的白鹭 */
        '<g class="scene-area" data-hotspot="flight" transform="translate(442, 168)">' +
          /* 远空偶见伴影（极淡一抹飞羽） */
          '<path d="M128 -44 Q142 -56 156 -44 Q170 -56 184 -44" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity="0.72"/>' +
          /* 后侧远翼 */
          '<path d="M-8 -8 C10 -56 58 -76 98 -58 C70 -38 42 -18 18 -4 Z" fill="#EEF3F3" stroke="#4D787E" stroke-width="1.5"/>' +
          /* 流线飞身与向后平伸的青色细脚 */
          '<path d="M36 4 L104 14 M36 8 L98 20" stroke="#4C7870" stroke-width="2.2" stroke-linecap="round"/>' +
          '<path d="M-44 -2 C-24 -16 18 -14 48 4 C20 14 -18 12 -44 -2 Z" fill="#FFFFFF" stroke="#3F7D84" stroke-width="1.7"/>' +
          /* 曲收向前的优雅飞颈与铁色长喙 */
          '<path d="M-40 -2 C-58 -6 -62 -18 -76 -18" fill="none" stroke="#FFFFFF" stroke-width="7.5" stroke-linecap="round"/>' +
          '<path d="M-40 -2 C-58 -6 -62 -18 -76 -18" fill="none" stroke="#3F7D84" stroke-width="1.6" stroke-linecap="round"/>' +
          '<circle cx="-79" cy="-18" r="7.5" fill="#FFFFFF" stroke="#3F7D84" stroke-width="1.5"/>' +
          '<circle cx="-81" cy="-19" r="1.8" fill="#23211E"/>' +
          '<path d="M-86 -18 L-116 -15 L-85 -13 Z" fill="#2F363A"/>' +
          /* 前侧舒展大翼（工笔层叠飞羽） */
          '<path d="M-18 -2 C-6 42 46 62 92 42 C64 22 34 8 12 -2 Z" fill="#FFFFFF" stroke="#3F7D84" stroke-width="1.8"/>' +
          '<path d="M2 14 Q38 34 78 36 M10 6 Q44 22 84 26" fill="none" stroke="#B7C9C9" stroke-width="1.3" stroke-linecap="round"/>' +
        '</g>' +

        renderScrollCartouche('黄昏低飞图', '第八段·清澄', '暮') +
        hotspotBadge('sky', 214, 96, '黄昏的空中 · 清澄的形象化', dQuotes.sky, false) +
        hotspotBadge('flight', 442, 146, '偶见白鹭的低飞 · 具有生命', dQuotes.flight, false) +
        hotspotBadge('village', 202, 266, '乡居生活中的一种恩惠', dQuotes.village, false) +
        renderBottomQuote(dQuotes, '点击画中 3 处水墨景物点（黄昏空中 / 低飞白鹭 / 乡居屋檐），看原句助记') +
      '</svg>'
    );
  }

  /* ==================== 4. 干净线性迷你图标集 renderMiniIcon(name) ==================== */
  var ICONS = {
    back: '<path d="M15 18l-6-6 6-6"/>',
    sound: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.8 5.8a9 9 0 0 1 0 12.4"/>',
    play: '<polygon points="7 5 19 12 7 19 7 5"/>',
    pause: '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
    repeat: '<path d="M17 2l4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M17.9 17.9A10.1 10.1 0 0 1 12 19c-6.4 0-10-7-10-7a18.4 18.4 0 0 1 5.1-5.9"/><path d="M9.9 5.2A9.8 9.8 0 0 1 12 5c6.4 0 10 7 10 7a18.5 18.5 0 0 1-2.2 3.2"/><path d="M14.1 14.1a3 3 0 0 1-4.2-4.2"/><line x1="3" y1="3" x2="21" y2="21"/>',
    seal: '<rect x="4" y="4" width="16" height="16" rx="3"/><rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M12 9v6M9.5 12h5"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/>',
    spark: '<path d="M12 3l1.9 5.6L19.5 10.5l-5.6 1.9L12 18l-1.9-5.6L4.5 10.5l5.6-1.9L12 3Z"/><path d="M19 3v3M17.5 4.5h3"/>'
  };

  /* 友好别名兼容 */
  ICONS.volume = ICONS.sound;
  ICONS.speaker = ICONS.sound;
  ICONS.retry = ICONS.repeat;
  ICONS.refresh = ICONS.repeat;
  ICONS['eye-off'] = ICONS.eyeOff;
  ICONS.hide = ICONS.eyeOff;
  ICONS.edit = ICONS.pen;
  ICONS.star = ICONS.spark;

  function renderMiniIcon(name, extraClass) {
    var key = String(name || 'spark');
    var inner = ICONS[key] || ICONS.spark;
    var cls = 'mini-icon icon-' + esc(key) + (extraClass ? ' ' + esc(extraClass) : '');
    return (
      '<svg class="' + cls + '" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        inner +
      '</svg>'
    );
  }

  return {
    renderMapSVG: renderMapSVG,
    renderFormLabSVG: renderFormLabSVG,
    renderSceneSVG: renderSceneSVG,
    renderMiniIcon: renderMiniIcon
  };
})();
