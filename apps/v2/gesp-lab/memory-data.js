/* GESP C++ 一级 · 重点概念图解与 6 类核心考点背记卡数据（Study Portal V2）
   包含：
   1. SVG_DIAGRAMS: 重点概念 SVG 图解（0外链，直观展示执行流程与语法规则）
   2. CHILD_LAB_META: 哥哥 Kenton（a1-a4）与弟弟 Eddey（b1-b4）各 4 个专题互动演示与引导问答
   3. MEMORY_DRAWERS & MEMORY_CARDS: 6 类核心考点 · 24 张背记卡（含分步默记填空 {{...}} 与正误写法对照）
   4. TWIN_DRILLS: 12 组高频易混概念辨析题
*/
window.GESP_MEMORY_DATA = (function () {
  'use strict';

  var SVG_DIAGRAMS = {
    // continue 跳过本轮剩余语句 vs break 直接结束整个循环
    ropeContinue:
      '<svg viewBox="0 0 520 190" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="continue与break循环流程图解">' +
      '<rect x="6" y="6" width="244" height="178" rx="14" fill="#E6F2F3" stroke="#2A6F77" stroke-width="1.8"/>' +
      '<text x="20" y="34" font-size="14.5" font-weight="800" fill="#1D5258">continue：跳过本轮剩余语句</text>' +
      '<circle cx="52" cy="88" r="18" fill="#2A6F77"/><text x="52" y="94" text-anchor="middle" font-size="14" font-weight="800" fill="#FFF">i=1</text>' +
      '<circle cx="128" cy="88" r="18" fill="#FDF2E4" stroke="#C43E28" stroke-width="2" stroke-dasharray="4 3"/><text x="128" y="94" text-anchor="middle" font-size="14" font-weight="800" fill="#C43E28">i=2跳</text>' +
      '<circle cx="204" cy="88" r="18" fill="#1E6B52"/><text x="204" y="94" text-anchor="middle" font-size="14" font-weight="800" fill="#FFF">i=3</text>' +
      '<path d="M70 88 H106" stroke="#2A6F77" stroke-width="2.5"/><path d="M128 66 Q166 34 200 68" fill="none" stroke="#C43E28" stroke-width="2.6"/>' +
      '<text x="20" y="138" font-size="14" fill="#1F1E1B">只跳过 i=2 本轮后面的输出语句，</text>' +
      '<text x="20" y="162" font-size="14" font-weight="700" fill="#1E6B52">循环继续进行，i=3 照常执行！</text>' +
      '<rect x="270" y="6" width="244" height="178" rx="14" fill="#FCECE8" stroke="#C43E28" stroke-width="1.8"/>' +
      '<text x="284" y="34" font-size="14.5" font-weight="800" fill="#C43E28">break：立即跳出并结束整个循环</text>' +
      '<circle cx="316" cy="88" r="18" fill="#2A6F77"/><text x="316" y="94" text-anchor="middle" font-size="14" font-weight="800" fill="#FFF">i=1</text>' +
      '<rect x="374" y="70" width="38" height="36" rx="8" fill="#C43E28"/><text x="393" y="94" text-anchor="middle" font-size="14" font-weight="800" fill="#FFF">停!</text>' +
      '<circle cx="468" cy="88" r="18" fill="#EFE9DD" stroke="#999" stroke-dasharray="4 3"/><text x="468" y="94" text-anchor="middle" font-size="14" fill="#777">i=3×</text>' +
      '<path d="M334 88 H370" stroke="#2A6F77" stroke-width="2.5"/>' +
      '<text x="286" y="138" font-size="14" fill="#1F1E1B">一执行 break 整个循环立刻结束，</text>' +
      '<text x="286" y="162" font-size="14" font-weight="700" fill="#C43E28">后面的 i=3、i=4 都不会再执行！</text>' +
      '</svg>',

    // 负数取模符号规则 & 连写不等式求值过程
    modAndChain:
      '<svg viewBox="0 0 520 190" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="取模运算规则与连写不等式图解">' +
      '<rect x="6" y="6" width="244" height="178" rx="14" fill="#FFFDF9" stroke="#2A6F77" stroke-width="1.8"/>' +
      '<text x="20" y="34" font-size="15.5" font-weight="800" fill="#1D5258">取模 % 规则：限整数 · 与被除数同号</text>' +
      '<rect x="20" y="52" width="96" height="44" rx="10" fill="#FCECE8" stroke="#C43E28" stroke-width="1.6"/>' +
      '<text x="68" y="80" text-anchor="middle" font-size="17" font-weight="800" fill="#C43E28">-99 (被除数)</text>' +
      '<text x="132" y="80" text-anchor="middle" font-size="18" font-weight="800" fill="#524E47">% 10 =</text>' +
      '<rect x="164" y="52" width="70" height="44" rx="10" fill="#FCECE8" stroke="#C43E28" stroke-width="1.6"/>' +
      '<text x="199" y="80" text-anchor="middle" font-size="18" font-weight="800" fill="#C43E28">-9 (负)</text>' +
      '<text x="20" y="128" font-size="14" fill="#1F1E1B">① 左边被除数为负，余数也为负</text>' +
      '<text x="20" y="156" font-size="14" font-weight="700" fill="#C43E28">② 10 % 0.5 含小数会直接编译报错！</text>' +
      '<rect x="270" y="6" width="244" height="178" rx="14" fill="#FDF2E4" stroke="#9E5814" stroke-width="1.8"/>' +
      '<text x="284" y="34" font-size="16" font-weight="800" fill="#9E5814">3 &lt; X &lt; 5 为什么永远等于 1？</text>' +
      '<rect x="284" y="52" width="214" height="40" rx="9" fill="#FFF" stroke="#E8C69D"/>' +
      '<text x="391" y="78" text-anchor="middle" font-size="15" font-weight="800" fill="#1F1E1B">第1步：(3 &lt; 100) 先算出 1</text>' +
      '<rect x="284" y="102" width="214" height="40" rx="9" fill="#E5F4EE" stroke="#1E6B52"/>' +
      '<text x="391" y="128" text-anchor="middle" font-size="15" font-weight="800" fill="#1E6B52">第2步：1 &lt; 5 恒为真(1)！</text>' +
      '<text x="284" y="166" font-size="14" font-weight="700" fill="#1D5258">正确写法：3 &lt; X &amp;&amp; X &lt; 5</text>' +
      '</svg>',

    // 行内单行注释 // 识别图解
    commentXray:
      '<svg viewBox="0 0 520 180" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="单行注释作用范围图解">' +
      '<rect x="8" y="8" width="504" height="164" rx="14" fill="#1B2330"/>' +
      '<text x="24" y="40" font-size="15" font-weight="700" fill="#91A0B8">注意行内单行注释 // 的范围（已知 a=5, b=2）：</text>' +
      '<text x="28" y="76" font-family="monospace" font-size="19" font-weight="700" fill="#F2F5FA">cout &lt;&lt; a % </text>' +
      '<rect x="160" y="54" width="165" height="30" rx="6" fill="#C43E28" opacity="0.35"/>' +
      '<text x="168" y="76" font-family="monospace" font-size="18" fill="#F37D68" text-decoration="line-through">// b + 1 (注释忽略)</text>' +
      '<text x="115" y="112" font-family="monospace" font-size="19" font-weight="700" fill="#63CFA5">a * b;</text>' +
      '<text x="24" y="150" font-size="15.5" font-weight="800" fill="#F7CB54">编译器实际执行的算式：a % a * b  →  5 % 5 * 2 = 0</text>' +
      '</svg>',

    // 相似代码正误对比图
    refereeCompare:
      '<svg viewBox="0 0 520 180" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="相似代码正误对比图解">' +
      '<rect x="8" y="8" width="242" height="164" rx="14" fill="#FCECE8" stroke="#C43E28" stroke-width="1.8"/>' +
      '<text x="24" y="38" font-size="16" font-weight="800" fill="#C43E28">常见错误写法（一符之差）</text>' +
      '<text x="24" y="76" font-family="monospace" font-size="15.5" fill="#1F1E1B">if (x = 0)  // 单等号变赋值！</text>' +
      '<text x="24" y="108" font-family="monospace" font-size="15.5" fill="#1F1E1B">if (a &gt; 0); // 多写分号变空语句！</text>' +
      '<text x="24" y="146" font-size="14" font-weight="700" fill="#C43E28">重点核对：= 与 ==、多余 ;、break、%</text>' +
      '<rect x="270" y="8" width="242" height="164" rx="14" fill="#E5F4EE" stroke="#1E6B52" stroke-width="1.8"/>' +
      '<text x="286" y="38" font-size="16" font-weight="800" fill="#1E6B52">标准正确写法（规范语法）</text>' +
      '<text x="286" y="76" font-family="monospace" font-size="15.5" fill="#1F1E1B">if (x == 0) // 双等号判断相等</text>' +
      '<text x="286" y="108" font-family="monospace" font-size="15.5" fill="#1F1E1B">if (a &gt; 0)  // 后接被控制语句</text>' +
      '<text x="286" y="146" font-size="14" font-weight="700" fill="#1E6B52">能清楚说出两处区别才算真正掌握！</text>' +
      '</svg>',

    // 弟弟 B1：乘号 ab vs a * b 变量图解
    mulBoxes:
      '<svg viewBox="0 0 520 185" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="C++乘法运算符书写规范图解">' +
      '<rect x="8" y="8" width="242" height="168" rx="14" fill="#FCECE8" stroke="#C43E28" stroke-width="1.8"/>' +
      '<text x="22" y="36" font-size="16" font-weight="800" fill="#C43E28">写 ab：编译器查找名为 ab 的变量</text>' +
      '<rect x="64" y="58" width="130" height="54" rx="12" fill="#FFF" stroke="#C43E28" stroke-width="2" stroke-dasharray="5 4"/>' +
      '<text x="129" y="91" text-anchor="middle" font-size="20" font-weight="800" fill="#C43E28">变量 ab ？</text>' +
      '<text x="22" y="146" font-size="14.5" font-weight="700" fill="#C43E28">未定义变量 ab，直接编译报错（CE）！</text>' +
      '<rect x="270" y="8" width="242" height="168" rx="14" fill="#E5F4EE" stroke="#1E6B52" stroke-width="1.8"/>' +
      '<text x="284" y="36" font-size="16" font-weight="800" fill="#1E6B52">写 a * b：取两个变量的值相乘</text>' +
      '<rect x="292" y="58" width="76" height="54" rx="12" fill="#FFF" stroke="#1E6B52" stroke-width="2"/>' +
      '<text x="330" y="91" text-anchor="middle" font-size="18" font-weight="800" fill="#1E6B52">a = 3</text>' +
      '<text x="391" y="92" text-anchor="middle" font-size="24" font-weight="800" fill="#1E6B52">*</text>' +
      '<rect x="414" y="58" width="76" height="54" rx="12" fill="#FFF" stroke="#1E6B52" stroke-width="2"/>' +
      '<text x="452" y="91" text-anchor="middle" font-size="18" font-weight="800" fill="#1E6B52">b = 4</text>' +
      '<text x="284" y="146" font-size="14.5" font-weight="700" fill="#1E6B52">3 * 4 = 12，编译正常通过！</text>' +
      '</svg>',

    // 弟弟 B2：大括号局部变量作用域图
    scopeWall:
      '<svg viewBox="0 0 520 185" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="大括号局部变量作用域图解">' +
      '<rect x="10" y="10" width="500" height="165" rx="16" fill="#FAF7F2" stroke="#D5CCBE" stroke-width="1.6"/>' +
      '<rect x="26" y="26" width="136" height="54" rx="12" fill="#E5F4EE" stroke="#1E6B52" stroke-width="2"/>' +
      '<text x="94" y="50" text-anchor="middle" font-size="14" font-weight="800" fill="#1E6B52">外部定义 sum=0</text>' +
      '<text x="94" y="70" text-anchor="middle" font-size="13.5" fill="#1E6B52">循环内外都能用</text>' +
      '<rect x="184" y="22" width="184" height="140" rx="14" fill="#F8EAE4" stroke="#B45B3E" stroke-width="2.4" stroke-dasharray="6 4"/>' +
      '<text x="276" y="48" text-anchor="middle" font-size="15" font-weight="800" fill="#8A4129">for { 循环体内部 }</text>' +
      '<rect x="210" y="64" width="132" height="46" rx="10" fill="#FFF" stroke="#B45B3E" stroke-width="1.8"/>' +
      '<text x="276" y="93" text-anchor="middle" font-size="16" font-weight="800" fill="#B45B3E">int b (块内定义)</text>' +
      '<text x="276" y="140" text-anchor="middle" font-size="13.5" font-weight="700" fill="#8A4129">出了右大括号 } 立即销毁</text>' +
      '<path d="M372 88 H406" stroke="#C43E28" stroke-width="2.5"/>' +
      '<rect x="410" y="56" width="88" height="64" rx="10" fill="#FCECE8" stroke="#C43E28" stroke-width="1.8"/>' +
      '<text x="454" y="84" text-anchor="middle" font-size="15" font-weight="800" fill="#C43E28">块外访问 b</text>' +
      '<text x="454" y="106" text-anchor="middle" font-size="13.5" font-weight="700" fill="#C43E28">编译报错!</text>' +
      '</svg>',

    // 弟弟 B3：循环 0..<n vs 1..<=n 边界条件图
    loopPair:
      '<svg viewBox="0 0 520 180" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="循环次数与边界条件图解">' +
      '<rect x="8" y="8" width="504" height="76" rx="12" fill="#E5F4EE" stroke="#1E6B52" stroke-width="1.6"/>' +
      '<text x="22" y="36" font-size="15.5" font-weight="800" fill="#1E6B52">标准写法①：从 0 开始配 &lt; n   →   for (int i = 0; i &lt; 4; i++)  取 0,1,2,3（共 4 次）</text>' +
      '<text x="22" y="66" font-size="15.5" font-weight="800" fill="#1E6B52">标准写法②：从 1 开始配 &lt;= n  →   for (int i = 1; i &lt;= 4; i++) 取 1,2,3,4（共 4 次）</text>' +
      '<rect x="8" y="98" width="504" height="74" rx="12" fill="#FCECE8" stroke="#C43E28" stroke-width="1.6"/>' +
      '<text x="22" y="128" font-size="15.5" font-weight="800" fill="#C43E28">易错混用：从 0 开始配 &lt;= n  →   for (int i = 0; i &lt;= 4; i++) 取 0,1,2,3,4（多 1 次变 5 次！）</text>' +
      '<text x="22" y="156" font-size="14.5" font-weight="700" fill="#1F1E1B">规律：i=0 配 i&lt;n，i=1 配 i&lt;=n；若写 i=0 配 i&lt;=n 会执行 n+1 次。</text>' +
      '</svg>',

    // 弟弟 B4：评测系统多行输出核对图
    twoLineJudge:
      '<svg viewBox="0 0 520 180" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="评测系统逐行比对输出图解">' +
      '<rect x="8" y="8" width="242" height="164" rx="14" fill="#E5F4EE" stroke="#1E6B52" stroke-width="1.8"/>' +
      '<text x="22" y="36" font-size="15.5" font-weight="800" fill="#1E6B52">评测系统标准输出（共 2 行）</text>' +
      '<rect x="22" y="50" width="212" height="36" rx="8" fill="#FFF"/><text x="34" y="74" font-family="monospace" font-size="16" font-weight="700" fill="#1F1E1B">第1行：75</text>' +
      '<rect x="22" y="96" width="212" height="36" rx="8" fill="#FFF"/><text x="34" y="120" font-family="monospace" font-size="16" font-weight="700" fill="#1E6B52">第2行：YES</text>' +
      '<text x="22" y="156" font-size="14" font-weight="700" fill="#1E6B52">两行内容与换行完全一致才得分</text>' +
      '<rect x="270" y="8" width="242" height="164" rx="14" fill="#FCECE8" stroke="#C43E28" stroke-width="1.8"/>' +
      '<text x="284" y="36" font-size="15.5" font-weight="800" fill="#C43E28">漏写第 2 行输出（判 0 分）</text>' +
      '<rect x="284" y="50" width="212" height="36" rx="8" fill="#FFF"/><text x="296" y="74" font-family="monospace" font-size="16" font-weight="700" fill="#1F1E1B">第1行：75</text>' +
      '<rect x="284" y="96" width="212" height="36" rx="8" fill="#FFF" stroke="#C43E28" stroke-dasharray="4 3"/><text x="296" y="120" font-size="15" font-weight="700" fill="#C43E28">第2行：（漏写缺失！）</text>' +
      '<text x="284" y="156" font-size="14" font-weight="700" fill="#C43E28">自动评测逐行比对，提交前务必核对行数！</text>' +
      '</svg>',

    // 硬件五大部件：CPU、内存与外存 (Seg 1)
    deskRamRom:
      '<svg viewBox="0 0 520 180" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="CPU与内存外存结构图解">' +
      '<rect x="8" y="10" width="154" height="160" rx="14" fill="#E6F2F3" stroke="#2A6F77" stroke-width="1.8"/>' +
      '<text x="85" y="38" text-anchor="middle" font-size="16" font-weight="800" fill="#1D5258">中央处理器 CPU</text>' +
      '<text x="85" y="74" text-anchor="middle" font-size="14.5" font-weight="700" fill="#1F1E1B">运算器（算术逻辑）</text>' +
      '<text x="85" y="102" text-anchor="middle" font-size="15" font-weight="800" fill="#2A6F77">＋</text>' +
      '<text x="85" y="130" text-anchor="middle" font-size="14.5" font-weight="700" fill="#1F1E1B">控制器（指令调度）</text>' +
      '<rect x="178" y="10" width="160" height="160" rx="14" fill="#FDF2E4" stroke="#9E5814" stroke-width="1.8"/>' +
      '<text x="258" y="38" text-anchor="middle" font-size="16" font-weight="800" fill="#9E5814">内存 RAM</text>' +
      '<text x="258" y="80" text-anchor="middle" font-size="14.5" fill="#1F1E1B">存放当前运行的程序</text>' +
      '<text x="258" y="112" text-anchor="middle" font-size="14.5" fill="#1F1E1B">读写速度快，但——</text>' +
      '<text x="258" y="144" text-anchor="middle" font-size="15" font-weight="800" fill="#C43E28">断电后数据全部清空！</text>' +
      '<rect x="354" y="10" width="158" height="160" rx="14" fill="#E5F4EE" stroke="#1E6B52" stroke-width="1.8"/>' +
      '<text x="433" y="38" text-anchor="middle" font-size="16" font-weight="800" fill="#1E6B52">外存（辅助存储）</text>' +
      '<text x="433" y="80" text-anchor="middle" font-size="14.5" fill="#1F1E1B">硬盘 / U盘 / 光盘</text>' +
      '<text x="433" y="112" text-anchor="middle" font-size="14.5" fill="#1F1E1B">长期保存程序与文件</text>' +
      '<text x="433" y="144" text-anchor="middle" font-size="15" font-weight="800" fill="#1E6B52">断电后数据依然保留！</text>' +
      '</svg>',

    // 数据类型范围与常用 ASCII 码值 (Seg 2)
    cupsAndAscii:
      '<svg viewBox="0 0 520 180" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="数据类型字节范围与常用ASCII码图解">' +
      '<rect x="8" y="8" width="256" height="164" rx="14" fill="#FFFDF9" stroke="#2A6F77" stroke-width="1.8"/>' +
      '<text x="22" y="35" font-size="15.5" font-weight="800" fill="#1D5258">数据类型范围：超 21 亿用 long long</text>' +
      '<rect x="22" y="96" width="56" height="44" rx="8" fill="#E6F2F3" stroke="#2A6F77"/><text x="50" y="116" text-anchor="middle" font-size="13.5" font-weight="800" fill="#1D5258">char/bool</text><text x="50" y="133" text-anchor="middle" font-size="13" fill="#524E47">1字节</text>' +
      '<rect x="90" y="72" width="72" height="68" rx="9" fill="#FDF2E4" stroke="#9E5814"/><text x="126" y="98" text-anchor="middle" font-size="14.5" font-weight="800" fill="#9E5814">int (4B)</text><text x="126" y="122" text-anchor="middle" font-size="13" fill="#9E5814">≈21亿</text>' +
      '<rect x="174" y="48" width="78" height="92" rx="10" fill="#E5F4EE" stroke="#1E6B52"/><text x="213" y="82" text-anchor="middle" font-size="14" font-weight="800" fill="#1E6B52">long long</text><text x="213" y="106" text-anchor="middle" font-size="13.5" fill="#1E6B52">8字节</text><text x="213" y="128" text-anchor="middle" font-size="12.5" fill="#1E6B52">9×10^18</text>' +
      '<rect x="276" y="8" width="236" height="164" rx="14" fill="#E6F2F3" stroke="#2A6F77" stroke-width="1.8"/>' +
      '<text x="290" y="35" font-size="15.5" font-weight="800" fill="#1D5258">常用字符 ASCII 码值（必背）</text>' +
      '<rect x="292" y="50" width="204" height="32" rx="8" fill="#FFF"/><text x="394" y="72" text-anchor="middle" font-size="15.5" font-weight="800" fill="#1F1E1B">字符 \'0\' = 48（\'7\'-\'0\'=7）</text>' +
      '<rect x="292" y="90" width="204" height="32" rx="8" fill="#FFF"/><text x="394" y="112" text-anchor="middle" font-size="15.5" font-weight="800" fill="#2A6F77">大写 \'A\' = 65（\'B\'=66）</text>' +
      '<rect x="292" y="130" width="204" height="32" rx="8" fill="#FFF"/><text x="394" y="152" text-anchor="middle" font-size="15.5" font-weight="800" fill="#1E6B52">小写 \'a\' = 97（相差 32）</text>' +
      '</svg>'
  };

  var CHILD_LAB_META = {
    kenton: {
      who: 'kenton',
      name: '哥哥 · Kenton',
      tag: '客观题变量追踪与易错语法专题',
      baseline: '当前基础：编程题得分稳定。本阶段重点巩固客观题 4 类高频易错点：continue 与 break 循环单步追踪、取模符号与连写不等式规则、单行注释 // 识别与反选题圈词、相似代码正误对比。',
      labs: [
        {
          id: 'a1',
          audioKey: 'a1',
          title: '1. continue 与 break 循环单步追踪',
          sub: '对比 continue 与 break 的执行流程 + 草稿纸单步变量记录',
          svgKey: 'ropeContinue',
          metaphor: '在循环结构中：执行到 <code>continue</code> 时，会<b>跳过本轮循环体里它后面的语句</b>，直接进入下一轮循环变量更新与条件判断；而执行到 <code>break</code> 时，会<b>立即跳出并结束整个循环</b>，后面的轮次不再执行。',
          oneLiner: '核心要点：continue 只跳过本轮后面剩余的语句并进入下一轮，不会结束整个循环。',
          miniCheck: {
            q: '小练习：如果循环 i 从 1 到 5，当 i==3 时执行 continue;，下一行是 cout << i;，一共会输出几个数字？',
            opts: ['只输出 1、2（共2个）', '跳过 3，输出 1、2、4、5（共4个）'],
            ans: 1,
            okMsg: '完全正确！只跳过 i=3 这一轮的输出，1、2、4、5 都会正常输出。'
          }
        },
        {
          id: 'a2',
          audioKey: 'a2',
          title: '2. 取模符号与连写不等式互动演示',
          sub: '负数取模符号规则、% 仅限整数、3<X<5 求值过程、scanf 截断',
          svgKey: 'modAndChain',
          metaphor: '注意两条 C++ 运算规则：① 取模运算符 <code>%</code> 两边都必须是整数，出现浮点数 <code>0.5</code> 会直接编译报错；负数取模时，<b>余数的正负号与左边被除数一致</b>；② 写 <code>3 &lt; X &lt; 5</code> 时，C++ 会从左往右先算 <code>3 &lt; X</code> 得到 <code>0</code> 或 <code>1</code>，再与 5 比较，结果恒为 <code>1</code>（真）。',
          oneLiner: '核心要点：取模 % 两边必须是整数且余数与左边被除数同号；区间判断必须写成 3 < X && X < 5。',
          miniCheck: {
            q: '小练习：先自己心算，-17 % 5 在 C++ 中的计算结果是多少？',
            opts: ['-2（与左边被除数 -17 同为负号）', '+3（正余数）'],
            ans: 0,
            okMsg: '算对了！-17 = (-3)×5 + (-2)，被除数是负数，余数也是 -2。'
          }
        },
        {
          id: 'a3',
          audioKey: 'a3',
          title: '3. 单行注释 // 识别与反选题圈词',
          sub: '划掉行内单行注释 // 看实际执行语句 + 反选题审题圈关键词练习',
          svgKey: 'commentXray',
          metaphor: '单行注释符 <code>//</code> 从它出现的位置开始，<b>一直到这一行末尾换行符为止</b>，中间的所有内容都会被编译器忽略；下一行没有加 <code>//</code> 的代码会紧接着上一行未注释的部分继续组合执行。',
          oneLiner: '核心要点：读代码题先用铅笔把 // 到本行末尾划掉；做选择题先圈出题干中的“错误/不能/最不合适”。',
          miniCheck: {
            q: '小练习：代码写 int x = 10 + // 20 *\n 5; 忽略单行注释后 x 的实际值是多少？',
            opts: ['15（实际执行的是 10 + 5）', '110（误算成 10 + 20 * 5）'],
            ans: 0,
            okMsg: '回答正确！// 20 * 到本行末尾都被注释忽略，实际执行 int x = 10 + 5 = 15。'
          }
        },
        {
          id: 'a4',
          audioKey: 'a4',
          title: '4. 相似代码正误对比练习',
          sub: '4组高频易混代码左右并排对比 + 用自己的话讲清区别',
          svgKey: 'refereeCompare',
          metaphor: '考试常把两段外观很像的代码放在一起考查细节：比如把相等比较 <code>==</code> 写成赋值 <code>=</code>，在 <code>if(...)</code> 圆括号后多写一个分号 <code>;</code>，或者在 <code>switch</code> 的分支里漏写 <code>break;</code>。左右对比看清差异，考试时就能准确识别。',
          oneLiner: '核心要点：检查分支代码重点看三处——条件里是不是 ==、圆括号后有没有多余分号、case 末尾有没有 break。',
          miniCheck: {
            q: '小练习：if (a > 100); cout << "大"; 当 a = 1 时屏幕会输出“大”吗？',
            opts: ['不会输出', '会输出，因为 if 圆括号后多了分号 ; 变成了空语句'],
            ans: 1,
            okMsg: '判断准确！多余的分号让 if 控制了空语句，后面的 cout 不受 if 限制会照常执行。'
          }
        }
      ]
    },
    eddey: {
      who: 'eddey',
      name: '弟弟 · Eddey',
      tag: '代码规范与循环边界专题',
      baseline: '当前基础：客观题正确率良好。本阶段重点巩固编程题 4 项代码规范：乘法运算符 * 书写规范、大括号 { } 局部变量作用域、循环次数与边界条件（0到n-1 与 1到n）、多行输出检查与循环结束值追踪。',
      labs: [
        {
          id: 'b1',
          audioKey: 'b1',
          title: '1. 乘法运算符 * 书写规范练习',
          sub: '理解为何连写 ab 会报未定义变量错误 + 数学算式改写练习',
          svgKey: 'mulBoxes',
          metaphor: '数学式子可以把 a × b 简写成 ab，但在 C++ 代码里：写 <code>a * b</code> 表示取变量 <code>a</code> 和变量 <code>b</code> 的值相乘；如果连写成 <code>ab</code>，编译器会把它当成一个名叫 <code>ab</code> 的新变量，因找不到定义而直接编译报错（CE）。',
          oneLiner: '核心要点：C++ 中字母与字母、数字与括号相乘，中间都必须明确写出乘法运算符 *。',
          miniCheck: {
            q: '小练习：长方形周长公式 2(a+b) 在 C++ 代码里必须写成下面哪一种才不会报错？',
            opts: ['2(a + b)', '2 * (a + b)'],
            ans: 1,
            okMsg: '回答正确！数字 2 与左括号 ( 相乘，中间必须写乘号：2 * (a + b)。'
          }
        },
        {
          id: 'b2',
          audioKey: 'b2',
          title: '2. 大括号 { } 局部变量作用域演示',
          sub: '看清局部变量的生效范围，避免大括号外访问报错与循环内重复赋初值',
          svgKey: 'scopeWall',
          metaphor: '每一对大括号 <code>{ }</code> 都划定了局部变量的作用域：在大括号内部定义的变量（如 <code>int b;</code>），执行到右大括号 <code>}</code> 时就会销毁失效，在大括号外面再使用 <code>b</code> 会直接编译报错；而在大括号外提前定义好的变量（如 <code>int sum = 0;</code>），在循环内外都可以正常访问。',
          oneLiner: '核心要点：循环结束后仍需输出的变量或累加变量 sum/cnt，都应定义在 for 循环大括号外面并初始化。',
          miniCheck: {
            q: '小练习：如果把 int sum = 0; 写进了 for 循环的大括号里面，会出现什么问题？',
            opts: ['每一轮循环 sum 都会被重新初始化为 0，无法累加总和，且循环外无法访问', '没有任何影响，照样算出总和'],
            ans: 0,
            okMsg: '回答正确！写在循环体内部不仅每次都会重新变成 0，而且在循环外输出还会编译报错。'
          }
        },
        {
          id: 'b3',
          audioKey: 'b3',
          title: '3. 循环次数与边界条件（0到n-1 与 1到n）',
          sub: '逐次观察循环变量变化，掌握 i=0; i<n 与 i=1; i<=n 两种标准写法',
          svgKey: 'loopPair',
          metaphor: '为什么从 <code>0</code> 循环到 <code><= 4</code> 会执行 5 次而不是 4 次？因为 <code>0, 1, 2, 3, 4</code> 首尾都包含在内，一共有 <code>4 - 0 + 1 = 5</code> 个数。要让循环恰好执行 <code>n</code> 次，注意起始值与比较符号的固定搭配。',
          oneLiner: '核心要点：从 0 开始配小于号（i = 0; i < n），从 1 开始配小于等于号（i = 1; i <= n）；0 配 <= n 会多执行 1 次。',
          miniCheck: {
            q: '小练习：题目要求读入 10 个整数，如果循环开头写 for (int i = 0; ...)，中间条件应该写哪一个？',
            opts: ['i < 10;', 'i <= 10;'],
            ans: 0,
            okMsg: '完全正确！从 0 开始搭配 i < 10，i 依次取 0 到 9，正好读入 10 个整数。'
          }
        },
        {
          id: 'b4',
          audioKey: 'b4',
          title: '4. 多行输出检查与循环结束值追踪',
          sub: '对照自动评测规则检查输出行数 + 追踪循环退出后的变量最终值',
          svgKey: 'twoLineJudge',
          metaphor: 'GESP 编程题采用机器自动评测，将程序输出与标准输出逐行对比：如果题目要求“第一行输出总分，第二行输出 YES 或 NO”，即使总分算对，漏写第二行也会因输出不匹配被判 0 分。审题时先标出有几行输出，提交前逐行核对。',
          oneLiner: '核心要点：提交代码前先本地编译确认无报错，再代入全部样例核对输出数值、空格与行数。',
          miniCheck: {
            q: '小练习：样例输出有两行，如果程序输出在同一行 75 YES（中间用空格没换行），评测能得分吗？',
            opts: ['能得满分，数字和字母都对', '不能得分，题目要求两行就必须用 endl 或 \\n 换行'],
            ans: 1,
            okMsg: '回答正确！输出行数、空格和换行格式都必须与题目要求一致。'
          }
        }
      ]
    }
  };

  /* ==================== 6 类核心考点 · 24 张背记卡 ==================== */
  var MEMORY_DRAWERS = [
    {
      id: 'drawer1',
      num: '第一类',
      title: '计算机基础与硬件五大部件',
      segHint: '对应题库第 1 段',
      audioKey: 'drawer1',
      tipTitle: '学习提示：按“CPU（运算器+控制器）、存储器、输入、输出”理清结构',
      tipBody: '运算器和控制器合称中央处理器（CPU），再加上存储器、输入设备、输出设备就是冯·诺依曼计算机五大硬件部件。存储器分两类：内存 RAM 读写快但断电清空，硬盘、U盘等外存断电保留数据。存储单位记住 1 Byte = 8 bit，往上每级乘 1024。'
    },
    {
      id: 'drawer2',
      num: '第二类',
      title: '变量命名规则与数据类型范围',
      segHint: '对应题库第 2 段',
      audioKey: 'drawer2',
      tipTitle: '学习提示：命名检查三项规则，选类型先算最大数据范围',
      tipBody: '标识符只能包含字母、数字、下划线，不能以数字开头，不能使用 C++ 小写关键字（区分大小写）。数据类型记住：int 占 4 字节上限约 21 亿，超过 21 亿要用 8 字节 long long；常用 ASCII 码记住 \'0\'=48、\'A\'=65、\'a\'=97；局部变量累加前必须初始化为 0（如 int sum = 0;）。'
    },
    {
      id: 'drawer3',
      num: '第三类',
      title: '输入输出与格式控制符',
      segHint: '对应题库第 3 段',
      audioKey: 'drawer3',
      tipTitle: '学习提示：分清格式化符号、反斜杠转义符与英文半角标点',
      tipBody: 'printf("%.2f") 保留两位小数，%04d 不足 4 位在左边补 0，输出百分号写 %%；scanf("%d") 读到小数点会立即停止截断，读 double 用 %lf 并加取地址符 &；换行转义字符是反斜杠 \\n（不是正斜杠 /n）；cout 输出 bool 默认打印 1 或 0；代码中不能使用中文全角标点。'
    },
    {
      id: 'drawer4',
      num: '第四类',
      title: '算术运算、取模规则与自增自减',
      segHint: '对应题库第 4 段',
      audioKey: 'drawer4',
      tipTitle: '学习提示：注意整数除法、负数取模符号、自增先后顺序与按位拆分',
      tipBody: 'C++ 乘法必须写 * 不能连写 ab；两个整数相除直接舍去小数部分；取模 % 两边都必须是整数，且余数的正负号与左边被除数相同（如 -99 % 10 = -9）；后缀 x++ 先用原值参与运算再加 1，前缀 ++x 先加 1 再用新值；整数按位拆分用 n % 10 取个位、n / 10 去掉个位。'
    },
    {
      id: 'drawer5',
      num: '第五类',
      title: '关系比较与逻辑运算符',
      segHint: '对应题库第 5 段',
      audioKey: 'drawer5',
      tipTitle: '学习提示：区间拆成 && 连接，记清优先级、逻辑短路与括号取反',
      tipBody: 'C++ 不能连写 3 < X < 5，必须写成 3 < X && X < 5；分清 = 是赋值、== 才是判断相等；逻辑运算符优先级 ! 高于 && 高于 ||；&& 左边为假或 || 左边为真时会触发逻辑短路；括号前有 ! 时，拆括号后 > 变 <=、< 变 >=、&& 与 || 互换；熟记闰年判断表达式。'
    },
    {
      id: 'drawer6',
      num: '第六类',
      title: '分支循环作用域与考试检查要点',
      segHint: '对应题库第 6–8 段',
      audioKey: 'drawer6',
      tipTitle: '学习提示：注意局部变量作用域、分支细节与草稿纸单步追踪',
      tipBody: '{ } 内定义的局部变量出了大括号就不能再使用；if(...) 圆括号后不能多写分号；switch 分支缺少 break 会继续往下执行；循环次数记住 i=0; i<n 或 i=1; i<=n 都是 n 次；continue 跳过本轮后面语句进入下一轮，break 直接结束整个循环；do-while 至少执行 1 次；读代码先划掉 // 单行注释并在草稿纸列变量表一步步计算。'
    }
  ];

  var MEMORY_CARDS = [
    // 第一类 (m1..m4)
    {
      id: 'm1',
      drawerId: 'drawer1',
      segIds: [1],
      title: '卡 1 · 冯·诺依曼五大部件与 CPU',
      painPoint: '常把“显卡/主板/操作系统”误当成五大硬件部件，或误以为 CPU 包含存储器。',
      mnemonic: '记忆要点：运算器 ＋ 控制器 ＝ CPU；加上存储器、输入设备、输出设备共五大部件。',
      facts: [
        '冯·诺依曼计算机五大硬件部件：{{运算器}}、{{控制器}}、{{存储器}}、输入设备、输出设备。',
        '中央处理器（{{CPU}}）由 {{运算器}} 和 {{控制器}} 两部分组成（不包含内存和硬盘）。',
        '键盘、鼠标、扫描仪、麦克风、摄像头向计算机输入信息，属于{{输入设备}}；显示器、打印机、音箱属于{{输出设备}}。'
      ],
      twin: {
        bad: '常见误区：CPU 由运算器、控制器和存储器三部分组成（×）',
        good: '正确概念：CPU = 运算器 + 控制器，存储器在 CPU 外部与之配合（✓）'
      }
    },
    {
      id: 'm2',
      drawerId: 'drawer1',
      segIds: [1],
      title: '卡 2 · 内存（RAM）与外存、系统软件与应用软件',
      painPoint: '分不清哪类存储器断电会丢失数据，或混淆系统软件与应用软件。',
      mnemonic: '记忆要点：内存 RAM 断电数据清空；硬盘、U盘等外存和 ROM 断电数据保留。',
      facts: [
        '随机存取存储器（{{RAM}} / 内存）读写速度快，但断电后数据{{全部丢失}}。',
        '硬盘（SSD/HDD）、U盘、光盘以及只读存储器（{{ROM}}）断电后数据{{不会丢失}}。',
        'Windows、Linux 等操作系统与 C++ 编译器属于{{系统软件}}；办公软件、画图工具、浏览器属于{{应用软件}}。'
      ],
      twin: {
        bad: '常见误区：电脑突然断电，硬盘里已保存的文件会全部丢失（×）',
        good: '正确概念：断电丢失的是内存 RAM 中未保存的数据；硬盘属于外存不会丢失（✓）'
      }
    },
    {
      id: 'm3',
      drawerId: 'drawer1',
      segIds: [1],
      title: '卡 3 · 图灵、冯·诺依曼、ENIAC 与程序编译',
      painPoint: '容易混淆图灵和冯·诺依曼的贡献，或误以为 CPU 能直接执行 C++ 英文代码。',
      mnemonic: '记忆要点：图灵奠定计算机科学与人工智能理论，冯·诺依曼提出存储程序原理；CPU 只执行二进制指令。',
      facts: [
        '{{图灵}}被称为计算机科学与人工智能之父（计算机界最高奖为{{图灵奖}}）；{{冯·诺依曼}}提出存储程序原理与五大部件结构；1946年诞生第一台通用电子计算机 {{ENIAC}}。',
        '计算机硬件电路采用高低电平两种状态，内部所有数据统一用{{二进制}}（0 和 1）表示。',
        'C++ 源代码（.cpp）必须经过{{编译和链接}}转换成二进制{{机器指令}}，CPU 才能执行。'
      ],
      twin: {
        bad: '常见误区：CPU 可以直接读懂并执行 C++ 的 if 和 for 语句（×）',
        good: '正确概念：高级语言源代码必须翻译成二进制机器指令才能被 CPU 执行（✓）'
      }
    },
    {
      id: 'm4',
      drawerId: 'drawer1',
      segIds: [1],
      title: '卡 4 · 位（bit）与字节（Byte）存储单位换算',
      painPoint: '容易把 1 KB 误记成 1000 B，或混淆 bit 与 Byte 的 8 倍关系。',
      mnemonic: '记忆要点：最小单位是位（bit），基本存储单位是字节（Byte），1 Byte = 8 bit；相邻大单位每级乘 1024。',
      facts: [
        '计算机最小信息单位是二进制位（{{bit}}，小写 b）；基本存储单位是字节（{{Byte}}，大写 B），{{1 Byte = 8 bit}}。',
        '相邻容量单位换算进率是 2¹⁰ = {{1024}}（不是 1000）：1 KB = {{1024}} B，1 MB = {{1024}} KB，1 GB = 1024 MB。'
      ],
      twin: {
        bad: '常见误区：1 KB = 1000 Byte，或者 1 bit = 8 Byte（×）',
        good: '正确概念：1 Byte = 8 bit，1 KB = 1024 Byte（✓）'
      }
    },

    // 第二类 (m5..m8)
    {
      id: 'm5',
      drawerId: 'drawer2',
      segIds: [2],
      title: '卡 5 · 标识符命名规则与大小写敏感',
      painPoint: '误以为下划线开头不合法、连字符减号合法，或没注意 Double 首字母大写不是关键字。',
      mnemonic: '记忆要点：只能含字母、数字、下划线；不能以数字开头；不能用全小写关键字（区分大小写）。',
      facts: [
        '合法标识符只能由{{字母}}、{{数字}}、{{下划线 _}} 组成（包含减号 `-`、空格、`@`、`#` 均不合法）。',
        '第一个字符不能是{{数字}}（如 `2score` 不合法，但 `_2score` 以下划线开头{{合法}}）。',
        'C++ 严格{{区分大小写}}：全小写的 `int`、`double`、`for`、`case` 是关键字不可用作变量名，但首字母大写的 `{{Double}}` 可以作为变量名。'
      ],
      twin: {
        bad: '不合法标识符：2ab（数字开头×）、my-name（含减号×）、double（关键字×）',
        good: '合法标识符：_2ab（下划线开头✓）、my_name（✓）、Double（大写非关键字✓）'
      }
    },
    {
      id: 'm6',
      drawerId: 'drawer2',
      segIds: [2, 8],
      title: '卡 6 · 基本数据类型字节数、21 亿上限与 const 常量',
      painPoint: '大数累加仍用 int 导致数据溢出，或记错各类型的 sizeof 字节数。',
      mnemonic: '记忆要点：bool/char 占 1 字节，int 占 4 字节（上限约 21 亿），超 21 亿换 8 字节 long long。',
      facts: [
        '`sizeof` 字节数：`bool` 和 `char` 占 {{1}} 字节；`int` 和 `float` 占 {{4}} 字节；`long long` 和 `double` 占 {{8}} 字节。',
        '`int` 最大值约为 {{21 亿}}（2.1 × 10⁹，约 10 位十进制数）；当数据达到 10¹⁰ ~ 10¹⁸ 时必须使用 {{long long}}。',
        '`const` 用于定义{{常量}}（如 `const int N = 10;`），定义时必须赋初值，后续若修改 `N = 20;` 会直接{{编译报错}}。'
      ],
      twin: {
        bad: '溢出错误：100 个 10^9 相加仍用 int sum = 0;（超出范围发生溢出×）',
        good: '规范写法：只要总和或乘积可能超过 21 亿，就使用 long long sum = 0;（✓）'
      }
    },
    {
      id: 'm7',
      drawerId: 'drawer2',
      segIds: [2],
      title: '卡 7 · 常用 ASCII 码值与字符算术类型提升',
      painPoint: '记混大写 A 和小写 a 的 ASCII 码值，或误以为 cout << c + 1 会输出字符 B。',
      mnemonic: '记忆要点：\'0\'=48，\'A\'=65，\'a\'=97（大小写相差 32）；char 与 int 运算结果提升为 int。',
      facts: [
        '三个基准 ASCII 码值：`\'0\'` = {{48}}，大写 `\'A\'` = {{65}}，小写 `\'a\'` = {{97}}（同一字母小写比大写的码值大 {{32}}）。',
        '数字字符转对应整数：`\'7\' - \'0\'` 等于 {{7}}（即 55 - 48 = 7）。',
        '字符与整数相加会自动提升为 `int` 类型：`char c = \'A\'; cout << c + 1;` 输出整数 {{66}}（若要输出字符 B 需写 `char(c + 1)`）。'
      ],
      twin: {
        bad: '常见误区：char c = \'A\'; cout << c + 1; 输出字母 B（×）',
        good: '正确规则：char + int 结果为 int 类型，输出 66；转回 char 才输出 B（✓）'
      }
    },
    {
      id: 'm8',
      drawerId: 'drawer2',
      segIds: [2, 3, 8],
      title: '卡 8 · bool 非零即真与局部变量初始化',
      painPoint: '误以为负数 -5 转为 bool 是 false，或误以为函数内的 int sum; 默认初值为 0。',
      mnemonic: '记忆要点：数值转 bool 时只有 0 为假，非零均为真（1）；函数内局部变量必须手动赋初值。',
      facts: [
        '在 C++ 中，只有 {{0}} 表示假（`false`），任何非零数值（包括负数 `{{-5}}`、小数 `0.1`）转为 `bool` 均为真（`{{true}}`，数值为 {{1}}）。',
        '`cout` 输出 `bool` 类型变量时，默认打印数字 {{1 或 0}}，而不是单词 `true/false`。',
        '`main()` 函数内部定义的局部变量 `int sum;` 若未赋初值，其内容是{{不确定的随机值}}，累加前必须初始化为 `int sum = 0;`。'
      ],
      twin: {
        bad: '未赋初值：int s; for(int i=1;i<=5;i++) s+=i;（在随机初值上累加导致错误×）',
        good: '规范初始化：局部累加变量定义时明确赋初值 int s = 0;（✓）'
      }
    },

    // 第三类 (m9..m12)
    {
      id: 'm9',
      drawerId: 'drawer3',
      segIds: [3],
      title: '卡 9 · scanf 与 printf 常用格式控制符',
      painPoint: 'scanf 读 double 误用 %f 或漏写取地址符 &；printf 保留小数漏写小数点。',
      mnemonic: '记忆要点：%d 对应 int，%lld 对应 long long；scanf 读 double 用 %lf 并加 &；%.2f 保留两位小数。',
      facts: [
        '`scanf` 读 `int` 用 `{{%d}}`，读 `long long` 用 `{{%lld}}`，读 `double` 必须用 `{{%lf}}` 且变量名前必须加取地址符 `{{&}}`。',
        '`printf("%.2f", 3.146)` 会四舍五入保留两位小数输出 `{{3.15}}`（注意 2 前面有小数点 `.`）。',
        '`printf("%04d", 25)` 表示宽度至少 4 位、不足左补 0，输出 `{{0025}}`；在 `printf` 中输出一个 `%` 需写成 `{{%%}}`。'
      ],
      twin: {
        bad: '常见错误：scanf("%lf", d);（漏写 &×） / printf("%2f", x);（漏写小数点×）',
        good: '正确写法：scanf("%lf", &d);（加取地址符 &✓） / printf("%.2f", x);（✓）'
      }
    },
    {
      id: 'm10',
      drawerId: 'drawer3',
      segIds: [3],
      title: '卡 10 · scanf("%d") 遇小数点截断与 cin 跳过空白符',
      painPoint: '误以为输入 3.6 时 %d 会四舍五入变成 4；误以为 cin 分两行输入会出错。',
      mnemonic: '记忆要点：%d 读整数遇到小数点立即停止截断；cin 自动跳过空格、换行与制表符。',
      facts: [
        '执行 `int a; scanf("%d", &a);` 输入 `3.6` 时，`%d` 读到小数点立即停止，只将整数 `{{3}}` 存入 `a`（不会四舍五入）。',
        '`cin >> a >> b;` 会自动跳过{{空格、回车换行和 Tab}}，因此同行输入 `5 8` 与分两行输入效果{{完全相同}}。',
        '`cout << "2+3=" << 2+3;` 双引号内原样输出字符串，双引号外计算表达式的值，连接输出 `{{2+3=5}}`。'
      ],
      twin: {
        bad: '常见误区：scanf("%d", &a) 输入 3.9，a 会四舍五入变成 4（×）',
        good: '正确规则：读到小数点 . 立即停止读取，a 中存入整数 3（✓）'
      }
    },
    {
      id: 'm11',
      drawerId: 'drawer3',
      segIds: [3],
      title: '卡 11 · 反斜杠转义字符 \\n 与正斜杠 /n 区分',
      painPoint: '在选择题中容易把正斜杠 "/n" 误看成换行转义字符 "\\n"。',
      mnemonic: '记忆要点：反斜杠 \\n（左上到右下）才是换行转义字符；正斜杠 /n 只是两个普通字符。',
      facts: [
        'C++ 输出换行有两种常用写法：`cout << {{endl}};` 或在字符串中写反斜杠转义字符 `"{{\\n}}"`（水平制表符为 `\\t`）。',
        '如果写成正斜杠 `"/n"`，程序不会换行，而是原样输出 `{{/n}}` 两个字符。'
      ],
      twin: {
        bad: '错误写法：cout << "/n";（正斜杠 / 不是转义符，原样输出 /n 不换行×）',
        good: '正确写法：cout << "\\n"; 或 cout << endl;（反斜杠 \\n 才能换行✓）'
      }
    },
    {
      id: 'm12',
      drawerId: 'drawer3',
      segIds: [3, 8],
      title: '卡 12 · 禁用中文全角标点与 Invalid Character 报错',
      painPoint: '切换过中文输入法后忘记切回英文，在代码中输入了中文全角分号或括号导致编译失败。',
      mnemonic: '记忆要点：编译提示 Invalid Character（非法字符），优先检查是否混入了中文全角标点。',
      facts: [
        '编译器报错提示 `{{Invalid Character}}`（或 `stray ... in program`），最常见原因是代码中混入了{{中文全角标点}}（如 `；` `，` `（` `）` `“”`）。',
        '编程习惯：编写代码时全程保持{{英文半角输入法}}，避免在双引号外输入任何中文标点符号。'
      ],
      twin: {
        bad: '错误标点：int a = 10； // 使用中文全角分号，直接编译失败（×）',
        good: '正确标点：int a = 10;  // 使用英文半角分号、逗号、括号与引号（✓）'
      }
    },

    // 第四类 (m13..m16)
    {
      id: 'm13',
      drawerId: 'drawer4',
      segIds: [4],
      title: '卡 13 · 乘法必须写 * 与整数除法向零截断',
      painPoint: '把数学式 ab、2(x+y) 直接写进代码；误以为两个整数相除会得出小数。',
      mnemonic: '记忆要点：C++ 乘法不能省略 *；两个整数相除直接舍去小数部分；整数与浮点数运算提升为 double。',
      facts: [
        'C++ 中不能省略乘号：写 `ab + cd` 会因{{未定义变量 ab、cd}}而编译报错，必须写成 `{{a * b + c * d}}`。',
        '两个整数相除结果仍为{{整数}}（直接舍去小数部分，不四舍五入）：`9 / 4` 结果为 `{{2}}`（若要得 `2.25` 需写成 `9.0 / 4`）。',
        '`int` 与 `double` 混合做加减乘除（如 `5 + 2.5`）会自动提升为 `{{double}}` 类型，结果为 `{{7.5}}`。'
      ],
      twin: {
        bad: '常见错误：cout << 2a;（编译报错×） / int x=9,y=4; cout << x/y; 以为得 2.25（×）',
        good: '正确规则：cout << 2*a;（✓） / 两个 int 相除 9/4 直接舍去小数得 2（✓）'
      }
    },
    {
      id: 'm14',
      drawerId: 'drawer4',
      segIds: [4],
      title: '卡 14 · 取模运算符 % 的类型要求与余数符号',
      painPoint: '误以为 10 % 0.5 等于 0；误以为 -99 % 10 等于 +1 或 +9。',
      mnemonic: '记忆要点：取模 % 两边都必须是整数；余数的正负号与左边被除数相同；* / % 同级从左往右算。',
      facts: [
        '规则一：取模 `%` 左右两边的操作数必须{{全部是整数类型}}，写 `10 % 0.5` 或对 `double` 取模会直接{{编译报错}}。',
        '规则二：非零余数的正负号与{{左边被除数}}一致：`(-99) % 10` = `{{-9}}`，`(-7) % 3 + 7 % 3` = `-1 + 1` = `{{0}}`。',
        '`*`、`/`、`%` 三个运算符{{优先级相同}}，连续出现时按{{从左往右}}顺序计算（`10 * 2 % 3` = `20 % 3` = `{{2}}`）。'
      ],
      twin: {
        bad: '常见错误：10 % 0.5 得 0（×，编译报错） / -7 % 3 得 2（×，结果为 -1）',
        good: '正确规则：% 两边只能是整数；被除数为负且不整除时，余数也为负（✓）'
      }
    },
    {
      id: 'm15',
      drawerId: 'drawer4',
      segIds: [4, 8],
      title: '卡 15 · 整数按位拆分（% 10 取个位、/ 10 去个位）',
      painPoint: '取三位数的十位数字时，容易把 / 10 和 % 10 的先后顺序写反。',
      mnemonic: '记忆要点：n % 10 取出个位，n / 10 去掉个位；取十位先除以 10 再对 10 取模（n / 10 % 10）。',
      facts: [
        '对正整数 `n`（如 `472`）：`n % 10` 取出{{个位数字}}（`2`）；`n / 10` 去掉个位变成 `{{47}}`。',
        '取十位数字表达式：`{{n / 10 % 10}}`（先算 `472 / 10 = 47`，再算 `47 % 10 = 7`）；取百位写 `n / 100 % 10`。',
        '`while (n > 0) { s += n % 10; n /= 10; }` 的作用是求正整数 `n` {{各位数字之和}}。'
      ],
      twin: {
        bad: '顺序写反：472 % 10 / 10（先得 2，再算 2/10 变成 0×）',
        good: '正确顺序：472 / 10 % 10（先去掉个位得 47，再对 10 取模得十位 7✓）'
      }
    },
    {
      id: 'm16',
      drawerId: 'drawer4',
      segIds: [4],
      title: '卡 16 · 后缀自增 x++ 与前缀自增 ++x',
      painPoint: '执行 int y = x++; 时分不清 y 得到的是加 1 前的原值还是加 1 后的新值。',
      mnemonic: '记忆要点：后缀 x++ 先用原值参与运算、再自增 1；前缀 ++x 先自增 1、再用新值参与运算。',
      facts: [
        '后缀自增 `int x = 5; int y = x++;`：先把原值 `5` 赋给 `y`，随后 `x` 加 1 变 `6` → 结果 `x={{6}}, y={{5}}`。',
        '前缀自增 `int x = 5; int y = ++x;`：`x` 先加 1 变 `6`，再把新值 `6` 赋给 `y` → 结果 `x={{6}}, y={{6}}`。',
        '单独作为一条语句 `i++;` 或 `++i;`（不参与其他赋值或输出表达式）时，效果{{完全相同}}，都是使变量加 1。'
      ],
      twin: {
        bad: '常见误区：int x=5, y=x++; 以为 y 也会变成 6（×，y 得到原值 5）',
        good: '正确区分：x++ 先取原值后加 1；++x 先加 1 后取新值（✓）'
      }
    },

    // 第五类 (m17..m20)
    {
      id: 'm17',
      drawerId: 'drawer5',
      segIds: [5],
      title: '卡 17 · 连写不等式求值错误与 = / == 区分',
      painPoint: '按数学写法认为 X=10 时 3<X<5 为假；没注意 if(x=0) 中写的是赋值号 =。',
      mnemonic: '记忆要点：C++ 不能连写 3 < X < 5，必须用 && 拆成两个条件；= 是赋值，== 才是判断相等。',
      facts: [
        '当 `X = 10` 时，`3 < X < 5` 从左往右先算 `(3 < 10)` 得 `{{1}}`，再算 `1 < 5` 得 `{{1}}`（恒为真）；判断区间必须写成 `{{3 < X && X < 5}}`。',
        '判断字符为大写字母同理应写：`{{ch >= \'A\' && ch <= \'Z\'}}`。',
        '`if (x = 0)` 使用了单等号{{赋值}}，先把 `0` 赋给 `x`，条件值变为 `0`（假），必定执行 `{{else}}` 分支；判断相等必须写双等号 `{{==}}`。'
      ],
      twin: {
        bad: '错误写法：if (3 < x < 5)（恒为真×） / if (n % 2 = 0)（不能对表达式赋值，编译报错×）',
        good: '正确写法：if (3 < x && x < 5)（✓） / if (n % 2 == 0)（双等号判断相等✓）'
      }
    },
    {
      id: 'm18',
      drawerId: 'drawer5',
      segIds: [5],
      title: '卡 18 · 逻辑运算符优先级与逻辑短路特性',
      painPoint: '误以为 && 和 || 优先级相同；没注意 a=0 时 a!=0 && 10/a>1 会因短路而不报错。',
      mnemonic: '记忆要点：优先级 ! 高于 && 高于 ||；&& 左边为假或 || 左边为真时，右边表达式不再计算。',
      facts: [
        '逻辑运算符优先级从高到低为：逻辑非 `{{!}}` > 逻辑与 `{{&&}}` > 逻辑或 `{{||}}`（算术运算符高于关系比较运算符，关系比较又高于 `&&`、`||`）。',
        '`&&` 逻辑短路：当左边为假（0）时，右边表达式{{不会执行}}；因此 `a=0` 时 `if (a != 0 && 10 / a > 1)` {{安全跳过}}，不会发生除零错误。',
        '`||` 逻辑短路：当左边为真（1）时，右边表达式同样{{不会执行}}，整个式子直接得 1。'
      ],
      twin: {
        bad: '常见误区：a=0 时执行 a!=0 && 10/a>1 会发生除以 0 崩溃（×，因 && 短路右边不执行）',
        good: '正确规则：&& 左边为 0 时直接得出结果 0，右边不再求值（✓）'
      }
    },
    {
      id: 'm19',
      drawerId: 'drawer5',
      segIds: [5],
      title: '卡 19 · 逻辑非 ! 拆括号等价变换与闰年判断条件',
      painPoint: '把 !(a > 5) 错写成 a < 5 漏掉等号；记混闰年条件里的 && 与 ||。',
      mnemonic: '记忆要点：括号前有 ! 时，> 变 <=、< 变 >=、&& 与 || 互换；闰年为四年一闰且百年不闰，或四百年再闰。',
      facts: [
        '`!(a > 5 && b < 10)` 去掉括号后等价于 `{{a <= 5 || b >= 10}}`（注意大于的否定是{{小于等于}}，不能漏掉等号）。',
        '公历闰年标准判断表达式：`{{(y % 4 == 0 && y % 100 != 0) || (y % 400 == 0)}}`。'
      ],
      twin: {
        bad: '漏写等号：把 !(a > 5 && b < 10) 错写成 a < 5 || b > 10（×，当 a=5 时结果不同）',
        good: '等价变换：> 取反是 <=，< 取反是 >=，&& 与 || 互换（✓）'
      }
    },
    {
      id: 'm20',
      drawerId: 'drawer5',
      segIds: [6],
      title: '卡 20 · 条件运算符 ? : 与两变量值交换方法',
      painPoint: '误以为 a=b; b=a; 能交换两个变量的值；把三目运算符 ? : 的取值方向看反。',
      mnemonic: '记忆要点：条件 ? 表达式1 : 表达式2（真取前、假取后）；交换两变量需借助临时变量 t 或 swap。',
      facts: [
        '条件（三目）运算符 `条件 ? 值1 : 值2`：条件为真时取 `{{值1}}`，为假时取 `{{值2}}`（如 `(7 > 9) ? 10 : 20` 结果为 `{{20}}`）。',
        '直接写 `a = b; b = a;` {{不能交换}}两变量的值（第一步就把 `a` 原来的值覆盖了，最后两个变量都等于 `b`）。',
        '正确的交换写法：① 借助临时变量 `{{int t = a; a = b; b = t;}}`；② 标准库函数 `{{swap(a, b);}}`；③ 加减法 `a=a+b; b=a-b; a=a-b;`。'
      ],
      twin: {
        bad: '错误交换：a = b; b = a;（a 原值被覆盖丢失，最终两数都变成 b×）',
        good: '正确交换：int t = a; a = b; b = t; 先用临时变量保存 a 的原值（✓）'
      }
    },

    // 第六类 (m21..m24)
    {
      id: 'm21',
      drawerId: 'drawer6',
      segIds: [6],
      title: '卡 21 · 局部变量作用域、if 多余分号与 else 就近匹配',
      painPoint: '在循环外访问循环内定义的变量；没注意 if(a>0); 后多写的分号。',
      mnemonic: '记忆要点：{ } 内定义的变量出了大括号即失效；if(...) 后不能多加分号；else 与最近未配对的 if 匹配。',
      facts: [
        '在 `{ }` 块内定义的局部变量（如 `for` 循环内写 `int b;`），出了右大括号 `}` 就失效，在外部访问会直接{{编译报错}}。',
        '`if (a > 0); cout << "OK";` 因为 `if` 圆括号后多写了{{分号 ;}}，使 `if` 控制了空语句，后面的 `cout` 不受控制{{总会输出 OK}}。',
        '省略大括号时，`else` 与缩进无关，总是和它上方{{最近且尚未配对}}的 `if` 配对；`if ... else if` 互斥只进一个分支，两个独立 `if` 会依次各自判断。'
      ],
      twin: {
        bad: '多余分号：if (a > 0); cout << "OK";（当 a=-5 时也会输出 OK×）',
        good: '正确写法：if (a > 0) cout << "OK";（if 条件圆括号后不要加分号✓）'
      }
    },
    {
      id: 'm22',
      drawerId: 'drawer6',
      segIds: [6],
      title: '卡 22 · switch 分支语句与 break 跳出规则',
      painPoint: '计算 switch 代码题时只算匹配的 case，漏看了末尾没有写 break 的连续执行情况。',
      mnemonic: '记忆要点：switch 从匹配的 case 开始执行，若没有 break，会继续往下执行后续 case 与 default。',
      facts: [
        '`switch(x)` 跳转到匹配的 `case` 标签开始执行（跳过前面的 case）；进入后若分支末尾未写 `{{break;}}`，程序会{{继续向下执行}}后续所有 `case` 和 `default` 中的语句，直到遇到 `break` 或 `switch` 结束。'
      ],
      twin: {
        bad: '漏算后续：x=2 进入 case 2: x+=2; 未写 break 却直接停下答 4（×）',
        good: '完整计算：未写 break 时继续向下执行 case 3 和 default 中的语句直到结束（✓）'
      }
    },
    {
      id: 'm23',
      drawerId: 'drawer6',
      segIds: [7],
      title: '卡 23 · 循环次数边界、continue/break 与 do-while',
      painPoint: 'i=0; i<=n 多算或少算 1 次；混淆 while 先判断可能执行 0 次与 do-while 至少执行 1 次。',
      mnemonic: '记忆要点：i=0 配 i<n、i=1 配 i<=n 均为 n 次；continue 进下一轮、break 结束循环；do-while 至少执行 1 次。',
      facts: [
        '恰好执行 `n` 次的标准写法：`for(int i=0; {{i < n}}; i++)` 或 `for(int i=1; {{i <= n}}; i++)`；若写成 `i=0; i<=n` 会执行 `{{n + 1}}` 次。',
        '`while` 先判断条件再执行循环体（条件一开始为假则执行 `{{0}}` 次）；`do { ... } while(...);` 先执行一次循环体再判断条件，至少执行 `{{1}}` 次。',
        '相互独立的二重嵌套循环（外层 3 次，内层 4 次），内层循环体总共执行 `3 × 4 =` `{{12}}` 次。'
      ],
      twin: {
        bad: '常见误区：条件一开始为假时，误以为 do-while 和 while 一样执行 0 次（×）',
        good: '正确区分：while 先判断可能执行 0 次；do-while 先执行后判断，至少执行 1 次（✓）'
      }
    },
    {
      id: 'm24',
      drawerId: 'drawer6',
      segIds: [1, 3, 5, 7, 8],
      title: '卡 24 · 考试审题、草稿纸变量追踪与提交前检查要点',
      painPoint: '反选题看成正选题；多轮循环不列草稿表靠心算出错；编程题未编译或漏写输出行就交卷。',
      mnemonic: '记忆要点：一圈反选关键词，二划 // 单行注释，三列草稿纸变量表，四点编译核对样例与输出行数。',
      facts: [
        '审题要点：读选择题先看清问法，遇到【错误 / 不能 / 最不合适】先做好标记，提醒自己选{{不正确的一项}}。',
        '读代码要点：先划掉 `{{//}}` 到行末的单行注释，超过 3 轮的循环在草稿纸上列出 `i | 变量 | 输出` 逐步推算，并核对循环外{{最后一行输出}}。',
        '编程题检查：提交前先点{{本地编译}}（排查漏写 `*`、作用域越界、中文标点等编译错误），代入全部样例核对{{输出行数}}，总和超 21 亿使用 `{{long long}}`。'
      ],
      twin: {
        bad: '不良习惯：不写草稿纯靠心算多轮循环 + 写完代码不点编译不测样例直接提交（×）',
        good: '规范习惯：客观题列变量表逐步推算，编程题本地编译并通过全部样例后再提交（✓）'
      }
    }
  ];

  /* ==================== 12 组高频易混概念辨析题 ==================== */
  var TWIN_DRILLS = [
    { id: 't1', drawerId: 'drawer1', q: '电脑突然断电，正在运行尚未保存的数据在哪里会全部丢失？', left: '内存（RAM）', right: '固态硬盘（SSD）', ans: 0, why: '内存 RAM 断电后数据全部清空；硬盘和 U 盘属于外存，断电后数据保留。' },
    { id: 't2', drawerId: 'drawer1', q: '下面哪一个存储容量换算等式是完全正确的？', left: '1 KB = 1000 Byte', right: '1 Byte = 8 bit 且 1 KB = 1024 Byte', ans: 1, why: '1 字节（Byte）等于 8 位（bit），相邻容量单位换算进率为 2^10 = 1024。' },
    { id: 't3', drawerId: 'drawer2', q: '下面两个标识符中，哪一个是合法的 C++ 变量名？', left: 'Double（首字母大写）', right: '2_score（数字开头）', ans: 0, why: 'C++ 区分大小写，全小写 double 是关键字，但 Double 合法；变量名不能以数字开头。' },
    { id: 't4', drawerId: 'drawer2', q: '执行 char c = \'A\'; cout << c + 1; 屏幕输出的内容是什么？', left: '字母 B', right: '整数 66', ans: 1, why: '\'A\' 的 ASCII 码为 65，char 与 int 相加提升为 int 类型，输出整数 66。' },
    { id: 't5', drawerId: 'drawer3', q: '用 scanf 读入 double 变量 d，再换行输出，哪组写法完全正确？', left: 'scanf("%lf", &d); cout << "\\n";', right: 'scanf("%lf", d); cout << "/n";', ans: 0, why: 'scanf 读 double 必须用 %lf 并加取地址符 &；换行转义字符是反斜杠 \\n。' },
    { id: 't6', drawerId: 'drawer3', q: 'int a; scanf("%d", &a); 键盘输入 3.8 回车，变量 a 的值是多少？', left: '4（四舍五入）', right: '3（读到小数点停止截断）', ans: 1, why: '%d 只读取整数部分，遇到小数点立即停止，不会四舍五入。' },
    { id: 't7', drawerId: 'drawer4', q: '在 C++ 中计算 (-19) % 10，结果是多少？', left: '-9（与左边被除数同号）', right: '1（正余数）', ans: 0, why: 'C++ 取模运算余数的正负号与左边被除数一致：-19 % 10 = -9。' },
    { id: 't8', drawerId: 'drawer4', q: '要取出三位数 n（如 583）的十位数字 8，哪个表达式正确？', left: 'n % 10 / 10', right: 'n / 10 % 10', ans: 1, why: '先算 n / 10 去掉个位得到 58，再算 58 % 10 取出个位 8。' },
    { id: 't9', drawerId: 'drawer5', q: '判断 x 在 3 和 5 之间，且将 !(a > 5) 去掉括号，哪组写法正确？', left: '3 < x && x < 5  且  a <= 5', right: '3 < x < 5  且  a < 5', ans: 0, why: '区间判断必须用 && 连接两个条件；大于 > 取反后变成小于等于 <=。' },
    { id: 't10', drawerId: 'drawer5', q: '执行 int x = 5; if (x = 0) cout << "A"; else cout << "B"; 输出什么？', left: '输出 A', right: '输出 B（x=0 为赋值，条件值为 0）', ans: 1, why: 'x = 0 将 0 赋给 x，表达式的值为 0（假），因此执行 else 分支输出 B。' },
    { id: 't11', drawerId: 'drawer6', q: '想让循环恰好执行 n 次（n>0），哪一种写法会多执行 1 次？', left: 'for (int i = 0; i <= n; i++)', right: 'for (int i = 0; i < n; i++)', ans: 0, why: '从 0 循环到 <= n 会取 0 到 n 共 n+1 个数，多执行 1 次。' },
    { id: 't12', drawerId: 'drawer6', q: 'int a = -3; if (a > 0); cout << "YES"; 运行后屏幕输出什么？', left: '什么都不输出', right: '输出 YES（if 后多写了分号）', ans: 1, why: 'if(a>0); 后面的分号使 if 控制了空语句，后面的 cout 不受条件限制会照常执行。' }
  ];

  return {
    SVG_DIAGRAMS: SVG_DIAGRAMS,
    CHILD_LAB_META: CHILD_LAB_META,
    MEMORY_DRAWERS: MEMORY_DRAWERS,
    MEMORY_CARDS: MEMORY_CARDS,
    TWIN_DRILLS: TWIN_DRILLS
  };
})();
