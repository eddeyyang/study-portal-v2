/* 12 套真原题手动指针拖拽实验台 + 4 幅原卷 1:1 复刻几何图（Pointer Events + setPointerCapture + 点击无障碍双支持） */
(function () {
  "use strict";

  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  window.__SPRINT_CLAMPED_DPR__ = DPR;

  var audioCtx = null;
  function playSnapTone(ok) {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = ok ? "triangle" : "sine";
      osc.frequency.value = ok ? 587.33 : 230;
      gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + (ok ? 0.16 : 0.22));
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + (ok ? 0.17 : 0.23));
    } catch (err) {
      window.__lastToneFallback = String(err && err.message ? err.message : err);
    }
  }

  function svgPoint(svg, clientX, clientY) {
    var rect = svg.getBoundingClientRect();
    var vb = svg.viewBox && svg.viewBox.baseVal;
    var vw = (vb && vb.width) || 680;
    var vh = (vb && vb.height) || 280;
    var x = ((clientX - rect.left) / Math.max(1, rect.width)) * vw;
    var y = ((clientY - rect.top) / Math.max(1, rect.height)) * vh;
    return { x: x, y: y };
  }

  /* 通用磁贴指针拖拽 + 点选归槽引擎 */
  function bindMagnetBoard(root, opts) {
    opts = opts || {};
    var selectedTile = null;
    var tiles = Array.prototype.slice.call(root.querySelectorAll(".magnet-tile"));
    var slots = Array.prototype.slice.call(root.querySelectorAll(".drop-slot"));

    function checkProgress() {
      var filled = slots.filter(function (s) { return s.classList.contains("is-filled"); }).length;
      if (typeof opts.onProgress === "function") {
        opts.onProgress(filled, slots.length);
      }
    }

    function attemptDrop(tile, slot) {
      if (!tile || !slot) return false;
      if (slot.classList.contains("is-filled") && !opts.allowReplace) return false;
      var val = tile.getAttribute("data-val") || "";
      var acceptRaw = slot.getAttribute("data-accept") || "";
      var accepts = acceptRaw.split("|");
      var ok = accepts.indexOf(val) !== -1;
      if (ok) {
        slot.textContent = tile.getAttribute("data-fill-label") || val;
        slot.classList.remove("is-hover", "is-wrong-flash");
        slot.classList.add("is-filled");
        slot.setAttribute("data-filled-val", val);
        if (tile.getAttribute("data-reusable") !== "1") {
          tile.classList.add("is-used");
        }
        playSnapTone(true);
        if (typeof opts.onMatch === "function") {
          opts.onMatch(slot, tile, val);
        }
        checkProgress();
        return true;
      } else {
        slot.classList.remove("is-hover");
        slot.classList.add("is-wrong-flash");
        playSnapTone(false);
        if (typeof opts.onWrong === "function") {
          opts.onWrong(slot, tile, val);
        }
        setTimeout(function () {
          slot.classList.remove("is-wrong-flash");
        }, 560);
        return false;
      }
    }

    function findSlotAt(cx, cy) {
      for (var i = 0; i < slots.length; i++) {
        var r = slots[i].getBoundingClientRect();
        if (cx >= r.left - 10 && cx <= r.right + 10 && cy >= r.top - 10 && cy <= r.bottom + 10) {
          return slots[i];
        }
      }
      return null;
    }

    tiles.forEach(function (tile) {
      tile.addEventListener("pointerdown", function (e) {
        if (tile.classList.contains("is-used")) return;
        e.preventDefault();
        var startX = e.clientX;
        var startY = e.clientY;
        var moved = false;
        var ghost = null;

        try {
          tile.setPointerCapture(e.pointerId);
        } catch (err) {
          window.__lastPointerErr = String(err);
        }

        function onMove(ev) {
          var dx = ev.clientX - startX;
          var dy = ev.clientY - startY;
          if (!moved && Math.hypot(dx, dy) > 5) {
            moved = true;
            ghost = document.createElement("div");
            ghost.className = "drag-ghost";
            ghost.textContent = tile.textContent;
            document.body.appendChild(ghost);
          }
          if (moved && ghost) {
            ghost.style.left = ev.clientX + "px";
            ghost.style.top = ev.clientY + "px";
            var hit = findSlotAt(ev.clientX, ev.clientY);
            slots.forEach(function (s) {
              s.classList.toggle("is-hover", s === hit && !s.classList.contains("is-filled"));
            });
          }
        }

        function onUp(ev) {
          tile.removeEventListener("pointermove", onMove);
          tile.removeEventListener("pointerup", onUp);
          tile.removeEventListener("pointercancel", onUp);
          if (ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost);
          slots.forEach(function (s) { s.classList.remove("is-hover"); });

          if (moved) {
            var target = findSlotAt(ev.clientX, ev.clientY);
            if (target) attemptDrop(tile, target);
            selectedTile = null;
            tiles.forEach(function (t) { t.style.outline = ""; });
          } else {
            if (selectedTile === tile) {
              selectedTile = null;
              tile.style.outline = "";
            } else {
              selectedTile = tile;
              tiles.forEach(function (t) {
                t.style.outline = t === tile ? "3px solid #D94E28" : "";
              });
              if (slots.length === 1 && !slots[0].classList.contains("is-filled")) {
                attemptDrop(tile, slots[0]);
                selectedTile = null;
                tile.style.outline = "";
              }
            }
          }
        }

        tile.addEventListener("pointermove", onMove);
        tile.addEventListener("pointerup", onUp);
        tile.addEventListener("pointercancel", onUp);
      });
    });

    slots.forEach(function (slot) {
      slot.addEventListener("click", function () {
        if (selectedTile && !selectedTile.classList.contains("is-used")) {
          var used = selectedTile;
          attemptDrop(used, slot);
          selectedTile = null;
          tiles.forEach(function (t) { t.style.outline = ""; });
        }
      });
    });
  }

  /* ================= 4 幅原卷 1:1 复刻几何图 ================= */
  window.renderDrillFigure = function (figureId) {
    if (figureId === "fig-trapezoid-eq3") {
      return (
        '<svg viewBox="0 0 540 230" role="img" aria-label="小卷子20梯形ABCD下底中点E等积三角形原图">' +
        '<defs><pattern id="diagShadeA" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">' +
        '<line x1="0" y1="0" x2="0" y2="8" stroke="#18588E" stroke-width="2.4" opacity="0.38"/></pattern></defs>' +
        '<polygon points="165,44 385,44 480,186 70,186" fill="#FFFFFF" stroke="#1C252E" stroke-width="2.6"/>' +
        '<polygon points="385,44 275,186 480,186" fill="url(#diagShadeA)" stroke="#18588E" stroke-width="2.5"/>' +
        '<line x1="165" y1="44" x2="275" y2="186" stroke="#52606D" stroke-width="1.9" stroke-dasharray="6 4"/>' +
        '<line x1="165" y1="44" x2="480" y2="186" stroke="#52606D" stroke-width="1.9" stroke-dasharray="6 4"/>' +
        '<line x1="385" y1="44" x2="70" y2="186" stroke="#52606D" stroke-width="1.9" stroke-dasharray="6 4"/>' +
        '<line x1="172" y1="180" x2="172" y2="192" stroke="#D94E28" stroke-width="2.6"/>' +
        '<line x1="178" y1="180" x2="178" y2="192" stroke="#D94E28" stroke-width="2.6"/>' +
        '<line x1="374" y1="180" x2="374" y2="192" stroke="#D94E28" stroke-width="2.6"/>' +
        '<line x1="380" y1="180" x2="380" y2="192" stroke="#D94E28" stroke-width="2.6"/>' +
        '<circle cx="275" cy="186" r="5" fill="#D94E28"/>' +
        '<text x="150" y="36" font-size="18" font-weight="700" fill="#1C252E">D</text>' +
        '<text x="392" y="36" font-size="18" font-weight="700" fill="#1C252E">C</text>' +
        '<text x="48" y="196" font-size="18" font-weight="700" fill="#1C252E">A</text>' +
        '<text x="242" y="214" font-size="17" font-weight="700" fill="#D94E28">E（AB中点）</text>' +
        '<text x="488" y="196" font-size="18" font-weight="700" fill="#1C252E">B</text>' +
        '<text x="355" y="148" font-size="16" font-weight="700" fill="#18588E">阴影 △CEB</text>' +
        '</svg>'
      );
    }
    if (figureId === "fig-square-blank") {
      return (
        '<svg viewBox="0 0 500 245" role="img" aria-label="小卷子20正方形边长20mm内含EF=13mm阴影求空白面积原图">' +
        '<rect x="145" y="30" width="180" height="180" fill="#E6F4EE" stroke="#1C252E" stroke-width="2.6"/>' +
        '<polygon points="215,30 172,210 289,210" fill="#FCEEE9" stroke="#D94E28" stroke-width="2.5"/>' +
        '<line x1="215" y1="30" x2="215" y2="210" stroke="#D94E28" stroke-width="1.8" stroke-dasharray="5 4"/>' +
        '<rect x="215" y="198" width="12" height="12" fill="none" stroke="#D94E28" stroke-width="1.6"/>' +
        '<text x="122" y="26" font-size="17" font-weight="700" fill="#1C252E">A</text>' +
        '<text x="332" y="26" font-size="17" font-weight="700" fill="#1C252E">D</text>' +
        '<text x="122" y="218" font-size="17" font-weight="700" fill="#1C252E">B</text>' +
        '<text x="332" y="218" font-size="17" font-weight="700" fill="#1C252E">C</text>' +
        '<text x="165" y="232" font-size="16" font-weight="700" fill="#D94E28">E</text>' +
        '<text x="284" y="232" font-size="16" font-weight="700" fill="#D94E28">F</text>' +
        '<text x="200" y="232" font-size="16" font-weight="700" fill="#D94E28">EF = 13 mm</text>' +
        '<text x="342" y="126" font-size="17" font-weight="700" fill="#1C252E">边长 20 mm</text>' +
        '<text x="152" y="92" font-size="15.5" font-weight="700" fill="#1E6B52">空白?</text>' +
        '<text x="266" y="92" font-size="15.5" font-weight="700" fill="#1E6B52">空白?</text>' +
        '<text x="202" y="168" font-size="15.5" font-weight="700" fill="#D94E28">阴影</text>' +
        '</svg>'
      );
    }
    if (figureId === "fig-intersect-angles") {
      return (
        '<svg viewBox="0 0 520 240" role="img" aria-label="周练卷10相交线与直角∠5求∠2∠3∠4原图">' +
        '<line x1="65" y1="118" x2="455" y2="118" stroke="#1C252E" stroke-width="3"/>' +
        '<line x1="145" y1="30" x2="385" y2="215" stroke="#18588E" stroke-width="3"/>' +
        '<line x1="252" y1="118" x2="252" y2="222" stroke="#B45A3C" stroke-width="3"/>' +
        '<rect x="234" y="118" width="18" height="18" fill="#FBF0EC" stroke="#B45A3C" stroke-width="2"/>' +
        '<path d="M 212 118 A 40 40 0 0 1 223 90" fill="none" stroke="#D94E28" stroke-width="2.4"/>' +
        '<path d="M 223 90 A 42 42 0 0 1 294 118" fill="none" stroke="#1E6B52" stroke-width="2.4"/>' +
        '<path d="M 292 118 A 40 40 0 0 1 283 142" fill="none" stroke="#18588E" stroke-width="2.2"/>' +
        '<path d="M 252 162 A 44 44 0 0 0 286 144" fill="none" stroke="#D94E28" stroke-width="2.4"/>' +
        '<text x="140" y="106" font-size="17" font-weight="700" fill="#D94E28">∠1 = 45°</text>' +
        '<text x="278" y="84" font-size="17" font-weight="700" fill="#1E6B52">∠2 = ?</text>' +
        '<text x="308" y="145" font-size="17" font-weight="700" fill="#18588E">∠3</text>' +
        '<text x="262" y="188" font-size="17" font-weight="700" fill="#D94E28">∠4 = ?</text>' +
        '<text x="172" y="162" font-size="16.5" font-weight="700" fill="#B45A3C">∠5 (直角90°)</text>' +
        '</svg>'
      );
    }
    if (figureId === "fig-circle-semicircle") {
      return (
        '<svg viewBox="0 0 520 230" role="img" aria-label="周练卷10长方形内1个整圆与1个半圆总长15厘米求宽原图">' +
        '<rect x="85" y="34" width="270" height="140" fill="#FFFFFF" stroke="#1C252E" stroke-width="2.8"/>' +
        '<circle cx="155" cy="104" r="70" fill="#E7F1FA" stroke="#18588E" stroke-width="2.6"/>' +
        '<path d="M 355 34 A 70 70 0 0 0 355 174 Z" fill="#FBF0EC" stroke="#B45A3C" stroke-width="2.6"/>' +
        '<line x1="85" y1="104" x2="225" y2="104" stroke="#18588E" stroke-width="1.8" stroke-dasharray="5 4"/>' +
        '<line x1="285" y1="104" x2="355" y2="104" stroke="#B45A3C" stroke-width="1.8" stroke-dasharray="5 4"/>' +
        '<circle cx="155" cy="104" r="4" fill="#18588E"/>' +
        '<circle cx="355" cy="104" r="4" fill="#B45A3C"/>' +
        '<line x1="85" y1="196" x2="355" y2="196" stroke="#1C252E" stroke-width="2"/>' +
        '<text x="165" y="218" font-size="17.5" font-weight="700" fill="#1C252E">长 = 15 厘米（2r + r = 3r）</text>' +
        '<text x="368" y="110" font-size="18" font-weight="700" fill="#D94E28">宽 = ? 厘米</text>' +
        '</svg>'
      );
    }
    return "";
  };

  /* ================= 12 套真原题手动拖拽实验舞台 ================= */
  window.renderLabPlayground = function (labId, mount, api) {
    mount.innerHTML = "";
    api = api || {};
    var initSubTab = (typeof api.initialSubTab === "number") ? api.initialSubTab : 0;
    function notifySubTab(idx) { if (typeof api.onSubTab === "function") api.onSubTab(idx); }
    function regSetter(fn) { if (typeof api.registerTabSetter === "function") api.registerTabSetter(fn); }

    /* 1. 哥哥数学A：小卷子20/22 几何三合一直接指针拖拽台 */
    if (labId === "km-lab-geo") {
      var st = { tab: Math.max(0, Math.min(2, initSubTab)), found: { d1: false, d2: false, d3: false }, curPos: { x: 385, y: 52 }, slideX: 0, scale: api.getTangle("kmScale", 3) };
      regSetter(function (idx) { st.tab = Math.max(0, Math.min(2, idx)); drawKmGeo(); });

      function drawKmGeo() {
        notifySubTab(st.tab);
        var foundCount = (st.found.d1 ? 1 : 0) + (st.found.d2 ? 1 : 0) + (st.found.d3 ? 1 : 0);
        var html =
          '<div class="lab-sub-pills">' +
          '<button type="button" class="lab-sub-pill ' + (st.tab === 0 ? "is-on" : "") + '" data-subtab="0">① 拖红球抓3个等积三角形 (' + foundCount + '/3)</button>' +
          '<button type="button" class="lab-sub-pill ' + (st.tab === 1 ? "is-on" : "") + '" data-subtab="1">② 按住阴影三角板拖开看空白</button>' +
          '<button type="button" class="lab-sub-pill ' + (st.tab === 2 ? "is-on" : "") + '" data-subtab="2">③ 拖放大手柄看 ' + st.scale + '×' + st.scale + '=' + (st.scale * st.scale) + ' 倍</button>' +
          '</div>';

        if (st.tab === 0) {
          html +=
            '<div class="svg-drag-stage"><svg id="kmTrapSvg" viewBox="0 0 640 255">' +
            '<line x1="55" y1="52" x2="585" y2="52" stroke="#18588E" stroke-width="1.5" stroke-dasharray="6 4"/>' +
            '<text x="455" y="38" font-size="15" font-weight="700" fill="#18588E">平行顶轨 DC（高处处相等）</text>' +
            '<polygon points="185,52 405,52 515,205 95,205" fill="#FFFFFF" stroke="#1C252E" stroke-width="2.6"/>' +
            '<polygon points="405,52 305,205 515,205" fill="rgba(24,88,142,0.18)" stroke="#18588E" stroke-width="2.4"/>' +
            (st.found.d1 ? '<polygon points="185,52 305,205 515,205" fill="rgba(30,107,82,0.18)" stroke="#1E6B52" stroke-width="2.2"/>' : '') +
            (st.found.d2 ? '<polygon points="405,52 95,205 305,205" fill="rgba(180,90,60,0.18)" stroke="#B45A3C" stroke-width="2.2"/>' : '') +
            (st.found.d3 ? '<polygon points="185,52 95,205 305,205" fill="rgba(217,78,40,0.16)" stroke="#D94E28" stroke-width="2.2"/>' : '') +
            '<polygon id="kmLiveTri" points="' + st.curPos.x + ',' + st.curPos.y + ' 305,205 515,205" fill="rgba(217,78,40,0.22)" stroke="#D94E28" stroke-width="2.4" stroke-dasharray="5 3"/>' +
            '<circle cx="185" cy="52" r="12" fill="' + (st.found.d1 ? "#1E6B52" : "#FFF2B8") + '" stroke="#1C252E" stroke-width="2" data-snap="1" class="svg-handle"/>' +
            '<circle cx="295" cy="52" r="12" fill="' + (st.found.d2 ? "#1E6B52" : "#FFF2B8") + '" stroke="#1C252E" stroke-width="2" data-snap="2" class="svg-handle"/>' +
            '<circle cx="140" cy="128" r="12" fill="' + (st.found.d3 ? "#1E6B52" : "#FFF2B8") + '" stroke="#1C252E" stroke-width="2" data-snap="3" class="svg-handle"/>' +
            '<g id="kmRedPuck" class="svg-handle" transform="translate(' + st.curPos.x + ',' + st.curPos.y + ')">' +
            '<circle r="18" fill="#D94E28" stroke="#FFFFFF" stroke-width="3"/>' +
            '<text y="5" text-anchor="middle" font-size="14.5" font-weight="800" fill="#FFFFFF">拖</text></g>' +
            '<text x="165" y="42" font-size="17" font-weight="700">D</text>' +
            '<text x="415" y="42" font-size="17" font-weight="700">C</text>' +
            '<text x="72" y="215" font-size="17" font-weight="700">A</text>' +
            '<text x="275" y="234" font-size="16.5" font-weight="700" fill="#D94E28">E (AE = EB)</text>' +
            '<text x="524" y="215" font-size="17" font-weight="700">B</text>' +
            '<text x="392" y="162" font-size="15.5" font-weight="700" fill="#18588E">阴影 △CEB</text>' +
            '</svg></div>' +
            '<div class="live-readout-bar">' +
            '<span>已亲手吸住等积三角形：<b style="color:#1E6B52">' + foundCount + ' / 3 个</b> ' +
            (st.found.d1 ? "✓△DEB(同底) " : "⬜拖到D点 ") +
            (st.found.d2 ? "✓△ACE(等底) " : "⬜拖到顶轨中段 ") +
            (st.found.d3 ? "✓第3个等底同高 " : "⬜拖到左腰圆圈 ") +
            '</span>' +
            '</div>';
        } else if (st.tab === 1) {
          var uncovered = st.slideX >= 115;
          html +=
            '<div class="svg-drag-stage"><svg id="kmSquareSvg" viewBox="0 0 660 250">' +
            '<rect x="95" y="32" width="185" height="185" fill="#E6F4EE" stroke="#1C252E" stroke-width="2.8"/>' +
            '<text x="115" y="112" font-size="18" font-weight="800" fill="#1E6B52">正方形 20×20 = 400</text>' +
            '<text x="112" y="146" font-size="19" font-weight="800" fill="#1E6B52">' + (uncovered ? "空白 = 400−130 = 270 mm²!" : "按住橙色阴影向右拖开 →") + '</text>' +
            '<g id="kmShadePiece" class="svg-handle" transform="translate(' + st.slideX + ',0)">' +
            '<polygon points="175,32 125,217 245,217" fill="rgba(217,78,40,0.86)" stroke="#B45A3C" stroke-width="2.6"/>' +
            '<text x="184" y="168" text-anchor="middle" font-size="16" font-weight="800" fill="#FFFFFF">阴影 130</text>' +
            '<text x="184" y="194" text-anchor="middle" font-size="14.5" font-weight="700" fill="#FFF2B8">EF=13, 高=20</text>' +
            '</g>' +
            '<text x="95" y="240" font-size="16" font-weight="700" fill="#52606D">边长 20 mm（总面积 400 mm²）</text>' +
            '<text x="375" y="128" font-size="17" font-weight="700" fill="#18588E">' + (uncovered ? "✓ 移走阴影 130 mm²，看清题目问的是空白 270 mm²！" : "👉 把橙色阴影三角板拖到这里剥离") + '</text>' +
            '</svg></div>' +
            '<div class="live-readout-bar">' +
            '<span>' + (uncovered ? "✓ 剥离成功：400 − 130 = 270 mm²（再也不会算到 130 就停笔！）" : "按住橙色阴影三角形往右拉出正方形（已拉动 " + Math.round(st.slideX) + " px）") + '</span>' +
            (st.slideX > 10 ? '<button type="button" class="tool-btn" id="kmResetSlide">盖回原位</button>' : '') +
            '</div>';
        } else {
          var k = st.scale;
          var tris = "";
          var uW = 54;
          var uH = 44;
          var ox = 90;
          var oy = 212;
          for (var r = 0; r < k; r++) {
            var rowY = oy - r * uH;
            var cols = k - r;
            for (var c = 0; c < cols; c++) {
              var lx = ox + r * (uW / 2) + c * uW;
              tris += '<polygon points="' + lx + ',' + rowY + ' ' + (lx + uW) + ',' + rowY + ' ' + (lx + uW / 2) + ',' + (rowY - uH) + '" fill="rgba(24,88,142,0.20)" stroke="#18588E" stroke-width="2"/>';
              if (c < cols - 1) {
                tris += '<polygon points="' + (lx + uW / 2) + ',' + (rowY - uH) + ' ' + (lx + uW) + ',' + rowY + ' ' + (lx + 1.5 * uW) + ',' + (rowY - uH) + '" fill="rgba(30,107,82,0.22)" stroke="#1E6B52" stroke-width="1.8"/>';
              }
            }
          }
          var hx = ox + k * uW;
          html +=
            '<div class="svg-drag-stage"><svg id="kmScaleSvg" viewBox="0 0 640 245">' +
            tris +
            '<circle id="kmScaleHandle" class="svg-handle" cx="' + hx + '" cy="' + oy + '" r="18" fill="#D94E28" stroke="#FFFFFF" stroke-width="3"/>' +
            '<text x="' + hx + '" y="' + (oy + 5) + '" text-anchor="middle" font-size="14.5" font-weight="800" fill="#FFFFFF">拉</text>' +
            '<text x="370" y="95" font-size="20" font-weight="800" fill="#1C252E">底扩大 ' + k + ' 倍，高也扩大 ' + k + ' 倍</text>' +
            '<text x="370" y="135" font-size="22" font-weight="800" fill="#1E6B52">铺满小三角形 = ' + k + ' × ' + k + ' = ' + (k * k) + ' 个！</text>' +
            '<text x="370" y="172" font-size="16" font-weight="700" fill="#D94E28">（绝不是一维直觉的 ' + k + ' 倍）</text>' +
            '</svg></div>' +
            '<div class="live-readout-bar"><span>左右拖动右下红球（或句中虚线数字）：当前 <b>' + k + ' 倍</b> → 面积扩大 <b>' + (k * k) + ' 倍</b></span></div>';
        }

        mount.innerHTML = html;

        Array.prototype.slice.call(mount.querySelectorAll("[data-subtab]")).forEach(function (btn) {
          btn.addEventListener("click", function () {
            st.tab = Number(btn.getAttribute("data-subtab"));
            drawKmGeo();
          });
        });

        if (st.tab === 0) {
          var svg0 = mount.querySelector("#kmTrapSvg");
          var puck = mount.querySelector("#kmRedPuck");
          var targets = [
            { key: "d1", x: 185, y: 52, base: "305,205 515,205" },
            { key: "d2", x: 295, y: 52, base: "95,205 305,205" },
            { key: "d3", x: 140, y: 128, base: "95,205 305,205" }
          ];
          Array.prototype.slice.call(mount.querySelectorAll("[data-snap]")).forEach(function (c) {
            c.addEventListener("click", function () {
              var idx = Number(c.getAttribute("data-snap")) - 1;
              var t = targets[idx];
              st.found[t.key] = true;
              st.curPos = { x: t.x, y: t.y };
              playSnapTone(true);
              drawKmGeo();
            });
          });
          if (puck && svg0) {
            puck.addEventListener("pointerdown", function (e) {
              e.preventDefault();
              try { puck.setPointerCapture(e.pointerId); } catch (err) { window.__pErr = String(err); }
              function mv(ev) {
                var p = svgPoint(svg0, ev.clientX, ev.clientY);
                st.curPos.x = Math.max(75, Math.min(540, p.x));
                st.curPos.y = Math.max(44, Math.min(200, p.y));
                puck.setAttribute("transform", "translate(" + st.curPos.x + "," + st.curPos.y + ")");
                var tri = mount.querySelector("#kmLiveTri");
                if (tri) {
                  var bPts = st.curPos.x < 260 ? "95,205 305,205" : "305,205 515,205";
                  tri.setAttribute("points", st.curPos.x + "," + st.curPos.y + " " + bPts);
                }
              }
              function up() {
                puck.removeEventListener("pointermove", mv);
                puck.removeEventListener("pointerup", up);
                puck.removeEventListener("pointercancel", up);
                targets.forEach(function (t) {
                  if (Math.hypot(st.curPos.x - t.x, st.curPos.y - t.y) < 52) {
                    st.found[t.key] = true;
                    st.curPos = { x: t.x, y: t.y };
                    playSnapTone(true);
                  }
                });
                drawKmGeo();
              }
              puck.addEventListener("pointermove", mv);
              puck.addEventListener("pointerup", up);
              puck.addEventListener("pointercancel", up);
            });
          }
        } else if (st.tab === 1) {
          var svg1 = mount.querySelector("#kmSquareSvg");
          var piece = mount.querySelector("#kmShadePiece");
          var resetBtn = mount.querySelector("#kmResetSlide");
          if (resetBtn) {
            resetBtn.addEventListener("click", function () { st.slideX = 0; drawKmGeo(); });
          }
          if (piece && svg1) {
            piece.addEventListener("pointerdown", function (e) {
              e.preventDefault();
              var p0 = svgPoint(svg1, e.clientX, e.clientY);
              var startSlide = st.slideX;
              try { piece.setPointerCapture(e.pointerId); } catch (err) { window.__pErr = String(err); }
              function mv(ev) {
                var p = svgPoint(svg1, ev.clientX, ev.clientY);
                st.slideX = Math.max(0, Math.min(220, startSlide + (p.x - p0.x)));
                piece.setAttribute("transform", "translate(" + st.slideX + ",0)");
              }
              function up() {
                piece.removeEventListener("pointermove", mv);
                piece.removeEventListener("pointerup", up);
                piece.removeEventListener("pointercancel", up);
                if (st.slideX >= 95) { st.slideX = 195; playSnapTone(true); }
                drawKmGeo();
              }
              piece.addEventListener("pointermove", mv);
              piece.addEventListener("pointerup", up);
              piece.addEventListener("pointercancel", up);
            });
          }
        } else {
          var svg2 = mount.querySelector("#kmScaleSvg");
          var h2 = mount.querySelector("#kmScaleHandle");
          if (h2 && svg2) {
            h2.addEventListener("pointerdown", function (e) {
              e.preventDefault();
              try { h2.setPointerCapture(e.pointerId); } catch (err) { window.__pErr = String(err); }
              function mv(ev) {
                var p = svgPoint(svg2, ev.clientX, ev.clientY);
                var nk = Math.max(1, Math.min(4, Math.round((p.x - 90) / 54)));
                if (nk !== st.scale) {
                  st.scale = nk;
                  api.setTangle("kmScale", nk);
                }
              }
              function up() {
                h2.removeEventListener("pointermove", mv);
                h2.removeEventListener("pointerup", up);
                h2.removeEventListener("pointercancel", up);
                playSnapTone(true);
                drawKmGeo();
              }
              h2.addEventListener("pointermove", mv);
              h2.addEventListener("pointerup", up);
              h2.addEventListener("pointercancel", up);
            });
          }
        }
      }

      api.onTangle("kmScale", function (val) {
        st.scale = val;
        st.tab = 2;
        var ro = document.getElementById("kmScaleReadout");
        if (ro) ro.textContent = val + " × " + val + " = " + (val * val);
        drawKmGeo();
      });
      drawKmGeo();
      return;
    }

    /* 2. 哥哥数学B：周练12 小数余数红色激光铅锤线 + 素因数“只”字安检门 */
    if (labId === "km-lab-dec") {
      var stDec = { tab: Math.max(0, Math.min(1, initSubTab)), laserX: 255, strictOnly: true, mult: null, alarm: "" };
      regSetter(function (idx) { stDec.tab = Math.max(0, Math.min(1, idx)); drawKmDec(); });
      function drawKmDec() {
        notifySubTab(stDec.tab);
        var html =
          '<div class="lab-sub-pills">' +
          '<button type="button" class="lab-sub-pill ' + (stDec.tab === 0 ? "is-on" : "") + '" data-dtab="0">① 拖红激光铅锤线直落 0.46 余数</button>' +
          '<button type="button" class="lab-sub-pill ' + (stDec.tab === 1 ? "is-on" : "") + '" data-dtab="1">② 拖乘数磁贴过“只含2、3”安检门</button>' +
          '</div>';

        if (stDec.tab === 0) {
          var alignedOrig = Math.abs(stDec.laserX - 208) <= 22;
          var alignedWrong = Math.abs(stDec.laserX - 256) <= 22;
          html +=
            '<div class="svg-drag-stage"><svg id="kmLaserSvg" viewBox="0 0 650 245">' +
            '<rect x="55" y="22" width="540" height="200" rx="8" fill="#FFFFFF" stroke="#1C252E" stroke-width="1.6"/>' +
            '<text x="165" y="60" font-size="22" font-weight="800" fill="#18588E">0  .  7   6</text>' +
            '<line x1="150" y1="72" x2="330" y2="72" stroke="#1C252E" stroke-width="2.5"/>' +
            '<text x="82" y="106" font-size="22" font-weight="700" fill="#52606D">0 . 6 ）</text>' +
            '<text x="172" y="106" font-size="24" font-weight="800" fill="#1C252E">0</text>' +
            '<circle cx="208" cy="103" r="5" fill="#1E6B52"/>' +
            '<text x="228" y="106" font-size="24" font-weight="800" fill="#1C252E">4</text>' +
            '<circle cx="256" cy="103" r="4" fill="#D94E28"/>' +
            '<text x="274" y="106" font-size="24" font-weight="800" fill="#1C252E">6   0</text>' +
            '<text x="228" y="142" font-size="21" font-weight="700" fill="#52606D">4   2</text>' +
            '<line x1="220" y1="150" x2="325" y2="150" stroke="#1C252E" stroke-width="1.8"/>' +
            '<text x="274" y="176" font-size="21" font-weight="700" fill="#52606D">4   0</text>' +
            '<text x="274" y="200" font-size="21" font-weight="700" fill="#52606D">3   6</text>' +
            '<line x1="265" y1="206" x2="325" y2="206" stroke="#1C252E" stroke-width="1.8"/>' +
            '<text x="303" y="220" font-size="22" font-weight="800" fill="#D94E28">4</text>' +
            '<g id="kmLaserHandle" class="svg-handle">' +
            '<line x1="' + stDec.laserX + '" y1="26" x2="' + stDec.laserX + '" y2="220" stroke="' + (alignedOrig ? "#1E6B52" : "#D94E28") + '" stroke-width="3.2" stroke-dasharray="6 3"/>' +
            '<rect x="' + (stDec.laserX - 38) + '" y="24" width="76" height="26" rx="13" fill="' + (alignedOrig ? "#1E6B52" : "#D94E28") + '"/>' +
            '<text x="' + stDec.laserX + '" y="42" text-anchor="middle" font-size="14.5" font-weight="800" fill="#FFFFFF">↔ 拖铅锤线</text>' +
            '</g>' +
            '<text x="355" y="92" font-size="16.5" font-weight="700" fill="#1E6B52">● 绿点：原被除数 0.46 小数点</text>' +
            '<text x="355" y="132" font-size="18" font-weight="800" fill="' + (alignedOrig ? "#1E6B52" : "#D94E28") + '">' +
            (alignedOrig ? "✓ 直落千分位：余数 = 0.004" : alignedWrong ? "✕ 对齐移位点得 0.04（错！）" : "← 向左拖对准 0.46 的原小数点") + '</text>' +
            '<text x="355" y="168" font-size="16" font-weight="700" fill="#1C252E">' +
            (alignedOrig ? "验算：0.76×0.6 + 0.004 = 0.46 ✓" : "验算：0.76×0.6 + 0.04 = 0.496 ≠ 0.46") + '</text>' +
            '</svg></div>' +
            '<div class="live-readout-bar"><span>' +
            (alignedOrig ? "✓ 锁定原位小数点：商看移位后，余数永远直落原被除数位 = 0.004！" : "按住上方“↔ 拖铅锤线”向左拖到绿色原小数点上（当前对在移位红点 0.04 处）") +
            '</span></div>';
        } else {
          html +=
            '<div class="magnet-board" id="kmPrimeBoard">' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
            '<button type="button" class="tool-btn ' + (stDec.strictOnly ? "is-map" : "") + '" id="kmStrictOn">🔒 题A：“只含有”素因数 2、3（至少两个3）</button>' +
            '<button type="button" class="tool-btn ' + (!stDec.strictOnly ? "is-map" : "") + '" id="kmStrictOff">🔓 题B：“含有”素因数 2、3、3（无“只”字）</button>' +
            '</div>' +
            '<div class="drop-sentence-row">' +
            '<span>保底底座：2 × 3 × 3 = 18 ×</span>' +
            '<span class="drop-slot ' + (stDec.mult ? "is-filled" : "") + '" data-accept="' + (stDec.strictOnly ? "×2|×3|×4" : "×2|×3|×4|×5") + '">' + (stDec.mult || "拖入乘数") + '</span>' +
            '<span>= <b style="color:#1E6B52">' + (stDec.mult === "×4" ? "72（只含2和3的最大两位数！）" : stDec.mult === "×5" ? "90（含2,3,3,5的最大两位数！）" : stDec.mult === "×3" ? "54（还能更大）" : stDec.mult === "×2" ? "36（还能更大）" : "？") + '</b></span>' +
            '</div>' +
            '<div class="magnet-tray">' +
            '<span class="magnet-tray-label">拖乘数过安检：</span>' +
            '<span class="magnet-tile" data-val="×2" data-reusable="1">×2 (=36)</span>' +
            '<span class="magnet-tile" data-val="×3" data-reusable="1">×3 (=54)</span>' +
            '<span class="magnet-tile" data-val="×4" data-reusable="1">×4 (=2×2 → 72)</span>' +
            '<span class="magnet-tile" data-val="×5" data-reusable="1">×5 (=90 含外人5)</span>' +
            '</div>' +
            '<div class="live-readout-bar"><span>' + (stDec.alarm || "试着把 ×5 和 ×4 分别拖进上方虚线框，看“只”字安检门拦谁！") + '</span></div>' +
            '</div>';
        }

        mount.innerHTML = html;
        Array.prototype.slice.call(mount.querySelectorAll("[data-dtab]")).forEach(function (b) {
          b.addEventListener("click", function () { stDec.tab = Number(b.getAttribute("data-dtab")); drawKmDec(); });
        });

        if (stDec.tab === 0) {
          var svg = mount.querySelector("#kmLaserSvg");
          var lh = mount.querySelector("#kmLaserHandle");
          if (svg && lh) {
            lh.addEventListener("pointerdown", function (e) {
              e.preventDefault();
              try { lh.setPointerCapture(e.pointerId); } catch (err) { window.__pErr = String(err); }
              function mv(ev) {
                var p = svgPoint(svg, ev.clientX, ev.clientY);
                stDec.laserX = Math.max(185, Math.min(295, p.x));
                drawKmDec();
              }
              function up() {
                lh.removeEventListener("pointermove", mv);
                lh.removeEventListener("pointerup", up);
                lh.removeEventListener("pointercancel", up);
                if (Math.abs(stDec.laserX - 208) < 26) {
                  stDec.laserX = 208;
                  playSnapTone(true);
                }
                drawKmDec();
              }
              lh.addEventListener("pointermove", mv);
              lh.addEventListener("pointerup", up);
              lh.addEventListener("pointercancel", up);
            });
          }
        } else {
          var bOn = mount.querySelector("#kmStrictOn");
          var bOff = mount.querySelector("#kmStrictOff");
          if (bOn) bOn.addEventListener("click", function () { stDec.strictOnly = true; stDec.mult = null; stDec.alarm = "已切到“只含有2、3”模式：外人素数5禁止入内！"; drawKmDec(); });
          if (bOff) bOff.addEventListener("click", function () { stDec.strictOnly = false; stDec.mult = null; stDec.alarm = "已切到无“只”字模式：允许带外人素数5（18×5=90）！"; drawKmDec(); });
          var board = mount.querySelector("#kmPrimeBoard");
          if (board) {
            bindMagnetBoard(board, {
              allowReplace: true,
              onMatch: function (_s, _t, val) {
                stDec.mult = val;
                stDec.alarm = val === "×4" && stDec.strictOnly
                  ? "✓ 通关！4 = 2×2 不含外人，18×4 = 72 就是“只含2、3且至少两3”的最大两位数！"
                  : val === "×5" && !stDec.strictOnly
                    ? "✓ 无“只”字时可乘 5，最大两位数是 18×5 = 90！"
                    : "已放入 " + val + "，再试试能不能拖入更大的合法乘数？";
                drawKmDec();
              },
              onWrong: function () {
                stDec.alarm = "🚨 警报弹回！题目有“只”字，×5 会混进素因数 5，退一格拖 ×4（=72）！";
                drawKmDec();
              }
            });
          }
        }
      }
      drawKmDec();
      return;
    }

    /* 3. 哥哥语文A：《复习索引》Day 2 三首唐诗遮字翻注释 + 6空偏旁磁贴拖放 */
    if (labId === "kc-lab-tang") {
      var stTang = { mask: "full", gloss: "点诗句下方任意红虚线词，当场翻看课本必考单字注释", filled: {} };
      var glossMap = {
        "暝": "暝：日落时分，天色将晚。",
        "喧·浣女": "喧：喧闹（口字旁）；浣女：在溪水边洗衣服的女子（三点水）。",
        "歇": "歇：尽、消散（春天的芳华到了秋天自然消散）。",
        "王孙": "王孙：原指贵族子弟，诗中指诗人王维自己。",
        "乌啼": "乌啼：乌鸦啼叫（“乌”黑漆漆无点，千万别多点成鸟！）。",
        "姑苏": "姑苏：苏州的别称。",
        "酥": "酥：酥油（左边是酉字旁，形容春雨细腻滋润）。",
        "绝胜": "绝胜：远远胜过。"
      };

      function fmtLine(a, b) {
        if (stTang.mask === "half") return a + "，" + b.charAt(0) + "＿＿＿＿。";
        if (stTang.mask === "first") return a.charAt(0) + "＿＿＿＿，" + b.charAt(0) + "＿＿＿＿。";
        return a + "，" + b + "。";
      }

      function drawKcTang() {
        var doneCnt = Object.keys(stTang.filled).length;
        var html =
          '<div class="lab-sub-pills">' +
          '<button type="button" class="lab-sub-pill ' + (stTang.mask === "full" ? "is-on" : "") + '" data-pmask="full">📖 看全文跟读</button>' +
          '<button type="button" class="lab-sub-pill ' + (stTang.mask === "half" ? "is-on" : "") + '" data-pmask="half">🙈 遮下半句自测</button>' +
          '<button type="button" class="lab-sub-pill ' + (stTang.mask === "first" ? "is-on" : "") + '" data-pmask="first">⚡ 只留首字背诵</button>' +
          '</div>' +
          '<div class="poem-grid-2">' +
          '<div class="poem-card-mini"><h3>《山居秋暝》〔唐〕王维</h3>' +
          '<div>' + fmtLine("空山新雨后", "天气晚来秋") + '</div>' +
          '<div>' + fmtLine("明月松间照", "清泉石上流") + '</div>' +
          '<div>' + fmtLine("竹喧归浣女", "莲动下渔舟") + '</div>' +
          '<div>' + fmtLine("随意春芳歇", "王孙自可留") + '</div>' +
          '<div><span class="gloss-chip" data-g="暝">暝</span><span class="gloss-chip" data-g="喧·浣女">喧·浣女</span><span class="gloss-chip" data-g="歇">歇</span><span class="gloss-chip" data-g="王孙">王孙</span></div></div>' +
          '<div class="poem-card-mini"><h3>《枫桥夜泊》张继 &《早春》韩愈</h3>' +
          '<div>' + fmtLine("月落乌啼霜满天", "江枫渔火对愁眠") + '</div>' +
          '<div>' + fmtLine("姑苏城外寒山寺", "夜半钟声到客船") + '</div>' +
          '<div style="margin-top:6px">' + fmtLine("天街小雨润如酥", "草色遥看近却无") + '</div>' +
          '<div>' + fmtLine("最是一年春好处", "绝胜烟柳满皇都") + '</div>' +
          '<div><span class="gloss-chip" data-g="乌啼">乌啼</span><span class="gloss-chip" data-g="姑苏">姑苏</span><span class="gloss-chip" data-g="酥">酥</span><span class="gloss-chip" data-g="绝胜">绝胜</span></div></div>' +
          '</div>' +
          '<div class="live-readout-bar" style="margin-bottom:12px"><span>📌 ' + stTang.gloss + '</span></div>' +
          '<div class="magnet-board" id="kcTangBoard">' +
          '<div class="drop-sentence-row">' +
          '<span>竹</span><span class="drop-slot ' + (stTang.filled.s1 ? "is-filled" : "") + '" data-slot="s1" data-accept="喧">' + (stTang.filled.s1 || "？") + '</span>' +
          '<span>归</span><span class="drop-slot ' + (stTang.filled.s2 ? "is-filled" : "") + '" data-slot="s2" data-accept="浣">' + (stTang.filled.s2 || "？") + '</span><span>女 ｜ </span>' +
          '<span>月落</span><span class="drop-slot ' + (stTang.filled.s3 ? "is-filled" : "") + '" data-slot="s3" data-accept="乌">' + (stTang.filled.s3 || "？") + '</span><span>啼 ｜ </span>' +
          '<span>兄友弟</span><span class="drop-slot ' + (stTang.filled.s4 ? "is-filled" : "") + '" data-slot="s4" data-accept="恭">' + (stTang.filled.s4 || "？") + '</span><span> ｜ </span>' +
          '<span>心浮气</span><span class="drop-slot ' + (stTang.filled.s5 ? "is-filled" : "") + '" data-slot="s5" data-accept="躁">' + (stTang.filled.s5 || "？") + '</span><span> ｜ </span>' +
          '<span>一张一</span><span class="drop-slot ' + (stTang.filled.s6 ? "is-filled" : "") + '" data-slot="s6" data-accept="弛">' + (stTang.filled.s6 || "？") + '</span>' +
          '</div>' +
          '<div class="magnet-tray">' +
          '<span class="magnet-tray-label">按住正字磁贴拖进空槽（含2个易混干扰字）：</span>' +
          ["喧", "浣", "乌", "鸟", "恭", "躁", "燥", "弛"].map(function (ch) {
            var used = Object.keys(stTang.filled).some(function (k) { return stTang.filled[k] === ch; });
            return '<span class="magnet-tile ' + (used ? "is-used" : "") + '" data-val="' + ch + '">' + ch + '</span>';
          }).join("") +
          '</div>' +
          '<div class="live-readout-bar"><span>易错字归位进度：<b style="color:#1E6B52">' + doneCnt + ' / 6</b>（乌鸦无点、急躁跺脚用足旁、拉弓松紧用弓弛）</span></div>' +
          '</div>';

        mount.innerHTML = html;
        Array.prototype.slice.call(mount.querySelectorAll("[data-pmask]")).forEach(function (b) {
          b.addEventListener("click", function () { stTang.mask = b.getAttribute("data-pmask"); drawKcTang(); });
        });
        Array.prototype.slice.call(mount.querySelectorAll("[data-g]")).forEach(function (g) {
          g.addEventListener("click", function () {
            var k = g.getAttribute("data-g");
            stTang.gloss = glossMap[k] || k;
            drawKcTang();
          });
        });
        bindMagnetBoard(mount.querySelector("#kcTangBoard"), {
          onMatch: function (slot, _t, val) {
            stTang.filled[slot.getAttribute("data-slot")] = val;
            drawKcTang();
          },
          onWrong: function (_s, _t, val) {
            stTang.gloss = val === "鸟" ? "⚠️ “月落乌啼”是乌鸦，黑漆漆看不见眼珠，不能加点写成“鸟”！" : "⚠️ 仔细看偏旁：跺脚急躁用足字旁“躁”，干燥才用火字旁“燥”！";
            drawKcTang();
          }
        });
      }
      drawKcTang();
      return;
    }

    /* 4. 哥哥语文B：12号卷《翠鸟》体长游标卡尺 + 11号卷书信五框拖拽排版 */
    if (labId === "kc-lab-read") {
      var stRead = { tab: Math.max(0, Math.min(1, initSubTab)), len: api.getTangle("kcBirdLen", 45), slots: {}, msg: "按住下方书信磁贴拖进对应缩进的信纸行里！" };
      regSetter(function (idx) { stRead.tab = Math.max(0, Math.min(1, idx)); drawKcRead(); });
      function drawKcRead() {
        notifySubTab(stRead.tab);
        var html =
          '<div class="lab-sub-pills">' +
          '<button type="button" class="lab-sub-pill ' + (stRead.tab === 0 ? "is-on" : "") + '" data-rtab="0">① 拖翠鸟标尺验“12至45cm”</button>' +
          '<button type="button" class="lab-sub-pill ' + (stRead.tab === 1 ? "is-on" : "") + '" data-rtab="1">② 拖5块磁贴排对11号卷书信格式</button>' +
          '</div>';

        if (stRead.tab === 0) {
          var px = 80 + ((stRead.len - 0) / 60) * 480;
          html +=
            '<div class="svg-drag-stage"><svg id="kcRulerSvg" viewBox="0 0 640 210">' +
            '<rect x="80" y="88" width="480" height="32" rx="6" fill="#EFE8DC" stroke="#1C252E" stroke-width="1.8"/>' +
            '<rect x="' + (80 + (12 / 60) * 480) + '" y="88" width="' + (((45 - 12) / 60) * 480) + '" height="32" fill="#E6F4EE" stroke="#1E6B52" stroke-width="2.2"/>' +
            '<line x1="440" y1="44" x2="440" y2="148" stroke="#D94E28" stroke-width="3" stroke-dasharray="5 3"/>' +
            '<text x="440" y="36" text-anchor="middle" font-size="15.5" font-weight="800" fill="#D94E28">上限天花板 = 45 cm</text>' +
            '<text x="80" y="144" text-anchor="middle" font-size="15" font-weight="700">0</text>' +
            '<text x="176" y="144" text-anchor="middle" font-size="15.5" font-weight="800" fill="#1E6B52">12 cm(最小)</text>' +
            '<text x="440" y="144" text-anchor="middle" font-size="15.5" font-weight="800" fill="#D94E28">45 cm(最大)</text>' +
            '<text x="560" y="144" text-anchor="middle" font-size="15" font-weight="700">60 cm</text>' +
            '<g id="kcBirdHandle" class="svg-handle" transform="translate(' + px + ',76)">' +
            '<rect x="-44" y="-26" width="88" height="28" rx="14" fill="#18588E"/>' +
            '<text y="-7" text-anchor="middle" font-size="14.5" font-weight="800" fill="#FFFFFF">翠鸟 ' + stRead.len + 'cm</text>' +
            '<polygon points="-7,2 7,2 0,14" fill="#18588E"/>' +
            '</g>' +
            '<text x="320" y="186" text-anchor="middle" font-size="18.5" font-weight="800" fill="#1E6B52">当前 ' + stRead.len + ' cm ≤ 45 cm → 最大顶到 45 cm 绝未超过 45 cm，判断必打 ✓！</text>' +
            '</svg></div>';
        } else {
          var s = stRead.slots;
          html +=
            '<div class="magnet-board" id="kcLetterBoard">' +
            '<div class="letter-paper">' +
            '<div class="letter-row"><span>① 第1行顶格：</span><span class="drop-slot ' + (s.l1 ? "is-filled" : "") + '" data-slot="l1" data-accept="亲爱的妈妈：">' + (s.l1 || "拖入称呼(顶格+冒号)") + '</span></div>' +
            '<div class="letter-row indent-2"><span>② 第2行空两格：</span><span class="drop-slot ' + (s.l2 ? "is-filled" : "") + '" data-slot="l2" data-accept="您好！">' + (s.l2 || "拖入问候语") + '</span></div>' +
            '<div class="letter-row indent-2"><span style="color:#52606D">（正文每段开头空两格……）</span></div>' +
            '<div class="letter-row indent-2"><span>③ 正文后空两格：</span><span class="drop-slot ' + (s.l3 ? "is-filled" : "") + '" data-slot="l3" data-accept="祝">' + (s.l3 || "拖入单字“祝”") + '</span></div>' +
            '<div class="letter-row"><span>④ 另起一行顶格：</span><span class="drop-slot ' + (s.l4 ? "is-filled" : "") + '" data-slot="l4" data-accept="身体健康！">' + (s.l4 || "拖入顶格祝愿语") + '</span></div>' +
            '<div class="letter-row align-right"><span>⑤ 右下角对齐：</span><span class="drop-slot ' + (s.l5 ? "is-filled" : "") + '" data-slot="l5" data-accept="儿子 / 12月27日">' + (s.l5 || "拖入先署名后日期") + '</span></div>' +
            '</div>' +
            '<div class="magnet-tray">' +
            ["亲爱的妈妈：", "您好！", "祝", "身体健康！", "儿子 / 12月27日", "祝身体健康！(同行错写)"].map(function (item) {
              var used = Object.keys(s).some(function (k) { return s[k] === item; });
              return '<span class="magnet-tile ' + (used ? "is-used" : "") + '" data-val="' + item + '">' + item + '</span>';
            }).join("") +
            '</div>' +
            '<div class="live-readout-bar"><span>' + stRead.msg + '</span></div>' +
            '</div>';
        }

        mount.innerHTML = html;
        Array.prototype.slice.call(mount.querySelectorAll("[data-rtab]")).forEach(function (b) {
          b.addEventListener("click", function () { stRead.tab = Number(b.getAttribute("data-rtab")); drawKcRead(); });
        });

        if (stRead.tab === 0) {
          var svg = mount.querySelector("#kcRulerSvg");
          var bh = mount.querySelector("#kcBirdHandle");
          if (svg && bh) {
            bh.addEventListener("pointerdown", function (e) {
              e.preventDefault();
              try { bh.setPointerCapture(e.pointerId); } catch (err) { window.__pErr = String(err); }
              function mv(ev) {
                var p = svgPoint(svg, ev.clientX, ev.clientY);
                var v = Math.round(((p.x - 80) / 480) * 60);
                stRead.len = Math.max(12, Math.min(45, v));
                api.setTangle("kcBirdLen", stRead.len);
                drawKcRead();
              }
              function up() {
                bh.removeEventListener("pointermove", mv);
                bh.removeEventListener("pointerup", up);
                bh.removeEventListener("pointercancel", up);
                playSnapTone(true);
              }
              bh.addEventListener("pointermove", mv);
              bh.addEventListener("pointerup", up);
              bh.addEventListener("pointercancel", up);
            });
          }
        } else {
          bindMagnetBoard(mount.querySelector("#kcLetterBoard"), {
            onMatch: function (slot, _t, val) {
              stRead.slots[slot.getAttribute("data-slot")] = val;
              var cnt = Object.keys(stRead.slots).length;
              stRead.msg = cnt === 5 ? "✓ 书信五处缩进全部满分归位！“祝”空两格、“身体健康！”另起顶格！" : "✓ 归位 " + cnt + "/5，继续拖下一块！";
              drawKcRead();
            },
            onWrong: function (_s, _t, val) {
              stRead.msg = val.indexOf("同行") !== -1 ? "⚠️ 11号卷原卷就栽在这！“祝”和“身体健康！”绝不能挤在同一行，要分两行！" : "⚠️ 位置不对哦，注意看“顶格”还是“空两格”！";
              drawKcRead();
            }
          });
        }
      }
      api.onTangle("kcBirdLen", function (v) {
        stRead.len = v;
        stRead.tab = 0;
        drawKcRead();
      });
      drawKcRead();
      return;
    }

    /* 5. 哥哥英语A：U6-U8 二次复发语法磁铁手术台 */
    if (labId === "ke-lab-magnet") {
      var stEm = { s1: "", s2: "", s3: "", msg: "把蓝色 didn't、failing、win 磁铁分别拖进三道连错两次的真原题里！" };
      function drawKeMagnet() {
        var hasDidnt = stEm.s1 === "didn't";
        var html =
          '<div class="magnet-board" id="keMagBoard">' +
          '<div class="drop-sentence-row">' +
          '<span>① They</span>' +
          '<span class="drop-slot ' + (hasDidnt ? "is-filled" : "") + '" data-slot="s1" data-accept="didn\'t">' + (stEm.s1 || "拖入助动词") + '</span>' +
          '<span class="c-pill ' + (hasDidnt ? "pine" : "vermilion") + '">' + (hasDidnt ? "film (已吸回原形)" : "filmed") + '</span>' +
          '<span>me</span>' +
          '<span class="c-pill ' + (hasDidnt ? "pine" : "vermilion") + '">' + (hasDidnt ? "or (已变or)" : "and") + '</span>' +
          '<span class="c-pill ' + (hasDidnt ? "pine" : "vermilion") + '">' + (hasDidnt ? "give (不写第2个didn't!)" : "gave") + '</span>' +
          '<span>me tips.</span>' +
          '</div>' +
          '<div class="drop-sentence-row">' +
          '<span>② Tom is afraid <u>of</u></span>' +
          '<span class="drop-slot ' + (stEm.s2 ? "is-filled" : "") + '" data-slot="s2" data-accept="failing">' + (stEm.s2 || "拖入 of 后词形") + '</span>' +
          '<span>, but he still tries again and again.</span>' +
          '</div>' +
          '<div class="drop-sentence-row">' +
          '<span>③ — <u>Did</u> Shenshen</span>' +
          '<span class="drop-slot ' + (stEm.s3 ? "is-filled" : "") + '" data-slot="s3" data-accept="win">' + (stEm.s3 || "拖入 Did 后词形") + '</span>' +
          '<span>a prize last week?</span>' +
          '</div>' +
          '<div class="magnet-tray">' +
          ["didn't", "failing", "fail (原卷错填)", "win", "won (原卷错选)"].map(function (w) {
            var clean = w.split(" ")[0];
            var used = stEm.s1 === clean || stEm.s2 === clean || stEm.s3 === clean;
            return '<span class="magnet-tile ' + (used ? "is-used" : "") + '" data-val="' + clean + '">' + w + '</span>';
          }).join("") +
          '</div>' +
          '<div class="live-readout-bar"><span>' + stEm.msg + '</span></div>' +
          '</div>';

        mount.innerHTML = html;
        bindMagnetBoard(mount.querySelector("#keMagBoard"), {
          onMatch: function (slot, _t, val) {
            stEm[slot.getAttribute("data-slot")] = val;
            stEm.msg = val === "didn't"
              ? "✓ 看！句首一个 didn't 磁铁直接把 filmed 和 gave 全吸回原形，且 and 自动翻成 or！"
              : (stEm.s1 && stEm.s2 && stEm.s3 ? "✓ 三道二次复发顽疾全部一次性清零！" : "✓ 吸附正确！继续拖下一块磁铁！");
            drawKeMagnet();
          },
          onWrong: function (_s, _t, val) {
            stEm.msg = val === "fail" ? "🚨 12-07和12-15两次都栽在填 fail！看左边介词 of，必须加 -ing 变 failing！"
              : val === "won" ? "🚨 句首已经有老大 Did 把过去时吸走了，后面绝不能再选 won！"
              : "⚠️ 磁铁放错句子啦，看准句首和介词信号！";
            drawKeMagnet();
          }
        });
      }
      drawKeMagnet();
      return;
    }

    /* 6. 哥哥英语B：评价卷词形拼写磁贴分拣台 */
    if (labId === "ke-lab-spell") {
      var stSp = { f: {}, msg: "按住下方正确拼写磁贴拖回 5 道评价卷真原题里（避开原卷错拼干扰项）！" };
      var rows = [
        { k: "q1", pre: "① my mum", ans: "taught", post: "(teach) me how to read." },
        { k: "q2", pre: "② Newton later", ans: "discovered", post: "(discover) gravity." },
        { k: "q3", pre: "③ do a lot of", ans: "practice", post: "(practise) every day." },
        { k: "q4", pre: "④ These new", ans: "inventions", post: "(invent) make life easier." },
        { k: "q5", pre: "⑤ the first woman", ans: "to win", post: "(win) the Nobel Prize." }
      ];
      function drawKeSpell() {
        var html =
          '<div class="magnet-board" id="keSpellBoard">' +
          rows.map(function (r) {
            var v = stSp.f[r.k];
            return '<div class="drop-sentence-row" style="padding:10px 14px"><span>' + r.pre + '</span>' +
              '<span class="drop-slot ' + (v ? "is-filled" : "") + '" data-slot="' + r.k + '" data-accept="' + r.ans + '">' + (v || "拖入词形") + '</span>' +
              '<span>' + r.post + '</span></div>';
          }).join("") +
          '<div class="magnet-tray">' +
          ["taught", "tought", "discovered", "discoved", "practice", "practises", "inventions", "to win"].map(function (w) {
            var used = Object.keys(stSp.f).some(function (k) { return stSp.f[k] === w; });
            return '<span class="magnet-tile ' + (used ? "is-used" : "") + '" data-val="' + w + '">' + w + '</span>';
          }).join("") +
          '</div>' +
          '<div class="live-readout-bar"><span>' + stSp.msg + '</span></div>' +
          '</div>';
        mount.innerHTML = html;
        bindMagnetBoard(mount.querySelector("#keSpellBoard"), {
          onMatch: function (slot, _t, val) {
            stSp.f[slot.getAttribute("data-slot")] = val;
            var c = Object.keys(stSp.f).length;
            stSp.msg = c === 5 ? "✓ 5 道评价卷词形真题全部拼写满分！" : "✓ 已拼对 " + c + "/5（" + val + "）！";
            drawKeSpell();
          },
          onWrong: function (_s, _t, val) {
            stSp.msg = val === "tought" ? "⚠️ teach 里本来有字母 a，变过去式是 t-a-u-g-h-t！"
              : val === "discoved" ? "⚠️ discover 原本词尾就有 er，直接加 ed 是 discovered（不吞er）！"
              : val === "practises" ? "⚠️ 名词“练习” practice 是不可数名词，永不加 s！"
              : "⚠️ 再核对一下词性与拼写哦！";
            drawKeSpell();
          }
        });
      }
      drawKeSpell();
      return;
    }

    /* 7. 弟弟数学A：周练9 七十三亿十位数双红隔板拖拽 + 吨千克只换前半截 */
    if (labId === "em-lab-big") {
      var stBig = { tab: Math.max(0, Math.min(1, initSubTab)), bar1: false, bar2: false, mode: "max", tons: api.getTangle("emTons", 10) };
      regSetter(function (idx) { stBig.tab = Math.max(0, Math.min(1, idx)); drawEmBig(); });
      function drawEmBig() {
        notifySubTab(stBig.tab);
        var html =
          '<div class="lab-sub-pills">' +
          '<button type="button" class="lab-sub-pill ' + (stBig.tab === 0 ? "is-on" : "") + '" data-btab="0">① 拖两条红隔板固定73亿十位数</button>' +
          '<button type="button" class="lab-sub-pill ' + (stBig.tab === 1 ? "is-on" : "") + '" data-btab="1">② 拖吨数看 ' + stBig.tons + 't 510kg 只换前半截</button>' +
          '</div>';

        if (stBig.tab === 0) {
          var digits = stBig.mode === "max"
            ? ["7", "3", "4", "9", "9", "9", "9", "9", "9", "9"]
            : stBig.mode === "min"
              ? ["7", "2", "5", "0", "0", "0", "0", "0", "0", "0"]
              : ["7", "2", "5", "5", "5", "5", "5", "5", "5", "缺1位!"];
          var places = ["十亿", "亿", "千万", "百万", "十万", "万", "千", "百", "十", "个"];
          html +=
            '<div class="magnet-board" id="emBigBoard">' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
            '<button type="button" class="tool-btn ' + (stBig.mode === "max" ? "is-map" : "") + '" data-bmode="max">最大（四舍：千万位4，后全9）</button>' +
            '<button type="button" class="tool-btn ' + (stBig.mode === "min" ? "is-map" : "") + '" data-bmode="min">最小（五入：千万位5，后全0）</button>' +
            '<button type="button" class="tool-btn ' + (stBig.mode === "wrong" ? "is-map" : "") + '" data-bmode="wrong">⚠️ 对比原卷9位错法</button>' +
            '</div>' +
            '<div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap;padding:12px;background:#FFFFFF;border:1.5px solid var(--line-strong);border-radius:8px">' +
            digits.map(function (d, idx) {
              var box = '<div style="text-align:center;min-width:44px;padding:6px 4px;border-radius:6px;background:' + (idx === 2 ? "#FFF2B8" : "#F3EEE5") + ';border:1.5px solid ' + (d === "缺1位!" ? "#D94E28" : "rgba(28,37,46,0.22)") + '">' +
                '<div style="font-size:14.5px;color:#52606D;font-weight:700">' + places[idx] + '</div>' +
                '<div style="font-size:21px;font-weight:800;color:' + (d === "缺1位!" ? "#D94E28" : "#1C252E") + '">' + d + '</div></div>';
              if (idx === 1) {
                box += '<span class="drop-slot ' + (stBig.bar1 ? "is-filled" : "") + '" style="min-width:42px;padding:8px 4px" data-slot="bar1" data-accept="亿｜万">' + (stBig.bar1 ? "｜" : "拖线1") + '</span>';
              }
              if (idx === 5) {
                box += '<span class="drop-slot ' + (stBig.bar2 ? "is-filled" : "") + '" style="min-width:42px;padding:8px 4px" data-slot="bar2" data-accept="万｜个">' + (stBig.bar2 ? "｜" : "拖线2") + '</span>';
              }
              return box;
            }).join("") +
            '</div>' +
            '<div class="magnet-tray">' +
            '<span class="magnet-tray-label">先把两条红色分级隔板拖进数位空隙：</span>' +
            '<span class="magnet-tile ' + (stBig.bar1 ? "is-used" : "") + '" data-val="亿｜万">┃ 亿｜万 隔板</span>' +
            '<span class="magnet-tile ' + (stBig.bar2 ? "is-used" : "") + '" data-val="万｜个">┃ 万｜个 隔板</span>' +
            '</div>' +
            '<div class="live-readout-bar"><span>' +
            (stBig.mode === "wrong" ? "⚠️ 看最右边：不画隔板硬写 725555555 只有 9 位数，而且千万位填 5 已经进位，后面填 0 才最小！"
              : (stBig.bar1 && stBig.bar2 ? "✓ 2 + 4 + 4 = 10 位数已固定！当前读数：" + (stBig.mode === "max" ? "73｜4999｜9999" : "72｜5000｜0000") : "👉 拖动下方两条红隔板锁满 2 + 4 + 4 = 10 位数！")) +
            '</span></div></div>';
        } else {
          var t = stBig.tons;
          var px = 80 + ((t - 1) / 19) * 440;
          html +=
            '<div class="svg-drag-stage"><svg id="emTonsSvg" viewBox="0 0 640 215">' +
            '<rect x="65" y="30" width="230" height="82" rx="8" fill="#E7F1FA" stroke="#18588E" stroke-width="2.2"/>' +
            '<text x="180" y="64" text-anchor="middle" font-size="18" font-weight="800" fill="#18588E">前半截：' + t + ' t × 1000</text>' +
            '<text x="180" y="95" text-anchor="middle" font-size="22" font-weight="800" fill="#18588E">= ' + (t * 1000) + ' kg</text>' +
            '<text x="320" y="80" text-anchor="middle" font-size="26" font-weight="800">+</text>' +
            '<rect x="345" y="30" width="230" height="82" rx="8" fill="#E6F4EE" stroke="#1E6B52" stroke-width="2.2"/>' +
            '<text x="460" y="64" text-anchor="middle" font-size="18" font-weight="800" fill="#1E6B52">后半截原封不动</text>' +
            '<text x="460" y="95" text-anchor="middle" font-size="22" font-weight="800" fill="#1E6B52">510 kg</text>' +
            '<line x1="80" y1="158" x2="520" y2="158" stroke="#1C252E" stroke-width="5" stroke-linecap="round"/>' +
            '<g id="emTonHandle" class="svg-handle" transform="translate(' + px + ',158)">' +
            '<circle r="16" fill="#B45A3C" stroke="#FFFFFF" stroke-width="3"/>' +
            '<text y="5" text-anchor="middle" font-size="14.5" font-weight="800" fill="#FFFFFF">' + t + 't</text></g>' +
            '<text x="320" y="200" text-anchor="middle" font-size="20" font-weight="800" fill="#1E6B52">合计：' + (t * 1000) + ' + 510 = ' + (t * 1000 + 510) + ' kg（绝不是 1510 或 15100！）</text>' +
            '</svg></div>';
        }

        mount.innerHTML = html;
        Array.prototype.slice.call(mount.querySelectorAll("[data-btab]")).forEach(function (b) {
          b.addEventListener("click", function () { stBig.tab = Number(b.getAttribute("data-btab")); drawEmBig(); });
        });
        Array.prototype.slice.call(mount.querySelectorAll("[data-bmode]")).forEach(function (b) {
          b.addEventListener("click", function () { stBig.mode = b.getAttribute("data-bmode"); drawEmBig(); });
        });

        var board = mount.querySelector("#emBigBoard");
        if (board) {
          bindMagnetBoard(board, {
            onMatch: function (slot) {
              stBig[slot.getAttribute("data-slot")] = true;
              drawEmBig();
            }
          });
        }
        var tSvg = mount.querySelector("#emTonsSvg");
        var tH = mount.querySelector("#emTonHandle");
        if (tSvg && tH) {
          tH.addEventListener("pointerdown", function (e) {
            e.preventDefault();
            try { tH.setPointerCapture(e.pointerId); } catch (err) { window.__pErr = String(err); }
            function mv(ev) {
              var p = svgPoint(tSvg, ev.clientX, ev.clientY);
              var nt = Math.max(1, Math.min(20, Math.round(1 + ((p.x - 80) / 440) * 19)));
              if (nt !== stBig.tons) {
                stBig.tons = nt;
                api.setTangle("emTons", nt);
              }
            }
            function up() {
              tH.removeEventListener("pointermove", mv);
              tH.removeEventListener("pointerup", up);
              tH.removeEventListener("pointercancel", up);
              playSnapTone(true);
            }
            tH.addEventListener("pointermove", mv);
            tH.addEventListener("pointerup", up);
            tH.addEventListener("pointercancel", up);
          });
        }
      }

      api.onTangle("emTons", function (v) {
        stBig.tons = v;
        stBig.tab = 1;
        var r1 = document.getElementById("emTonsReadout");
        var r2 = document.getElementById("emTonsTotal");
        if (r1) r1.textContent = String(v * 1000);
        if (r2) r2.textContent = (v * 1000 + 510) + " kg";
        drawEmBig();
      });
      drawEmBig();
      return;
    }

    /* 8. 弟弟数学B：手拨钟面 360°/30° + 拖半透明宣纸挡板求角 + 拖白马进栅栏 16/21 */
    if (labId === "em-lab-geo") {
      var stEg = { tab: Math.max(0, Math.min(2, initSubTab)), minDeg: 360, shieldY: 118, horseX: 505, horseIn: false };
      regSetter(function (idx) { stEg.tab = Math.max(0, Math.min(2, idx)); drawEmGeo(); });
      function drawEmGeo() {
        notifySubTab(stEg.tab);
        var html =
          '<div class="lab-sub-pills">' +
          '<button type="button" class="lab-sub-pill ' + (stEg.tab === 0 ? "is-on" : "") + '" data-gtab="0">① 手拨钟面看 360° 与 30°</button>' +
          '<button type="button" class="lab-sub-pill ' + (stEg.tab === 1 ? "is-on" : "") + '" data-gtab="1">② 上下拖宣纸挡板遮半边求角</button>' +
          '<button type="button" class="lab-sub-pill ' + (stEg.tab === 2 ? "is-on" : "") + '" data-gtab="2">③ 拖新白马进栅栏看 16/21</button>' +
          '</div>';

        if (stEg.tab === 0) {
          var hrDeg = Math.round((stEg.minDeg / 360) * 30);
          var mAng = ((90 + stEg.minDeg) * Math.PI) / 180;
          var hAng = ((157.5 + hrDeg) * Math.PI) / 180;
          var mx = 175 + 76 * Math.cos(mAng - Math.PI / 2);
          var my = 122 + 76 * Math.sin(mAng - Math.PI / 2);
          var hx = 175 + 50 * Math.cos(hAng - Math.PI / 2);
          var hy = 122 + 50 * Math.sin(hAng - Math.PI / 2);
          html +=
            '<div class="svg-drag-stage"><svg id="emClockSvg" viewBox="0 0 640 245">' +
            '<circle cx="175" cy="122" r="92" fill="#FFFFFF" stroke="#1C252E" stroke-width="3"/>' +
            [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function (n, idx) {
              var a = (idx * 30 - 90) * Math.PI / 180;
              return '<text x="' + (175 + 72 * Math.cos(a)) + '" y="' + (128 + 72 * Math.sin(a)) + '" text-anchor="middle" font-size="14.5" font-weight="700">' + n + '</text>';
            }).join("") +
            '<line x1="175" y1="122" x2="' + hx + '" y2="' + hy + '" stroke="#18588E" stroke-width="5" stroke-linecap="round"/>' +
            '<line x1="175" y1="122" x2="' + mx + '" y2="' + my + '" stroke="#D94E28" stroke-width="3.6" stroke-linecap="round"/>' +
            '<circle cx="175" cy="122" r="6" fill="#1C252E"/>' +
            '<circle id="emClockKnob" class="svg-handle" cx="' + mx + '" cy="' + my + '" r="14" fill="#D94E28" stroke="#FFFFFF" stroke-width="2.5"/>' +
            '<text x="315" y="74" font-size="18.5" font-weight="800" fill="#1C252E">5:15 → 6:15（按住红球绕表盘拨一圈）</text>' +
            '<text x="315" y="116" font-size="21" font-weight="800" fill="#D94E28">分针转过：' + stEg.minDeg + ' 度（满1圈 = 360°）</text>' +
            '<text x="315" y="156" font-size="21" font-weight="800" fill="#18588E">时针转过：' + hrDeg + ' 度（走1大格 = 30°）</text>' +
            '<text x="315" y="192" font-size="16" font-weight="700" fill="#1E6B52">⚠️ 问的是“多少度”，千万别填成 1 格和 60 格！</text>' +
            '</svg></div>';
        } else if (stEg.tab === 1) {
          var coverBottom = stEg.shieldY <= 135;
          var coverTop = stEg.shieldY >= 175;
          var sy = coverTop ? 16 : stEg.shieldY;
          html +=
            '<div class="svg-drag-stage"><svg id="emAngleSvg" viewBox="0 0 640 245">' +
            '<line x1="70" y1="118" x2="450" y2="118" stroke="#1C252E" stroke-width="3.2"/>' +
            '<line x1="145" y1="28" x2="375" y2="212" stroke="#18588E" stroke-width="3"/>' +
            '<line x1="260" y1="118" x2="260" y2="220" stroke="#B45A3C" stroke-width="3"/>' +
            '<rect x="242" y="118" width="18" height="18" fill="#FBF0EC" stroke="#B45A3C" stroke-width="2"/>' +
            '<text x="140" y="104" font-size="17" font-weight="800" fill="#D94E28">∠1 = 45°</text>' +
            '<text x="285" y="84" font-size="18" font-weight="800" fill="#1E6B52">∠2 = 135°</text>' +
            '<text x="316" y="146" font-size="17" font-weight="800" fill="#18588E">∠3 = 45°</text>' +
            '<text x="268" y="192" font-size="18" font-weight="800" fill="#D94E28">∠4 = 45°</text>' +
            '<text x="165" y="158" font-size="16.5" font-weight="800" fill="#B45A3C">∠5 = 90°</text>' +
            '<g id="emShieldDrag" class="svg-handle">' +
            '<rect x="65" y="' + sy + '" width="390" height="104" rx="8" fill="rgba(243,238,229,0.92)" stroke="#1E6B52" stroke-width="2.2" stroke-dasharray="6 3"/>' +
            '<text x="260" y="' + (sy + 56) + '" text-anchor="middle" font-size="16.5" font-weight="800" fill="#1E6B52">↕ 按住半透明宣纸挡板上下拖动（遮住另一半）</text>' +
            '</g>' +
            '<text x="468" y="86" font-size="16.5" font-weight="800" fill="#1E6B52">' + (coverBottom ? "✓ 只看上半边平角：" : "✓ 只看下半边平角：") + '</text>' +
            '<text x="468" y="122" font-size="17.5" font-weight="800" fill="#1C252E">' + (coverBottom ? "∠2 = 180°−45° = 135°" : "∠4 = 180°−90°−45° = 45°") + '</text>' +
            '</svg></div>';
        } else {
          var total = stEg.horseIn ? 21 : 20;
          var white = stEg.horseIn ? 16 : 15;
          var dots = "";
          for (var i = 0; i < 20; i++) {
            var cx = 92 + (i % 5) * 48;
            var cy = 62 + Math.floor(i / 5) * 38;
            var isW = i < 15;
            dots += '<circle cx="' + cx + '" cy="' + cy + '" r="15" fill="' + (isW ? "#FFFFFF" : "#B45A3C") + '" stroke="#1C252E" stroke-width="2"/>' +
              '<text x="' + cx + '" y="' + (cy + 5) + '" text-anchor="middle" font-size="14.5" font-weight="700" fill="' + (isW ? "#1C252E" : "#FFFFFF") + '">' + (isW ? "白" : "棕") + '</text>';
          }
          html +=
            '<div class="svg-drag-stage"><svg id="emHorseSvg" viewBox="0 0 640 235">' +
            '<rect x="58" y="30" width="295" height="175" rx="10" fill="#E6F4EE" stroke="#1E6B52" stroke-width="2.6"/>' +
            '<text x="205" y="222" text-anchor="middle" font-size="16" font-weight="800" fill="#1E6B52">草原栅栏（当前共 ' + total + ' 匹马）</text>' +
            dots +
            '<g id="emNewHorse" class="svg-handle" transform="translate(' + stEg.horseX + ',118)">' +
            '<circle r="19" fill="#FFF2B8" stroke="#D94E28" stroke-width="3"/>' +
            '<text y="6" text-anchor="middle" font-size="14" font-weight="800" fill="#D94E28">新白马</text>' +
            '</g>' +
            '<text x="385" y="75" font-size="19" font-weight="800" fill="#1C252E">' + (stEg.horseIn ? "✓ 新白马已进场！" : "← 把这匹新白马拖进左边栅栏") + '</text>' +
            '<text x="385" y="168" font-size="24" font-weight="800" fill="' + (stEg.horseIn ? "#1E6B52" : "#18588E") + '">白马占总数：' + white + ' / ' + total + '</text>' +
            '<text x="385" y="198" font-size="15.5" font-weight="700" fill="#D94E28">' + (stEg.horseIn ? "分子 15+1=16，分母 20+1=21 同步加 1！" : "（原卷忘加总马数误写成 16/20）") + '</text>' +
            '</svg></div>';
        }

        mount.innerHTML = html;
        Array.prototype.slice.call(mount.querySelectorAll("[data-gtab]")).forEach(function (b) {
          b.addEventListener("click", function () { stEg.tab = Number(b.getAttribute("data-gtab")); drawEmGeo(); });
        });

        if (stEg.tab === 0) {
          var cSvg = mount.querySelector("#emClockSvg");
          var knob = mount.querySelector("#emClockKnob");
          if (cSvg && knob) {
            knob.addEventListener("pointerdown", function (e) {
              e.preventDefault();
              try { knob.setPointerCapture(e.pointerId); } catch (err) { window.__pErr = String(err); }
              function mv(ev) {
                var p = svgPoint(cSvg, ev.clientX, ev.clientY);
                var ang = Math.atan2(p.y - 122, p.x - 175) * 180 / Math.PI;
                var degFrom3 = (ang + 360) % 360;
                stEg.minDeg = degFrom3 < 12 ? 360 : Math.max(15, Math.round(degFrom3 / 15) * 15);
                drawEmGeo();
              }
              function up() {
                knob.removeEventListener("pointermove", mv);
                knob.removeEventListener("pointerup", up);
                knob.removeEventListener("pointercancel", up);
                playSnapTone(true);
              }
              knob.addEventListener("pointermove", mv);
              knob.addEventListener("pointerup", up);
              knob.addEventListener("pointercancel", up);
            });
          }
        } else if (stEg.tab === 1) {
          var aSvg = mount.querySelector("#emAngleSvg");
          var sh = mount.querySelector("#emShieldDrag");
          if (aSvg && sh) {
            sh.addEventListener("pointerdown", function (e) {
              e.preventDefault();
              try { sh.setPointerCapture(e.pointerId); } catch (err) { window.__pErr = String(err); }
              function mv(ev) {
                var p = svgPoint(aSvg, ev.clientX, ev.clientY);
                stEg.shieldY = p.y < 118 ? 190 : 118;
                drawEmGeo();
              }
              function up() {
                sh.removeEventListener("pointermove", mv);
                sh.removeEventListener("pointerup", up);
                sh.removeEventListener("pointercancel", up);
                playSnapTone(true);
              }
              sh.addEventListener("pointermove", mv);
              sh.addEventListener("pointerup", up);
              sh.addEventListener("pointercancel", up);
            });
            sh.addEventListener("click", function () {
              stEg.shieldY = stEg.shieldY <= 135 ? 190 : 118;
              playSnapTone(true);
              drawEmGeo();
            });
          }
        } else {
          var hSvg = mount.querySelector("#emHorseSvg");
          var nh = mount.querySelector("#emNewHorse");
          if (hSvg && nh) {
            nh.addEventListener("pointerdown", function (e) {
              e.preventDefault();
              try { nh.setPointerCapture(e.pointerId); } catch (err) { window.__pErr = String(err); }
              function mv(ev) {
                var p = svgPoint(hSvg, ev.clientX, ev.clientY);
                stEg.horseX = Math.max(290, Math.min(530, p.x));
                stEg.horseIn = stEg.horseX <= 335;
                nh.setAttribute("transform", "translate(" + stEg.horseX + ",118)");
              }
              function up() {
                nh.removeEventListener("pointermove", mv);
                nh.removeEventListener("pointerup", up);
                nh.removeEventListener("pointercancel", up);
                if (stEg.horseX <= 355) {
                  stEg.horseX = 318;
                  stEg.horseIn = true;
                  playSnapTone(true);
                } else {
                  stEg.horseX = 505;
                  stEg.horseIn = false;
                }
                drawEmGeo();
              }
              nh.addEventListener("pointermove", mv);
              nh.addEventListener("pointerup", up);
              nh.addEventListener("pointercancel", up);
            });
          }
        }
      }
      drawEmGeo();
      return;
    }

    /* 9. 弟弟语文A：12号卷病句拖拽调序 + 13号卷《游古猗园》五框环线 + 偏旁磁贴 */
    if (labId === "ec-lab-drag") {
      var stCd = { swapped: false, r1: "", r2: "", w: {}, msg: "① 按住上方两个词块左右拖动交换语序；② 把景点与偏旁正字拖进空槽！" };
      function drawEcDrag() {
        var html =
          '<div class="magnet-board" id="ecDragBoard">' +
          '<div class="drop-sentence-row" id="ecSwapRow">' +
          '<span>① 12号卷病句调序：望着</span>' +
          (stCd.swapped
            ? '<span class="magnet-tile" id="ecBlkA" style="border-color:#1E6B52;background:#E6F4EE">这一幅幅</span><span class="magnet-tile" id="ecBlkB" style="border-color:#1E6B52;background:#E6F4EE">栩栩如生的</span>'
            : '<span class="magnet-tile" id="ecBlkB" style="border-color:#D94E28">↔ 栩栩如生的</span><span class="magnet-tile" id="ecBlkA" style="border-color:#18588E">↔ 这一幅幅</span>') +
          '<span>壁画 ' + (stCd.swapped ? "✓（数量词在前，连着“的”整体搬家！）" : "（按住词块往左/右拖换位置）") + '</span>' +
          '</div>' +
          '<div class="drop-sentence-row">' +
          '<span>② 《游古猗园》环线：①照壁 → ②九曲石桥 → ③</span>' +
          '<span class="drop-slot ' + (stCd.r1 ? "is-filled" : "") + '" data-slot="r1" data-accept="竹枝山">' + (stCd.r1 || "第3站") + '</span>' +
          '<span>→</span>' +
          '<span class="drop-slot ' + (stCd.r2 ? "is-filled" : "") + '" data-slot="r2" data-accept="缺角亭">' + (stCd.r2 || "第4站") + '</span>' +
          '<span>→ ④浮筠阁 ↩ 绕回①照壁</span>' +
          '</div>' +
          '<div class="drop-sentence-row">' +
          '<span>③ 偏旁辨字：</span>' +
          '<span class="drop-slot ' + (stCd.w.w1 ? "is-filled" : "") + '" data-slot="w1" data-accept="震">' + (stCd.w.w1 || "？") + '</span><span>耳欲聋 ｜ 精神一</span>' +
          '<span class="drop-slot ' + (stCd.w.w2 ? "is-filled" : "") + '" data-slot="w2" data-accept="振">' + (stCd.w.w2 || "？") + '</span><span> ｜ 理</span>' +
          '<span class="drop-slot ' + (stCd.w.w3 ? "is-filled" : "") + '" data-slot="w3" data-accept="睬">' + (stCd.w.w3 || "？") + '</span><span> ｜ 羡</span>' +
          '<span class="drop-slot ' + (stCd.w.w4 ? "is-filled" : "") + '" data-slot="w4" data-accept="慕">' + (stCd.w.w4 || "？") + '</span>' +
          '</div>' +
          '<div class="magnet-tray">' +
          ["竹枝山", "缺角亭", "缺亭角", "震", "振", "睬", "采", "慕"].map(function (t) {
            var used = stCd.r1 === t || stCd.r2 === t || Object.keys(stCd.w).some(function (k) { return stCd.w[k] === t; });
            return '<span class="magnet-tile ' + (used ? "is-used" : "") + '" data-val="' + t + '">' + t + '</span>';
          }).join("") +
          '</div>' +
          '<div class="live-readout-bar"><span>' + stCd.msg + '</span></div>' +
          '</div>';

        mount.innerHTML = html;
        ["#ecBlkA", "#ecBlkB"].forEach(function (sel) {
          var el = mount.querySelector(sel);
          if (!el) return;
          el.addEventListener("pointerdown", function (e) {
            e.preventDefault();
            var x0 = e.clientX;
            var swappedNow = false;
            try { el.setPointerCapture(e.pointerId); } catch (err) { window.__pErr = String(err); }
            function mv(ev) {
              if (!swappedNow && Math.abs(ev.clientX - x0) > 26) {
                swappedNow = true;
                stCd.swapped = !stCd.swapped;
                stCd.msg = stCd.swapped ? "✓ 语序调正：“望着这一幅幅栩栩如生的壁画”！" : "已切回原病句语序，再拖一次调正！";
                playSnapTone(true);
                drawEcDrag();
              }
            }
            function up() {
              el.removeEventListener("pointermove", mv);
              el.removeEventListener("pointerup", up);
              el.removeEventListener("pointercancel", up);
              if (!swappedNow) {
                stCd.swapped = !stCd.swapped;
                stCd.msg = stCd.swapped ? "✓ 语序调正：“望着这一幅幅栩栩如生的壁画”！" : "已切回原病句语序！";
                playSnapTone(true);
                drawEcDrag();
              }
            }
            el.addEventListener("pointermove", mv);
            el.addEventListener("pointerup", up);
            el.addEventListener("pointercancel", up);
          });
        });

        bindMagnetBoard(mount.querySelector("#ecDragBoard"), {
          onMatch: function (slot, _t, val) {
            var sk = slot.getAttribute("data-slot");
            if (sk === "r1" || sk === "r2") stCd[sk] = val;
            else stCd.w[sk] = val;
            stCd.msg = "✓ 吸附归位：" + val + "！";
            drawEcDrag();
          },
          onWrong: function (_s, _t, val) {
            stCd.msg = val === "缺亭角" ? "🚨 抓到原卷两次倒写陷阱！是缺了一个角的亭子 → “缺角亭”，绝不是“缺亭角”！"
              : val === "采" ? "🚨 用眼睛看人搭理，必须带目字旁写“理睬”！"
              : "⚠️ 再核对一下路线先后或偏旁画面哦！";
            drawEcDrag();
          }
        });
      }
      drawEcDrag();
      return;
    }

    /* 10. 弟弟语文B：15号卷《神枪手》标点转述剥壳 + 《精卫填海》默字 */
    if (labId === "ec-lab-retell") {
      var stRt = { p1: "", p2: "", peel1: false, peel2: false, jw: {}, gloss: "点《精卫填海》红词可看字义；把标点与古文正字拖进虚线框！" };
      var jwGloss = {
        "少女": "少女（shào nǚ）：小女儿（不是年轻女孩！）。",
        "溺": "溺（nì）：溺水，淹没。",
        "故": "故：因此，所以。",
        "衔": "衔：用嘴叼着（左彳、中钅、右亍，中间是金字旁！）。",
        "堙": "堙（yīn）：填塞。"
      };
      function drawEcRetell() {
        var html =
          '<div class="magnet-board" id="ecRetellBoard">' +
          '<div class="drop-sentence-row">' +
          '<span>① “好枪法！”警卫员们异口同声地啧啧称赞</span>' +
          '<span class="drop-slot ' + (stRt.p1 ? "is-filled" : "") + '" style="min-width:52px" data-slot="p1" data-accept="，">' + (stRt.p1 || "标点1") + '</span>' +
          '<span>“刘总长真不愧为百步穿杨的神枪手</span>' +
          '<span class="drop-slot ' + (stRt.p2 ? "is-filled" : "") + '" style="min-width:52px" data-slot="p2" data-accept="！">' + (stRt.p2 || "标点2") + '</span><span>”</span>' +
          '</div>' +
          '<div class="drop-sentence-row">' +
          '<span>② 无引号转述：他告诉大家，功多艺熟，业精于勤</span>' +
          '<button type="button" class="tool-btn ' + (stRt.peel1 ? "is-map" : "") + '" id="ecPeelBtn1">' + (stRt.peel1 ? "✓ 已剥掉“嘛！什么老师、学生的”" : "👆 点此剥掉口语“嘛！什么老师、学生的”") + '</button>' +
          '<button type="button" class="tool-btn ' + (stRt.peel2 ? "is-map" : "") + '" id="ecPeelBtn2">' + (stRt.peel2 ? "✓ 老师和学生互相学习" : "👆 点此把“我们”换成“老师和学生”") + '</button>' +
          '</div>' +
          '<div class="drop-sentence-row">' +
          '<span>③ 《精卫填海》：女娃游于东海，</span>' +
          '<span class="drop-slot ' + (stRt.jw.j1 ? "is-filled" : "") + '" data-slot="j1" data-accept="溺">' + (stRt.jw.j1 || "？") + '</span>' +
          '<span>而不返，故为精卫，常</span>' +
          '<span class="drop-slot ' + (stRt.jw.j2 ? "is-filled" : "") + '" data-slot="j2" data-accept="衔">' + (stRt.jw.j2 || "？") + '</span>' +
          '<span>西山之木石，以</span>' +
          '<span class="drop-slot ' + (stRt.jw.j3 ? "is-filled" : "") + '" data-slot="j3" data-accept="堙">' + (stRt.jw.j3 || "？") + '</span>' +
          '<span>于东海。</span>' +
          '<span class="gloss-chip" data-jg="少女">少女</span><span class="gloss-chip" data-jg="故">故</span><span class="gloss-chip" data-jg="衔">衔</span><span class="gloss-chip" data-jg="堙">堙</span>' +
          '</div>' +
          '<div class="magnet-tray">' +
          ["，", "！", "。", "溺", "衔", "街", "堙"].map(function (t) {
            var used = stRt.p1 === t || stRt.p2 === t || stRt.jw.j1 === t || stRt.jw.j2 === t || stRt.jw.j3 === t;
            return '<span class="magnet-tile ' + (used ? "is-used" : "") + '" data-val="' + t + '">' + t + '</span>';
          }).join("") +
          '</div>' +
          '<div class="live-readout-bar"><span>' + stRt.gloss + '</span></div>' +
          '</div>';

        mount.innerHTML = html;
        var b1 = mount.querySelector("#ecPeelBtn1");
        var b2 = mount.querySelector("#ecPeelBtn2");
        if (b1) b1.addEventListener("click", function () { stRt.peel1 = !stRt.peel1; playSnapTone(true); drawEcRetell(); });
        if (b2) b2.addEventListener("click", function () { stRt.peel2 = !stRt.peel2; playSnapTone(true); drawEcRetell(); });
        Array.prototype.slice.call(mount.querySelectorAll("[data-jg]")).forEach(function (g) {
          g.addEventListener("click", function () { stRt.gloss = jwGloss[g.getAttribute("data-jg")]; drawEcRetell(); });
        });
        bindMagnetBoard(mount.querySelector("#ecRetellBoard"), {
          onMatch: function (slot, _t, val) {
            var sk = slot.getAttribute("data-slot");
            if (sk === "p1" || sk === "p2") stRt[sk] = val;
            else stRt.jw[sk] = val;
            stRt.gloss = "✓ 归位正确：" + val + "！";
            drawEcRetell();
          },
          onWrong: function (_s, _t, val) {
            stRt.gloss = val === "。" ? "⚠️ 说话人夹在两句引号正中间，话还没说完不能点句号，要点逗号（，）！句末强烈赞叹用感叹号（！）！"
              : val === "街" ? "⚠️ 精卫用嘴叼木石，中间是金字旁“衔”，不是十字街头的“街”！"
              : "⚠️ 再看准空位要求哦！";
            drawEcRetell();
          }
        });
      }
      drawEcRetell();
      return;
    }

    /* 11. 弟弟英语A：12-13读写卷 VI-5 留空连词成句7磁贴轨道 + V-1/2/3 双齿轮词形 */
    if (labId === "ee-lab-tiles") {
      var targetWords = ["It's", "a", "tradition", "to", "clean", "the house", "before the Spring Festival."];
      var trayPool = ["tradition", "It's", "clean", "before the Spring Festival.", "to", "a", "the house"];
      var stEt = { placed: ["", "", "", "", "", "", ""], f: {}, msg: "按顺序把7块英文磁贴拖进（或点进）上方轨道，攻克原卷留空题 VI-5！" };

      function drawEeTiles() {
        var complete = stEt.placed.join(" ") === targetWords.join(" ");
        var html =
          '<div class="magnet-board" id="eeTilesBoard">' +
          '<div class="drop-sentence-row">' +
          '<span>① VI-5 连词轨道：</span>' +
          targetWords.map(function (w, idx) {
            var cur = stEt.placed[idx];
            return '<span class="drop-slot ' + (cur ? "is-filled" : "") + '" data-slot="w' + idx + '" data-accept="' + w + '">' + (cur || ("第" + (idx + 1) + "块")) + '</span>';
          }).join("") +
          '</div>' +
          '<div class="magnet-tray">' +
          trayPool.map(function (w) {
            var used = stEt.placed.indexOf(w) !== -1;
            return '<span class="magnet-tile ' + (used ? "is-used" : "") + '" data-val="' + w + '">' + w + '</span>';
          }).join("") +
          '</div>' +
          '<div class="drop-sentence-row">' +
          '<span>② Look! Mum</span>' +
          '<span class="drop-slot ' + (stEt.f.g1 ? "is-filled" : "") + '" style="min-width:56px" data-slot="g1" data-accept="is">' + (stEt.f.g1 || "齿轮1") + '</span>' +
          '<span class="drop-slot ' + (stEt.f.g2 ? "is-filled" : "") + '" data-slot="g2" data-accept="cooking">' + (stEt.f.g2 || "齿轮2") + '</span>' +
          '<span>now. ｜ your</span>' +
          '<span class="drop-slot ' + (stEt.f.g3 ? "is-filled" : "") + '" data-slot="g3" data-accept="invitation">' + (stEt.f.g3 || "名词") + '</span>' +
          '<span>｜ could be</span>' +
          '<span class="drop-slot ' + (stEt.f.g4 ? "is-filled" : "") + '" data-slot="g4" data-accept="helpful">' + (stEt.f.g4 || "形容词") + '</span>' +
          '</div>' +
          '<div class="magnet-tray">' +
          ["is", "cooking", "invitation", "invite", "helpful", "help"].map(function (w) {
            var used = Object.keys(stEt.f).some(function (k) { return stEt.f[k] === w; });
            return '<span class="magnet-tile ' + (used ? "is-used" : "") + '" data-val="' + w + '">' + w + '</span>';
          }).join("") +
          '</div>' +
          '<div class="live-readout-bar"><span>' + (complete ? "✓ VI-5 连词成句满分拼通：It's a tradition to clean the house before the Spring Festival." : stEt.msg) + '</span></div>' +
          '</div>';

        mount.innerHTML = html;
        bindMagnetBoard(mount.querySelector("#eeTilesBoard"), {
          onMatch: function (slot, _t, val) {
            var sk = slot.getAttribute("data-slot");
            if (sk.charAt(0) === "w") {
              stEt.placed[Number(sk.slice(1))] = val;
            } else {
              stEt.f[sk] = val;
            }
            stEt.msg = "✓ 归位成功：" + val + "！";
            drawEeTiles();
          },
          onWrong: function (_s, _t, val) {
            stEt.msg = val === "invite" ? "⚠️ your（你的）后面必须接名词“邀请卡” invitation！"
              : val === "help" ? "⚠️ could be 后面要接形容词“有帮助的” helpful！"
              : "⚠️ 顺序不对哦：先搭句架 It's + a + tradition + to + clean + the house + 时间！";
            drawEeTiles();
          }
        });
      }
      drawEeTiles();
      return;
    }

    /* 12. 弟弟英语B：找回第一反应改错的3把绿锁 + 拖动红色放大镜圈阅读 only */
    if (labId === "ee-lab-check") {
      var stEc = { f: {}, loupeX: 95, foundOnly: false, msg: "把3把规则绿锁拖进原题；再拖动底部红色放大镜照出阅读陷阱词 only！" };
      function drawEeCheck() {
        var html =
          '<div class="magnet-board" id="eeCheckBoard">' +
          '<div class="drop-sentence-row">' +
          '<span>① cookies 复数锁：</span><span class="drop-slot ' + (stEc.f.c1 ? "is-filled" : "") + '" data-slot="c1" data-accept="Are there / there are">' + (stEc.f.c1 || "拖入复数句型") + '</span>' +
          '<span>｜ ② good <u>at</u></span><span class="drop-slot ' + (stEc.f.c2 ? "is-filled" : "") + '" data-slot="c2" data-accept="singing">' + (stEc.f.c2 || "拖入at后词形") + '</span>' +
          '<span>｜ ③ ride</span><span class="drop-slot ' + (stEc.f.c3 ? "is-filled" : "") + '" data-slot="c3" data-accept="by bike by">' + (stEc.f.c3 || "拖入双by") + '</span><span>the town.</span>' +
          '</div>' +
          '<div class="magnet-tray">' +
          ["Are there / there are", "Is there / there is", "singing", "sing", "by bike by"].map(function (w) {
            var used = Object.keys(stEc.f).some(function (k) { return stEc.f[k] === w; });
            return '<span class="magnet-tile ' + (used ? "is-used" : "") + '" data-val="' + w + '">' + w + '</span>';
          }).join("") +
          '</div>' +
          '<div class="svg-drag-stage"><svg id="eeLoupeSvg" viewBox="0 0 650 155">' +
          '<rect x="15" y="12" width="620" height="130" rx="8" fill="#FFFFFF" stroke="#1C252E" stroke-width="1.6"/>' +
          '<text x="32" y="46" font-size="16.5" font-weight="700" fill="' + (stEc.foundOnly ? "#1E6B52" : "#52606D") + '">原文证据：A child does NOT ONLY stay on the bench. He or she can also invite others.</text>' +
          '<text x="32" y="92" font-size="20" font-weight="800" fill="#1C252E">判断题 #5：Children   </text>' +
          '<text x="235" y="92" font-size="22" font-weight="800" fill="#D94E28">only</text>' +
          '<text x="288" y="92" font-size="20" font-weight="800" fill="#1C252E">sit and wait on the Buddy Bench.</text>' +
          '<text x="32" y="128" font-size="17" font-weight="800" fill="' + (stEc.foundOnly ? "#1E6B52" : "#B45A3C") + '">' +
          (stEc.foundOnly ? "✓ 放大镜锁定程度词 only！回原文比对 does not only stay → 必判 False (F)！" : "👉 按住红色放大镜向右拖到单词 only 上面！") + '</text>' +
          '<g id="eeLoupeHandle" class="svg-handle" transform="translate(' + stEc.loupeX + ',84)">' +
          '<circle r="26" fill="rgba(217,78,40,0.16)" stroke="#D94E28" stroke-width="3.5"/>' +
          '<line x1="18" y1="18" x2="32" y2="32" stroke="#D94E28" stroke-width="4" stroke-linecap="round"/>' +
          '</g>' +
          '</svg></div>' +
          '<div class="live-readout-bar"><span>' + stEc.msg + '</span></div>' +
          '</div>';

        mount.innerHTML = html;
        bindMagnetBoard(mount.querySelector("#eeCheckBoard"), {
          onMatch: function (slot, _t, val) {
            stEc.f[slot.getAttribute("data-slot")] = val;
            stEc.msg = "✓ 规则证据锁定（" + val + "）——考场只要圈出了规则证据，绝不把对的第一反应改错！";
            drawEeCheck();
          },
          onWrong: function () {
            stEc.msg = "⚠️ 别被犹豫带偏：cookies 词尾带 s 是复数，good at 的 at 是介词！";
            drawEeCheck();
          }
        });

        var lSvg = mount.querySelector("#eeLoupeSvg");
        var lh = mount.querySelector("#eeLoupeHandle");
        if (lSvg && lh) {
          lh.addEventListener("pointerdown", function (e) {
            e.preventDefault();
            try { lh.setPointerCapture(e.pointerId); } catch (err) { window.__pErr = String(err); }
            function mv(ev) {
              var p = svgPoint(lSvg, ev.clientX, ev.clientY);
              stEc.loupeX = Math.max(60, Math.min(560, p.x));
              stEc.foundOnly = Math.abs(stEc.loupeX - 256) <= 38;
              lh.setAttribute("transform", "translate(" + stEc.loupeX + ",84)");
            }
            function up() {
              lh.removeEventListener("pointermove", mv);
              lh.removeEventListener("pointerup", up);
              lh.removeEventListener("pointercancel", up);
              if (Math.abs(stEc.loupeX - 256) <= 46) {
                stEc.loupeX = 256;
                stEc.foundOnly = true;
                stEc.msg = "✓ 揪出绝对化陷阱词 only！原文写 does not only stay → 稳稳判 False！";
                playSnapTone(true);
              }
              drawEeCheck();
            }
            lh.addEventListener("pointermove", mv);
            lh.addEventListener("pointerup", up);
            lh.addEventListener("pointercancel", up);
          });
        }
      }
      drawEeCheck();
    }
  };
})();
