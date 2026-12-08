/* 英数错题每日复习课 · 15 个可交互 SVG 算理与语法图解
   覆盖哥哥 Kenton (km1..km4, ke1..ke3) 与弟弟 Eddey (em1..em5, ee1..ee3)
   按需重绘（零后台空转循环）、零金色、自适应 viewBox="0 0 640 ..."、触控控件 >=44px */
(function () {
  "use strict";

  var STYLE_ID = "core-clinic-diagrams-style";

  function ensureStyle() {
    if (typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
    var st = document.createElement("style");
    st.id = STYLE_ID;
    st.textContent = [
      ".dg-wrap{display:grid;gap:12px;max-width:100%;}",
      ".dg-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;}",
      ".dg-title{font-size:16px;font-weight:800;color:var(--ink,#23211E);line-height:1.4;}",
      ".dg-tag{font-size:14px;font-weight:700;padding:3px 10px;border-radius:999px;background:var(--me-soft,#EAF2F1);color:var(--me-d,#2B5B61);}",
      ".dg-bar{display:flex;flex-wrap:wrap;gap:8px;}",
      ".dg-btn{min-height:44px;padding:8px 13px;border-radius:12px;border:1.5px solid var(--line2,#D6CCBD);background:var(--paper,#FFFDF9);color:var(--ink,#23211E);font-size:15px;font-weight:700;line-height:1.3;text-align:left;transition:background .15s,border-color .15s;}",
      ".dg-btn.active{background:var(--me,#3F7D84);border-color:var(--me-d,#2B5B61);color:#FFF;}",
      ".dg-btn.bad.active{background:var(--seal,#BF4A30);border-color:var(--seal-d,#8F331E);color:#FFF;}",
      ".dg-btn.ok.active{background:var(--good,#2A7D53);border-color:#1B5738;color:#FFF;}",
      ".dg-slider{display:flex;flex-wrap:wrap;align-items:center;gap:12px;padding:10px 14px;border-radius:12px;background:var(--paper,#FFFDF9);border:1px solid var(--line,#E8E0D4);font-size:15px;font-weight:700;}",
      ".dg-slider input[type=range]{flex:1 1 160px;min-height:36px;accent-color:var(--me,#3F7D84);cursor:pointer;}",
      ".dg-stage{border-radius:14px;background:#FFFDF9;border:1px solid var(--line,#E8E0D4);padding:8px;overflow:hidden;}",
      ".dg-stage svg{width:100%;height:auto;display:block;font-family:'Inter','PingFang SC','Microsoft YaHei',sans-serif;}",
      ".dg-note{padding:12px 15px;border-radius:13px;background:var(--paper,#FFFDF9);border-left:5px solid var(--me,#3F7D84);font-size:16px;line-height:1.65;color:var(--ink,#23211E);}",
      ".dg-note.bad{background:var(--seal-soft,#F9EAE4);border-left-color:var(--seal,#BF4A30);color:var(--seal-d,#8F331E);}",
      ".dg-note.ok{background:var(--good-soft,#E3F3EA);border-left-color:var(--good,#2A7D53);color:#1B5738;}"
    ].join("\n");
    document.head.appendChild(st);
  }

  var C = {
    paper: "#FFFDF9",
    warm: "#F5F0E7",
    ink: "#23211E",
    ink2: "#4E4942",
    line: "#D6CCBD",
    teal: "#3F7D84",
    tealD: "#2B5B61",
    tealS: "#EAF2F1",
    terra: "#B4674A",
    terraD: "#884830",
    terraS: "#F6E9E2",
    seal: "#BF4A30",
    sealD: "#8F331E",
    sealS: "#F9EAE4",
    good: "#2A7D53",
    goodD: "#1B5738",
    goodS: "#E3F3EA"
  };

  function svgWrap(h, inner) {
    return '<svg viewBox="0 0 640 ' + h + '" style="width:100%;height:auto;display:block" role="img" aria-label="互动教学图解">' + inner + "</svg>";
  }

  /* ===================== 哥哥 Kenton · 7 个互动图解 ===================== */

  function renderKm1(el) {
    var st = { tab: "bc", step: 3 };
    function draw() {
      var svg = "";
      var note = "";
      var tone = "ok";
      if (st.tab === "bc") {
        var ext = st.step >= 1 && st.step !== 99;
        var drop = st.step >= 2 && st.step !== 99;
        var mark = st.step >= 3 && st.step !== 99;
        var wrong = st.step === 99;
        svg = svgWrap(300, [
          '<rect x="8" y="8" width="624" height="284" rx="16" fill="' + C.warm + '"/>',
          '<text x="26" y="42" font-size="24" font-weight="800" fill="' + C.ink + '">钝角 △ABC · 画短边 BC 上的高</text>',
          '<polygon points="110,72 260,232 540,232" fill="' + C.tealS + '" stroke="' + C.tealD + '" stroke-width="4" stroke-linejoin="round"/>',
          '<line x1="260" y1="232" x2="540" y2="232" stroke="' + C.teal + '" stroke-width="7"/>',
          '<text x="370" y="268" font-size="24" font-weight="800" fill="' + C.tealD + '">选定底边 BC</text>',
          '<path d="M 236,206 A 36,36 0 0,1 296,232" fill="none" stroke="' + C.seal + '" stroke-width="3"/>',
          '<text x="268" y="205" font-size="22" font-weight="700" fill="' + C.seal + '">钝角</text>',
          ext ? '<line x1="82" y1="232" x2="260" y2="232" stroke="' + C.seal + '" stroke-width="4" stroke-dasharray="10,8"/>' : "",
          ext ? '<text x="118" y="268" font-size="22" font-weight="700" fill="' + C.sealD + '">① 虚线延长底边</text>' : "",
          drop ? '<line x1="110" y1="72" x2="110" y2="232" stroke="' + C.good + '" stroke-width="5"/>' : "",
          mark ? '<polyline points="110,210 132,210 132,232" fill="none" stroke="' + C.good + '" stroke-width="3.5"/>' : "",
          mark ? '<circle cx="110" cy="72" r="7" fill="' + C.good + '"/><circle cx="110" cy="232" r="7" fill="' + C.seal + '"/>' : "",
          mark ? '<text x="124" y="156" font-size="23" font-weight="800" fill="' + C.goodD + '">高 AH（在三角形外）</text>' : "",
          mark ? '<text x="86" y="54" font-size="23" font-weight="800" fill="' + C.goodD + '">顶点 A</text>' : '<text x="95" y="56" font-size="24" font-weight="800" fill="' + C.ink + '">A</text>',
          mark ? '<text x="68" y="238" font-size="22" font-weight="800" fill="' + C.sealD + '">垂足H</text>' : "",
          wrong ? '<line x1="110" y1="72" x2="315" y2="232" stroke="' + C.seal + '" stroke-width="5" stroke-dasharray="7,6"/>' : "",
          wrong ? '<text x="235" y="142" font-size="23" font-weight="800" fill="' + C.sealD + '">❌ 往三角形内斜连不是直角！</text>' : "",
          '<text x="252" y="262" font-size="23" font-weight="800" fill="' + C.ink + '">B</text>',
          '<text x="548" y="238" font-size="23" font-weight="800" fill="' + C.ink + '">C</text>'
        ].join(""));
        if (wrong) {
          tone = "bad";
          note = "常见错画：没延长底边就往三角形内部斜着连线，夹角不是直角！钝角旁边的两条短边，它们的高落在三角形外部。";
        } else if (st.step === 1) {
          note = "第 1 步：找到钝角 B 旁边的短边 BC，先用直尺把底边 BC 向钝角外侧画【虚线延长线】。";
        } else if (st.step === 2) {
          note = "第 2 步：三角尺一条直角边贴紧延长线，另一条直角边移到对面【顶点 A】，向延长线作垂线。";
        } else {
          note = "第 3 步：标上直角符号！记住课本定义：高是【顶点 A】到【垂足 H】的线段（不能填“顶点到对边”）。";
        }
      } else if (st.tab === "ab") {
        svg = svgWrap(300, [
          '<rect x="8" y="8" width="624" height="284" rx="16" fill="' + C.warm + '"/>',
          '<text x="26" y="42" font-size="24" font-weight="800" fill="' + C.ink + '">钝角三角形的三条高：2 条在外部 + 1 条在内部</text>',
          '<rect x="24" y="58" width="286" height="218" rx="12" fill="#FFFDF9" stroke="' + C.line + '"/>',
          '<text x="38" y="90" font-size="21" font-weight="800" fill="' + C.sealD + '">短边 AB → 高在三角形外</text>',
          '<polygon points="90,115 150,215 275,215" fill="' + C.tealS + '" stroke="' + C.tealD + '" stroke-width="3.5"/>',
          '<line x1="150" y1="215" x2="186" y2="275" stroke="' + C.seal + '" stroke-width="3.5" stroke-dasharray="8,6"/>',
          '<line x1="275" y1="215" x2="177" y2="260" stroke="' + C.good + '" stroke-width="4.5"/>',
          '<circle cx="177" cy="260" r="5.5" fill="' + C.seal + '"/>',
          '<text x="190" y="256" font-size="20" font-weight="800" fill="' + C.goodD + '">垂足在外部</text>',
          '<rect x="330" y="58" width="286" height="218" rx="12" fill="#FFFDF9" stroke="' + C.line + '"/>',
          '<text x="344" y="90" font-size="21" font-weight="800" fill="' + C.tealD + '">最长边 AC → 高在三角形内</text>',
          '<polygon points="365,115 430,225 585,225" fill="' + C.tealS + '" stroke="' + C.tealD + '" stroke-width="3.5"/>',
          '<line x1="430" y1="225" x2="458" y2="162" stroke="' + C.good + '" stroke-width="4.5"/>',
          '<circle cx="458" cy="162" r="5.5" fill="' + C.good + '"/>',
          '<text x="466" y="198" font-size="20" font-weight="800" fill="' + C.goodD + '">长边高在内部</text>'
        ].join(""));
        note = "钝角三角形一共有 3 条高：夹钝角的【两条短边】高都在三角形外部（要先画虚线延长底边），钝角对面的【最长边】高在三角形内部。";
      } else {
        var twoPairs = st.step === 20;
        svg = svgWrap(290, [
          '<rect x="8" y="8" width="624" height="274" rx="16" fill="' + C.warm + '"/>',
          '<text x="26" y="44" font-size="23" font-weight="800" fill="' + C.ink + '">概念对比：为什么梯形不能写“至少有一组平行”？</text>',
          twoPairs
            ? '<polygon points="180,82 490,82 430,230 120,230" fill="' + C.sealS + '" stroke="' + C.seal + '" stroke-width="4.5"/>'
            : '<polygon points="210,82 430,82 510,230 130,230" fill="' + C.goodS + '" stroke="' + C.good + '" stroke-width="4.5"/>',
          '<text x="275" y="72" font-size="22" font-weight="800" fill="' + C.tealD + '">上底 ∥ 下底（第1组对边平行）</text>',
          twoPairs
            ? '<text x="148" y="164" font-size="24" font-weight="800" fill="' + C.sealD + '">左右也平行（2组）→ 这是平行四边形！</text>'
            : '<text x="172" y="164" font-size="24" font-weight="800" fill="' + C.goodD + '">两腰不平行（只有1组）→ 这才是梯形 ✓</text>',
          '<text x="115" y="266" font-size="23" font-weight="800" fill="' + (twoPairs ? C.sealD : C.goodD) + '">' +
            (twoPairs ? '❌ 写“至少有一组”会把平行四边形也算成梯形！' : '✓ 课本定义：只有一组对边平行的四边形叫做梯形') + "</text>"
        ].join(""));
        tone = twoPairs ? "bad" : "ok";
        note = twoPairs
          ? "如果写“至少有一组平行”，那有两组对边平行的【平行四边形】也包含进去了，所以不能填“至少有一组”。"
          : "课本准确表述：【只有】一组【对边】平行的四边形叫做梯形——“只有”和“对边”都要写准确。";
      }

      el.innerHTML = [
        '<div class="dg-wrap">',
        '  <div class="dg-head"><span class="dg-title">互动图解 · 钝角三角形外画高与图形定义</span><span class="dg-tag">点按钮切换查看</span></div>',
        '  <div class="dg-bar">',
        '    <button type="button" class="dg-btn ' + (st.tab === "bc" ? "active" : "") + '" data-tab="bc">短边向三角形外画高</button>',
        '    <button type="button" class="dg-btn ' + (st.tab === "ab" ? "active" : "") + '" data-tab="ab">三条高位置对比</button>',
        '    <button type="button" class="dg-btn ' + (st.tab === "trap" ? "active" : "") + '" data-tab="trap">梯形“只有一组”辨析</button>',
        "  </div>",
        st.tab === "bc"
          ? [
              '  <div class="dg-bar">',
              '    <button type="button" class="dg-btn ' + (st.step === 1 ? "active" : "") + '" data-step="1">① 画虚线延长</button>',
              '    <button type="button" class="dg-btn ' + (st.step === 2 ? "active" : "") + '" data-step="2">② 过顶点作垂线</button>',
              '    <button type="button" class="dg-btn ok ' + (st.step === 3 ? "active" : "") + '" data-step="3">③ 标顶点与垂足 ✓</button>',
              '    <button type="button" class="dg-btn bad ' + (st.step === 99 ? "active" : "") + '" data-step="99">❌ 看常见错画法</button>',
              "  </div>"
            ].join("")
          : st.tab === "trap"
          ? [
              '  <div class="dg-bar">',
              '    <button type="button" class="dg-btn ok ' + (st.step !== 20 ? "active" : "") + '" data-step="10">✓ 只有1组对边平行（梯形）</button>',
              '    <button type="button" class="dg-btn bad ' + (st.step === 20 ? "active" : "") + '" data-step="20">❌ 若2组平行（平行四边形）</button>',
              "  </div>"
            ].join("")
          : "",
        '  <div class="dg-stage">' + svg + "</div>",
        '  <div class="dg-note ' + tone + '">' + note + "</div>",
        "</div>"
      ].join("");

      el.querySelectorAll("[data-tab]").forEach(function (b) {
        b.addEventListener("click", function () {
          st.tab = b.getAttribute("data-tab");
          st.step = st.tab === "bc" ? 3 : 10;
          draw();
        });
      });
      el.querySelectorAll("[data-step]").forEach(function (b) {
        b.addEventListener("click", function () {
          st.step = Number(b.getAttribute("data-step"));
          draw();
        });
      });
    }
    draw();
  }

  function renderKm2(el) {
    var st = { tab: "scale", k: 3, wrongMult: false };
    function draw() {
      var svg = "";
      var note = "";
      var tone = "ok";
      if (st.tab === "scale") {
        var k = st.k;
        var uw = 54;
        var uh = 38;
        var ox = 270;
        var oy = 236;
        var gridLines = [];
        for (var i = 1; i < k; i++) {
          gridLines.push('<line x1="' + (ox + i * uw) + '" y1="' + oy + '" x2="' + (ox + i * uw) + '" y2="' + (oy - (k - i) * uh) + '" stroke="' + C.tealD + '" stroke-width="2.5"/>');
          gridLines.push('<line x1="' + ox + '" y1="' + (oy - i * uh) + '" x2="' + (ox + (k - i) * uw) + '" y2="' + (oy - i * uh) + '" stroke="' + C.tealD + '" stroke-width="2.5"/>');
          gridLines.push('<line x1="' + ox + '" y1="' + (oy - i * uh) + '" x2="' + (ox + i * uw) + '" y2="' + oy + '" stroke="' + C.teal + '" stroke-width="2.2" stroke-dasharray="5,4"/>');
        }
        svg = svgWrap(295, [
          '<rect x="8" y="8" width="624" height="279" rx="16" fill="' + C.warm + '"/>',
          '<text x="26" y="44" font-size="24" font-weight="800" fill="' + C.ink + '">底和高同时扩大 ' + k + ' 倍 → 里面能摆下 ' + k + "×" + k + " = " + (k * k) + ' 个原三角形！</text>',
          '<polygon points="56,236 110,236 56,198" fill="' + C.goodS + '" stroke="' + C.good + '" stroke-width="3.5"/>',
          '<text x="44" y="266" font-size="22" font-weight="800" fill="' + C.goodD + '">原图 1 份</text>',
          '<text x="165" y="218" font-size="28" font-weight="800" fill="' + C.tealD + '">⇒</text>',
          '<polygon points="' + ox + "," + oy + " " + (ox + k * uw) + "," + oy + " " + ox + "," + (oy - k * uh) + '" fill="' + C.tealS + '" stroke="' + C.tealD + '" stroke-width="4"/>',
          gridLines.join(""),
          '<text x="' + ox + '" y="268" font-size="23" font-weight="800" fill="' + C.tealD + '">底 ×' + k + '，高 ×' + k + "</text>",
          '<rect x="492" y="92" width="124" height="110" rx="14" fill="#FFFDF9" stroke="' + C.seal + '" stroke-width="3"/>',
          '<text x="554" y="132" text-anchor="middle" font-size="22" font-weight="700" fill="' + C.ink2 + '">面积扩大</text>',
          '<text x="554" y="182" text-anchor="middle" font-size="38" font-weight="900" fill="' + C.seal + '">' + (k * k) + "倍</text>"
        ].join(""));
        note = "拖动滑杆数一数：底扩大到原来的 " + k + " 倍、高也扩大到原来的 " + k + " 倍，大三角形里面一共包含 " + k + " × " + k + " = 【" + (k * k) + " 个】原来的小三角形（不是 " + k + " 倍）。";
      } else {
        svg = svgWrap(290, [
          '<rect x="8" y="8" width="624" height="274" rx="16" fill="' + C.warm + '"/>',
          '<text x="26" y="44" font-size="23" font-weight="800" fill="' + C.ink + '">两个三角形面积相等：底₁×高₁ = 底₂×高₂（两边 ÷2 已抵消）</text>',
          '<polygon points="56,216 182,216 119,86" fill="' + C.tealS + '" stroke="' + C.tealD + '" stroke-width="3.5"/>',
          '<line x1="119" y1="86" x2="119" y2="216" stroke="' + C.teal + '" stroke-width="3" stroke-dasharray="6,4"/>',
          '<text x="68" y="246" font-size="22" font-weight="800" fill="' + C.ink + '">底 4.2 · 高 6</text>',
          '<text x="225" y="164" font-size="32" font-weight="900" fill="' + C.good + '">=</text>',
          '<polygon points="274,216 526,216 400,151" fill="' + (st.wrongMult ? C.sealS : C.goodS) + '" stroke="' + (st.wrongMult ? C.seal : C.good) + '" stroke-width="3.5"/>',
          '<line x1="400" y1="151" x2="400" y2="216" stroke="' + (st.wrongMult ? C.seal : C.good) + '" stroke-width="3.5"/>',
          '<text x="305" y="246" font-size="22" font-weight="800" fill="' + (st.wrongMult ? C.sealD : C.goodD) + '">' +
            (st.wrongMult ? "❌ 误把 4.2×6 再乘2=50.4 → 高6dm" : "✓ 底扩大2倍(8.4)，高除以2 → 高 3 dm") + "</text>"
        ].join(""));
        tone = st.wrongMult ? "bad" : "ok";
        note = st.wrongMult
          ? "原卷错法回顾：4.2×6 = 25.2 已经是“底₁×高₁”（即 2 倍面积）了，如果再乘 2 变成 50.4 就多乘了一倍，算出来高还是 6 dm（底变长了，高不可能不变）。"
          : "解题要点：两个三角形面积相等时，直接用【底₁×高₁ = 底₂×高₂】（4.2×6 ÷ 8.4 = 3 dm），不用多乘 2；或者看底从 4.2 到 8.4 扩大到 2 倍，高就是 6÷2 = 3 dm。";
      }

      el.innerHTML = [
        '<div class="dg-wrap">',
        '  <div class="dg-head"><span class="dg-title">互动图解 · 底高同时扩大与等面积三角形求高</span><span class="dg-tag">滑杆 + 对比</span></div>',
        '  <div class="dg-bar">',
        '    <button type="button" class="dg-btn ' + (st.tab === "scale" ? "active" : "") + '" data-tab="scale">① 底和高同时扩大的面积变化</button>',
        '    <button type="button" class="dg-btn ' + (st.tab === "eq" ? "active" : "") + '" data-tab="eq">② 两个三角形面积相等求高</button>',
        "  </div>",
        st.tab === "scale"
          ? [
              '  <div class="dg-slider">',
              '    <span>拖动扩大倍数 k = ' + st.k + " 倍：</span>",
              '    <input type="range" min="1" max="4" step="1" value="' + st.k + '" aria-label="底和高同时扩大的倍数">',
              '    <span>面积扩大 = ' + (st.k * st.k) + " 倍</span>",
              "  </div>"
            ].join("")
          : [
              '  <div class="dg-bar">',
              '    <button type="button" class="dg-btn ok ' + (!st.wrongMult ? "active" : "") + '" data-m="ok">✓ 正确求高（高=3dm）</button>',
              '    <button type="button" class="dg-btn bad ' + (st.wrongMult ? "active" : "") + '" data-m="bad">❌ 看多乘 2 的错法</button>',
              "  </div>"
            ].join(""),
        '  <div class="dg-stage">' + svg + "</div>",
        '  <div class="dg-note ' + tone + '">' + note + "</div>",
        "</div>"
      ].join("");

      el.querySelectorAll("[data-tab]").forEach(function (b) {
        b.addEventListener("click", function () {
          st.tab = b.getAttribute("data-tab");
          draw();
        });
      });
      var rng = el.querySelector("input[type=range]");
      if (rng) {
        rng.addEventListener("input", function () {
          st.k = Number(rng.value);
          draw();
        });
      }
      el.querySelectorAll("[data-m]").forEach(function (b) {
        b.addEventListener("click", function () {
          st.wrongMult = b.getAttribute("data-m") === "bad";
          draw();
        });
      });
    }
    draw();
  }

  function renderKm3(el) {
    var st = { tab: "trap", pick: 0, markCm: true };
    function draw() {
      var svg = "";
      var note = "";
      var tone = "ok";
      if (st.tab === "trap") {
        var tris = [
          { name: "全部 3 个同时显示", pts: "", label: "" },
          { name: "① △CEA（等底 AE=EB · 同顶点 C）", pts: "450,82 90,232 320,232", color: C.good },
          { name: "② △DEA（等底 AE=EB · 平行线间同高）", pts: "170,82 90,232 320,232", color: C.teal },
          { name: "③ △DEB（同底 EB · 顶点 D 与 C 等高）", pts: "170,82 320,232 550,232", color: C.seal }
        ];
        var overlay = "";
        if (st.pick === 0) {
          overlay = [
            '<polygon points="450,82 90,232 320,232" fill="rgba(42,125,83,0.22)" stroke="' + C.good + '" stroke-width="3.5"/>',
            '<polygon points="170,82 90,232 320,232" fill="rgba(63,125,132,0.22)" stroke="' + C.tealD + '" stroke-width="3.5" stroke-dasharray="8,5"/>',
            '<polygon points="170,82 320,232 550,232" fill="rgba(191,74,48,0.20)" stroke="' + C.seal + '" stroke-width="3.5"/>'
          ].join("");
        } else {
          var cur = tris[st.pick];
          overlay = '<polygon points="' + cur.pts + '" fill="rgba(42,125,83,0.32)" stroke="' + cur.color + '" stroke-width="5"/>';
        }
        svg = svgWrap(300, [
          '<rect x="8" y="8" width="624" height="284" rx="16" fill="' + C.warm + '"/>',
          '<text x="26" y="42" font-size="22" font-weight="800" fill="' + C.ink + '">E 是下底 AB 中点（AE=EB）· 找与阴影 △CEB 面积相等的三角形</text>',
          '<line x1="60" y1="82" x2="580" y2="82" stroke="' + C.line + '" stroke-width="3" stroke-dasharray="8,6"/>',
          '<polygon points="170,82 450,82 550,232 90,232" fill="#FFFDF9" stroke="' + C.ink2 + '" stroke-width="3"/>',
          '<polygon points="450,82 320,232 550,232" fill="#DCE8E6" stroke="' + C.tealD + '" stroke-width="3"/>',
          overlay,
          '<circle cx="320" cy="232" r="6" fill="' + C.seal + '"/>',
          '<text x="150" y="72" font-size="23" font-weight="800" fill="' + C.ink + '">D</text>',
          '<text x="456" y="72" font-size="23" font-weight="800" fill="' + C.ink + '">C</text>',
          '<text x="66" y="242" font-size="23" font-weight="800" fill="' + C.ink + '">A</text>',
          '<text x="310" y="266" font-size="23" font-weight="800" fill="' + C.sealD + '">中点E</text>',
          '<text x="558" y="242" font-size="23" font-weight="800" fill="' + C.ink + '">B</text>',
          '<text x="180" y="262" font-size="22" font-weight="700" fill="' + C.tealD + '">AE</text>',
          '<text x="425" y="262" font-size="22" font-weight="700" fill="' + C.tealD + '">EB（阴影底）</text>'
        ].join(""));
        note = st.pick === 0
          ? "按两类按顺序找全不遗漏：①【等底同高】以左半边 AE（AE=EB）为底，有 △CEA、△DEA（2个）；②【同底等高】以原底 EB 为底、顶点移到平行线上的 D 点，有 △DEB（1个）。一共 2+1 = 【3 个】！"
          : "当前高亮：" + tris[st.pick].name + " —— 底相等，且夹在同一组平行线 DC∥AB 之间高也相等，面积一定相等。";
      } else {
        var gx = 190, gy = 64, gs = 48;
        var lines = [];
        for (var i = 0; i <= 4; i++) {
          lines.push('<line x1="' + (gx + i * gs) + '" y1="' + gy + '" x2="' + (gx + i * gs) + '" y2="' + (gy + 4 * gs) + '" stroke="' + C.line + '" stroke-width="2"/>');
          lines.push('<line x1="' + gx + '" y1="' + (gy + i * gs) + '" x2="' + (gx + 4 * gs) + '" y2="' + (gy + i * gs) + '" stroke="' + C.line + '" stroke-width="2"/>');
        }
        svg = svgWrap(295, [
          '<rect x="8" y="8" width="624" height="279" rx="16" fill="' + C.warm + '"/>',
          '<text x="26" y="42" font-size="23" font-weight="800" fill="' + C.ink + '">16 格大正方形周长 32cm → 1 小格边长 = 32÷4÷4 = 2cm</text>',
          '<rect x="' + gx + '" y="' + gy + '" width="192" height="192" fill="#FFFDF9" stroke="' + C.ink + '" stroke-width="3"/>',
          lines.join(""),
          '<polygon points="' + gx + "," + gy + " " + (gx + gs) + "," + gy + " " + gx + "," + (gy + 3 * gs) + '" fill="' + (st.markCm ? C.goodS : C.sealS) + '" stroke="' + (st.markCm ? C.good : C.seal) + '" stroke-width="3.5"/>',
          '<polygon points="' + (gx + 4 * gs) + "," + gy + " " + (gx + 4 * gs) + "," + (gy + gs) + " " + (gx + gs) + "," + gy + '" fill="' + C.goodS + '" stroke="' + C.good + '" stroke-width="2.5"/>',
          '<polygon points="' + (gx + 4 * gs) + "," + (gy + 4 * gs) + " " + (gx + 3 * gs) + "," + (gy + 4 * gs) + " " + (gx + 4 * gs) + "," + (gy + gs) + '" fill="' + C.goodS + '" stroke="' + C.good + '" stroke-width="2.5"/>',
          '<polygon points="' + gx + "," + (gy + 4 * gs) + " " + gx + "," + (gy + 3 * gs) + " " + (gx + 3 * gs) + "," + (gy + 4 * gs) + '" fill="' + C.goodS + '" stroke="' + C.good + '" stroke-width="2.5"/>',
          st.markCm
            ? '<text x="36" y="148" font-size="24" font-weight="800" fill="' + C.goodD + '">3格=6cm</text><text x="170" y="282" font-size="22" font-weight="800" fill="' + C.goodD + '">1格=2cm · 四个角=2×6÷2×4 = 24cm²</text>'
            : '<text x="28" y="148" font-size="23" font-weight="800" fill="' + C.sealD + '">❌ 混算3格×2cm</text><text x="165" y="282" font-size="22" font-weight="800" fill="' + C.sealD + '">❌ 未标实际厘米数错算成 3×2÷2×4=12</text>'
        ].join(""));
        tone = st.markCm ? "ok" : "bad";
        note = st.markCm
          ? "解题要点：做方格图面积题时，先在图边写出【实际几厘米】：1 格 = 2cm，3 格 = 6cm！4 个空白角总面积 = 2×6÷2×4 = 24 cm²。"
          : "原卷错因：一边用了“3 格”的格数，另一边用了“2 cm”的厘米数，混在一起算成了 12 cm²。";
      }

      el.innerHTML = [
        '<div class="dg-wrap">',
        '  <div class="dg-head"><span class="dg-title">互动图解 · 找等面积三角形与方格图先标实际厘米数</span><span class="dg-tag">分类查看</span></div>',
        '  <div class="dg-bar">',
        '    <button type="button" class="dg-btn ' + (st.tab === "trap" ? "active" : "") + '" data-tab="trap">① 梯形中找 3 个等面积三角形</button>',
        '    <button type="button" class="dg-btn ' + (st.tab === "grid" ? "active" : "") + '" data-tab="grid">② 方格图先标实际厘米数</button>',
        "  </div>",
        st.tab === "trap"
          ? [
              '  <div class="dg-bar">',
              '    <button type="button" class="dg-btn ok ' + (st.pick === 1 ? "active" : "") + '" data-p="1">查看 ① △CEA</button>',
              '    <button type="button" class="dg-btn ok ' + (st.pick === 2 ? "active" : "") + '" data-p="2">查看 ② △DEA</button>',
              '    <button type="button" class="dg-btn ok ' + (st.pick === 3 ? "active" : "") + '" data-p="3">查看 ③ △DEB</button>',
              '    <button type="button" class="dg-btn ' + (st.pick === 0 ? "active" : "") + '" data-p="0">同时显示全部 3 个 ✓</button>',
              "  </div>"
            ].join("")
          : [
              '  <div class="dg-bar">',
              '    <button type="button" class="dg-btn ok ' + (st.markCm ? "active" : "") + '" data-cm="1">✓ 图边先标 2cm 与 6cm</button>',
              '    <button type="button" class="dg-btn bad ' + (!st.markCm ? "active" : "") + '" data-cm="0">❌ 看格数与厘米混算错法</button>',
              "  </div>"
            ].join(""),
        '  <div class="dg-stage">' + svg + "</div>",
        '  <div class="dg-note ' + tone + '">' + note + "</div>",
        "</div>"
      ].join("");

      el.querySelectorAll("[data-tab]").forEach(function (b) {
        b.addEventListener("click", function () { st.tab = b.getAttribute("data-tab"); draw(); });
      });
      el.querySelectorAll("[data-p]").forEach(function (b) {
        b.addEventListener("click", function () { st.pick = Number(b.getAttribute("data-p")); draw(); });
      });
      el.querySelectorAll("[data-cm]").forEach(function (b) {
        b.addEventListener("click", function () { st.markCm = b.getAttribute("data-cm") === "1"; draw(); });
      });
    }
    draw();
  }

  function renderKm4(el) {
    var st = { tab: "blank", focusBlank: true, avgOk: true, unitPick: "ok" };
    function draw() {
      var svg = "";
      var note = "";
      var tone = "ok";
      if (st.tab === "blank") {
        svg = svgWrap(280, [
          '<rect x="8" y="8" width="624" height="264" rx="16" fill="' + C.warm + '"/>',
          '<text x="26" y="42" font-size="22" font-weight="800" fill="' + C.ink + '">正方形边长 20mm（总面积400）· EF=13mm · 先圈出求【空白】还是【阴影】</text>',
          '<rect x="64" y="64" width="184" height="184" fill="' + (st.focusBlank ? C.goodS : "#FFFDF9") + '" stroke="' + C.tealD + '" stroke-width="4"/>',
          '<polygon points="64,248 184,248 130,64" fill="' + (st.focusBlank ? "#D6D1C7" : C.sealS) + '" stroke="' + C.seal + '" stroke-width="3.5"/>',
          '<text x="282" y="114" font-size="25" font-weight="800" fill="' + C.ink + '">正方形总面积 = 20×20 = 400</text>',
          '<text x="282" y="158" font-size="25" font-weight="800" fill="' + C.sealD + '">阴影三角形 = 13×20÷2 = 130</text>',
          st.focusBlank
            ? '<text x="282" y="212" font-size="27" font-weight="900" fill="' + C.goodD + '">✓ 空白面积 = 400 − 130 = 270 mm²</text>'
            : '<text x="282" y="212" font-size="25" font-weight="900" fill="' + C.sealD + '">❌ 算完 130 就停笔 = 只算了阴影！</text>'
        ].join(""));
        tone = st.focusBlank ? "ok" : "bad";
        note = st.focusBlank
          ? "做题前先把题目里的【空白】圈出来！算出阴影面积 130 只是中间一步，还要用总面积 400 − 130 = 270 mm² 才算完。"
          : "原卷错因：算对了阴影三角形面积 130 mm² 就直接写了答句，忘了题目求的是【空白部分】的面积。";
      } else if (st.tab === "avg") {
        svg = svgWrap(280, [
          '<rect x="8" y="8" width="624" height="264" rx="16" fill="' + C.warm + '"/>',
          '<text x="26" y="42" font-size="23" font-weight="800" fill="' + C.ink + '">前 3 个月平均 900 元，加上第 4 个月后 4 个月平均 950 元</text>',
          '<rect x="48" y="76" width="240" height="72" rx="12" fill="' + C.tealS + '" stroke="' + C.tealD + '" stroke-width="3"/>',
          '<text x="64" y="120" font-size="24" font-weight="800" fill="' + C.tealD + '">前3个月总和 = 900×3 = 2700</text>',
          '<rect x="48" y="168" width="360" height="72" rx="12" fill="' + (st.avgOk ? C.goodS : C.sealS) + '" stroke="' + (st.avgOk ? C.good : C.seal) + '" stroke-width="3.5"/>',
          '<text x="64" y="212" font-size="24" font-weight="800" fill="' + (st.avgOk ? C.goodD : C.sealD) + '">4个月总和 = 950×4 = 3800</text>',
          '<text x="424" y="148" font-size="25" font-weight="900" fill="' + (st.avgOk ? C.goodD : C.sealD) + '">' +
            (st.avgOk ? "第4个月 = 1100元 ✓" : "❌ 误算成 900×4！") + "</text>",
          '<text x="424" y="190" font-size="21" font-weight="700" fill="' + C.ink2 + '">' +
            (st.avgOk ? "加法验算: 2700+1100=3800" : "前3个月只能乘3！") + "</text>"
        ].join(""));
        tone = st.avgOk ? "ok" : "bad";
        note = st.avgOk
          ? "分段平均数求单月：总和 = 平均数 × 对应月数！用 4 个月总和（950×4=3800）减去前 3 个月总和（900×3=2700）= 1100 元，最后用加法 2700+1100=3800 验算。"
          : "原卷两处易错点：第一次把前 3 个月的 900 误乘了 4；第二次列对 3800−2700 却口算成 1140——只要用加法验算一下马上就能发现。";
      } else {
        var badMix = st.unitPick === "mix";
        var badLen = st.unitPick === "len";
        svg = svgWrap(265, [
          '<rect x="8" y="8" width="624" height="249" rx="16" fill="' + C.warm + '"/>',
          '<text x="26" y="44" font-size="24" font-weight="800" fill="' + C.ink + '">速度与数量单位规范写法（写完得数认真核对单位）</text>',
          '<rect x="36" y="72" width="568" height="156" rx="14" fill="' + (st.unitPick === "ok" ? C.goodS : C.sealS) + '" stroke="' + (st.unitPick === "ok" ? C.good : C.seal) + '" stroke-width="3.5"/>',
          '<text x="320" y="132" text-anchor="middle" font-size="31" font-weight="900" fill="' + (st.unitPick === "ok" ? C.goodD : C.sealD) + '">' +
            (badMix ? "❌ 70 (km/时) · 中英文混写！" : badLen ? "❌ 125 (米) · 速度漏写时间！" : "✓ 70 千米/时（或 km/h）· 125 米/分") + "</text>",
          '<text x="320" y="188" text-anchor="middle" font-size="22" font-weight="700" fill="' + C.ink + '">' +
            (badMix ? "中文全写中文（千米/时），英文全写英文（km/h）" : badLen ? "问“每分钟骑多少米”是速度，单位写“米/分”" : "问种多少株花填（株），问速度写（路程/时间）") + "</text>"
        ].join(""));
        tone = st.unitPick === "ok" ? "ok" : "bad";
        note = st.unitPick === "ok"
          ? "课本单位规范：全中文写【千米/时】【米/分】，全英文符号写【km/h】【m/min】，中英文符号不混写；问种多少株花填【株】，不要写成 m²。"
          : "原卷扣分提醒：列式和计算都做对了，结果一个单位写成 km/时，另一个把速度单位写成 125（米）漏了“/分”，非常可惜。";
      }

      el.innerHTML = [
        '<div class="dg-wrap">',
        '  <div class="dg-head"><span class="dg-title">互动图解 · 先圈所求部分、分段平均数与速度单位写法</span><span class="dg-tag">分项查看</span></div>',
        '  <div class="dg-bar">',
        '    <button type="button" class="dg-btn ' + (st.tab === "blank" ? "active" : "") + '" data-tab="blank">① 先圈求空白还是阴影</button>',
        '    <button type="button" class="dg-btn ' + (st.tab === "avg" ? "active" : "") + '" data-tab="avg">② 分段平均数与加法验算</button>',
        '    <button type="button" class="dg-btn ' + (st.tab === "unit" ? "active" : "") + '" data-tab="unit">③ 速度单位规范写法</button>',
        "  </div>",
        st.tab === "blank"
          ? '<div class="dg-bar"><button type="button" class="dg-btn ok ' + (st.focusBlank ? "active" : "") + '" data-b="1">✓ 圈出【空白】= 400−130 = 270</button><button type="button" class="dg-btn bad ' + (!st.focusBlank ? "active" : "") + '" data-b="0">❌ 算完阴影 130 就停笔</button></div>'
          : st.tab === "avg"
          ? '<div class="dg-bar"><button type="button" class="dg-btn ok ' + (st.avgOk ? "active" : "") + '" data-a="1">✓ 950×4 − 900×3 = 1100</button><button type="button" class="dg-btn bad ' + (!st.avgOk ? "active" : "") + '" data-a="0">❌ 看误乘 4 的错法</button></div>'
          : '<div class="dg-bar"><button type="button" class="dg-btn ok ' + (st.unitPick === "ok" ? "active" : "") + '" data-u="ok">✓ 规范速度单位</button><button type="button" class="dg-btn bad ' + (st.unitPick === "mix" ? "active" : "") + '" data-u="mix">❌ 70 km/时</button><button type="button" class="dg-btn bad ' + (st.unitPick === "len" ? "active" : "") + '" data-u="len">❌ 125 米</button></div>',
        '  <div class="dg-stage">' + svg + "</div>",
        '  <div class="dg-note ' + tone + '">' + note + "</div>",
        "</div>"
      ].join("");

      el.querySelectorAll("[data-tab]").forEach(function (b) { b.addEventListener("click", function () { st.tab = b.getAttribute("data-tab"); draw(); }); });
      el.querySelectorAll("[data-b]").forEach(function (b) { b.addEventListener("click", function () { st.focusBlank = b.getAttribute("data-b") === "1"; draw(); }); });
      el.querySelectorAll("[data-a]").forEach(function (b) { b.addEventListener("click", function () { st.avgOk = b.getAttribute("data-a") === "1"; draw(); }); });
      el.querySelectorAll("[data-u]").forEach(function (b) { b.addEventListener("click", function () { st.unitPick = b.getAttribute("data-u"); draw(); }); });
    }
    draw();
  }

  function renderKe1(el) {
    var st = { mode: "umb" };
    function draw() {
      var svg = "";
      var note = "";
      var tone = "ok";
      if (st.mode === "umb" || st.mode === "err") {
        var bad = st.mode === "err";
        svg = svgWrap(295, [
          '<rect x="8" y="8" width="624" height="279" rx="16" fill="' + C.warm + '"/>',
          '<text x="26" y="42" font-size="23" font-weight="800" fill="' + C.ink + '">原句：They filmed me and gave me tips.（改否定句）</text>',
          !bad ? '<path d="M 110,128 Q 345,42 580,128" fill="none" stroke="' + C.teal + '" stroke-width="6"/>' : "",
          !bad ? '<rect x="108" y="86" width="132" height="50" rx="12" fill="' + C.teal + '"/><text x="174" y="120" text-anchor="middle" font-size="26" font-weight="900" fill="#FFF">didn\'t</text>' : "",
          '<rect x="30" y="160" width="580" height="96" rx="14" fill="' + (bad ? C.sealS : C.goodS) + '" stroke="' + (bad ? C.seal : C.good) + '" stroke-width="3.5"/>',
          bad
            ? '<text x="320" y="218" text-anchor="middle" font-size="25" font-weight="800" fill="' + C.sealD + '">❌ They didn\'t film me or didn\'t give me tips.</text>'
            : '<text x="320" y="218" text-anchor="middle" font-size="26" font-weight="900" fill="' + C.goodD + '">✓ They didn\'t film me or give me tips.</text>',
          !bad ? '<text x="378" y="138" text-anchor="middle" font-size="21" font-weight="800" fill="' + C.tealD + '">一个 didn\'t 后接两个并列原形 · and 改 or</text>' : '<text x="320" y="138" text-anchor="middle" font-size="23" font-weight="800" fill="' + C.sealD + '">不需要重复写第二个 didn\'t！</text>'
        ].join(""));
        tone = bad ? "bad" : "ok";
        note = bad
          ? "原卷订正提醒：把 and 改成 or 是对的，但不要在 give 前面再多写一个 didn't。同一个主语的两个并列动作，共用主语后面的一个 didn't。"
          : "改写三步：① 主语后加一个【didn't】；② 后面的两个并列动词都改回原形（filmed→film，gave→give）；③ 否定句并列连词把【and 改 or】。";
      } else {
        svg = svgWrap(280, [
          '<rect x="8" y="8" width="624" height="264" rx="16" fill="' + C.warm + '"/>',
          '<text x="26" y="42" font-size="23" font-weight="800" fill="' + C.ink + '">did 特殊疑问句：助动词 did 后动词用原形 + 句末加问号</text>',
          '<rect x="34" y="76" width="572" height="72" rx="12" fill="' + C.sealS + '" stroke="' + C.seal + '" stroke-width="2.5"/>',
          '<text x="320" y="120" text-anchor="middle" font-size="24" font-weight="800" fill="' + C.sealD + '">❌ What did he said . （动词未改原形 + 误写句号）</text>',
          '<rect x="34" y="168" width="572" height="76" rx="12" fill="' + C.goodS + '" stroke="' + C.good + '" stroke-width="3.5"/>',
          '<text x="320" y="215" text-anchor="middle" font-size="27" font-weight="900" fill="' + C.goodD + '">✓ What 【did】 he 【say】 【?】</text>'
        ].join(""));
        note = "特殊疑问句写完检查两点：① 有助动词 did 时，后面的动词一定要用原形（said → say）；② 疑问句句末要加【问号 ?】，不能写句号。";
      }

      el.innerHTML = [
        '<div class="dg-wrap">',
        '  <div class="dg-head"><span class="dg-title">互动图解 · 一般过去时 didn\'t 并列否定句与 did 特殊疑问句</span><span class="dg-tag">句型对比</span></div>',
        '  <div class="dg-bar">',
        '    <button type="button" class="dg-btn ok ' + (st.mode === "umb" ? "active" : "") + '" data-m="umb">✓ didn\'t 后接两个并列原形</button>',
        '    <button type="button" class="dg-btn bad ' + (st.mode === "err" ? "active" : "") + '" data-m="err">❌ 看重复写 didn\'t 错法</button>',
        '    <button type="button" class="dg-btn ' + (st.mode === "wh" ? "active" : "") + '" data-m="wh">❓ did 疑问句动词原形+问号</button>',
        "  </div>",
        '  <div class="dg-stage">' + svg + "</div>",
        '  <div class="dg-note ' + tone + '">' + note + "</div>",
        "</div>"
      ].join("");
      el.querySelectorAll("[data-m]").forEach(function (b) { b.addEventListener("click", function () { st.mode = b.getAttribute("data-m"); draw(); }); });
    }
    draw();
  }

  function renderKe2(el) {
    var st = { tab: "ing", prepIdx: 0 };
    var preps = [
      { p: "is afraid of", v: "fail", res: "failing", sent: "Tom is afraid of failing." },
      { p: "is good at", v: "draw", res: "drawing", sent: "She is good at drawing." },
      { p: "is interested in", v: "read", res: "reading", sent: "He is interested in reading." },
      { p: "Thank you for", v: "help", res: "helping", sent: "Thank you for helping me." }
    ];
    function draw() {
      var svg = "";
      var note = "";
      if (st.tab === "ing") {
        var cur = preps[st.prepIdx];
        svg = svgWrap(275, [
          '<rect x="8" y="8" width="624" height="259" rx="16" fill="' + C.warm + '"/>',
          '<text x="26" y="44" font-size="24" font-weight="800" fill="' + C.ink + '">介词（of / at / in / for）后面接动词 → 动词加 -ing</text>',
          '<rect x="34" y="76" width="210" height="72" rx="14" fill="' + C.teal + '"/>',
          '<text x="139" y="121" text-anchor="middle" font-size="24" font-weight="900" fill="#FFF">' + cur.p + "</text>",
          '<text x="272" y="121" text-anchor="middle" font-size="28" font-weight="900" fill="' + C.tealD + '">+</text>',
          '<rect x="302" y="76" width="298" height="72" rx="14" fill="' + C.goodS + '" stroke="' + C.good + '" stroke-width="3.5"/>',
          '<text x="451" y="121" text-anchor="middle" font-size="28" font-weight="900" fill="' + C.goodD + '">' + cur.v + " + ing → " + cur.res + "</text>",
          '<text x="320" y="214" text-anchor="middle" font-size="26" font-weight="800" fill="' + C.ink + '">✓ ' + cur.sent + "</text>"
        ].join(""));
        note = "点击不同短语试一试：只要空格前面紧挨着介词【of / at / in / for / about / without】，括号里的动词都要加【-ing】变成动名词。";
      } else if (st.tab === "past") {
        svg = svgWrap(285, [
          '<rect x="8" y="8" width="624" height="269" rx="16" fill="' + C.warm + '"/>',
          '<rect x="24" y="28" width="286" height="226" rx="14" fill="#FFFDF9" stroke="' + C.teal + '" stroke-width="3"/>',
          '<text x="44" y="66" font-size="23" font-weight="800" fill="' + C.tealD + '">原形含 a 用 aught · 无 a 用 ought</text>',
          '<text x="44" y="114" font-size="24" font-weight="800" fill="' + C.goodD + '">teach → taught (含a)</text>',
          '<text x="44" y="154" font-size="24" font-weight="800" fill="' + C.goodD + '">catch → caught (含a)</text>',
          '<text x="44" y="196" font-size="24" font-weight="800" fill="' + C.ink + '">buy → bought (无a)</text>',
          '<text x="44" y="234" font-size="24" font-weight="800" fill="' + C.ink + '">think → thought (无a)</text>',
          '<rect x="330" y="28" width="286" height="226" rx="14" fill="#FFFDF9" stroke="' + C.seal + '" stroke-width="3"/>',
          '<text x="348" y="66" font-size="23" font-weight="800" fill="' + C.sealD + '">-er 结尾规则动词先写全原形</text>',
          '<text x="348" y="120" font-size="24" font-weight="800" fill="' + C.seal + '">❌ discoved（漏写了 er）</text>',
          '<text x="348" y="172" font-size="26" font-weight="900" fill="' + C.goodD + '">✓ discover + ed</text>',
          '<text x="348" y="218" font-size="23" font-weight="700" fill="' + C.ink2 + '">同理：remembered</text>'
        ].join(""));
        note = "过去式拼写要点：① 原形里带字母 a（teach / catch）过去式写 aught，不写成 tought；② discover 是规则动词，先完整写好原形 discover 再加 -ed。";
      } else {
        svg = svgWrap(265, [
          '<rect x="8" y="8" width="624" height="249" rx="16" fill="' + C.warm + '"/>',
          '<text x="26" y="44" font-size="24" font-weight="800" fill="' + C.ink + '">语音辨析：找出元音发音与其他三个不同的 were</text>',
          '<rect x="26" y="76" width="136" height="130" rx="14" fill="#FFFDF9" stroke="' + C.teal + '" stroke-width="2.5"/><text x="94" y="132" text-anchor="middle" font-size="26" font-weight="800">where</text><text x="94" y="176" text-anchor="middle" font-size="24" fill="' + C.tealD + '">/eə/</text>',
          '<rect x="174" y="76" width="136" height="130" rx="14" fill="' + C.sealS + '" stroke="' + C.seal + '" stroke-width="4"/><text x="242" y="132" text-anchor="middle" font-size="28" font-weight="900" fill="' + C.sealD + '">were ★</text><text x="242" y="176" text-anchor="middle" font-size="25" font-weight="800" fill="' + C.sealD + '">/ɜː/ 不同</text>',
          '<rect x="324" y="76" width="136" height="130" rx="14" fill="#FFFDF9" stroke="' + C.teal + '" stroke-width="2.5"/><text x="392" y="132" text-anchor="middle" font-size="26" font-weight="800">wear</text><text x="392" y="176" text-anchor="middle" font-size="24" fill="' + C.tealD + '">/eə/</text>',
          '<rect x="472" y="76" width="136" height="130" rx="14" fill="#FFFDF9" stroke="' + C.teal + '" stroke-width="2.5"/><text x="540" y="132" text-anchor="middle" font-size="26" font-weight="800">there</text><text x="540" y="176" text-anchor="middle" font-size="24" fill="' + C.tealD + '">/eə/</text>'
        ].join(""));
        note = "where / wear / there 都发双元音 /eə/；只有 were（are 的过去式）发长元音 /ɜː/（和 her 元音相同），所以发音不同的是 were。";
      }

      el.innerHTML = [
        '<div class="dg-wrap">',
        '  <div class="dg-head"><span class="dg-title">互动图解 · 介词后加 -ing、过去式拼写与 were 发音辨析</span><span class="dg-tag">三项切换</span></div>',
        '  <div class="dg-bar">',
        '    <button type="button" class="dg-btn ' + (st.tab === "ing" ? "active" : "") + '" data-tab="ing">① 介词后动词加 -ing</button>',
        '    <button type="button" class="dg-btn ' + (st.tab === "past" ? "active" : "") + '" data-tab="past">② taught / discovered 拼写</button>',
        '    <button type="button" class="dg-btn ' + (st.tab === "sound" ? "active" : "") + '" data-tab="sound">③ were /ɜː/ 发音辨析</button>',
        "  </div>",
        st.tab === "ing"
          ? '<div class="dg-bar">' + preps.map(function (it, idx) {
              return '<button type="button" class="dg-btn ok ' + (st.prepIdx === idx ? "active" : "") + '" data-pi="' + idx + '">' + it.p + "</button>";
            }).join("") + "</div>"
          : "",
        '  <div class="dg-stage">' + svg + "</div>",
        '  <div class="dg-note ok">' + note + "</div>",
        "</div>"
      ].join("");
      el.querySelectorAll("[data-tab]").forEach(function (b) { b.addEventListener("click", function () { st.tab = b.getAttribute("data-tab"); draw(); }); });
      el.querySelectorAll("[data-pi]").forEach(function (b) { b.addEventListener("click", function () { st.prepIdx = Number(b.getAttribute("data-pi")); draw(); }); });
    }
    draw();
  }

  function renderKe3(el) {
    var st = { step: 0 };
    function draw() {
      var s1 = st.step >= 1;
      var s2 = st.step >= 2;
      var s3 = st.step >= 3;
      var svg = svgWrap(300, [
        '<rect x="8" y="8" width="624" height="284" rx="16" fill="' + C.warm + '"/>',
        '<rect x="24" y="24" width="592" height="252" rx="14" fill="#FFFDF9" stroke="' + C.line + '" stroke-width="2.5"/>',
        '<text x="46" y="64" font-size="23" font-weight="800" fill="' + C.tealD + '">Dear future me,（写给未来的你 · 通篇统一用 you）</text>',
        '<text x="46" y="114" font-size="24" font-weight="800" fill="' + (s1 ? C.goodD : C.sealD) + '">' +
          (s1 ? "① ✓ You work hard every day." : "① ❌ I work hard...（人称中途换成了 I！）") + "</text>",
        '<text x="46" y="168" font-size="24" font-weight="800" fill="' + (s2 ? C.goodD : C.sealD) + '">' +
          (s2 ? "② ✓ I am proud of you!" : "② ❌ I am happy of you!（短语搭配错误！）") + "</text>",
        '<text x="46" y="222" font-size="24" font-weight="800" fill="' + (s3 ? C.goodD : C.sealD) + '">' +
          (s3 ? "③ ✓ Never give up storytelling." : "③ ❌ Never ___ .（抄写漏掉了后半句！）") + "</text>",
        '<text x="46" y="260" font-size="21" font-weight="700" fill="' + C.ink2 + '">点击上方三步检查按钮，逐行改正小作文里的三处错误</text>'
      ].join(""));
      var notes = [
        "这是原卷《A letter to future me》里的三处真实扣分点——请依次点击上方【第1步】【第2步】【第3步】逐项改正！",
        "第 1 步检查人称：开头写了 Dear future me，整封信对未来的自己说话，通篇统一用【you】，不要中途换成 I。",
        "第 2 步检查固定短语：“为……感到骄傲”固定用【be proud of】（英语里没有 be happy of）。",
        "第 3 步逐词指读检查：写完或抄完后，用【手指逐词指读到最后一个句号】，马上就能发现漏抄的 give up storytelling.。"
      ];
      el.innerHTML = [
        '<div class="dg-wrap">',
        '  <div class="dg-head"><span class="dg-title">互动图解 · 书信小作文《Dear future me》写完三步检查</span><span class="dg-tag">逐项修改</span></div>',
        '  <div class="dg-bar">',
        '    <button type="button" class="dg-btn bad ' + (st.step === 0 ? "active" : "") + '" data-s="0">看原卷三处错题</button>',
        '    <button type="button" class="dg-btn ok ' + (st.step === 1 ? "active" : "") + '" data-s="1">第1步：统一用 you</button>',
        '    <button type="button" class="dg-btn ok ' + (st.step === 2 ? "active" : "") + '" data-s="2">第2步：改 proud of</button>',
        '    <button type="button" class="dg-btn ok ' + (st.step === 3 ? "active" : "") + '" data-s="3">第3步：逐词指读防漏 ✓</button>',
        "  </div>",
        '  <div class="dg-stage">' + svg + "</div>",
        '  <div class="dg-note ' + (st.step === 0 ? "bad" : "ok") + '">' + notes[st.step] + "</div>",
        "</div>"
      ].join("");
      el.querySelectorAll("[data-s]").forEach(function (b) { b.addEventListener("click", function () { st.step = Number(b.getAttribute("data-s")); draw(); }); });
    }
    draw();
  }

  /* ===================== 弟弟 Eddey · 8 个互动图解 ===================== */

  function renderEm1(el) {
    var st = { tab: "ax1" };
    function draw() {
      var svg = "";
      var note = "";
      if (st.tab === "ax1") {
        svg = svgWrap(280, [
          '<rect x="8" y="8" width="624" height="264" rx="16" fill="' + C.warm + '"/>',
          '<text x="26" y="44" font-size="23" font-weight="800" fill="' + C.ink + '">方法一：单独的公因数补写“×1”，把三项一次提完</text>',
          '<rect x="26" y="68" width="588" height="66" rx="12" fill="#FFFDF9" stroke="' + C.terra + '" stroke-width="3"/>',
          '<text x="320" y="110" text-anchor="middle" font-size="25" font-weight="800" fill="' + C.ink + '">124×63 − 【124×1】 + 40×124</text>',
          '<rect x="26" y="154" width="588" height="92" rx="12" fill="' + C.goodS + '" stroke="' + C.good + '" stroke-width="3.5"/>',
          '<text x="320" y="194" text-anchor="middle" font-size="26" font-weight="900" fill="' + C.goodD + '>= 124 × (63 − 1 + 40) = 124 × 102</text>',
          '<text x="320" y="232" text-anchor="middle" font-size="24" font-weight="800" fill="' + C.goodD + '>= 124×100 + 124×2 = 12648 ✓</text>'
        ].join(""));
        note = "看到三项里都有公因数 124（即使 40×124 交换了因数位置也有 124），先给单独的 124 补写【×1】，把三项一次性提取到同一个括号里计算。";
      } else if (st.tab === "ax2") {
        svg = svgWrap(280, [
          '<rect x="8" y="8" width="624" height="264" rx="16" fill="' + C.warm + '"/>',
          '<text x="26" y="44" font-size="23" font-weight="800" fill="' + C.ink + '">方法二：看到 11、22、33，先把 22、33 拆成 11 的倍数</text>',
          '<rect x="26" y="70" width="588" height="66" rx="12" fill="#FFFDF9" stroke="' + C.terra + '" stroke-width="3"/>',
          '<text x="320" y="112" text-anchor="middle" font-size="24" font-weight="800" fill="' + C.terraD + '">11×43 + (11×2)×18 + (11×3)×7</text>',
          '<rect x="26" y="156" width="588" height="90" rx="12" fill="' + C.goodS + '" stroke="' + C.good + '" stroke-width="3.5"/>',
          '<text x="320" y="196" text-anchor="middle" font-size="26" font-weight="900" fill="' + C.goodD + '>= 11×43 + 11×36 + 11×21</text>',
          '<text x="320" y="232" text-anchor="middle" font-size="25" font-weight="900" fill="' + C.goodD + '>= 11 × (43 + 36 + 21) = 11 × 100 = 1100 ✓</text>'
        ].join(""));
        note = "遇到 11、22、33 同时出现时，不要急着分开列竖式硬算：把 22×18 改写成 11×36、33×7 改写成 11×21，提取 11 后括号里正好凑成整百 100。";
      } else if (st.tab === "ax3") {
        svg = svgWrap(280, [
          '<rect x="8" y="8" width="624" height="264" rx="16" fill="' + C.warm + '"/>',
          '<text x="26" y="44" font-size="23" font-weight="800" fill="' + C.ink + '">方法三：25 找 4 · 125 找 8，先写出拆数配对那一步</text>',
          '<rect x="26" y="70" width="588" height="66" rx="12" fill="#FFFDF9" stroke="' + C.terra + '" stroke-width="3"/>',
          '<text x="320" y="112" text-anchor="middle" font-size="25" font-weight="800" fill="' + C.terraD + '">25 × 64 × 125 → 把 64 拆成 (8 × 8)</text>',
          '<rect x="26" y="156" width="588" height="90" rx="12" fill="' + C.goodS + '" stroke="' + C.good + '" stroke-width="3.5"/>',
          '<text x="320" y="196" text-anchor="middle" font-size="26" font-weight="900" fill="' + C.goodD + '>= (25 × 8) × (8 × 125) = 200 × 1000</text>',
          '<text x="320" y="232" text-anchor="middle" font-size="25" font-weight="900" fill="' + C.goodD + '>= 200000（不要跳步直接写得数）</text>'
        ].join(""));
        note = "书写规范提醒：算 25×12×125 或 25×64×125 时，不要跳过中间拆数步骤直接写结果，要把 25×(4×3)×125 = (25×4)×(3×125) 这一步完整写出来。";
      } else {
        svg = svgWrap(280, [
          '<rect x="8" y="8" width="624" height="264" rx="16" fill="' + C.warm + '"/>',
          '<rect x="24" y="28" width="286" height="220" rx="14" fill="#FFFDF9" stroke="' + C.good + '" stroke-width="3.5"/>',
          '<text x="167" y="68" text-anchor="middle" font-size="25" font-weight="900" fill="' + C.goodD + '">乘法结合律</text>',
          '<text x="167" y="114" text-anchor="middle" font-size="22" font-weight="700" fill="' + C.ink + '">特点：全都是乘号 ×</text>',
          '<text x="167" y="162" text-anchor="middle" font-size="23" font-weight="800" fill="' + C.goodD + '">45×18 = (45×2)×9</text>',
          '<text x="167" y="210" text-anchor="middle" font-size="21" font-weight="700" fill="' + C.ink2 + '">只改括号相乘顺序</text>',
          '<rect x="330" y="28" width="286" height="220" rx="14" fill="#FFFDF9" stroke="' + C.terra + '" stroke-width="3.5"/>',
          '<text x="473" y="68" text-anchor="middle" font-size="25" font-weight="900" fill="' + C.terraD + '">乘法分配律</text>',
          '<text x="473" y="114" text-anchor="middle" font-size="22" font-weight="700" fill="' + C.ink + '">特点：有乘号 × 又有加减号</text>',
          '<text x="473" y="162" text-anchor="middle" font-size="22" font-weight="800" fill="' + C.terraD + '">45×18 = 45×20 − 45×2</text>',
          '<text x="473" y="210" text-anchor="middle" font-size="21" font-weight="700" fill="' + C.ink2 + '">拆开乘再合起来</text>'
        ].join(""));
        note = "区分两个运算定律名称：看算式里有没有加减号——【全是乘号改括号】叫乘法结合律；【有加减号拆开乘再合起来】叫乘法分配律。";
      }

      el.innerHTML = [
        '<div class="dg-wrap">',
        '  <div class="dg-head"><span class="dg-title">互动图解 · 简便计算三种常用方法与运算定律区分</span><span class="dg-tag">分项查看</span></div>',
        '  <div class="dg-bar">',
        '    <button type="button" class="dg-btn ' + (st.tab === "ax1" ? "active" : "") + '" data-tab="ax1">方法一：补×1提完</button>',
        '    <button type="button" class="dg-btn ' + (st.tab === "ax2" ? "active" : "") + '" data-tab="ax2">方法二：拆11的倍数</button>',
        '    <button type="button" class="dg-btn ' + (st.tab === "ax3" ? "active" : "") + '" data-tab="ax3">方法三：25/125拆数</button>',
        '    <button type="button" class="dg-btn ' + (st.tab === "law" ? "active" : "") + '" data-tab="law">定律：结合律 vs 分配律</button>',
        "  </div>",
        '  <div class="dg-stage">' + svg + "</div>",
        '  <div class="dg-note ok">' + note + "</div>",
        "</div>"
      ].join("");
      el.querySelectorAll("[data-tab]").forEach(function (b) { b.addEventListener("click", function () { st.tab = b.getAttribute("data-tab"); draw(); }); });
    }
    draw();
  }

  function renderEm2(el) {
    var st = { tab: "chain", syncOk: true, beiWord: true };
    function draw() {
      var svg = "";
      var note = "";
      var tone = "ok";
      if (st.tab === "chain") {
        svg = svgWrap(290, [
          '<rect x="8" y="8" width="624" height="274" rx="16" fill="' + C.warm + '"/>',
          '<text x="26" y="44" font-size="23" font-weight="800" fill="' + C.ink + '">递等式改错每一步重算：400 − 400 ÷ 25 × 4（记住 400÷25=16）</text>',
          '<rect x="34" y="68" width="572" height="184" rx="14" fill="' + (st.syncOk ? C.goodS : C.sealS) + '" stroke="' + (st.syncOk ? C.good : C.seal) + '" stroke-width="3.5"/>',
          st.syncOk
            ? [
                '<text x="72" y="114" font-size="26" font-weight="800" fill="' + C.goodD + '">第1步：= 400 − 【16】 × 4</text>',
                '<text x="72" y="166" font-size="26" font-weight="800" fill="' + C.goodD + '">第2步：= 400 − 【64】</text>',
                '<text x="72" y="218" font-size="27" font-weight="900" fill="' + C.goodD + '">第3步：= 336 ✓（每一步上下相等）</text>'
              ].join("")
            : [
                '<text x="72" y="114" font-size="26" font-weight="800" fill="' + C.sealD + '">第1步：= 400 − 【12】 × 4  ← 未改！</text>',
                '<text x="72" y="166" font-size="26" font-weight="800" fill="' + C.sealD + '">第2步：= 400 − 【48】      ← 未改！</text>',
                '<text x="72" y="218" font-size="25" font-weight="900" fill="' + C.sealD + '">第3步：= 336 ❌（400−48 不等于 336）</text>'
              ].join("")
        ].join(""));
        tone = st.syncOk ? "ok" : "bad";
        note = st.syncOk
          ? "记住 100÷25=4、400÷25=16！订正递等式或竖式验算时，只要改了一个数，要把下面每一步和验算都跟着重新算一遍。"
          : "原卷订正提醒：订正时如果只把最后一行改成 336，上面还留着 400−48，上下两步就不相等了。";
      } else if (st.tab === "mag") {
        svg = svgWrap(275, [
          '<rect x="8" y="8" width="624" height="259" rx="16" fill="' + C.warm + '"/>',
          '<rect x="24" y="28" width="286" height="218" rx="14" fill="#FFFDF9" stroke="' + C.seal + '" stroke-width="3"/>',
          '<text x="42" y="68" font-size="23" font-weight="800" fill="' + C.sealD + '">退位减法估算检查</text>',
          '<text x="42" y="120" font-size="24" font-weight="800" fill="' + C.seal + '">❌ 5400 − 60 = 5440</text>',
          '<text x="42" y="160" font-size="21" font-weight="700" fill="' + C.ink2 + '">（减完比原数还大！百位借1未减）</text>',
          '<text x="42" y="212" font-size="26" font-weight="900" fill="' + C.goodD + '">✓ 5400 − 60 = 5340</text>',
          '<rect x="330" y="28" width="286" height="218" rx="14" fill="#FFFDF9" stroke="' + C.terra + '" stroke-width="3"/>',
          '<text x="348" y="68" font-size="23" font-weight="800" fill="' + C.terraD + '">整十乘法数清末尾 0</text>',
          '<text x="348" y="120" font-size="24" font-weight="800" fill="' + C.seal + '">❌ 90 × 45 = 405</text>',
          '<text x="348" y="160" font-size="21" font-weight="700" fill="' + C.ink2 + '">（90×40 都 3600 了，漏写了0！）</text>',
          '<text x="348" y="212" font-size="26" font-weight="900" fill="' + C.goodD + '">✓ 90 × 45 = 4050</text>'
        ].join(""));
        note = "算完花 1 秒估算得数大小：减法算完看是不是比被减数小；整十、整百相乘先数清末尾一共有几个 0。";
      } else {
        svg = svgWrap(275, [
          '<rect x="8" y="8" width="624" height="259" rx="16" fill="' + C.warm + '"/>',
          '<text x="26" y="44" font-size="24" font-weight="800" fill="' + C.ink + '">分清“除以”和“被……除”：先看有没有【被】字</text>',
          '<rect x="32" y="74" width="576" height="162" rx="14" fill="' + C.goodS + '" stroke="' + C.good + '" stroke-width="3.5"/>',
          st.beiWord
            ? '<text x="320" y="132" text-anchor="middle" font-size="25" font-weight="800" fill="' + C.ink + '">46 【被】 284 与 238 的差 除</text><text x="320" y="196" text-anchor="middle" font-size="28" font-weight="900" fill="' + C.goodD + '">有“被”字不颠倒 → 46 ÷ (284 − 238) = 1</text>'
            : '<text x="320" y="132" text-anchor="middle" font-size="25" font-weight="800" fill="' + C.ink + '">63 【除】 4536（句中没有“被”字）</text><text x="320" y="196" text-anchor="middle" font-size="28" font-weight="900" fill="' + C.terraD + '">单字“除”要交换位置 → 4536 ÷ 63 = 72</text>'
        ].join(""));
        note = "列式要点：看到“A 被 B 除”，A 就是被除数，写在除号前面 A ÷ B；如果没有“被”字、只写单字“A 除 B”，才是 B ÷ A。";
      }

      el.innerHTML = [
        '<div class="dg-wrap">',
        '  <div class="dg-head"><span class="dg-title">互动图解 · 递等式改错重算、估算大小与“被……除”</span><span class="dg-tag">计算巩固</span></div>',
        '  <div class="dg-bar">',
        '    <button type="button" class="dg-btn ' + (st.tab === "chain" ? "active" : "") + '" data-tab="chain">① 递等式每一步重算</button>',
        '    <button type="button" class="dg-btn ' + (st.tab === "mag" ? "active" : "") + '" data-tab="mag">② 退位与末尾 0 检查</button>',
        '    <button type="button" class="dg-btn ' + (st.tab === "bei" ? "active" : "") + '" data-tab="bei">③ 分清“被……除”和“除”</button>',
        "  </div>",
        st.tab === "chain"
          ? '<div class="dg-bar"><button type="button" class="dg-btn ok ' + (st.syncOk ? "active" : "") + '" data-s="1">✓ 每一步同步重算 (400−64=336)</button><button type="button" class="dg-btn bad ' + (!st.syncOk ? "active" : "") + '" data-s="0">❌ 看只改最后一行的错法</button></div>'
          : st.tab === "bei"
          ? '<div class="dg-bar"><button type="button" class="dg-btn ok ' + (st.beiWord ? "active" : "") + '" data-w="1">有【被】字：46 被…除</button><button type="button" class="dg-btn ' + (!st.beiWord ? "active" : "") + '" data-w="0">无【被】字：63 除 4536</button></div>'
          : "",
        '  <div class="dg-stage">' + svg + "</div>",
        '  <div class="dg-note ' + tone + '">' + note + "</div>",
        "</div>"
      ].join("");
      el.querySelectorAll("[data-tab]").forEach(function (b) { b.addEventListener("click", function () { st.tab = b.getAttribute("data-tab"); draw(); }); });
      el.querySelectorAll("[data-s]").forEach(function (b) { b.addEventListener("click", function () { st.syncOk = b.getAttribute("data-s") === "1"; draw(); }); });
      el.querySelectorAll("[data-w]").forEach(function (b) { b.addEventListener("click", function () { st.beiWord = b.getAttribute("data-w") === "1"; draw(); }); });
    }
    draw();
  }

  function renderEm3(el) {
    var st = { tab: "split", badZero: false, sortStep: 3 };
    function draw() {
      var svg = "";
      var note = "";
      var tone = "ok";
      if (st.tab === "split") {
        svg = svgWrap(290, [
          '<rect x="8" y="8" width="624" height="274" rx="16" fill="' + C.warm + '"/>',
          '<text x="26" y="44" font-size="24" font-weight="800" fill="' + C.ink + '">吨和千克复名数换算：10 t 510 kg = （ ? ） kg</text>',
          '<rect x="28" y="68" width="256" height="110" rx="14" fill="' + C.terraS + '" stroke="' + C.terra + '" stroke-width="3.5"/>',
          '<text x="156" y="106" text-anchor="middle" font-size="22" font-weight="800" fill="' + C.terraD + '">整吨部分（换算成 kg）</text>',
          '<text x="156" y="154" text-anchor="middle" font-size="27" font-weight="900" fill="' + C.ink + '">10 t = 10000 kg</text>',
          '<text x="312" y="134" text-anchor="middle" font-size="30" font-weight="900" fill="' + C.ink + '">+</text>',
          '<rect x="342" y="68" width="270" height="110" rx="14" fill="' + C.goodS + '" stroke="' + C.good + '" stroke-width="3.5"/>',
          '<text x="477" y="106" text-anchor="middle" font-size="22" font-weight="800" fill="' + C.goodD + '">原有千克部分（保持不变）</text>',
          '<text x="477" y="154" text-anchor="middle" font-size="27" font-weight="900" fill="' + C.goodD + '">510 kg 直接相加</text>',
          '<rect x="28" y="196" width="584" height="66" rx="12" fill="' + (st.badZero ? C.sealS : "#FFFDF9") + '" stroke="' + (st.badZero ? C.seal : C.good) + '" stroke-width="3"/>',
          '<text x="320" y="238" text-anchor="middle" font-size="25" font-weight="900" fill="' + (st.badZero ? C.sealD : C.goodD) + '">' +
            (st.badZero ? "❌ 在旧得数 1510 末尾直接添0 → 15100（把510也乘10了）" : "✓ 10000 + 510 = 10510 kg") + "</text>"
        ].join(""));
        tone = st.badZero ? "bad" : "ok";
        note = st.badZero
          ? "原卷订正提醒：初做把 10t 算成 1000 得 1510；订正时如果在旧得数 1510 后面直接添个 0 写成 15100，就把后面本来不用变的 510kg 也放大了 10 倍！"
          : "复名数换算方法：把 10t 510kg 分成整吨 10t=10000kg 和 510kg 两部分，直接相加得 10510kg，不在旧得数末尾随便添 0。";
      } else {
        svg = svgWrap(290, [
          '<rect x="8" y="8" width="624" height="274" rx="16" fill="' + C.warm + '"/>',
          '<text x="26" y="42" font-size="23" font-weight="800" fill="' + C.ink + '">从小到大排：1.8吨、1080千克、1吨8千克、18000克</text>',
          '<rect x="26" y="64" width="588" height="60" rx="12" fill="#FFFDF9" stroke="' + C.terra + '" stroke-width="2.5"/>',
          '<text x="320" y="103" text-anchor="middle" font-size="23" font-weight="800" fill="' + C.terraD + '">① 上方统一换算成kg：18kg &lt; 1008kg &lt; 1080kg &lt; 1800kg</text>',
          st.sortStep >= 2
            ? '<rect x="26" y="140" width="588" height="62" rx="12" fill="' + C.goodS + '" stroke="' + C.good + '" stroke-width="3"/><text x="320" y="180" text-anchor="middle" font-size="23" font-weight="900" fill="' + C.goodD + '">② 横线抄回原数：18000克 &lt; 1吨8千克 &lt; 1080千克 &lt; 1.8吨</text>'
            : '<rect x="26" y="140" width="588" height="62" rx="12" fill="' + C.sealS + '" stroke="' + C.seal + '" stroke-width="3"/><text x="320" y="180" text-anchor="middle" font-size="23" font-weight="800" fill="' + C.sealD + '">❌ 误把中间换算的 1008千克、1800千克 抄到了横线上！</text>',
          st.sortStep === 3
            ? '<text x="320" y="246" text-anchor="middle" font-size="23" font-weight="800" fill="' + C.goodD + '">③ 写完核对：3 个“&lt;”号齐全 ✓ · “1.8吨”小数点没漏 ✓</text>'
            : '<text x="320" y="246" text-anchor="middle" font-size="23" font-weight="800" fill="' + C.sealD + '">⚠️ 写完还要检查“&lt;”号，别把 1.8 吨漏掉小数点写成 18 吨！</text>'
        ].join(""));
        tone = st.sortStep === 3 ? "ok" : "bad";
        note = "不同单位排大小三步：① 先统一换算成千克写在上方比大小 → ② 横线上抄回【题目原来的数和单位】 → ③ 用手指逐个核对小于号和小数点。";
      }

      el.innerHTML = [
        '<div class="dg-wrap">',
        '  <div class="dg-head"><span class="dg-title">互动图解 · 吨和千克复名数换算与不同单位排大小</span><span class="dg-tag">单位换算</span></div>',
        '  <div class="dg-bar">',
        '    <button type="button" class="dg-btn ' + (st.tab === "split" ? "active" : "") + '" data-tab="split">① 10t 510kg 分两部分换算</button>',
        '    <button type="button" class="dg-btn ' + (st.tab === "sort" ? "active" : "") + '" data-tab="sort">② 不同单位排大小抄回原数</button>',
        "  </div>",
        st.tab === "split"
          ? '<div class="dg-bar"><button type="button" class="dg-btn ok ' + (!st.badZero ? "active" : "") + '" data-z="0">✓ 分两部分相加 = 10510 kg</button><button type="button" class="dg-btn bad ' + (st.badZero ? "active" : "") + '" data-z="1">❌ 看末尾添 0 的错法</button></div>'
          : '<div class="dg-bar"><button type="button" class="dg-btn ok ' + (st.sortStep === 3 ? "active" : "") + '" data-ss="3">✓ 完整三步规范写法</button><button type="button" class="dg-btn bad ' + (st.sortStep === 1 ? "active" : "") + '" data-ss="1">❌ 看未抄回原数的错法</button></div>',
        '  <div class="dg-stage">' + svg + "</div>",
        '  <div class="dg-note ' + tone + '">' + note + "</div>",
        "</div>"
      ].join("");
      el.querySelectorAll("[data-tab]").forEach(function (b) { b.addEventListener("click", function () { st.tab = b.getAttribute("data-tab"); draw(); }); });
      el.querySelectorAll("[data-z]").forEach(function (b) { b.addEventListener("click", function () { st.badZero = b.getAttribute("data-z") === "1"; draw(); }); });
      el.querySelectorAll("[data-ss]").forEach(function (b) { b.addEventListener("click", function () { st.sortStep = Number(b.getAttribute("data-ss")); draw(); }); });
    }
    draw();
  }

  function renderEm4(el) {
    var st = { tab: "horse", added: true, multOk: true };
    function draw() {
      var svg = "";
      var note = "";
      var tone = "ok";
      if (st.tab === "horse") {
        var w = st.added ? 16 : 15;
        var tot = st.added ? 21 : 20;
        var dots = [];
        for (var i = 0; i < tot; i++) {
          var col = i % 7;
          var row = Math.floor(i / 7);
          var cx = 56 + col * 38;
          var cy = 104 + row * 48;
          var isNew = st.added && i === 20;
          var isWhite = i < 15 || isNew;
          dots.push(
            '<circle cx="' + cx + '" cy="' + cy + '" r="14" fill="' + (isNew ? C.good : isWhite ? "#FFFDF9" : C.ink2) +
            '" stroke="' + (isNew ? C.goodD : C.terraD) + '" stroke-width="' + (isNew ? 4 : 2.5) + '"/>'
          );
        }
        svg = svgWrap(285, [
          '<rect x="8" y="8" width="624" height="269" rx="16" fill="' + C.warm + '"/>',
          '<text x="26" y="44" font-size="23" font-weight="800" fill="' + C.ink + '">草原上有 20 匹马（白马 15 匹）· 新跑来 1 匹白马</text>',
          '<rect x="26" y="66" width="302" height="186" rx="14" fill="' + C.terraS + '" stroke="' + C.terra + '" stroke-width="3"/>',
          dots.join(""),
          '<rect x="346" y="66" width="266" height="186" rx="14" fill="#FFFDF9" stroke="' + (st.added ? C.good : C.line) + '" stroke-width="3.5"/>',
          '<text x="479" y="114" text-anchor="middle" font-size="24" font-weight="800" fill="' + C.ink + '">白马（分子）：' + w + " 匹</text>",
          '<text x="479" y="158" text-anchor="middle" font-size="24" font-weight="800" fill="' + C.goodD + '">总马数（分母）：' + tot + " 匹</text>",
          '<text x="479" y="218" text-anchor="middle" font-size="32" font-weight="900" fill="' + (st.added ? C.goodD : C.terraD) + '">占总数 = ' + w + "/" + tot + "</text>"
        ].join(""));
        note = st.added
          ? "看绿点代表新来的 1 匹白马：白马变成 15+1=16 匹，草原上的【总马数也一起变成 20+1=21 匹】！答案是 16/21，不能只改分子写成 16/20。"
          : "原来有 20 匹马（15 匹白马、5 匹其他颜色），白马占 15/20。点击上方【+ 新来 1 匹白马】看看总数分母怎样变化！";
      } else {
        svg = svgWrap(275, [
          '<rect x="8" y="8" width="624" height="259" rx="16" fill="' + C.warm + '"/>',
          '<text x="26" y="44" font-size="23" font-weight="800" fill="' + C.ink + '">分数基本性质：3/7 的分子加上 6，分母要怎样变？</text>',
          '<rect x="34" y="72" width="572" height="164" rx="14" fill="' + (st.multOk ? C.goodS : C.sealS) + '" stroke="' + (st.multOk ? C.good : C.seal) + '" stroke-width="3.5"/>',
          st.multOk
            ? '<text x="320" y="128" text-anchor="middle" font-size="26" font-weight="800" fill="' + C.goodD + '">分子：3 + 6 = 9 → 9 ÷ 3 = 【扩大到 3 倍】</text><text x="320" y="192" text-anchor="middle" font-size="27" font-weight="900" fill="' + C.goodD + '">✓ 分母也要 ×3（7×3=21，相当于分母加 14）</text>'
            : '<text x="320" y="128" text-anchor="middle" font-size="26" font-weight="800" fill="' + C.sealD + '">❌ 顺口误选“分母也加 6” → 变成 9/13</text><text x="320" y="192" text-anchor="middle" font-size="24" font-weight="800" fill="' + C.sealD + '">分数基本性质是同时乘或除以相同的数，不能同时加！</text>'
        ].join(""));
        tone = st.multOk ? "ok" : "bad";
        note = st.multOk
          ? "解题方法：看到“分子加几”，先算【新分子扩大到原来的几倍】（3+6=9，是 3 的 3 倍），要使分数大小不变，分母也要【乘 3】（或加上 14）。"
          : "易错提醒：口算时很容易顺口选“分母也加 6”，动笔在旁边写一步 3+6=9（扩大到 3 倍）就不会错了。";
      }

      el.innerHTML = [
        '<div class="dg-wrap">',
        '  <div class="dg-head"><span class="dg-title">互动图解 · 总数变化时分母一起变化与分数基本性质</span><span class="dg-tag">分数重点</span></div>',
        '  <div class="dg-bar">',
        '    <button type="button" class="dg-btn ' + (st.tab === "horse" ? "active" : "") + '" data-tab="horse">① 总数一起变化 (16/21)</button>',
        '    <button type="button" class="dg-btn ' + (st.tab === "frac" ? "active" : "") + '" data-tab="frac">② 分子加几先算扩大几倍 (3/7)</button>',
        "  </div>",
        st.tab === "horse"
          ? '<div class="dg-bar"><button type="button" class="dg-btn ' + (!st.added ? "active" : "") + '" data-h="0">原来：15白 / 20总</button><button type="button" class="dg-btn ok ' + (st.added ? "active" : "") + '" data-h="1">+ 新来 1 匹白马 → 16/21 ✓</button></div>'
          : '<div class="dg-bar"><button type="button" class="dg-btn ok ' + (st.multOk ? "active" : "") + '" data-f="1">✓ 先算扩大到 3 倍</button><button type="button" class="dg-btn bad ' + (!st.multOk ? "active" : "") + '" data-f="0">❌ 看“分母也加 6”错法</button></div>',
        '  <div class="dg-stage">' + svg + "</div>",
        '  <div class="dg-note ' + tone + '">' + note + "</div>",
        "</div>"
      ].join("");
      el.querySelectorAll("[data-tab]").forEach(function (b) { b.addEventListener("click", function () { st.tab = b.getAttribute("data-tab"); draw(); }); });
      el.querySelectorAll("[data-h]").forEach(function (b) { b.addEventListener("click", function () { st.added = b.getAttribute("data-h") === "1"; draw(); }); });
      el.querySelectorAll("[data-f]").forEach(function (b) { b.addEventListener("click", function () { st.multOk = b.getAttribute("data-f") === "1"; draw(); }); });
    }
    draw();
  }

  function renderEm5(el) {
    var st = { tab: "round", roundMode: "min", pts: 5 };
    function draw() {
      var svg = "";
      var note = "";
      var tone = "ok";
      if (st.tab === "round") {
        var digits = st.roundMode === "max"
          ? ["7", "3", "4", "9", "9", "9", "9", "9", "9", "9"]
          : st.roundMode === "min"
          ? ["7", "2", "5", "0", "0", "0", "0", "0", "0", "0"]
          : ["7", "2", "5", "5", "5", "5", "5", "5", "5"];
        var boxes = digits.map(function (d, idx) {
          var x = 28 + idx * 58;
          var hi = idx === 2;
          var isSep = idx === 2 || idx === 6;
          return [
            isSep && digits.length === 10 ? '<line x1="' + (x - 4) + '" y1="74" x2="' + (x - 4) + '" y2="176" stroke="' + C.seal + '" stroke-width="3.5" stroke-dasharray="6,4"/>' : "",
            '<rect x="' + x + '" y="88" width="50" height="72" rx="10" fill="' + (st.roundMode === "bad" ? C.sealS : hi ? C.goodS : "#FFFDF9") + '" stroke="' + (hi ? C.good : C.terra) + '" stroke-width="3"/>',
            '<text x="' + (x + 25) + '" y="136" text-anchor="middle" font-size="30" font-weight="900" fill="' + C.ink + '">' + d + "</text>"
          ].join("");
        }).join("");
        svg = svgWrap(275, [
          '<rect x="8" y="8" width="624" height="259" rx="16" fill="' + C.warm + '"/>',
          '<text x="26" y="44" font-size="22" font-weight="800" fill="' + C.ink + '">四舍五入到亿位是 73 亿 · 十位数按四位分级（亿级 | 万级 | 个级）</text>',
          boxes,
          '<text x="320" y="222" text-anchor="middle" font-size="23" font-weight="800" fill="' + (st.roundMode === "bad" ? C.sealD : C.goodD) + '">' +
            (st.roundMode === "max" ? "✓ 四舍最大：73|4999|9999（千万位填4，后面7位全填9）"
              : st.roundMode === "min" ? "✓ 五入最小：72|5000|0000（千万位填5进位，后面7位全填0）"
              : "❌ 原卷误填 725555555：少写1位成九位数，且后面误全填5") + "</text>"
        ].join(""));
        tone = st.roundMode === "bad" ? "bad" : "ok";
        note = st.roundMode === "bad"
          ? "两处易错提醒：① 没画四位分级线，十位数少写 1 个数位变成九位数；② 五入求最小数时，千万位填 5 已经能向亿位进 1 了，后面 7 位全填【0】才最小。"
          : "按【亿级(2位) | 万级(4位) | 个级(4位)】数清 10 个数位：五入最小是 72|5000|0000，四舍最大是 73|4999|9999。";
      } else if (st.tab === "line") {
        var n = st.pts;
        var coords = [];
        var cx = 175, cy = 158, r = 92;
        for (var i = 0; i < n; i++) {
          var ang = -Math.PI / 2 + (2 * Math.PI * i) / n;
          coords.push([Math.round(cx + r * Math.cos(ang)), Math.round(cy + r * Math.sin(ang))]);
        }
        var segs = [];
        for (var a = 0; a < n; a++) {
          for (var b = a + 1; b < n; b++) {
            segs.push('<line x1="' + coords[a][0] + '" y1="' + coords[a][1] + '" x2="' + coords[b][0] + '" y2="' + coords[b][1] + '" stroke="' + C.terra + '" stroke-width="2.4"/>');
          }
        }
        var dotSvg = coords.map(function (p, idx) {
          return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="8" fill="' + C.good + '"/><text x="' + (p[0] + (p[0] > cx ? 14 : -22)) + '" y="' + (p[1] + 7) + '" font-size="22" font-weight="800">' + (idx + 1) + "</text>";
        }).join("");
        var terms = [];
        for (var t = n - 1; t >= 1; t--) terms.push(t);
        var total = (n * (n - 1)) / 2;
        svg = svgWrap(285, [
          '<rect x="8" y="8" width="624" height="269" rx="16" fill="' + C.warm + '"/>',
          '<text x="26" y="42" font-size="23" font-weight="800" fill="' + C.ink + '">过 ' + n + ' 个点中任意两点画直线 · 按顺序依次连线相加</text>',
          segs.join(""),
          dotSvg,
          '<rect x="320" y="76" width="288" height="164" rx="14" fill="#FFFDF9" stroke="' + C.good + '" stroke-width="3.5"/>',
          '<text x="464" y="122" text-anchor="middle" font-size="23" font-weight="800" fill="' + C.ink + '">按顺序连线算式：</text>',
          '<text x="464" y="166" text-anchor="middle" font-size="25" font-weight="900" fill="' + C.terraD + '">' + terms.join(" + ") + "</text>",
          '<text x="464" y="216" text-anchor="middle" font-size="32" font-weight="900" fill="' + C.goodD + '>= ' + total + " 条 ✓</text>"
        ].join(""));
        note = "切换点数试一试：" + n + " 个点画直线，第 1 个点往后连 " + (n - 1) + " 条，第 2 个点往后连 " + (n - 2) + " 条……算式【" + terms.join("+") + " = " + total + " 条】，清楚又不重不漏。";
      } else {
        svg = svgWrap(280, [
          '<rect x="8" y="8" width="624" height="264" rx="16" fill="' + C.warm + '"/>',
          '<rect x="24" y="26" width="288" height="224" rx="14" fill="#FFFDF9" stroke="' + C.terra + '" stroke-width="3"/>',
          '<text x="40" y="64" font-size="22" font-weight="800" fill="' + C.terraD + '">比 5 倍少 20 米 = 320 米</text>',
          '<text x="40" y="114" font-size="23" font-weight="800" fill="' + C.ink + '">先加 20 米凑满整 5 倍：</text>',
          '<text x="40" y="164" font-size="26" font-weight="900" fill="' + C.goodD + '">(320 + 20) ÷ 5 = 68米</text>',
          '<text x="40" y="214" font-size="21" font-weight="700" fill="' + C.sealD + '">❌ 不能写成 320÷5+20</text>',
          '<rect x="328" y="26" width="288" height="224" rx="14" fill="#FFFDF9" stroke="' + C.good + '" stroke-width="3"/>',
          '<text x="344" y="64" font-size="22" font-weight="800" fill="' + C.goodD + '">相向54km（速度和27）距27km</text>',
          '<text x="344" y="116" font-size="23" font-weight="800" fill="' + C.ink + '">① 相遇前：(54−27)÷27 = 1h</text>',
          '<text x="344" y="166" font-size="23" font-weight="800" fill="' + C.goodD + '">② 相遇后：(54+27)÷27 = 3h</text>',
          '<text x="344" y="214" font-size="21" font-weight="700" fill="' + C.sealD + '">分相遇前和相遇后两种情况</text>'
        ].join(""));
        note = "画线段图看清楚两类应用题：①“比 5 倍少 20 米”反求 1 份，要先加 20 凑满 5 倍再除以 5；② 相向而行问何时相距某距离，要分相遇前和相遇后两种情况。";
      }

      el.innerHTML = [
        '<div class="dg-wrap">',
        '  <div class="dg-head"><span class="dg-title">互动图解 · 十位数四位分级、连直线计数与线段图分析</span><span class="dg-tag">综合练习</span></div>',
        '  <div class="dg-bar">',
        '    <button type="button" class="dg-btn ' + (st.tab === "round" ? "active" : "") + '" data-tab="round">① 十位数四位分级</button>',
        '    <button type="button" class="dg-btn ' + (st.tab === "line" ? "active" : "") + '" data-tab="line">② 按顺序连直线计数</button>',
        '    <button type="button" class="dg-btn ' + (st.tab === "seg" ? "active" : "") + '" data-tab="seg">③ 几倍少几与相向两种情况</button>',
        "  </div>",
        st.tab === "round"
          ? '<div class="dg-bar"><button type="button" class="dg-btn ok ' + (st.roundMode === "min" ? "active" : "") + '" data-r="min">✓ 五入最小 7250000000</button><button type="button" class="dg-btn ok ' + (st.roundMode === "max" ? "active" : "") + '" data-r="max">✓ 四舍最大 7349999999</button><button type="button" class="dg-btn bad ' + (st.roundMode === "bad" ? "active" : "") + '" data-r="bad">❌ 看 725555555 错法</button></div>'
          : st.tab === "line"
          ? '<div class="dg-bar">' + [4, 5, 6, 7].map(function (n) {
              return '<button type="button" class="dg-btn ok ' + (st.pts === n ? "active" : "") + '" data-n="' + n + '">' + n + " 个点 (" + ((n * (n - 1)) / 2) + "条)</button>";
            }).join("") + "</div>"
          : "",
        '  <div class="dg-stage">' + svg + "</div>",
        '  <div class="dg-note ' + tone + '">' + note + "</div>",
        "</div>"
      ].join("");
      el.querySelectorAll("[data-tab]").forEach(function (b) { b.addEventListener("click", function () { st.tab = b.getAttribute("data-tab"); draw(); }); });
      el.querySelectorAll("[data-r]").forEach(function (b) { b.addEventListener("click", function () { st.roundMode = b.getAttribute("data-r"); draw(); }); });
      el.querySelectorAll("[data-n]").forEach(function (b) { b.addEventListener("click", function () { st.pts = Number(b.getAttribute("data-n")); draw(); }); });
    }
    draw();
  }

  function renderEe1(el) {
    var st = { tab: "and", symOk: true };
    function draw() {
      var svg = "";
      var note = "";
      var tone = "ok";
      if (st.tab === "and") {
        svg = svgWrap(285, [
          '<rect x="8" y="8" width="624" height="269" rx="16" fill="' + C.warm + '"/>',
          '<text x="26" y="44" font-size="23" font-weight="800" fill="' + C.ink + '">阅读填表：and 前后要填【同类的并列动作短语】</text>',
          '<rect x="26" y="76" width="248" height="86" rx="14" fill="' + C.goodS + '" stroke="' + C.good + '" stroke-width="3"/>',
          '<text x="150" y="114" text-anchor="middle" font-size="22" font-weight="800" fill="' + C.goodD + '">动作 1（动词开头）</text>',
          '<text x="150" y="148" text-anchor="middle" font-size="23" font-weight="900" fill="' + C.ink + '">swim in the sea</text>',
          '<text x="308" y="128" text-anchor="middle" font-size="26" font-weight="900" fill="' + C.terraD + '">and</text>',
          '<rect x="344" y="76" width="268" height="86" rx="14" fill="' + (st.symOk ? C.goodS : C.sealS) + '" stroke="' + (st.symOk ? C.good : C.seal) + '" stroke-width="3.5"/>',
          '<text x="478" y="114" text-anchor="middle" font-size="22" font-weight="800" fill="' + (st.symOk ? C.goodD : C.sealD) + '">' + (st.symOk ? "动作 2（动词开头 ✓）" : "❌ 误抄成名词短语") + "</text>",
          '<text x="478" y="148" text-anchor="middle" font-size="23" font-weight="900" fill="' + (st.symOk ? C.goodD : C.sealD) + '">' + (st.symOk ? "make sandcastles" : "clear blue sea ❌") + "</text>",
          '<line x1="120" y1="216" x2="520" y2="' + (st.symOk ? "216" : "242") + '" stroke="' + (st.symOk ? C.good : C.seal) + '" stroke-width="6" stroke-linecap="round"/>',
          '<polygon points="320,218 302,254 338,254" fill="' + C.terraD + '"/>'
        ].join(""));
        tone = st.symOk ? "ok" : "bad";
        note = st.symOk
          ? "阅读填表看到【A and ___】：先看前面 A 是动词短语 swim...，回原文接着往后找第二个动词短语【make sandcastles】，前后词性一致。"
          : "原卷错因：看到原文 swim in the clear blue sea，顺手把句尾名词短语 clear blue sea 抄到了 and 后面，漏掉了第二个动作。";
      } else {
        svg = svgWrap(275, [
          '<rect x="8" y="8" width="624" height="259" rx="16" fill="' + C.warm + '"/>',
          '<rect x="26" y="28" width="284" height="218" rx="14" fill="' + C.goodS + '" stroke="' + C.good + '" stroke-width="3.5"/>',
          '<text x="168" y="80" text-anchor="middle" font-size="38" font-weight="900" fill="' + C.goodD + '">s - e - e</text>',
          '<text x="168" y="132" text-anchor="middle" font-size="24" font-weight="800" fill="' + C.ink + '">两个 e 像两只眼睛</text>',
          '<text x="168" y="178" text-anchor="middle" font-size="23" font-weight="800" fill="' + C.goodD + '">动词【看见】：see leaves</text>',
          '<rect x="330" y="28" width="284" height="218" rx="14" fill="#FFFDF9" stroke="' + C.terra + '" stroke-width="3.5"/>',
          '<text x="472" y="80" text-anchor="middle" font-size="38" font-weight="900" fill="' + C.terraD + '">s - e - a</text>',
          '<text x="472" y="132" text-anchor="middle" font-size="24" font-weight="800" fill="' + C.ink + '">带字母 a 表示大海</text>',
          '<text x="472" y="178" text-anchor="middle" font-size="23" font-weight="800" fill="' + C.terraD + '">名词【大海】：in the sea</text>'
        ].join(""));
        note = "同音词按意思核对字母：climb the Great Wall and 【see】 red leaves（用眼睛去看红叶写 s-e-e，不要抄成大海 s-e-a）。";
      }

      el.innerHTML = [
        '<div class="dg-wrap">',
        '  <div class="dg-head"><span class="dg-title">互动图解 · 阅读填表 and 并列动作与 see / sea 同音词</span><span class="dg-tag">阅读与词汇</span></div>',
        '  <div class="dg-bar">',
        '    <button type="button" class="dg-btn ' + (st.tab === "and" ? "active" : "") + '" data-tab="and">① and 前后填同类动作短语</button>',
        '    <button type="button" class="dg-btn ' + (st.tab === "see" ? "active" : "") + '" data-tab="see">② see（看见）与 sea（大海）</button>',
        "  </div>",
        st.tab === "and"
          ? '<div class="dg-bar"><button type="button" class="dg-btn ok ' + (st.symOk ? "active" : "") + '" data-s="1">✓ 填同类动作 make sandcastles</button><button type="button" class="dg-btn bad ' + (!st.symOk ? "active" : "") + '" data-s="0">❌ 看误抄句尾名词的错法</button></div>'
          : "",
        '  <div class="dg-stage">' + svg + "</div>",
        '  <div class="dg-note ' + tone + '">' + note + "</div>",
        "</div>"
      ].join("");
      el.querySelectorAll("[data-tab]").forEach(function (b) { b.addEventListener("click", function () { st.tab = b.getAttribute("data-tab"); draw(); }); });
      el.querySelectorAll("[data-s]").forEach(function (b) { b.addEventListener("click", function () { st.symOk = b.getAttribute("data-s") === "1"; draw(); }); });
    }
    draw();
  }

  function renderEe2(el) {
    var st = { tab: "plural", hasArticle: false };
    function draw() {
      var svg = "";
      var note = "";
      if (st.tab === "plural") {
        svg = svgWrap(280, [
          '<rect x="8" y="8" width="624" height="264" rx="16" fill="' + C.warm + '"/>',
          '<rect x="24" y="28" width="286" height="220" rx="14" fill="' + C.goodS + '" stroke="' + C.good + '" stroke-width="3.5"/>',
          '<text x="167" y="66" text-anchor="middle" font-size="23" font-weight="900" fill="' + C.goodD + '">无生命 -o 结尾 → 直接 +s</text>',
          '<text x="167" y="118" text-anchor="middle" font-size="27" font-weight="900" fill="' + C.goodD + '">photo → photos ✓</text>',
          '<text x="167" y="164" text-anchor="middle" font-size="25" font-weight="800" fill="' + C.ink + '">piano → pianos</text>',
          '<text x="167" y="208" text-anchor="middle" font-size="25" font-weight="800" fill="' + C.ink + '">zoo → zoos</text>',
          '<rect x="330" y="28" width="286" height="220" rx="14" fill="#FFFDF9" stroke="' + C.terra + '" stroke-width="3"/>',
          '<text x="473" y="66" text-anchor="middle" font-size="23" font-weight="900" fill="' + C.terraD + '">有生命 -o 结尾 → +es</text>',
          '<text x="473" y="122" text-anchor="middle" font-size="25" font-weight="800" fill="' + C.terraD + '">tomato → tomatoes</text>',
          '<text x="473" y="170" text-anchor="middle" font-size="25" font-weight="800" fill="' + C.terraD + '">potato → potatoes</text>',
          '<text x="473" y="216" text-anchor="middle" font-size="22" font-weight="800" fill="' + C.sealD + '">❌ 不写 photoes！</text>'
        ].join(""));
        note = "区分 -o 结尾名词复数：photo（照片）、piano（钢琴）、zoo（动物园）表示无生命事物，复数直接加【-s】（take photos）；tomato、potato 变复数加 -es。";
      } else if (st.tab === "ui") {
        svg = svgWrap(270, [
          '<rect x="8" y="8" width="624" height="254" rx="16" fill="' + C.warm + '"/>',
          '<text x="26" y="44" font-size="23" font-weight="800" fill="' + C.ink + '">字母组合 ui 发音辨析（前三个都读长音 /uː/ → 相同选 S）</text>',
          '<rect x="26" y="74" width="136" height="136" rx="14" fill="' + C.goodS + '" stroke="' + C.good + '" stroke-width="3.5"/><text x="94" y="132" text-anchor="middle" font-size="28" font-weight="900" fill="' + C.goodD + '">juice</text><text x="94" y="180" text-anchor="middle" font-size="24" font-weight="800" fill="' + C.goodD + '">/uː/</text>',
          '<rect x="174" y="74" width="136" height="136" rx="14" fill="' + C.goodS + '" stroke="' + C.good + '" stroke-width="3.5"/><text x="242" y="132" text-anchor="middle" font-size="28" font-weight="900" fill="' + C.goodD + '">fruit</text><text x="242" y="180" text-anchor="middle" font-size="24" font-weight="800" fill="' + C.goodD + '">/uː/</text>',
          '<rect x="322" y="74" width="136" height="136" rx="14" fill="' + C.goodS + '" stroke="' + C.good + '" stroke-width="3.5"/><text x="390" y="132" text-anchor="middle" font-size="28" font-weight="900" fill="' + C.goodD + '">suit</text><text x="390" y="180" text-anchor="middle" font-size="24" font-weight="800" fill="' + C.goodD + '">/uː/</text>',
          '<rect x="472" y="74" width="142" height="136" rx="14" fill="' + C.sealS + '" stroke="' + C.seal + '" stroke-width="3.5"/><text x="543" y="132" text-anchor="middle" font-size="26" font-weight="900" fill="' + C.sealD + '">biscuit</text><text x="543" y="180" text-anchor="middle" font-size="24" font-weight="800" fill="' + C.sealD + '">/ɪ/ 不同</text>'
        ].join(""));
        note = "发音小结：“穿西装（suit）喝果汁（juice）吃水果（fruit）”三个词里的 ui 都发长音 /uː/（发音相同选 S）；biscuit 里的 ui 发短音 /ɪ/（不同选 D）。";
      } else {
        svg = svgWrap(270, [
          '<rect x="8" y="8" width="624" height="254" rx="16" fill="' + C.warm + '"/>',
          '<text x="26" y="44" font-size="24" font-weight="800" fill="' + C.ink + '">by + 交通工具用法：先看交通工具前面有没有冠词 a / the</text>',
          '<rect x="36" y="76" width="568" height="154" rx="14" fill="' + C.goodS + '" stroke="' + C.good + '" stroke-width="3.5"/>',
          !st.hasArticle
            ? '<text x="320" y="134" text-anchor="middle" font-size="28" font-weight="900" fill="' + C.goodD + '">People go around 【by】 boat.</text><text x="320" y="188" text-anchor="middle" font-size="23" font-weight="800" fill="' + C.ink + '">中间不加冠词 + 单数交通工具 → 用 by（by bus / by bike）</text>'
            : '<text x="320" y="134" text-anchor="middle" font-size="28" font-weight="900" fill="' + C.terraD + '">People sit 【in a】 boat / 【on a】 bus.</text><text x="320" y="188" text-anchor="middle" font-size="23" font-weight="800" fill="' + C.ink + '">前面有冠词 a / the 时 → 不用 by，改用 in / on</text>'
        ].join(""));
        note = "判断方法：空格后面直接跟单数交通工具 boat / bus（中间没有 a 或 the），表示乘坐某种交通工具就填【by】。";
      }

      el.innerHTML = [
        '<div class="dg-wrap">',
        '  <div class="dg-head"><span class="dg-title">互动图解 · photos 复数、ui 发音辨析与 by + 交通工具</span><span class="dg-tag">词汇与语音</span></div>',
        '  <div class="dg-bar">',
        '    <button type="button" class="dg-btn ' + (st.tab === "plural" ? "active" : "") + '" data-tab="plural">① -o 结尾名词复数</button>',
        '    <button type="button" class="dg-btn ' + (st.tab === "ui" ? "active" : "") + '" data-tab="ui">② ui 发音辨析</button>',
        '    <button type="button" class="dg-btn ' + (st.tab === "by" ? "active" : "") + '" data-tab="by">③ by + 交通工具用法</button>',
        "  </div>",
        st.tab === "by"
          ? '<div class="dg-bar"><button type="button" class="dg-btn ok ' + (!st.hasArticle ? "active" : "") + '" data-a="0">无冠词：___ boat → by</button><button type="button" class="dg-btn ' + (st.hasArticle ? "active" : "") + '" data-a="1">有冠词：___ a boat → in</button></div>'
          : "",
        '  <div class="dg-stage">' + svg + "</div>",
        '  <div class="dg-note ok">' + note + "</div>",
        "</div>"
      ].join("");
      el.querySelectorAll("[data-tab]").forEach(function (b) { b.addEventListener("click", function () { st.tab = b.getAttribute("data-tab"); draw(); }); });
      el.querySelectorAll("[data-a]").forEach(function (b) { b.addEventListener("click", function () { st.hasArticle = b.getAttribute("data-a") === "1"; draw(); }); });
    }
    draw();
  }

  function renderEe3(el) {
    var st = { mode: "past" };
    function draw() {
      var cfg = {
        now: {
          tag: "经常发生的时间词：every summer / usually / often",
          sent: "He 【takes】 photos every summer.",
          sub: "一般现在时 · 第三人称单数主语 he / she 动词加 -s（takes / studies）",
          color: C.terraD,
          bg: "#FFFDF9"
        },
        past: {
          tag: "过去的时间词：yesterday / last week / two days ago",
          sent: "He 【took】 photos yesterday.",
          sub: "一般过去时 · 肯定句动词用过去式（take→took, study→studied）",
          color: C.goodD,
          bg: C.goodS
        },
        did: {
          tag: "句子里出现助动词 Did / didn't",
          sent: "【Did】 he 【take】 photos? / He 【didn't take】 photos.",
          sub: "Did / didn't 已经表示过去时 → 后面的动词一定要用原形 take！",
          color: C.sealD,
          bg: C.sealS
        }
      }[st.mode];

      var svg = svgWrap(280, [
        '<rect x="8" y="8" width="624" height="264" rx="16" fill="' + C.warm + '"/>',
        '<text x="26" y="46" font-size="23" font-weight="800" fill="' + C.ink + '">' + cfg.tag + "</text>",
        '<rect x="28" y="72" width="584" height="110" rx="14" fill="' + cfg.bg + '" stroke="' + cfg.color + '" stroke-width="3.5"/>',
        '<text x="320" y="138" text-anchor="middle" font-size="25" font-weight="900" fill="' + cfg.color + '">' + cfg.sent + "</text>",
        '<text x="320" y="230" text-anchor="middle" font-size="22" font-weight="800" fill="' + C.ink + '">' + cfg.sub + "</text>"
      ].join(""));

      var note = st.mode === "now"
        ? "第 1 步先圈时间词：看到 every summer / usually 表示经常发生的动作，用一般现在时（注意 He / She 后面动词加 -s）。"
        : st.mode === "past"
        ? "看到 yesterday / last Sunday / ... ago 表示过去的时间，肯定句里动词用过去式：take → took，go → went，辅音字母+y 结尾 study → studied。"
        : "重点语法规则：只要句子里有助动词【Did】或【didn't】，后面的实义动词一定要用【动词原形 take / study】，不能再用过去式。";

      el.innerHTML = [
        '<div class="dg-wrap">',
        '  <div class="dg-head"><span class="dg-title">互动图解 · 时间词判断时态与 Did / didn\'t 后接动词原形</span><span class="dg-tag">时态对比</span></div>',
        '  <div class="dg-bar">',
        '    <button type="button" class="dg-btn ' + (st.mode === "now" ? "active" : "") + '" data-m="now">① 一般现在时 (every summer)</button>',
        '    <button type="button" class="dg-btn ok ' + (st.mode === "past" ? "active" : "") + '" data-m="past">② 一般过去时 (yesterday → took)</button>',
        '    <button type="button" class="dg-btn bad ' + (st.mode === "did" ? "active" : "") + '" data-m="did">③ 有 Did / didn\'t 用动词原形</button>',
        "  </div>",
        '  <div class="dg-stage">' + svg + "</div>",
        '  <div class="dg-note ok">' + note + "</div>",
        "</div>"
      ].join("");
      el.querySelectorAll("[data-m]").forEach(function (b) { b.addEventListener("click", function () { st.mode = b.getAttribute("data-m"); draw(); }); });
    }
    draw();
  }

  var RENDERERS = {
    km1: renderKm1,
    km2: renderKm2,
    km3: renderKm3,
    km4: renderKm4,
    ke1: renderKe1,
    ke2: renderKe2,
    ke3: renderKe3,
    em1: renderEm1,
    em2: renderEm2,
    em3: renderEm3,
    em4: renderEm4,
    em5: renderEm5,
    ee1: renderEe1,
    ee2: renderEe2,
    ee3: renderEe3
  };

  window.CORE_CLINIC_DIAGRAMS = {
    render: function (diagramId, mountEl) {
      if (!mountEl) return;
      ensureStyle();
      var fn = RENDERERS[diagramId];
      if (!fn) {
        mountEl.innerHTML = '<div class="dg-note">图解模块加载中（' + String(diagramId || "") + "）</div>";
        return;
      }
      fn(mountEl);
    }
  };
})();
