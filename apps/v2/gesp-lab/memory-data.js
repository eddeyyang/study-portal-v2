/* GESP C++ 一级 · 深入浅出图解微课与六大记忆抽屉巧背库（Study Portal V2）
   包含：
   1. SVG_DIAGRAMS: 直观生活比喻 SVG 图解（0外链，明快清晰，帮孩子一眼看懂底层逻辑）
   2. CHILD_LAB_META: 哥哥 Kenton（a1-a4）与弟弟 Eddey（b1-b4）各 4 站互动实验 + 配套深入浅出四拍微课
   3. MEMORY_DRAWERS & MEMORY_CARDS: 6 大必背抽屉 · 24 张巧背技巧闪卡（含三阶遮字槽 {{...}} 与双胞胎防混对照）
   4. TWIN_DRILLS: 12 组高频易混双胞胎快判题（背完立刻练，防背串）
*/
window.GESP_MEMORY_DATA = (function () {
  'use strict';

  var SVG_DIAGRAMS = {
    // 跳绳比喻：continue 跳过本圈尾巴 vs break 直接收工
    ropeContinue:
      '<svg viewBox="0 0 520 190" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="continue与break跳绳图解">' +
      '<rect x="6" y="6" width="244" height="178" rx="14" fill="#E6F2F3" stroke="#2A6F77" stroke-width="1.8"/>' +
      '<text x="20" y="34" font-size="14.5" font-weight="800" fill="#1D5258">continue：绊一下，接着跳下圈</text>' +
      '<circle cx="52" cy="88" r="18" fill="#2A6F77"/><text x="52" y="94" text-anchor="middle" font-size="14" font-weight="800" fill="#FFF">i=1</text>' +
      '<circle cx="128" cy="88" r="18" fill="#FDF2E4" stroke="#C43E28" stroke-width="2" stroke-dasharray="4 3"/><text x="128" y="94" text-anchor="middle" font-size="14" font-weight="800" fill="#C43E28">i=2跳</text>' +
      '<circle cx="204" cy="88" r="18" fill="#1E6B52"/><text x="204" y="94" text-anchor="middle" font-size="14" font-weight="800" fill="#FFF">i=3</text>' +
      '<path d="M70 88 H106" stroke="#2A6F77" stroke-width="2.5"/><path d="M128 66 Q166 34 200 68" fill="none" stroke="#C43E28" stroke-width="2.6"/>' +
      '<text x="20" y="138" font-size="14" fill="#1F1E1B">只跳过 i=2 下面的打印，</text>' +
      '<text x="20" y="162" font-size="14" font-weight="700" fill="#1E6B52">循环没停！i=3 照常继续跑！</text>' +
      '<rect x="270" y="6" width="244" height="178" rx="14" fill="#FCECE8" stroke="#C43E28" stroke-width="1.8"/>' +
      '<text x="284" y="34" font-size="14.5" font-weight="800" fill="#C43E28">break：绳断了，直接收工回家</text>' +
      '<circle cx="316" cy="88" r="18" fill="#2A6F77"/><text x="316" y="94" text-anchor="middle" font-size="14" font-weight="800" fill="#FFF">i=1</text>' +
      '<rect x="374" y="70" width="38" height="36" rx="8" fill="#C43E28"/><text x="393" y="94" text-anchor="middle" font-size="14" font-weight="800" fill="#FFF">停!</text>' +
      '<circle cx="468" cy="88" r="18" fill="#EFE9DD" stroke="#999" stroke-dasharray="4 3"/><text x="468" y="94" text-anchor="middle" font-size="14" fill="#777">i=3×</text>' +
      '<path d="M334 88 H370" stroke="#2A6F77" stroke-width="2.5"/>' +
      '<text x="286" y="138" font-size="14" fill="#1F1E1B">一撞上 break 整个循环立刻结束，</text>' +
      '<text x="286" y="162" font-size="14" font-weight="700" fill="#C43E28">后面的 i=3、i=4 永远不会跑！</text>' +
      '</svg>',

    // 负数取模认左脸 & 链式不等式骗局
    modAndChain:
      '<svg viewBox="0 0 520 190" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="取模认左脸与连不等式图解">' +
      '<rect x="6" y="6" width="244" height="178" rx="14" fill="#FFFDF9" stroke="#2A6F77" stroke-width="1.8"/>' +
      '<text x="20" y="34" font-size="16" font-weight="800" fill="#1D5258">取模 % 两铁律：禁小数 · 认左脸</text>' +
      '<rect x="20" y="52" width="96" height="44" rx="10" fill="#FCECE8" stroke="#C43E28" stroke-width="1.6"/>' +
      '<text x="68" y="80" text-anchor="middle" font-size="18" font-weight="800" fill="#C43E28">-99 (左负)</text>' +
      '<text x="132" y="80" text-anchor="middle" font-size="18" font-weight="800" fill="#524E47">% 10 =</text>' +
      '<rect x="164" y="52" width="70" height="44" rx="10" fill="#FCECE8" stroke="#C43E28" stroke-width="1.6"/>' +
      '<text x="199" y="80" text-anchor="middle" font-size="18" font-weight="800" fill="#C43E28">-9 (负)</text>' +
      '<text x="20" y="128" font-size="14" fill="#1F1E1B">① 左边是负，余数就带负号</text>' +
      '<text x="20" y="156" font-size="14" font-weight="700" fill="#C43E28">② 10 % 0.5 碰小数直接编译报错！</text>' +
      '<rect x="270" y="6" width="244" height="178" rx="14" fill="#FDF2E4" stroke="#9E5814" stroke-width="1.8"/>' +
      '<text x="284" y="34" font-size="16" font-weight="800" fill="#9E5814">3 &lt; X &lt; 5 为什么永远等于 1？</text>' +
      '<rect x="284" y="52" width="214" height="40" rx="9" fill="#FFF" stroke="#E8C69D"/>' +
      '<text x="391" y="78" text-anchor="middle" font-size="15" font-weight="800" fill="#1F1E1B">第1步：(3 &lt; 100) 先变成 1</text>' +
      '<rect x="284" y="102" width="214" height="40" rx="9" fill="#E5F4EE" stroke="#1E6B52"/>' +
      '<text x="391" y="128" text-anchor="middle" font-size="15" font-weight="800" fill="#1E6B52">第2步：1 &lt; 5 永远为真(1)！</text>' +
      '<text x="284" y="166" font-size="14" font-weight="700" fill="#1D5258">正解必拆：3 &lt; X &amp;&amp; X &lt; 5</text>' +
      '</svg>',

    // 行内注释 // 吃半行 X 光图
    commentXray:
      '<svg viewBox="0 0 520 180" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="双斜杠吃半行图解">' +
      '<rect x="8" y="8" width="504" height="164" rx="14" fill="#1B2330"/>' +
      '<text x="24" y="40" font-size="15" font-weight="700" fill="#91A0B8">考卷上迷惑人眼的排版（a=5, b=2）：</text>' +
      '<text x="28" y="76" font-family="monospace" font-size="19" font-weight="700" fill="#F2F5FA">cout &lt;&lt; a % </text>' +
      '<rect x="160" y="54" width="145" height="30" rx="6" fill="#C43E28" opacity="0.35"/>' +
      '<text x="168" y="76" font-family="monospace" font-size="19" fill="#F37D68" text-decoration="line-through">// b + 1 (被吃掉)</text>' +
      '<text x="115" y="112" font-family="monospace" font-size="19" font-weight="700" fill="#63CFA5">a * b;</text>' +
      '<text x="24" y="150" font-size="15.5" font-weight="800" fill="#F7CB54">编译器拼起来真正算的是：a % a * b  →  5 % 5 * 2 = 0！</text>' +
      '</svg>',

    // 小裁判双胞胎对比图
    refereeCompare:
      '<svg viewBox="0 0 520 180" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="正误双胞胎找茬图解">' +
      '<rect x="8" y="8" width="242" height="164" rx="14" fill="#FCECE8" stroke="#C43E28" stroke-width="1.8"/>' +
      '<text x="24" y="38" font-size="16" font-weight="800" fill="#C43E28">陷阱双胞胎哥哥（偷改1个符）</text>' +
      '<text x="24" y="76" font-family="monospace" font-size="16" fill="#1F1E1B">if (x = 0)  // 单等号变赋值！</text>' +
      '<text x="24" y="108" font-family="monospace" font-size="16" fill="#1F1E1B">if (a &gt; 0); // 幽灵分号断控制！</text>' +
      '<text x="24" y="146" font-size="14" font-weight="700" fill="#C43E28">一眼抓虫：专盯 =、;、break、%</text>' +
      '<rect x="270" y="8" width="242" height="164" rx="14" fill="#E5F4EE" stroke="#1E6B52" stroke-width="1.8"/>' +
      '<text x="286" y="38" font-size="16" font-weight="800" fill="#1E6B52">标准双胞胎弟弟（考场满分写法）</text>' +
      '<text x="286" y="76" font-family="monospace" font-size="16" fill="#1F1E1B">if (x == 0) // 双等号判相等</text>' +
      '<text x="286" y="108" font-family="monospace" font-size="16" fill="#1F1E1B">if (a &gt; 0)  // 紧跟执行语句</text>' +
      '<text x="286" y="146" font-size="14" font-weight="700" fill="#1E6B52">能开口当小老师讲出区别才算过关！</text>' +
      '</svg>',

    // 弟弟 B1：乘号 ab vs a * b 内存盒子图
    mulBoxes:
      '<svg viewBox="0 0 520 185" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="C++不能省略乘号盒子图解">' +
      '<rect x="8" y="8" width="242" height="168" rx="14" fill="#FCECE8" stroke="#C43E28" stroke-width="1.8"/>' +
      '<text x="22" y="36" font-size="16" font-weight="800" fill="#C43E28">写 ab：电脑满屋子找 [ab] 盒子</text>' +
      '<rect x="64" y="58" width="130" height="54" rx="12" fill="#FFF" stroke="#C43E28" stroke-width="2" stroke-dasharray="5 4"/>' +
      '<text x="129" y="91" text-anchor="middle" font-size="20" font-weight="800" fill="#C43E28">盒子 ab ？</text>' +
      '<text x="22" y="146" font-size="14.5" font-weight="700" fill="#C43E28">找不到！直接编译报错 CE = 0 分！</text>' +
      '<rect x="270" y="8" width="242" height="168" rx="14" fill="#E5F4EE" stroke="#1E6B52" stroke-width="1.8"/>' +
      '<text x="284" y="36" font-size="16" font-weight="800" fill="#1E6B52">写 a * b：拿两个盒子里的数相乘</text>' +
      '<rect x="292" y="58" width="76" height="54" rx="12" fill="#FFF" stroke="#1E6B52" stroke-width="2"/>' +
      '<text x="330" y="91" text-anchor="middle" font-size="18" font-weight="800" fill="#1E6B52">a = 3</text>' +
      '<text x="391" y="92" text-anchor="middle" font-size="24" font-weight="800" fill="#1E6B52">*</text>' +
      '<rect x="414" y="58" width="76" height="54" rx="12" fill="#FFF" stroke="#1E6B52" stroke-width="2"/>' +
      '<text x="452" y="91" text-anchor="middle" font-size="18" font-weight="800" fill="#1E6B52">b = 4</text>' +
      '<text x="284" y="146" font-size="14.5" font-weight="700" fill="#1E6B52">3 * 4 = 12，编译绿灯稳拿分！</text>' +
      '</svg>',

    // 弟弟 B2：大括号玻璃围墙图
    scopeWall:
      '<svg viewBox="0 0 520 185" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="大括号玻璃围墙作用域图解">' +
      '<rect x="10" y="10" width="500" height="165" rx="16" fill="#FAF7F2" stroke="#D5CCBE" stroke-width="1.6"/>' +
      '<rect x="26" y="26" width="136" height="54" rx="12" fill="#E5F4EE" stroke="#1E6B52" stroke-width="2"/>' +
      '<text x="94" y="50" text-anchor="middle" font-size="14" font-weight="800" fill="#1E6B52">墙外盒子 sum=0</text>' +
      '<text x="94" y="70" text-anchor="middle" font-size="13.5" fill="#1E6B52">屋里屋外都能用</text>' +
      '<rect x="184" y="22" width="184" height="140" rx="14" fill="#F8EAE4" stroke="#B45B3E" stroke-width="2.4" stroke-dasharray="6 4"/>' +
      '<text x="276" y="48" text-anchor="middle" font-size="15" font-weight="800" fill="#8A4129">for { 玻璃房内部 }</text>' +
      '<rect x="210" y="64" width="132" height="46" rx="10" fill="#FFF" stroke="#B45B3E" stroke-width="1.8"/>' +
      '<text x="276" y="93" text-anchor="middle" font-size="16" font-weight="800" fill="#B45B3E">int b (房内出生)</text>' +
      '<text x="276" y="140" text-anchor="middle" font-size="13.5" font-weight="700" fill="#8A4129">遇到右大括号 } 立刻销毁</text>' +
      '<path d="M372 88 H406" stroke="#C43E28" stroke-width="2.5"/>' +
      '<rect x="410" y="56" width="88" height="64" rx="10" fill="#FCECE8" stroke="#C43E28" stroke-width="1.8"/>' +
      '<text x="454" y="84" text-anchor="middle" font-size="15" font-weight="800" fill="#C43E28">墙外用 b</text>' +
      '<text x="454" y="106" text-anchor="middle" font-size="13.5" font-weight="700" fill="#C43E28">报错 CE!</text>' +
      '</svg>',

    // 弟弟 B3：循环 0..<n vs 1..<=n 双配对图
    loopPair:
      '<svg viewBox="0 0 520 180" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="循环次数黄金双配对图解">' +
      '<rect x="8" y="8" width="504" height="76" rx="12" fill="#E5F4EE" stroke="#1E6B52" stroke-width="1.6"/>' +
      '<text x="22" y="36" font-size="15.5" font-weight="800" fill="#1E6B52">黄金配对①：0 配尖角 &lt; n   →   for (int i = 0; i &lt; 4; i++)  亮 0,1,2,3（正好 4 次）</text>' +
      '<text x="22" y="66" font-size="15.5" font-weight="800" fill="#1E6B52">黄金配对②：1 配等号 &lt;= n  →   for (int i = 1; i &lt;= 4; i++) 亮 1,2,3,4（正好 4 次）</text>' +
      '<rect x="8" y="98" width="504" height="74" rx="12" fill="#FCECE8" stroke="#C43E28" stroke-width="1.6"/>' +
      '<text x="22" y="128" font-size="15.5" font-weight="800" fill="#C43E28">混搭必错：0 配等号 &lt;= n  →   for (int i = 0; i &lt;= 4; i++) 亮 0,1,2,3,4（多跑 1 次变 5 次！）</text>' +
      '<text x="22" y="156" font-size="14.5" font-weight="700" fill="#1F1E1B">口诀：零配尖角，一配等号；零配等号必多一！</text>' +
      '</svg>',

    // 弟弟 B4：黑盒评测机双行比对图
    twoLineJudge:
      '<svg viewBox="0 0 520 180" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="评测机逐行核对图解">' +
      '<rect x="8" y="8" width="242" height="164" rx="14" fill="#E5F4EE" stroke="#1E6B52" stroke-width="1.8"/>' +
      '<text x="22" y="36" font-size="15.5" font-weight="800" fill="#1E6B52">评测机标准答案（共 2 行）</text>' +
      '<rect x="22" y="50" width="212" height="36" rx="8" fill="#FFF"/><text x="34" y="74" font-family="monospace" font-size="16" font-weight="700" fill="#1F1E1B">第1行：75</text>' +
      '<rect x="22" y="96" width="212" height="36" rx="8" fill="#FFF"/><text x="34" y="120" font-family="monospace" font-size="16" font-weight="700" fill="#1E6B52">第2行：YES</text>' +
      '<text x="22" y="156" font-size="14" font-weight="700" fill="#1E6B52">两行一字不差才给 25 分</text>' +
      '<rect x="270" y="8" width="242" height="164" rx="14" fill="#FCECE8" stroke="#C43E28" stroke-width="1.8"/>' +
      '<text x="284" y="36" font-size="15.5" font-weight="800" fill="#C43E28">半截松手漏写第2行（得 0 分）</text>' +
      '<rect x="284" y="50" width="212" height="36" rx="8" fill="#FFF"/><text x="296" y="74" font-family="monospace" font-size="16" font-weight="700" fill="#1F1E1B">第1行：75</text>' +
      '<rect x="284" y="96" width="212" height="36" rx="8" fill="#FFF" stroke="#C43E28" stroke-dasharray="4 3"/><text x="296" y="120" font-size="15" font-weight="700" fill="#C43E28">第2行：（空缺漏写！）</text>' +
      '<text x="284" y="156" font-size="14" font-weight="700" fill="#C43E28">机器不给辛苦分！交卷前必数行数！</text>' +
      '</svg>',

    // 硬件书桌 vs 书柜 (Seg 1)
    deskRamRom:
      '<svg viewBox="0 0 520 180" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="CPU与内存书桌硬盘书柜图解">' +
      '<rect x="8" y="10" width="154" height="160" rx="14" fill="#E6F2F3" stroke="#2A6F77" stroke-width="1.8"/>' +
      '<text x="85" y="38" text-anchor="middle" font-size="16" font-weight="800" fill="#1D5258">大脑 CPU</text>' +
      '<text x="85" y="74" text-anchor="middle" font-size="14.5" font-weight="700" fill="#1F1E1B">运算器（算账）</text>' +
      '<text x="85" y="102" text-anchor="middle" font-size="15" font-weight="800" fill="#2A6F77">＋</text>' +
      '<text x="85" y="130" text-anchor="middle" font-size="14.5" font-weight="700" fill="#1F1E1B">控制器（指挥）</text>' +
      '<rect x="178" y="10" width="160" height="160" rx="14" fill="#FDF2E4" stroke="#9E5814" stroke-width="1.8"/>' +
      '<text x="258" y="38" text-anchor="middle" font-size="16" font-weight="800" fill="#9E5814">内存 RAM = 书桌面</text>' +
      '<text x="258" y="80" text-anchor="middle" font-size="14.5" fill="#1F1E1B">正在跑的程序摊桌上</text>' +
      '<text x="258" y="112" text-anchor="middle" font-size="14.5" fill="#1F1E1B">速度飞快，但——</text>' +
      '<text x="258" y="144" text-anchor="middle" font-size="15" font-weight="800" fill="#C43E28">一停电全部清空！</text>' +
      '<rect x="354" y="10" width="158" height="160" rx="14" fill="#E5F4EE" stroke="#1E6B52" stroke-width="1.8"/>' +
      '<text x="433" y="38" text-anchor="middle" font-size="16" font-weight="800" fill="#1E6B52">外存 = 铁皮书柜</text>' +
      '<text x="433" y="80" text-anchor="middle" font-size="14.5" fill="#1F1E1B">硬盘 / U盘 / 光盘</text>' +
      '<text x="433" y="112" text-anchor="middle" font-size="14.5" fill="#1F1E1B">长期存放文件</text>' +
      '<text x="433" y="144" text-anchor="middle" font-size="15" font-weight="800" fill="#1E6B52">停电也稳稳还在！</text>' +
      '</svg>',

    // 水杯容量与 ASCII 楼层 (Seg 2)
    cupsAndAscii:
      '<svg viewBox="0 0 520 180" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="数据类型水杯与ASCII门牌号图解">' +
      '<rect x="8" y="8" width="256" height="164" rx="14" fill="#FFFDF9" stroke="#2A6F77" stroke-width="1.8"/>' +
      '<text x="22" y="35" font-size="15.5" font-weight="800" fill="#1D5258">类型水杯：超 21 亿必换大水缸！</text>' +
      '<rect x="22" y="96" width="56" height="44" rx="8" fill="#E6F2F3" stroke="#2A6F77"/><text x="50" y="116" text-anchor="middle" font-size="13.5" font-weight="800" fill="#1D5258">char/bool</text><text x="50" y="133" text-anchor="middle" font-size="13" fill="#524E47">1字节</text>' +
      '<rect x="90" y="72" width="72" height="68" rx="9" fill="#FDF2E4" stroke="#9E5814"/><text x="126" y="98" text-anchor="middle" font-size="14.5" font-weight="800" fill="#9E5814">int (4B)</text><text x="126" y="122" text-anchor="middle" font-size="13" fill="#9E5814">≈21亿</text>' +
      '<rect x="174" y="48" width="78" height="92" rx="10" fill="#E5F4EE" stroke="#1E6B52"/><text x="213" y="82" text-anchor="middle" font-size="14" font-weight="800" fill="#1E6B52">long long</text><text x="213" y="106" text-anchor="middle" font-size="13.5" fill="#1E6B52">8字节</text><text x="213" y="128" text-anchor="middle" font-size="12.5" fill="#1E6B52">9×10^18</text>' +
      '<rect x="276" y="8" width="236" height="164" rx="14" fill="#E6F2F3" stroke="#2A6F77" stroke-width="1.8"/>' +
      '<text x="290" y="35" font-size="15.5" font-weight="800" fill="#1D5258">ASCII 三层楼门牌（必背！）</text>' +
      '<rect x="292" y="50" width="204" height="32" rx="8" fill="#FFF"/><text x="394" y="72" text-anchor="middle" font-size="15.5" font-weight="800" fill="#1F1E1B">字符 \'0\' = 48 楼（\'7\'-\'0\'=7）</text>' +
      '<rect x="292" y="90" width="204" height="32" rx="8" fill="#FFF"/><text x="394" y="112" text-anchor="middle" font-size="15.5" font-weight="800" fill="#2A6F77">大写 \'A\' = 65 楼（\'B\'=66）</text>' +
      '<rect x="292" y="130" width="204" height="32" rx="8" fill="#FFF"/><text x="394" y="152" text-anchor="middle" font-size="15.5" font-weight="800" fill="#1E6B52">小写 \'a\' = 97 楼（差 32 楼）</text>' +
      '</svg>'
  };

  var CHILD_LAB_META = {
    kenton: {
      who: 'kenton',
      name: '哥哥 · Kenton',
      tag: '客观题走表与冷规则精准攻防轨',
      baseline: '当前底子：编程大题 50/50 很稳！重点把客观题 4 个易丢分缺口（continue 单步走表、6大语法冷规则、//行内注释吃字与反选审题、双胞胎代码找茬）一次理清背熟。',
      labs: [
        {
          id: 'a1',
          audioKey: 'a1',
          title: '1. continue 与哨兵走表台',
          sub: '跳绳比喻看懂 continue vs break + 单步草稿追踪表',
          svgKey: 'ropeContinue',
          metaphor: '把 <code>for</code> 循环想成<b>跳绳 4 圈</b>：遇到 <code>continue</code> 就像<b>这一圈脚绊了一下</b>，本圈后面剩下的计数和打印不做了，但<b>马上接着跳下一圈</b>；而遇到 <code>break</code> 是<b>绳子断了直接回家</b>，后面一圈也不跳了！',
          oneLiner: '一句话抓本质：continue 只跳过“本轮大括号里它屁股后面的几行”，绝不结束循环！',
          miniCheck: {
            q: '跟着走半步：如果循环 i 从 1 到 5，当 i==3 写 continue，后面跟着 cout << i;，一共会打出几个数字？',
            opts: ['只打出 1、2（共2个）', '跳过 3，打出 1、2、4、5（共4个）'],
            ans: 1,
            okMsg: '完全正确！只跳过 3 那一圈，1、2、4、5 全都照常打印！'
          }
        },
        {
          id: 'a2',
          audioKey: 'a2',
          title: '2. 语法冷规则调参沙盒',
          sub: '负数取模认左脸、%禁小数、3<X<5骗局、scanf截断',
          svgKey: 'modAndChain',
          metaphor: 'C++ 编译器是个<b>死板认死理的裁判</b>：① 百分号 <code>%</code> 只接待整数，看见小数 <code>0.5</code> 当场红牌报错；负数求余数时，<b>余数正负号永远照抄左边第一个数</b>；② 写 <code>3 &lt; X &lt; 5</code> 时，它不懂连看两头，只会先把左边算成 <code>0</code> 或 <code>1</code>，再拿 0 或 1 跟 5 比，结果永远是真（1）！',
          oneLiner: '一句话抓本质：% 禁小数且符号认左脸；区间判断必用 && 拆成两半！',
          miniCheck: {
            q: '跟着走半步：不按按钮先心算，-17 % 5 在 C++ 里结果是几？',
            opts: ['-2（跟左边 -17 同负号）', '+3（数学正余数）'],
            ans: 0,
            okMsg: '稳了！-17 = (-3)×5 + (-2)，左边是负，余数就是 -2！'
          }
        },
        {
          id: 'a3',
          audioKey: 'a3',
          title: '3. // 注释吃字 X 光镜 & 反选题',
          sub: '一键划掉行内注释看真算式 + 反选题先圈关键词训练',
          svgKey: 'commentXray',
          metaphor: '双斜杠 <code>//</code> 是一条<b>贪吃蛇</b>：从它出现的位置开始，<b>一直吃到这一行换行符为止</b>，中间所有符号在编译器眼里统统变成透明空气！下一行没加 <code>//</code> 的代码会直接接上来拼成一句！',
          oneLiner: '一句话抓本质：读代码题先拿铅笔把 // 到本行末尾划掉；读文字题先圈“错误/不能/最不合适”！',
          miniCheck: {
            q: '跟着走半步：代码写 int x = 10 + // 20 *\n 5; 划掉注释后 x 实际等于几？',
            opts: ['15（拼起来是 10 + 5）', '110（以为是 10 + 20 * 5）'],
            ans: 0,
            okMsg: '火眼金睛！// 20 * 被整段吃掉，剩下的就是 int x = 10 + 5 = 15！'
          }
        },
        {
          id: 'a4',
          audioKey: 'a4',
          title: '4. 小裁判双胞胎抓虫台',
          sub: '4组高频正误双胞胎代码左右并排找茬 + 开口复述',
          svgKey: 'refereeCompare',
          metaphor: '考卷最喜欢出<b>“双胞胎找不同”</b>：两段代码 99% 一样，就偷偷把双等号 <code>==</code> 改成单等号 <code>=</code>，或者在 <code>if(...)</code> 后面多塞一个幽灵分号 <code>;</code>，或者在 <code>switch</code> 里抽走 <code>break;</code>。当过一次裁判抓过它，考场上就能一眼揪出来！',
          oneLiner: '一句话抓本质：看分支代码三必查——括号里是不是 ==、右括号后有没有多分号、case 尾有没有 break！',
          miniCheck: {
            q: '跟着走半步：if (a > 100); cout << "大"; 当 a = 1 时屏幕会输出“大”吗？',
            opts: ['不会输出', '会输出！因为 if 后面多了分号 ; 早就结束了'],
            ans: 1,
            okMsg: '抓得准！那个分号把 if 变成了空动作，后面的 cout 根本不受管！'
          }
        }
      ]
    },
    eddey: {
      who: 'eddey',
      name: '弟弟 · Eddey',
      tag: '编译零报错与循环边界稳固轨',
      baseline: '当前底子：客观题 46/50（判断题全对）非常亮眼！重点把编程大题 4 个冤枉丢分坑（漏写乘号 * 报错、大括号围墙越界报错、循环差 1 次、漏写第二行输出）亲手修成肌肉记忆。',
      labs: [
        {
          id: 'b1',
          audioKey: 'b1',
          title: '1. 乘号 ab→a*b 盒子排雷台',
          sub: '看清电脑为何把 ab 当陌生新盒子 + 算式改写闯关',
          svgKey: 'mulBoxes',
          metaphor: '数学老师允许你偷懒把 a × b 写成 ab，但<b>电脑是个只认盒子贴纸的仓库员</b>：你写 <code>a * b</code>，它去拿 <code>[a]</code> 和 <code>[b]</code> 两个盒子相乘；你连着写 <code>ab</code>，它满仓库找一个贴着 <code>[ab]</code> 的新盒子，找不到就立刻亮红灯罢工（编译报错 CE = 0 分）！',
          oneLiner: '一句话抓本质：C++ 里任何两个字母、数字和括号相乘，中间一颗星 * 也不能省！',
          miniCheck: {
            q: '跟着走半步：长方形周长公式 2(a+b) 在 C++ 里必须怎么写才不会报错？',
            opts: ['2(a + b)', '2 * (a + b)'],
            ans: 1,
            okMsg: '太棒了！数字 2 和左括号 ( 之间也藏着乘法，必须写 2 * (a + b)！'
          }
        },
        {
          id: 'b2',
          audioKey: 'b2',
          title: '2. { } 大括号玻璃围墙实验室',
          sub: '看懂变量盒子的存活房间，告别墙外报错与每轮清零',
          svgKey: 'scopeWall',
          metaphor: '每一对大括号 <code>{ }</code> 就是一间<b>带自动销毁门的玻璃房</b>：在玻璃房里面写 <code>int b;</code> 新造的盒子，一旦走到右大括号 <code>}</code> 出门，<b>当场化为灰烬</b>，在门外再喊 <code>b</code> 必定报错！反过来，提前造在门外的盒子（比如 <code>int sum = 0;</code>），屋里屋外都能一直用！',
          oneLiner: '一句话抓本质：循环结束后还要打印的变量、累加器 sum/cnt，一律定义在 for 大括号外面！',
          miniCheck: {
            q: '跟着走半步：如果把 int sum = 0; 不小心写进了 for 循环大括号里面，会发生什么？',
            opts: ['每一圈循环 sum 都被重新清零成 0，永远攒不下总和', '完全没影响，照样算出总和'],
            ans: 0,
            okMsg: '一眼看穿！不仅门外打印会报错，而且每跑一圈都重新造个 0，之前的全白加了！'
          }
        },
        {
          id: 'b3',
          audioKey: 'b3',
          title: '3. 循环边界差 1 亮灯计数器',
          sub: '一盏盏点亮灯笼数次数，锁死 0配<n / 1配<=n 口诀',
          svgKey: 'loopPair',
          metaphor: '为什么从 <code>0</code> 数到 <code>4</code> 是 5 盏灯而不是 4 盏？就像植树问题<b>两头都栽树要 +1</b>（0号、1号、2号、3号、4号共 5 盏）！所以想恰好跑 <code>n</code> 次，千万别把两套写法混在一起穿！',
          oneLiner: '一句话抓本质：从 0 起步配尖角 (< n)，从 1 起步配等号 (<= n)；0 配等号必多 1！',
          miniCheck: {
            q: '跟着走半步：题目要读入 10 个同学的身高，如果开头写 for (int i = 0; ...)，中间应该配哪一个？',
            opts: ['i < 10;', 'i <= 10;'],
            ans: 0,
            okMsg: '口诀用活了！0 配尖角 i < 10，从 0 到 9 正好读 10 个同学！'
          }
        },
        {
          id: 'b4',
          audioKey: 'b4',
          title: '4. 双指令收尾评测机 & 末行聚光灯',
          sub: '模拟考场黑盒评测机数输出行数 + 盯紧循环外末行输出',
          svgKey: 'twoLineJudge',
          metaphor: 'GESP 改卷的不是温柔的老师，是一台<b>逐行对暗号的机器人评测机</b>：题目说“第一行输出总分，第二行输出 YES 或 NO”，就算你总分算得再准，漏写了第二行，机器人一对行数不对，<b>直接判 0 分</b>！所以动笔前先在题目上标 ①、②，交卷前数行数！',
          oneLiner: '一句话抓本质：写完代码三步铁律——点编译（零报错）→ 测样例 → 数输出行数是否跟题目一模一样！',
          miniCheck: {
            q: '跟着走半步：样例输出是两行，你的程序打在同一行 75 YES（中间空格没换行），机器会给分吗？',
            opts: ['给满分，反正数字和单词都对', '0 分或格式错！题目要两行就必须用 endl 或 \\n 换行'],
            ans: 1,
            okMsg: '非常清醒！行与行、空格与换行都必须跟样例格式严丝合缝！'
          }
        }
      ]
    }
  };

  /* ==================== 6 大记忆抽屉 · 24 张巧背技巧闪卡 ==================== */
  var MEMORY_DRAWERS = [
    {
      id: 'drawer1',
      num: '抽屉一',
      title: '祖师爷与硬件五件套',
      segHint: '对应题库第 1 段',
      audioKey: 'drawer1',
      tipTitle: '怎么背不混：用“自己的身体 + 写作业书桌”做画面挂钩',
      tipBody: '别死背名词！把电脑对应到你自己：算账的大脑是运算器，发命令的大脑是控制器（合起来叫 CPU）；摊开写字的桌面是内存 RAM（关灯睡觉就清台），锁书的铁柜是硬盘外存（停电也不丢）；眼睛耳朵往里看听是输入设备，嘴巴画笔往外展示是输出设备！'
    },
    {
      id: 'drawer2',
      num: '抽屉二',
      title: '变量安检三关与类型水杯',
      segHint: '对应题库第 2 段',
      audioKey: 'drawer2',
      tipTitle: '怎么背不混：取名过“三道安检门”，存数看“水杯会不会爆”',
      tipBody: '考变量名永远只查 3 件事（成分、排头、全小写关键字）；考数据类型永远先看数据范围有没有超过 21 亿（超 10 位数无脑选 long long）；考 ASCII 码只背 48、65、97 三个楼层门牌，别的字母顺着手指加几就出来了！'
    },
    {
      id: 'drawer3',
      num: '抽屉三',
      title: '输入输出暗号与斜杠滑梯',
      segHint: '对应题库第 3 段',
      audioKey: 'drawer3',
      tipTitle: '怎么背不混：滑梯方向辨斜杠，格式符拆字看意思',
      tipBody: '很多孩子总把 \\n 和 /n 搞反——伸出手指比划写汉字的“捺”（从左上滑到右下 \\），顺着滑梯滑下去才能“换行”！printf 格式符看字母：d 是十进制整数，lf 是长浮点 double，点几（.2f）就是小数点后留几位，0几（%04d）就是不够位在左边补0。'
    },
    {
      id: 'drawer4',
      num: '抽屉四',
      title: '乘号铁律、取模认左脸与自增拍照',
      segHint: '对应题库第 4 段',
      audioKey: 'drawer4',
      tipTitle: '怎么背不混：取模盯紧“左边那张脸”，自增看“谁排在前面”',
      tipBody: '负数取模最容易猜反符号——记住余数是个跟屁虫，只认左边的被除数（左边负它就负，不管右边正负）。x++ 和 ++x 看谁在前面：x 在前（x++）就先拿 x 原来的旧身高去拍照交差，自己再长高；++ 在前（++x）就先长高 +1，再拿新身高交差！'
    },
    {
      id: 'drawer5',
      num: '抽屉五',
      title: '逻辑排队、短路开关与拆括号三变',
      segHint: '对应题库第 5 段',
      audioKey: 'drawer5',
      tipTitle: '怎么背不混：按“脾气急慢”记优先级，感叹号进括号“三处全翻面”',
      tipBody: '感叹号 ! 像急性子一声吼排第 1，&& 两个手拉手排第 2，|| 二选一最佛系排第 3。遇到 !(a > 5 && b < 10) 不用背“德摩根定律”五个字，直接想“感叹号冲进门，里面三个零件全翻面”：> 翻成 <=（千万别忘等号！），&& 翻成 ||，< 翻成 >=！'
    },
    {
      id: 'drawer6',
      num: '抽屉六',
      title: '围墙寿命、滑梯穿透与考场防坑',
      segHint: '对应题库第 6–8 段',
      audioKey: 'drawer6',
      tipTitle: '怎么背不混：玻璃房 + 滑梯挡板 + 0尖1等口诀',
      tipBody: '把代码看成立体机关：{ } 是出屋就销毁的玻璃房；switch 是每层都要插 break 挡板的滑梯（漏插就一路滑到底）；for 循环锁死“0 配 < n，1 配 <= n”绝不混穿；做卷子养成“先划掉 // 注释、先圈反选词、写完数输出行数”三件套。'
    }
  ];

  var MEMORY_CARDS = [
    // Drawer 1 (m1..m4)
    {
      id: 'm1',
      drawerId: 'drawer1',
      segIds: [1],
      title: '卡 1 · 冯·诺依曼五大部件与 CPU',
      painPoint: '常把“显卡/主板/操作系统”误当五大部件，或把存储器塞进 CPU 里。',
      mnemonic: '算账运算器 ＋ 指挥控制器 ＝ 大脑 CPU；再加存储、输入、输出凑五件！',
      facts: [
        '冯·诺依曼计算机五大硬件部件：{{运算器}}、{{控制器}}、{{存储器}}、输入设备、输出设备。',
        '中央处理器（{{CPU}}）只由 {{运算器}} 和 {{控制器}} 两部分组成（不含内存硬盘！）。',
        '键盘、鼠标、扫描仪、麦克风、摄像头往电脑里送信号，属于{{输入设备}}；显示器、打印机、音箱属于{{输出设备}}。'
      ],
      twin: {
        bad: '易混错话：CPU 由运算器、控制器和存储器三部分组成（×）',
        good: '满分铁律：CPU = 运算器 + 控制器（存储器在 CPU 外面配合它✓）'
      }
    },
    {
      id: 'm2',
      drawerId: 'drawer1',
      segIds: [1],
      title: '卡 2 · 内存书桌（RAM）vs 外存书柜',
      painPoint: '分不清谁断电会丢数据，或把软件当成硬件设备。',
      mnemonic: 'RAM 书桌面，停电全清空；硬盘 U 盘铁书柜，断电稳如钟！',
      facts: [
        '随机存取存储器（{{RAM}} / 内存）读写极快，但一断电数据{{全部丢失}}。',
        '硬盘（SSD/HDD）、U盘、光盘以及只读存储器（{{ROM}}）断电后数据{{不会丢失}}。',
        'Windows、Linux、操作系统与 C++ 编译器属于{{系统软件}}；微信、画图、浏览器属于{{应用软件}}。'
      ],
      twin: {
        bad: '易混错话：电脑突然断电，C盘硬盘里存的照片会全部清空（×）',
        good: '满分铁律：断电清空的是内存 RAM 桌面；硬盘属于外存不会丢（✓）'
      }
    },
    {
      id: 'm3',
      drawerId: 'drawer1',
      segIds: [1],
      title: '卡 3 · 两位祖师爷、ENIAC 与编译翻译',
      painPoint: '图灵和冯·诺依曼的贡献容易张冠李戴；误以为 CPU 能直接读懂英文代码。',
      mnemonic: '图灵想聪明（AI与图灵奖），诺依曼定五件；CPU 只认 0 和 1！',
      facts: [
        '{{图灵}}被称为计算机科学与人工智能之父（最高奖叫{{图灵奖}}）；{{冯·诺依曼}}提出存储程序与五大部件结构；1946年诞生第一台电子计算机 {{ENIAC}}。',
        '计算机底层电路只有通断两种状态，内部所有数据一律用{{二进制}}（0 和 1）存储。',
        'C++ 源代码（.cpp）必须经过{{编译和链接}}翻译成二进制{{机器指令}}，CPU 才能执行。'
      ],
      twin: {
        bad: '易混错话：CPU 可以直接读懂 C++ 的 if 和 for 英文单词（×）',
        good: '满分铁律：任何高级语言都必须翻译成二进制机器语言才能被 CPU 执行（✓）'
      }
    },
    {
      id: 'm4',
      drawerId: 'drawer1',
      segIds: [1],
      title: '卡 4 · 比特豆粒与字节八宝盒（存储换算）',
      painPoint: '把 1 KB 背成 1000 B，或忘掉 1 Byte = 8 bit 的 8 倍关系。',
      mnemonic: '小 b 豆粒（bit），大 B 八宝盒（1B = 8b）；往上爬梯每级乘 1024！',
      facts: [
        '计算机最小信息单位是二进制位（{{bit}}，小写 b）；基本存储单位是字节（{{Byte}}，大写 B），{{1 Byte = 8 bit}}。',
        '相邻大单位换算是 2¹⁰ = {{1024}}（绝不是 1000！）：1 KB = {{1024}} B，1 MB = {{1024}} KB，1 GB = 1024 MB。'
      ],
      twin: {
        bad: '易混错话：1 KB = 1000 Byte，或者 1 bit = 8 Byte（×）',
        good: '满分铁律：大 B 装 8 颗小 b（1 Byte = 8 bit），1 KB = 1024 Byte（✓）'
      }
    },

    // Drawer 2 (m5..m8)
    {
      id: 'm5',
      drawerId: 'drawer2',
      segIds: [2],
      title: '卡 5 · 变量取名安检三关与大小写',
      painPoint: '看见下划线开头以为错，看见减号以为对，或没看清 Double 首字母大写不是关键字。',
      mnemonic: '一查成分（字母数字下划线），二查排头（禁数字），三查全小写关键字！',
      facts: [
        '合法标识符只能由{{字母}}、{{数字}}、{{下划线 _}} 组成（出现减号 `-`、空格、`@`、`#` 一律非法！）。',
        '第一个字符绝对不能是{{数字}}（如 `2score` 错，但 `_2score` 下划线打头{{合法}}！）。',
        'C++ 严格{{区分大小写}}：全小写的 `int`、`double`、`for`、`case` 是关键字不能用，但首字母大写的 `{{Double}}` 合法可用！'
      ],
      twin: {
        bad: '非法名字：2ab（数字排头×）、my-name（含减号×）、double（关键字×）',
        good: '合法名字：_2ab（下划线排头✓）、my_name（✓）、Double（大写非关键字✓）'
      }
    },
    {
      id: 'm6',
      drawerId: 'drawer2',
      segIds: [2, 8],
      title: '卡 6 · 数据类型水杯大小与 21 亿爆杯线',
      painPoint: '大数求和还用 int 导致溢出负数，或记错 sizeof 字节数。',
      mnemonic: '1 勺 bool/char，4 杯 int 装 21 亿，超 10 位数快换 8 缸 long long！',
      facts: [
        '`sizeof` 字节表：`bool` 和 `char` 占 {{1}} 字节；`int` 和 `float` 占 {{4}} 字节；`long long` 和 `double` 占 {{8}} 字节。',
        '`int` 最大约装 {{21 亿}}（2.1 × 10⁹，约 10 位十进制数）；题目数据达 10¹⁰ ~ 10¹⁸ 时必须用 {{long long}}。',
        '`const` 修饰的是{{只读常量}}（如 `const int N = 10;`），后面再改 `N = 20;` 会直接{{编译报错}}。'
      ],
      twin: {
        bad: '爆杯惨案：100 个 10^9 相加用 int sum = 0;（溢出成乱码负数×）',
        good: '满分习惯：只要总和或乘积超 21 亿，立刻写 long long sum = 0;（✓）'
      }
    },
    {
      id: 'm7',
      drawerId: 'drawer2',
      segIds: [2],
      title: '卡 7 · ASCII 三层楼门牌与字符算术',
      painPoint: '忘了 A 和 a 谁是 65 谁是 97，或者以为 cout << c + 1 会打出字母 B。',
      mnemonic: '48 零层起（\'0\'），65 大 A 哥（\'A\'），97 小 a 弟（\'a\'），哥弟差 32！',
      facts: [
        '三大必背门牌号：`\'0\'` = {{48}}，大写 `\'A\'` = {{65}}，小写 `\'a\'` = {{97}}（同一个字母小写比大写大 {{32}}）。',
        '数字字符转真整数：`\'7\' - \'0\'` 等于 {{7}}（不是 55！因为 55 - 48 = 7）。',
        '字符加整数会自动升级成 `int` 整数：`char c = \'A\'; cout << c + 1;` 屏幕打出数字 {{66}}（想打字母 B 要写 `char(c + 1)`）。'
      ],
      twin: {
        bad: '易错直觉：char c = \'A\'; cout << c + 1; 输出字母 B（×）',
        good: '真实规则：char + int 变成 int 整数，输出 66！赋值给 char 才变 B（✓）'
      }
    },
    {
      id: 'm8',
      drawerId: 'drawer2',
      segIds: [2, 3, 8],
      title: '卡 8 · bool 非零即真与局部变量垃圾值',
      painPoint: '以为负数 -5 转成 bool 是 false，或以为函数里 int sum; 会自动等于 0。',
      mnemonic: 'bool 世界里只有 0 是假，负数正数全算真（1）；局部盒子不洗全是灰！',
      facts: [
        '在 C++ 中，只有 {{0}} 代表假（`false`），任何非零数（包括负数 `{{-5}}`、小数 `0.1`）转成 `bool` 全都是真（`{{true}}`，数值为 {{1}}）。',
        '`cout` 默认打印 `bool` 变量时，输出的是数字 {{1 或 0}}，不是英文单词 `true/false`！',
        '`main()` 函数里面定义的局部变量 `int sum;` 若不写 `= 0`，里面装的是{{不确定的随机垃圾值}}！'
      ],
      twin: {
        bad: '漏洗盒子：int s; for(int i=1;i<=5;i++) s+=i;（在垃圾值上瞎加×）',
        good: '干净归零：局部累加器永远写死 int s = 0;（✓）'
      }
    },

    // Drawer 3 (m9..m12)
    {
      id: 'm9',
      drawerId: 'drawer3',
      segIds: [3],
      title: '卡 9 · scanf / printf 格式暗号表',
      painPoint: 'scanf 读 double 写成 %f 或漏写取地址符 &；printf 保留小数漏写小圆点。',
      mnemonic: 'd 整 lld 长，scanf 读 double 必写 %lf 带 &；点二留两位，零四左补零！',
      facts: [
        '`scanf` 读 `int` 用 `{{%d}}`，读 `long long` 用 `{{%lld}}`，读 `double` 必须用 `{{%lf}}` 且变量前必加取地址符 `{{&}}`！',
        '`printf("%.2f", 3.146)` 会四舍五入保留两位小数输出 `{{3.15}}`（注意 2 前面有小圆点 `.`）。',
        '`printf("%04d", 25)` 表示总宽 4 位、左边补 0，输出 `{{0025}}`；想打印一个 `%` 必须连写两个 `{{%%}}`。'
      ],
      twin: {
        bad: '两大死穴：scanf("%lf", d);（漏 & 崩溃×） / printf("%2f", x);（漏点号×）',
        good: '标准写法：scanf("%lf", &d);（带门牌 &✓） / printf("%.2f", x);（✓）'
      }
    },
    {
      id: 'm10',
      drawerId: 'drawer3',
      segIds: [3],
      title: '卡 10 · scanf("%d") 撞小数点急刹与 cin 跳空白',
      painPoint: '输入 3.6 以为 %d 会四舍五入变 4；以为 cin 分两行输入会报错。',
      mnemonic: '%d 吃数字撞上小数点当场踩刹车；cin 见空格回车自动跨过去！',
      facts: [
        '执行 `int a; scanf("%d", &a);` 输入 `3.6` 时，`%d` 撞到小数点立刻停止，只把整数 `{{3}}` 存入 `a`（绝不四舍五入！）。',
        '`cin >> a >> b;` 会自动跳过所有{{空格、回车换行和 Tab}}，所以同行输入 `5 8` 和分两行输入效果{{完全相同}}。',
        '`cout << "2+3=" << 2+3;` 双引号内原样照抄，引号外算结果，紧挨着输出 `{{2+3=5}}`。'
      ],
      twin: {
        bad: '误以为真：scanf("%d", &a) 输入 3.9，a 会四舍五入变成 4（×）',
        good: '真实规则：撞到小数点 . 当场刹车截断，a 里面只存 3（✓）'
      }
    },
    {
      id: 'm11',
      drawerId: 'drawer3',
      segIds: [3],
      title: '卡 11 · 反斜杠真转义滑梯 vs 正斜杠假货',
      painPoint: '反选题里把 "/n" 看成换行符，眼睛一滑就选错。',
      mnemonic: '左上滑到右下 \\（汉字“捺”）才是真转义 \\n；正斜杠 /n 只是两个普通字！',
      facts: [
        'C++ 换行有两种标准写法：`cout << {{endl}};` 或者字符串里写反斜杠 `"{{\\n}}"`（制表符是 `\\t`）。',
        '如果写成正斜杠 `"/n"`，屏幕不会换行，而是原封不动打出 `{{/n}}` 两个字符！'
      ],
      twin: {
        bad: '假换行符：cout << "/n";（正斜杠 / 是除号方向，不换行×）',
        good: '真换行符：cout << "\\n"; 或 cout << endl;（反斜杠 \\ 才换行✓）'
      }
    },
    {
      id: 'm12',
      drawerId: 'drawer3',
      segIds: [3, 8],
      title: '卡 12 · 中文胖标点与 Invalid Character 排雷',
      painPoint: '考场切过中文输入法敲注释后，忘了切回英文，打出全角分号报错慌神。',
      mnemonic: '一见 Invalid Character 非法字符错，十有八九藏着中文胖分号、胖逗号！',
      facts: [
        '编译器报错提示 `{{Invalid Character}}`（或 stray `\\xxx` in program），最常见原因是混入了{{中文全角标点}}（如 `；` `，` `（` `）` `“”`）。',
        '考场防坑习惯：写代码全程锁定{{英文输入法}}，尽量不写中文注释，从根源杜绝切错标点！'
      ],
      twin: {
        bad: '胖瘦不分：int a = 10； // 中文全角胖分号，直接编译失败（×）',
        good: '瘦长英文：int a = 10;  // 英文半角细引号细括号细分号（✓）'
      }
    },

    // Drawer 4 (m13..m16)
    {
      id: 'm13',
      drawerId: 'drawer4',
      segIds: [4],
      title: '卡 13 · 乘法绝不省星号 * 与整除砍尾巴',
      painPoint: '把数学代数式 ab、2(x+y) 原样搬进代码；两个整数相除写出小数。',
      mnemonic: '字母贴字母电脑当新名，乘号 * 一颗不能省；整数除整数直接砍尾巴！',
      facts: [
        'C++ 绝对禁止省略乘号：写 `ab + cd` 会报{{未定义变量 ab、cd}}编译错误，必须写 `{{a * b + c * d}}`。',
        '两个整数相除结果仍是{{整数}}（向零截断直接舍弃小数）：`9 / 4` 等于 `{{2}}`（想算 `2.25` 至少一边写成 `9.0 / 4`）。',
        '`int` 与 `double` 混合加减乘除（如 `5 + 2.5`）会自动隐式升级成 `{{double}}` 算出 `{{7.5}}`，不会报错。'
      ],
      twin: {
        bad: '两处常错：cout << 2a;（编译报错×） / int x=9,y=4; cout << x/y; 得2.25（×）',
        good: '正确铁律：cout << 2*a;（✓） / 整数 9/4 直接砍掉小数得 2（✓）'
      }
    },
    {
      id: 'm14',
      drawerId: 'drawer4',
      segIds: [4],
      title: '卡 14 · 取模 % 两大铁律（禁小数 + 符号认左脸）',
      painPoint: '10 % 0.5 以为等于 0；-99 % 10 以为等于 +1 或 +9。',
      mnemonic: '百分号 % 碰小数当场报错；负数取模余数正负号永远跟左边被除数一模一样！',
      facts: [
        '铁律一：取模 `%` 左右两边必须{{全部是整数类型}}！写 `10 % 0.5` 或 `double` 取模会直接{{编译报错}}！',
        '铁律二：余数的符号永远与{{左操作数（被除数）}}同号：`(-99) % 10` = `{{-9}}`，`(-7) % 3 + 7 % 3` = `-1 + 1` = `{{0}}`。',
        '`*`、`/`、`%` 三个运算符{{优先级完全相同}}，并排出现时一律{{从左往右}}依次算（`10 * 2 % 3` = `20 % 3` = `{{2}}`）。'
      ],
      twin: {
        bad: '高频踩坑：10 % 0.5 输出 0（×，编译报错！） / -7 % 3 得 2（×，得 -1！）',
        good: '满分口诀：% 左右只准站整数；左边负，余数必负（或整除得0）（✓）'
      }
    },
    {
      id: 'm15',
      drawerId: 'drawer4',
      segIds: [4, 8],
      title: '卡 15 · 数位拆解剥洋葱公式',
      painPoint: '取三位数十位数字时把 / 和 % 顺序搞反。',
      mnemonic: '模 10 揪出最末个位，除 10 砍掉最末个位；取十位先砍个位再揪尾巴！',
      facts: [
        '对正整数 `n`（例如 `472`）：`n % 10` 取出{{个位}}（`2`）；`n / 10` 砍掉个位变成 `{{47}}`。',
        '取十位数字通用公式：`{{n / 10 % 10}}`（先 `472 / 10 = 47`，再 `47 % 10 = 7`）；取百位写 `n / 100 % 10`。',
        '`while (n > 0) { s += n % 10; n /= 10; }` 的作用是把 `n` 的{{每一位数字加起来求和}}！'
      ],
      twin: {
        bad: '顺序写反：472 % 10 / 10（先得 2，2/10 变成 0 了！×）',
        good: '先砍后揪：472 / 10 % 10（先砍掉个位剩 47，再模 10 得十位 7 ✓）'
      }
    },
    {
      id: 'm16',
      drawerId: 'drawer4',
      segIds: [4],
      title: '卡 16 · x++ 与 ++x 拍照先后手',
      painPoint: 'int y = x++; 搞不清 y 拿到的是加之前的数还是加之后的数。',
      mnemonic: 'x++（x在前）：先拿旧值交卷，自己再 +1；++x（++在前）：先长高 +1，再拿新值交卷！',
      facts: [
        '后置自增 `int x = 5; int y = x++;`：先把旧值 `5` 赋给 `y`，然后 `x` 变 `6` → 结果 `x={{6}}, y={{5}}`。',
        '前置自增 `int x = 5; int y = ++x;`：`x` 先自己加 1 变 `6`，再把新值 `6` 赋给 `y` → 结果 `x={{6}}, y={{6}}`。',
        '单独成行写 `i++;` 和 `++i;`（没有赋给别人或打印）时，效果{{完全一样}}，都是自己加 1。'
      ],
      twin: {
        bad: '记反顺序：int x=5, y=x++; 以为 y 也变成 6（×，y 拿的是旧值 5！）',
        good: '看谁排头：x 排头（x++）就先给旧 x；++ 排头（++x）就先加完再给（✓）'
      }
    },

    // Drawer 5 (m17..m20)
    {
      id: 'm17',
      drawerId: 'drawer5',
      segIds: [5],
      title: '卡 17 · 连不等式 3<X<5 恒真骗局与 = 赋值坑',
      painPoint: '按数学思维觉得 X=10 时 3<X<5 是假；没看清 if(x=0) 是单等号赋值。',
      mnemonic: '连写不等式永远算出 1，必用 && 拆两半；if 里写单等号 = 是改值不是比大小！',
      facts: [
        '当 `X = 10` 时，`3 < X < 5` 从左往右先算 `(3 < 10)` 得 `{{1}}`，再算 `1 < 5` 得 `{{1}}`（恒为真！）；正确写法必须拆成 `{{3 < X && X < 5}}`。',
        '判断大写字母同理写：`{{ch >= \'A\' && ch <= \'Z\'}}`（绝不能连写！）。',
        '`if (x = 0)` 用的是单等号{{赋值}}！它先把 `0` 塞进 `x`，整个条件变成 `0`（假），所以必定走 `{{else}}` 分支！判断相等必写双等号 `{{==}}`。'
      ],
      twin: {
        bad: '考场双坑：if (3 < x < 5)（永远为真×） / if (n % 2 = 0)（单等号编译报错×）',
        good: '标准写法：if (3 < x && x < 5)（✓） / if (n % 2 == 0)（双等号判等✓）'
      }
    },
    {
      id: 'm18',
      drawerId: 'drawer5',
      segIds: [5],
      title: '卡 18 · 逻辑优先级排队与短路保护罩',
      painPoint: '把 && 和 || 当成同级；看到 10 / a（a=0）没注意左边已被 && 短路拦住。',
      mnemonic: '感叹号 ! 急性子第一，&& 牵手第二，|| 佛系第三；左假 &&、左真 || 后面直接不看！',
      facts: [
        '逻辑运算符优先级从高到低铁律：非 `{{!}}` > 与 `{{&&}}` > 或 `{{||}}`（算术运算符 `+ - * /` 比 `> <` 高，`> <` 又比 `&& ||` 高）。',
        '`&&` 短路保护：左边已经是假（0）时，右边{{根本不会执行}}！所以 `a=0` 时 `if (a != 0 && 10 / a > 1)` {{安全跳过}}不会除零崩溃！',
        '`||` 短路：左边已经是真（1）时，右边也{{直接跳过不看}}，整个式子立刻得 1。'
      ],
      twin: {
        bad: '错判崩溃：a=0 时 a!=0 && 10/a>1 会发生除以 0 崩溃（×，被 && 短路救下了！）',
        good: '短路法则：0 && 任何东西 → 右边一眼不看直接得 0，安全无事（✓）'
      }
    },
    {
      id: 'm19',
      drawerId: 'drawer5',
      segIds: [5],
      title: '卡 19 · 感叹号进括号“三处全翻面”与闰年口诀',
      painPoint: '把 !(a > 5) 翻成 a < 5 漏掉了等号 =！记混闰年的 && 和 ||。',
      mnemonic: '! 冲进括号三处全翻：> 翻 <=（带等号！），&& 翻 ||；闰年四闰百不闰、四百再复活！',
      facts: [
        '`!(a > 5 && b < 10)` 拆开括号三处同时翻面：等价于 `{{a <= 5 || b >= 10}}`（大于的反面是{{小于等于}}，千万别漏等号！）。',
        '必背闰年标准表达式：`{{(y % 4 == 0 && y % 100 != 0) || (y % 400 == 0)}}`。'
      ],
      twin: {
        bad: '漏掉等号：!(a > 5 && b < 10) 错翻成 a < 5 || b > 10（×，a=5时就错了！）',
        good: '不重不漏：> 的反面是 <=，< 的反面是 >=，&& 翻成 ||（✓）'
      }
    },
    {
      id: 'm20',
      drawerId: 'drawer5',
      segIds: [6],
      title: '卡 20 · 三目运算符与两数交换三杯水法',
      painPoint: 'a=b; b=a; 以为能交换两个数；三目运算符 ? : 左右选反。',
      mnemonic: '问号前真选冒号左、假选冒号右；交换两杯水必须请第三个空杯子 t！',
      facts: [
        '三目运算符 `条件 ? 值1 : 值2`：条件为真取 `{{值1}}`，为假取 `{{值2}}`（如 `(7 > 9) ? 10 : 20` 得 `{{20}}`）。',
        '写 `a = b; b = a;` {{不能交换}}两数（第一步就把 `a` 原来的数覆盖丢了，最后俩变量都等于 `b`）！',
        '正确交换三种方法：① 空杯法 `{{int t = a; a = b; b = t;}}`；② 函数 `{{swap(a, b);}}`；③ 加减法 `a=a+b; b=a-b; a=a-b;`。'
      ],
      twin: {
        bad: '假交换：a = b; b = a;（原来的 a 被冲掉了，两个全变成 b ×）',
        good: '真交换：先用临时空杯 int t = a; 存好原来的 a，再 a = b; b = t;（✓）'
      }
    },

    // Drawer 6 (m21..m24)
    {
      id: 'm21',
      drawerId: 'drawer6',
      segIds: [6],
      title: '卡 21 · 大括号围墙寿命、if 幽灵分号与 else 就近配对',
      painPoint: '循环里定义的变量拿到循环外用；没看见 if(a>0); 后面的小分号。',
      mnemonic: '大括号内造变量出门即死；if 后多分号变空话；孤单 else 找楼上最近未婚 if！',
      facts: [
        '在 `{ }` 内新定义的变量（如 `for` 里面写 `int b;`），出了右大括号 `}` 立刻销毁，墙外使用直接{{编译报错}}。',
        '`if (a > 0); cout << "OK";` 因为 `if` 圆括号后多了{{分号 ;}}，变成空语句，`cout` 不受控制{{一定会输出 OK}}！',
        '没加大括号时，`else` 不看缩进对齐，永远与它上方{{最近且尚未配对}}的 `if` 配对；`if ... else if` 互斥只进一个，两个独立 `if` 会依次都判断。'
      ],
      twin: {
        bad: '幽灵分号：if (a > 0); cout << "OK";（a=-5 也会打出 OK！×）',
        good: '正常控制：if (a > 0) cout << "OK";（圆括号后面绝不乱加分号 ✓）'
      }
    },
    {
      id: 'm22',
      drawerId: 'drawer6',
      segIds: [6],
      title: '卡 22 · switch 多层滑梯漏 break 一穿到底',
      painPoint: 'switch 走表时算完匹配的 case 就停了，忘了看有没有 break。',
      mnemonic: 'switch 进门对暗号，进了门不插 break 挡板，连后面 case 带 default 一路滑到底！',
      facts: [
        '`switch(x)` 先跳到匹配的 `case` 入口（跳过前面的 case）；一旦进入，若末尾没写 `{{break;}}`，会{{继续往下穿透执行}}后面所有 case 和 `default` 的语句，直到撞上 `break` 或右大括号结束！'
      ],
      twin: {
        bad: '半路停笔：x=2 进 case 2: x+=2; 没写 break 就停下答 4（×）',
        good: '滑穿到底：没 break 就顺着滑进 case 3、default 把后面的数一路全加上（✓）'
      }
    },
    {
      id: 'm23',
      drawerId: 'drawer6',
      segIds: [7],
      title: '卡 23 · 循环次数双配对、continue/break 与 do-while 保底一次',
      painPoint: 'i=0; i<=n 多算或少算 1 次；while 门口哨兵初值设错 1 次不跑 vs do-while 跑 1 次。',
      mnemonic: '0 配 < n、1 配 <= n；continue 跳单圈、break 砸大门；do-while 先上车保底跑 1 次！',
      facts: [
        '恰好执行 `n` 次的黄金配对：`for(int i=0; {{i < n}}; i++)` 或 `for(int i=1; {{i <= n}}; i++)`；若写成 `i=0; i<=n` 会跑 `{{n + 1}}` 次！',
        '`while` 先查条件再进门（若 `x=-999` 初值就是哨兵，`while(x != -999)` 执行 `{{0}}` 次）；`do { ... } while(...)` 先干活后查票，条件再假也至少执行 `{{1}}` 次！',
        '二重嵌套循环（外层跑 3 次，内层跑 4 次）内层总共执行 `3 × 4 =` `{{12}}` 次。'
      ],
      twin: {
        bad: '初值假死：while 先查票，条件一开始为假跑 0 次；误以为 do-while 也跑 0 次（×）',
        good: '先干后查：do-while 无论条件真假，大括号里的内容保底先跑 1 次（✓）'
      }
    },
    {
      id: 'm24',
      drawerId: 'drawer6',
      segIds: [1, 3, 5, 7, 8],
      title: '卡 24 · 考场稳过 68+ 四条保命动作',
      painPoint: '反选题看成正选题白丢 6 分；代码题心算跳步；编程题漏行或没点编译交卷得 0 分。',
      mnemonic: '一圈反选词，二划 // 注释，三列草稿走表，四点编译测样例数行数！',
      facts: [
        '客观题保命动作①：读题先看尾巴，见到【错误 / 不能 / 最不合适】立刻用手指或草稿纸记号提醒自己选{{反面错项}}！',
        '客观题保命动作②：代码阅读先划掉 `{{//}}` 到行末的吃字注释，超过 3 轮的循环必须在草稿纸列 `i | 变量 | 输出` 走表，追到循环外{{最后一行}}！',
        '编程题保命动作③：提交前必点{{本地编译}}（清零漏 `*`、作用域越界、中文标点 0 分错），代入全部样例核对{{输出行数}}，累加和超 21 亿开 `{{long long}}`！'
      ],
      twin: {
        bad: '考场大忌：脱草稿纸心算循环 + 写完代码不编译不测样例直接交卷（×）',
        good: '稳过铁律：客观题草稿纸走表稳拿 42+，编程题编译过样例稳拿 35-50（✓）'
      }
    }
  ];

  /* ==================== 12 组易混双胞胎闪电快判（背完当场验有没有背串） ==================== */
  var TWIN_DRILLS = [
    { id: 't1', drawerId: 'drawer1', q: '电脑突然停电，正在运行还没保存的数据在哪里会全部丢失？', left: '内存（RAM 书桌面）', right: '硬盘（SSD 铁书柜）', ans: 0, why: 'RAM 内存断电即清空；硬盘和 U 盘属于外存，断电不丢。' },
    { id: 't2', drawerId: 'drawer1', q: '下面哪一个换算等式是完全正确的？', left: '1 KB = 1000 Byte', right: '1 Byte = 8 bit 且 1 KB = 1024 Byte', ans: 1, why: '大 B 八宝盒装 8 颗小 b 豆粒，计算机存储阶梯每级是 2^10 = 1024。' },
    { id: 't3', drawerId: 'drawer2', q: '下面两个名字，哪一个可以作为合法的 C++ 变量名？', left: 'Double（首字母大写）', right: '2_score（数字排头）', ans: 0, why: 'C++ 区分大小写，double 是关键字但 Double 合法；数字绝不能当排头兵。' },
    { id: 't4', drawerId: 'drawer2', q: '执行 char c = \'A\'; cout << c + 1; 屏幕上打出来的是什么？', left: '字母 B', right: '整数 66', ans: 1, why: '\'A\' 是 65，char + int 自动升级成 int 整数算 65+1=66，直接输出 66！' },
    { id: 't5', drawerId: 'drawer3', q: '用 scanf 读入 double 变量 d，再换行输出，哪组写法完全正确？', left: 'scanf("%lf", &d); cout << "\\n";', right: 'scanf("%lf", d); cout << "/n";', ans: 0, why: 'scanf 读 double 必带取地址门牌 &；换行是左上到右下的反斜杠 \\n！' },
    { id: 't6', drawerId: 'drawer3', q: 'int a; scanf("%d", &a); 键盘输入 3.8 回车，a 变成几？', left: '4（四舍五入）', right: '3（撞小数点当场刹车截断）', ans: 1, why: '%d 只读整数数字，撞到小数点立刻停止，绝不四舍五入。' },
    { id: 't7', drawerId: 'drawer4', q: '在 C++ 里计算 (-19) % 10，结果是多少？', left: '-9（符号跟左边被除数一致）', right: '1（数学正余数）', ans: 0, why: 'C++ 取模余数的正负号永远跟左操作数同号：-19 % 10 = -9。' },
    { id: 't8', drawerId: 'drawer4', q: '要取出三位数 n（如 583）的十位数字 8，哪个算式对？', left: 'n % 10 / 10', right: 'n / 10 % 10', ans: 1, why: '先 / 10 砍掉个位变成 58，再 % 10 揪出尾巴 8！' },
    { id: 't9', drawerId: 'drawer5', q: '要判断 x 在 3 和 5 之间，且把 !(a > 5) 去掉括号，哪边对？', left: '3 < x && x < 5  且  a <= 5', right: '3 < x < 5  且  a < 5', ans: 0, why: '3<x<5 恒为 1 必须用 && 拆开；大于 > 翻面必须带等号变成 <=！' },
    { id: 't10', drawerId: 'drawer5', q: '执行 int x = 5; if (x = 0) cout << "A"; else cout << "B"; 输出什么？', left: '输出 A', right: '输出 B（x=0 是单等号赋值成假）', ans: 1, why: 'x = 0 把 0 塞进 x，表达式值为 0（假），直接走 else 打出 B！' },
    { id: 't11', drawerId: 'drawer6', q: '想让循环恰好执行 n 次，哪一种写法会多跑 1 次出错？', left: 'for (int i = 0; i <= n; i++)', right: 'for (int i = 0; i < n; i++)', ans: 0, why: '0 配等号 <= n 会从 0 数到 n，一共跑 n+1 次，多跑了 1 次！' },
    { id: 't12', drawerId: 'drawer6', q: 'int a = -3; if (a > 0); cout << "YES"; 运行后屏幕有什么？', left: '什么都不输出', right: '输出 YES（if 后多了幽灵分号）', ans: 1, why: 'if(a>0); 后面的分号让 if 当场结束，后面的 cout 不受管必然执行！' }
  ];

  return {
    SVG_DIAGRAMS: SVG_DIAGRAMS,
    CHILD_LAB_META: CHILD_LAB_META,
    MEMORY_DRAWERS: MEMORY_DRAWERS,
    MEMORY_CARDS: MEMORY_CARDS,
    TWIN_DRILLS: TWIN_DRILLS
  };
})();
