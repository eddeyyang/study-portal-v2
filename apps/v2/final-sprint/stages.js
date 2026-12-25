(function () {
  "use strict";

  var FONT_SANS = '"Plus Jakarta Sans", "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", system-ui, sans-serif';
  var C = {
    bg: "#FFFFFF",
    paper: "#F7F3EB",
    ink: "#1C252E",
    sub: "#4E5B68",
    line: "rgba(28, 37, 46, 0.14)",
    indigo: "#18588E",
    indigoSoft: "#E8F1F8",
    vermilion: "#D94E28",
    vermilionSoft: "#FCEEE9",
    pine: "#1E6B52",
    pineSoft: "#E6F4EE",
    terra: "#B45A3C",
    terraSoft: "#FBF0EC"
  };

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h);
  }

  function txt(ctx, s, x, y, size, weight, color, align) {
    ctx.font = (weight || "600") + " " + Math.max(14.5, size || 15) + "px " + FONT_SANS;
    ctx.fillStyle = color || C.ink;
    ctx.textAlign = align || "left";
    ctx.textBaseline = "middle";
    ctx.fillText(s, x, y);
  }

  function drawKentonDivisibility(ctx, w, h, t, st) {
    var mode = st.divMode || "only233";
    var limit = st.limit || 100;
    var pulse = 0.5 + 0.5 * Math.sin(t * 2.4);

    if (mode === "bundle30") {
      // 30-item bundle visual + remainder
      var bundles = Math.floor(limit / 30);
      var rem = limit % 30;
      var remKeep = 0;
      for (var r = 1; r <= rem; r++) {
        if (r % 2 !== 0 && r % 3 !== 0 && r % 5 !== 0) remKeep++;
      }
      var total = bundles * 8 + remKeep;

      txt(ctx, "1 到 " + limit + " 中，既不是 2、3 也不是 5 的倍数", 24, 34, 17, "700", C.ink);
      var cols = 5, bw = Math.min(92, (w - 48 - 32) / 5);
      var showN = Math.min(bundles, 10);
      for (var i = 0; i < showN; i++) {
        var col = i % cols, row = Math.floor(i / cols);
        var bx = 24 + col * (bw + 8);
        var by = 66 + row * 72;
        rr(ctx, bx, by, bw, 58, 10);
        ctx.fillStyle = i === showN - 1 ? C.pineSoft : C.paper;
        ctx.fill();
        ctx.strokeStyle = i === showN - 1 ? C.pine : C.line;
        ctx.lineWidth = i === showN - 1 ? 1.5 + pulse : 1;
        ctx.stroke();
        txt(ctx, "30个一捆", bx + bw / 2, by + 19, 14.5, "600", C.sub, "center");
        txt(ctx, "留 8 个", bx + bw / 2, by + 40, 15.5, "700", C.pine, "center");
      }
      var yBase = showN > 5 ? 226 : 154;
      rr(ctx, 24, yBase, w - 48, 86, 12);
      ctx.fillStyle = C.indigoSoft;
      ctx.fill();
      txt(ctx, bundles + " 捆 × 8 = " + (bundles * 8) + " 个  ｜  多出 " + rem + " 个里留 " + remKeep + " 个", 40, yBase + 30, 16, "700", C.indigo);
      txt(ctx, "共留下 " + total + " 个（比百数表硬画快多了）", 40, yBase + 60, 17, "700", C.pine);
      return;
    }

    // Prime factor building blocks
    var cfg = {
      has23: { label: "含有 2、3", base: [2, 3], only: false, mult: 16, val: 96, reject: null },
      has233: { label: "含有 2、3、3", base: [2, 3, 3], only: false, mult: 5, val: 90, reject: null },
      only233: { label: "只含有 2、3、3", base: [2, 3, 3], only: true, mult: 4, val: 72, reject: "90 = 18 × 5（掺了 5，淘汰！）" },
      only25: { label: "只含有 2、5", base: [2, 5], only: true, mult: 8, val: 80, reject: "90 = 10 × 9（掺了 3，淘汰！）" }
    }[mode];

    var baseVal = cfg.base.reduce(function (a, b) { return a * b; }, 1);
    txt(ctx, cfg.label + " 的最大两位数（保底底座 = " + baseVal + "）", 24, 36, 17, "700", C.ink);

    // Draw base blocks
    var bx = 24;
    cfg.base.forEach(function (f) {
      rr(ctx, bx, 68, 62, 56, 10);
      ctx.fillStyle = C.indigoSoft;
      ctx.fill();
      ctx.strokeStyle = C.indigo;
      ctx.lineWidth = 2;
      ctx.stroke();
      txt(ctx, String(f), bx + 31, 96, 22, "700", C.indigo, "center");
      bx += 74;
    });
    txt(ctx, "×", bx - 2, 96, 22, "700", C.sub, "center");
    rr(ctx, bx + 18, 68, Math.max(88, w - bx - 44), 56, 10);
    ctx.fillStyle = cfg.only ? C.pineSoft : C.paper;
    ctx.fill();
    ctx.strokeStyle = cfg.only ? C.pine : C.line;
    ctx.lineWidth = 1.5 + pulse;
    ctx.stroke();
    txt(ctx, "再乘 " + cfg.mult + (cfg.only ? "（无外人）" : "（允许外人）"), bx + 18 + Math.max(88, w - bx - 44) / 2, 96, 15.5, "700", cfg.only ? C.pine : C.ink, "center");

    if (cfg.reject) {
      rr(ctx, 24, 150, w - 48, 52, 10);
      ctx.fillStyle = C.vermilionSoft;
      ctx.fill();
      ctx.strokeStyle = C.vermilion;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      txt(ctx, "常见错法：" + cfg.reject, 40, 176, 15.5, "700", C.vermilion);
    }

    var ry = cfg.reject ? 222 : 172;
    rr(ctx, 24, ry, w - 48, 92, 14);
    ctx.fillStyle = C.pineSoft;
    ctx.fill();
    ctx.strokeStyle = C.pine;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    txt(ctx, "正确答案：" + cfg.val, 40, ry + 32, 22, "700", C.pine);
    txt(ctx, baseVal + " × " + cfg.mult + " = " + cfg.val + "（≤ 99 的最大满足数）", 40, ry + 66, 15.5, "600", C.ink);

    // Subtle moving progress bar at bottom showing active liveness
    var bw2 = (w - 48) * (0.28 + 0.14 * pulse);
    rr(ctx, 24, h - 22, w - 48, 6, 3);
    ctx.fillStyle = "rgba(28,37,46,0.08)";
    ctx.fill();
    rr(ctx, 24, h - 22, bw2, 6, 3);
    ctx.fillStyle = C.pine;
    ctx.fill();
  }

  function drawKentonEnglishXray(ctx, w, h, t, st) {
    var idx = st.enCase || 0;
    var pulse = 0.5 + 0.5 * Math.sin(t * 2.8);
    var cases = [
      {
        title: "句首老大 Did 吸走过去时",
        left: "Did Shenshen",
        right: "win",
        tail: "a prize last week?",
        arcLabel: "过去时已被 Did 吸走 → 用原形",
        bad: "常见错法：won（被句尾 last week 骗了）",
        color: C.indigo,
        soft: C.indigoSoft
      },
      {
        title: "否定并列共享一个 didn't",
        left: "They didn't film me",
        right: "or give",
        tail: "me tips.",
        arcLabel: "and 变 or，不用再写 didn't",
        bad: "常见错法：and didn't give",
        color: C.pine,
        soft: C.pineSoft
      },
      {
        title: "介词后面紧跟动词加 -ing",
        left: "Tom is afraid of",
        right: "failing",
        tail: "the test.",
        arcLabel: "圈出介词 of → 顺手加 -ing",
        bad: "常见错法：fail（二次复发）",
        color: C.vermilion,
        soft: C.vermilionSoft
      },
      {
        title: "词族变形：修饰动作变副词",
        left: "care → careless →",
        right: "carelessly",
        tail: "(dropped)",
        arcLabel: "修饰动词必须加 -ly",
        bad: "常见错法：careless 或 practice 加 s",
        color: C.indigo,
        soft: C.indigoSoft
      }
    ];
    var cs = cases[idx];
    txt(ctx, cs.title, 24, 34, 17, "700", C.ink);

    // Draw sentence card with magnetic arc
    var yMid = 152;
    var x1 = 36, x2 = Math.min(w - 150, 290);
    rr(ctx, 24, yMid - 40, w - 48, 86, 14);
    ctx.fillStyle = C.paper;
    ctx.fill();
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    txt(ctx, cs.left, x1, yMid + 2, 18, "700", cs.color);
    var lw = ctx.measureText(cs.left).width;
    var rx = x1 + lw + 14;
    rr(ctx, rx - 8, yMid - 22, ctx.measureText(cs.right).width + 26, 48, 10);
    ctx.fillStyle = cs.soft;
    ctx.fill();
    ctx.strokeStyle = cs.color;
    ctx.lineWidth = 1.6 + pulse * 1.1;
    ctx.stroke();
    txt(ctx, cs.right, rx + 5, yMid + 2, 19, "700", cs.color);
    var rw = ctx.measureText(cs.right).width;
    txt(ctx, cs.tail, rx + rw + 28, yMid + 2, 16.5, "600", C.sub);

    // Animated dashed arc above
    ctx.save();
    ctx.strokeStyle = cs.color;
    ctx.lineWidth = 2.4;
    ctx.setLineDash([7, 5]);
    ctx.lineDashOffset = -t * 18;
    ctx.beginPath();
    var startX = x1 + lw * 0.45;
    var endX = rx + rw * 0.5;
    ctx.moveTo(startX, yMid - 24);
    ctx.quadraticCurveTo((startX + endX) / 2, 54, endX, yMid - 24);
    ctx.stroke();
    ctx.restore();
    txt(ctx, cs.arcLabel, (startX + endX) / 2, 74, 15, "700", cs.color, "center");

    // Bad comparison row
    rr(ctx, 24, 224, w - 48, 56, 12);
    ctx.fillStyle = C.vermilionSoft;
    ctx.fill();
    txt(ctx, cs.bad, 40, 252, 16, "700", C.vermilion);

    // Sound tip bar
    txt(ctx, "读音提醒：useful 开头读 you 配 a ｜ scientist 里 i 读字母本名", 24, h - 30, 15, "600", C.sub);
  }

  function drawKentonDecimalArea(ctx, w, h, t, st) {
    var mode = st.decMode || "rem";
    var pulse = 0.5 + 0.5 * Math.sin(t * 2.5);
    if (mode === "area") {
      txt(ctx, "钝角三角形：短边上的高要延长底边画在外面", 24, 34, 17, "700", C.ink);
      // Coordinate frame
      var ax = 120, ay = 225, bx = 250, by = 225, cx = Math.min(w - 55, 360), cy = 88;
      // Extended dashed base
      ctx.save();
      ctx.strokeStyle = C.indigo;
      ctx.lineWidth = 2.4;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(cx + 12, by);
      ctx.stroke();
      ctx.restore();

      // Obtuse triangle
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.lineTo(cx, cy);
      ctx.closePath();
      ctx.fillStyle = C.indigoSoft;
      ctx.fill();
      ctx.strokeStyle = C.indigo;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Exterior altitude
      ctx.save();
      ctx.strokeStyle = C.vermilion;
      ctx.lineWidth = 2.6 + pulse * 0.8;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx, by);
      ctx.stroke();
      ctx.restore();

      // Right angle box
      ctx.strokeStyle = C.vermilion;
      ctx.lineWidth = 2;
      ctx.strokeRect(cx - 14, by - 14, 14, 14);
      ctx.beginPath();
      ctx.arc(cx, by, 4 + pulse * 2, 0, Math.PI * 2);
      ctx.fillStyle = C.vermilion;
      ctx.fill();

      txt(ctx, "底（原短边）", (ax + bx) / 2, ay + 24, 15, "700", C.indigo, "center");
      txt(ctx, "虚线延长底边", (bx + cx) / 2, by + 24, 15, "600", C.indigo, "center");
      txt(ctx, "高（顶点→垂足）", cx - 10, (cy + by) / 2, 15, "700", C.vermilion, "right");
      txt(ctx, "垂足", cx + 6, by + 24, 14.5, "700", C.vermilion);

      rr(ctx, 24, h - 68, w - 48, 48, 10);
      ctx.fillStyle = C.pineSoft;
      ctx.fill();
      txt(ctx, "等面积求高：4.2 × 6 ÷ 8.4 = 3 dm（两个 ÷2 抵消，不乘 2）", 40, h - 44, 15.5, "700", C.pine);
      return;
    }

    // Decimal division remainder drop line
    txt(ctx, "小数除法：商按扩大算，余数小数点直落原题位置", 24, 34, 17, "700", C.ink);
    var divd = st.divPair === 1 ? { a: "0.53", b: "0.7", q: "0.75", r: "0.005", prod: "0.525", digits: ["0", ".", "5", "3", "0"] }
      : { a: "0.46", b: "0.6", q: "0.76", r: "0.004", prod: "0.456", digits: ["0", ".", "4", "6", "0"] };

    var x0 = 90, step = 42;
    txt(ctx, "原题被除数", 24, 96, 15, "600", C.sub);
    txt(ctx, "除数×商", 24, 152, 15, "600", C.sub);
    txt(ctx, "真余数", 24, 214, 15, "700", C.pine);

    // Draw vertical drop guide for decimal point
    var dotX = x0 + step + 22;
    ctx.save();
    ctx.strokeStyle = C.vermilion;
    ctx.lineWidth = 2.2;
    ctx.setLineDash([6, 4]);
    ctx.lineDashOffset = -t * 14;
    ctx.beginPath();
    ctx.moveTo(dotX, 74);
    ctx.lineTo(dotX, 240);
    ctx.stroke();
    ctx.restore();

    for (var i = 0; i < divd.digits.length; i++) {
      txt(ctx, divd.digits[i], x0 + i * step + 22, 96, 26, "700", divd.digits[i] === "." ? C.vermilion : C.indigo, "center");
    }
    var pChars = divd.prod.split("");
    for (var j = 0; j < pChars.length; j++) {
      txt(ctx, pChars[j], x0 + j * step + 22, 152, 26, "700", pChars[j] === "." ? C.vermilion : C.ink, "center");
    }
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x0, 180);
    ctx.lineTo(x0 + step * 5 + 10, 180);
    ctx.stroke();
    var rChars = divd.r.split("");
    for (var k = 0; k < rChars.length; k++) {
      txt(ctx, rChars[k], x0 + k * step + 22, 214, 26, "700", C.pine, "center");
    }

    rr(ctx, 24, h - 82, w - 48, 60, 12);
    ctx.fillStyle = C.pineSoft;
    ctx.fill();
    txt(ctx, divd.a + " ÷ " + divd.b + " 商 " + divd.q + "，验算：" + divd.a + " − " + divd.prod + " = " + divd.r, 40, h - 52, 16, "700", C.pine);
  }

  function drawKentonClassicalDomino(ctx, w, h, t, st) {
    var lvl = st.clozeLvl || 0;
    var pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
    var cards = [
      { head: "先点三到", full: "心到、眼到、口到", mask: "□到、□到、□到", tip: "两处谓：前“说”后“叫做”" },
      { head: "推骨牌①", full: "心不在此，眼不看仔细", mask: "心不在此，____仔细", tip: "心是龙头" },
      { head: "推骨牌②", full: "心眼不专，漫浪诵读", mask: "心眼既不专一，却只____诵读", tip: "漫浪 = 随随便便" },
      { head: "易错收尾", full: "决不能记，记亦不能久", mask: "□不能记，□亦不能久", tip: "两点水决 + 双记" }
    ];
    txt(ctx, "《古人谈读书（二）》推骨牌背诵（当前：" + ["全显", "遮关键词", "只留提示"][lvl] + "）", 24, 34, 16.5, "700", C.ink);

    var y = 68;
    for (var i = 0; i < cards.length; i++) {
      var cw = w - 48;
      rr(ctx, 24, y, cw, 62, 12);
      ctx.fillStyle = i === 3 ? C.vermilionSoft : C.paper;
      ctx.fill();
      ctx.strokeStyle = i === 3 ? C.vermilion : (i === 0 ? C.indigo : C.line);
      ctx.lineWidth = i === 3 ? 1.4 + pulse * 0.9 : 1.2;
      ctx.stroke();

      rr(ctx, 36, y + 14, 92, 34, 8);
      ctx.fillStyle = i === 3 ? C.vermilion : C.indigo;
      ctx.fill();
      txt(ctx, cards[i].head, 82, y + 31, 14.5, "700", "#FFFFFF", "center");

      var body = lvl === 0 ? cards[i].full : (lvl === 1 ? cards[i].mask : "（合书口述这一张骨牌）");
      txt(ctx, body, 142, y + 31, 16.5, "700", C.ink);
      y += 72;
    }
    txt(ctx, "朱熹（南宋）：上面完整“喜”配四点底 ｜ 急 = 要紧重要", 24, h - 18, 15, "600", C.sub);
  }

  function drawEddeyFractionBars(ctx, w, h, t, st) {
    var mode = st.barMode || "drink";
    var pulse = 0.5 + 0.5 * Math.sin(t * 2.5);
    if (mode === "rope") {
      var len = st.ropeLen || 2;
      var segs = st.ropeSegs || 5;
      txt(ctx, len + " 米长绳子平均剪成 " + segs + " 段（区分有无单位）", 24, 34, 17, "700", C.ink);

      var rx = 32, rw = w - 64, sw = rw / segs;
      for (var i = 0; i < segs; i++) {
        rr(ctx, rx + i * sw + 2, 86, sw - 4, 58, 8);
        ctx.fillStyle = i === 0 ? C.vermilionSoft : (i < segs - 1 ? C.indigoSoft : C.paper);
        ctx.fill();
        ctx.strokeStyle = i === 0 ? C.vermilion : C.indigo;
        ctx.lineWidth = i === 0 ? 2 + pulse * 0.8 : 1.5;
        ctx.stroke();
        txt(ctx, "第" + (i + 1) + "段", rx + i * sw + sw / 2, 115, 14.5, "700", i === 0 ? C.vermilion : C.indigo, "center");
      }

      // Bracket 4 segments
      rr(ctx, 24, 174, w - 48, 66, 12);
      ctx.fillStyle = C.indigoSoft;
      ctx.fill();
      txt(ctx, "没单位（问占全长几分之几）：其中的 " + (segs - 1) + " 段 = " + (segs - 1) + "/" + segs, 40, 207, 16, "700", C.indigo);

      rr(ctx, 24, 254, w - 48, 72, 12);
      ctx.fillStyle = C.pineSoft;
      ctx.fill();
      txt(ctx, "带单位（问每段长多少米）：总长 " + len + " ÷ " + segs + " = " + len + "/" + segs + " 米", 40, 282, 16.5, "700", C.pine);
      txt(ctx, "就算前面说了“其中 " + (segs - 1) + " 段”，每段长依然是 " + len + "/" + segs + " 米", 40, 308, 15, "600", C.ink);
      return;
    }

    // Yogurt inverse comparison dual bar
    var denomA = st.denomA || 5;
    var denomB = denomA + 1;
    var fracA = 2 / denomA;
    var fracB = 2 / denomB;
    txt(ctx, "同样一瓶酸奶：喝得越多，剩下的反而越少", 24, 34, 17, "700", C.ink);

    var bx = 110, bw = w - 144;
    // Bar A
    txt(ctx, "小胖", 28, 108, 17, "700", C.ink);
    rr(ctx, bx, 80, bw, 54, 10);
    ctx.fillStyle = C.pineSoft;
    ctx.fill();
    rr(ctx, bx, 80, bw * fracA, 54, 10);
    ctx.fillStyle = C.vermilion;
    ctx.fill();
    txt(ctx, "喝了 2/" + denomA, bx + 12, 107, 15.5, "700", "#FFFFFF");
    txt(ctx, "剩 " + (denomA - 2) + "/" + denomA, bx + bw - 12, 107, 15.5, "700", C.pine, "right");

    // Bar B
    txt(ctx, "小巧", 28, 198, 17, "700", C.ink);
    rr(ctx, bx, 170, bw, 54, 10);
    ctx.fillStyle = C.pineSoft;
    ctx.fill();
    ctx.strokeStyle = C.pine;
    ctx.lineWidth = 1.6 + pulse;
    ctx.stroke();
    rr(ctx, bx, 170, bw * fracB, 54, 10);
    ctx.fillStyle = C.indigo;
    ctx.fill();
    txt(ctx, "喝了 2/" + denomB, bx + 12, 197, 15.5, "700", "#FFFFFF");
    txt(ctx, "剩 " + (denomB - 2) + "/" + denomB + " ✓", bx + bw - 12, 197, 15.5, "700", C.pine, "right");

    rr(ctx, 24, 258, w - 48, 72, 12);
    ctx.fillStyle = C.paper;
    ctx.fill();
    txt(ctx, "比大小：2/" + denomA + " > 2/" + denomB + "（小胖喝得多）", 40, 284, 16, "700", C.vermilion);
    txt(ctx, "反问谁剩得多 → 选小巧！求剩余必写“剩 = 总 − 用”", 40, 312, 15.5, "700", C.pine);
  }

  function drawEddeyAngleDetective(ctx, w, h, t, st) {
    var mode = st.angMode || "lines";
    var pulse = 0.5 + 0.5 * Math.sin(t * 2.5);
    if (mode === "circle") {
      var rectLen = st.rectLen || 15;
      var r = rectLen / 3;
      txt(ctx, "1 个整圆 + 1 个半圆并排放入长方形（共 3 条半径）", 24, 34, 16.5, "700", C.ink);
      var rw = Math.min(w - 80, 360), rh = rw * 2 / 3;
      var ox = (w - rw) / 2, oy = 74;
      rr(ctx, ox, oy, rw, rh, 4);
      ctx.fillStyle = C.paper;
      ctx.fill();
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Full circle (diameter 2r = 2/3 rw)
      var rad = rw / 3;
      ctx.beginPath();
      ctx.arc(ox + rad, oy + rad, rad - 1, 0, Math.PI * 2);
      ctx.fillStyle = C.indigoSoft;
      ctx.fill();
      ctx.strokeStyle = C.indigo;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Semicircle (radius r = 1/3 rw)
      ctx.beginPath();
      ctx.arc(ox + 2 * rad, oy + rad, rad - 1, -Math.PI / 2, Math.PI / 2);
      ctx.closePath();
      ctx.fillStyle = C.vermilionSoft;
      ctx.fill();
      ctx.strokeStyle = C.vermilion;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Width highlight
      ctx.strokeStyle = C.pine;
      ctx.lineWidth = 3.5 + pulse;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ox, oy + rh);
      ctx.stroke();
      txt(ctx, "宽=2r=" + (r * 2), ox - 8, oy + rh / 2, 15, "700", C.pine, "right");
      txt(ctx, "长 = 2r + 1r = 3r = " + rectLen + " cm", ox + rw / 2, oy + rh + 22, 15.5, "700", C.ink, "center");
      txt(ctx, "半径 r = " + r + "，宽 = 直径 2r = " + (r * 2) + " 厘米", w / 2, h - 22, 16, "700", C.pine, "center");
      return;
    }

    var a1 = st.angle1 || 45;
    var a2 = 180 - a1;
    var a3 = a1;
    var a4 = 180 - 90 - a3;
    var step = st.angleStep || 0;
    txt(ctx, "相交直线与直角组合：遮半边找平角 180°", 24, 34, 17, "700", C.ink);

    var cx = w / 2, cy = 182, len = 128;
    // Mask half visually when step chosen
    if (step === 2) {
      ctx.fillStyle = "rgba(28,37,46,0.09)";
      ctx.fillRect(cx - len - 24, cy, len * 2 + 48, 128);
    }
    if (step === 3) {
      ctx.fillStyle = "rgba(28,37,46,0.09)";
      ctx.fillRect(cx - len - 24, cy - 118, len * 2 + 48, 118);
    }

    // Horizontal straight line
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - len, cy);
    ctx.lineTo(cx + len, cy);
    ctx.stroke();

    // Slanted line
    var rad1 = a1 * Math.PI / 180;
    ctx.strokeStyle = C.indigo;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - Math.cos(rad1) * len, cy + Math.sin(rad1) * len);
    ctx.lineTo(cx + Math.cos(rad1) * len, cy - Math.sin(rad1) * len);
    ctx.stroke();

    // Vertical downward right-angle ray
    ctx.strokeStyle = C.vermilion;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx, cy + 106);
    ctx.stroke();

    // Right-angle square marker (angle 5)
    ctx.strokeStyle = C.vermilion;
    ctx.lineWidth = 2.2;
    ctx.strokeRect(cx, cy, 18, 18);

    // Highlight arc for angle 2 or 4
    ctx.beginPath();
    ctx.arc(cx, cy, 38 + pulse * 4, Math.PI, Math.PI * 2 - rad1);
    ctx.strokeStyle = C.pine;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    txt(ctx, "∠1=" + a1 + "°", cx + 76, cy - 32, 16, "700", C.indigo);
    txt(ctx, "∠2=" + a2 + "°", cx - 22, cy - 60, 16, "700", C.pine, "center");
    txt(ctx, "∠3=" + a3 + "°", cx - 76, cy + 28, 16, "700", C.indigo, "right");
    txt(ctx, "∠4=" + a4 + "°", cx - 18, cy + 68, 16, "700", C.pine, "right");
    txt(ctx, "∠5=90°", cx + 52, cy + 44, 16, "700", C.vermilion);

    rr(ctx, 24, h - 56, w - 48, 40, 10);
    ctx.fillStyle = C.pineSoft;
    ctx.fill();
    txt(ctx, "先标 ∠5=90° → ∠2=180°−" + a1 + "°=" + a2 + "° → ∠4=90°−" + a1 + "°=" + a4 + "°", w / 2, h - 36, 15, "700", C.pine, "center");
  }

  function drawEddeyCalcGrader(ctx, w, h, t, st) {
    var mode = st.calcMode || "steps";
    var pulse = 0.5 + 0.5 * Math.sin(t * 2.4);
    if (mode === "digits") {
      txt(ctx, "十位数四舍五入到亿位是 73 亿：四位一分级", 24, 34, 17, "700", C.ink);
      var rows = [
        { label: "最大（四舍）", groups: ["73", "4999", "9999"], note: "千万位填 4，后 7 位全填 9", col: C.indigo, soft: C.indigoSoft },
        { label: "最小（五入）", groups: ["72", "5000", "0000"], note: "千万位填 5，后 7 位全填 0", col: C.pine, soft: C.pineSoft }
      ];
      rows.forEach(function (rw, ri) {
        var y = 78 + ri * 124;
        txt(ctx, rw.label, 28, y, 16, "700", rw.col);
        var gx = 28;
        var gNames = ["亿级", "万级", "个级"];
        var gW = [82, 126, 126];
        rw.groups.forEach(function (g, gi) {
          rr(ctx, gx, y + 18, gW[gi], 52, 10);
          ctx.fillStyle = rw.soft;
          ctx.fill();
          ctx.strokeStyle = gi === 1 ? rw.col : C.line;
          ctx.lineWidth = gi === 1 ? 1.8 + pulse * 0.8 : 1.2;
          ctx.stroke();
          txt(ctx, g, gx + gW[gi] / 2, y + 44, 22, "700", rw.col, "center");
          txt(ctx, gNames[gi], gx + gW[gi] / 2, y + 84, 14.5, "600", C.sub, "center");
          gx += gW[gi] + 10;
        });
        txt(ctx, rw.note, 28, y + 108, 15, "600", C.ink);
      });
      return;
    }

    // Step-by-step equation audit
    txt(ctx, "递等式改错：从出错那一行往下每一行全重算", 24, 34, 17, "700", C.ink);
    var lines = [
      { left: "原题", expr: "400 − 400 ÷ 25 × 4", ok: true },
      { left: "易错行", expr: "400 − 12 × 4（错：400÷25≠12）", ok: false },
      { left: "正确第1步", expr: "400 − 16 × 4（记：400÷25=16）", ok: true },
      { left: "正确第2步", expr: "400 − 64 = 336", ok: true }
    ];
    lines.forEach(function (ln, i) {
      var y = 68 + i * 62;
      rr(ctx, 24, y, w - 48, 50, 10);
      ctx.fillStyle = ln.ok ? (i === 3 ? C.pineSoft : C.paper) : C.vermilionSoft;
      ctx.fill();
      ctx.strokeStyle = ln.ok ? (i === 3 ? C.pine : C.line) : C.vermilion;
      ctx.lineWidth = !ln.ok ? 1.5 + pulse * 0.9 : 1.2;
      ctx.stroke();
      txt(ctx, ln.left, 40, y + 25, 15, "700", ln.ok ? C.indigo : C.vermilion);
      txt(ctx, ln.expr, 136, y + 25, 16, "700", ln.ok ? C.ink : C.vermilion);
    });
    txt(ctx, "逆推列式：(100 − 28) ÷ 9 + 26 = 8 + 26 = 34（估：不可能上百）", 24, h - 22, 15, "700", C.pine);
  }

  function drawEddeyClockRetell(ctx, w, h, t, st) {
    var mode = st.crMode || "clock";
    var pulse = 0.5 + 0.5 * Math.sin(t * 2.5);
    if (mode === "retell") {
      txt(ctx, "无冒号引号转述：脱掉口语外壳，把“我们”换第三人称", 24, 34, 16.5, "700", C.ink);
      rr(ctx, 24, 68, w - 48, 92, 12);
      ctx.fillStyle = C.vermilionSoft;
      ctx.fill();
      ctx.strokeStyle = C.vermilion;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      txt(ctx, "原话（不能原样照抄）：", 40, 94, 15, "700", C.vermilion);
      txt(ctx, "功多艺熟，业精于勤嘛，什么老师、学生的，", 40, 122, 15.5, "600", C.ink);
      txt(ctx, "我们互相学习好了……", 40, 146, 15.5, "600", C.ink);

      txt(ctx, "↓  删“嘛”、删反问、“我们”→“老师和学生”", w / 2, 184, 15.5, "700", C.indigo, "center");

      rr(ctx, 24, 206, w - 48, 102, 12);
      ctx.fillStyle = C.pineSoft;
      ctx.fill();
      ctx.strokeStyle = C.pine;
      ctx.lineWidth = 1.6 + pulse * 0.8;
      ctx.stroke();
      txt(ctx, "规范转述（他告诉大家……）：", 40, 232, 15, "700", C.pine);
      txt(ctx, "功多艺熟，业精于勤，老师和学生互相学习，", 40, 260, 16, "700", C.ink);
      txt(ctx, "枪法愈准，才能更好地消灭敌人。", 40, 286, 16, "700", C.ink);
      return;
    }

    var mins = st.clockMin != null ? st.clockMin : 50;
    var scale = mins / 5;
    txt(ctx, "分钟 ÷ 5 = 分针指的刻度数字", 24, 34, 17, "700", C.ink);

    // Draw clock face
    var cx = 135, cy = 190, r = 104;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = C.paper;
    ctx.fill();
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    for (var n = 1; n <= 12; n++) {
      var ang = (n * 30 - 90) * Math.PI / 180;
      var nx = cx + Math.cos(ang) * (r - 22);
      var ny = cy + Math.sin(ang) * (r - 22);
      var hit = n === scale;
      if (hit) {
        ctx.beginPath();
        ctx.arc(nx, ny, 16 + pulse * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = C.vermilionSoft;
        ctx.fill();
      }
      txt(ctx, String(n), nx, ny, hit ? 17 : 15, "700", hit ? C.vermilion : C.ink, "center");
    }

    // Minute hand
    var mang = (mins * 6 - 90) * Math.PI / 180;
    ctx.strokeStyle = C.vermilion;
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(mang) * (r - 36), cy + Math.sin(mang) * (r - 36));
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fillStyle = C.ink;
    ctx.fill();

    // Right-side formula & midnight bridge
    var rx = 266;
    if (rx + 180 <= w) {
      rr(ctx, rx, 86, w - rx - 22, 92, 12);
      ctx.fillStyle = C.indigoSoft;
      ctx.fill();
      txt(ctx, mins + " ÷ 5 = " + scale, rx + 16, 118, 22, "700", C.indigo);
      txt(ctx, "分针指着刻度 " + scale, rx + 16, 152, 15.5, "600", C.ink);

      rr(ctx, rx, 198, w - rx - 22, 102, 12);
      ctx.fillStyle = C.pineSoft;
      ctx.fill();
      txt(ctx, "跨午夜切两段算时长", rx + 16, 226, 15.5, "700", C.pine);
      txt(ctx, "晚 9 点 → 12 点：3 小时", rx + 16, 256, 15, "600", C.ink);
      txt(ctx, "12 点 → 早 8 点：8 小时 = 11h", rx + 16, 282, 15, "700", C.pine);
    } else {
      txt(ctx, mins + " ÷ 5 = 刻度 " + scale + " ｜ 晚9→早8 = 3+8 = 11h", w / 2, h - 22, 15, "700", C.pine, "center");
    }
  }

  var RENDERERS = {
    "kenton-divisibility": drawKentonDivisibility,
    "kenton-english-xray": drawKentonEnglishXray,
    "kenton-decimal-area": drawKentonDecimalArea,
    "kenton-classical-domino": drawKentonClassicalDomino,
    "eddey-fraction-bars": drawEddeyFractionBars,
    "eddey-angle-detective": drawEddeyAngleDetective,
    "eddey-calc-grader": drawEddeyCalcGrader,
    "eddey-clock-retell": drawEddeyClockRetell
  };

  var activeRaf = 0;
  var observer = null;
  var isVisible = true;
  var curCanvas = null;
  var curMode = "";
  var curState = {};

  function resizeAndDraw(ts) {
    if (!curCanvas || !curCanvas.isConnected) return;
    var rect = curCanvas.parentElement ? curCanvas.parentElement.getBoundingClientRect() : curCanvas.getBoundingClientRect();
    var cssW = Math.max(260, Math.round(rect.width));
    var cssH = Math.max(260, Math.round(rect.height));
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (curCanvas.width !== Math.round(cssW * dpr) || curCanvas.height !== Math.round(cssH * dpr)) {
      curCanvas.width = Math.round(cssW * dpr);
      curCanvas.height = Math.round(cssH * dpr);
    }
    var ctx = curCanvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, cssW, cssH);
    var fn = RENDERERS[curMode];
    if (fn) fn(ctx, cssW, cssH, (ts || 0) / 1000, curState);
  }

  function loop(ts) {
    if (!isVisible || document.hidden || !curCanvas || !curCanvas.isConnected) {
      activeRaf = 0;
      return;
    }
    resizeAndDraw(ts);
    activeRaf = window.requestAnimationFrame(loop);
  }

  function startLoop() {
    if (!activeRaf && curCanvas && isVisible && !document.hidden) {
      activeRaf = window.requestAnimationFrame(loop);
    }
  }

  window.SprintStages = {
    mount: function (canvas, mode, stateObj) {
      if (activeRaf) {
        window.cancelAnimationFrame(activeRaf);
        activeRaf = 0;
      }
      if (observer) {
        observer.disconnect();
        observer = null;
      }
      curCanvas = canvas;
      curMode = mode;
      curState = stateObj || {};
      isVisible = true;
      resizeAndDraw(performance.now());
      if (window.IntersectionObserver && canvas) {
        observer = new IntersectionObserver(function (entries) {
          isVisible = entries.some(function (e) { return e.isIntersecting; });
          if (isVisible) startLoop();
        }, { threshold: 0.05 });
        observer.observe(canvas);
      }
      startLoop();
    },
    update: function (stateObj) {
      curState = stateObj || {};
      resizeAndDraw(performance.now());
      startLoop();
    },
    stop: function () {
      if (activeRaf) {
        window.cancelAnimationFrame(activeRaf);
        activeRaf = 0;
      }
      if (observer) {
        observer.disconnect();
        observer = null;
      }
    }
  };

  document.addEventListener("visibilitychange", function () {
    if (document.hidden && activeRaf) {
      window.cancelAnimationFrame(activeRaf);
      activeRaf = 0;
    } else if (!document.hidden) {
      startLoop();
    }
  });
})();
