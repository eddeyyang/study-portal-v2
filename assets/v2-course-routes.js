/* v2 自有文件（同步工具不会碰它）：
   把门户目录里的某些入口指向 Claude 重做的 v2 应用。只改入口指向和标题，不改目录数据；
   正式站的原页文件仍在仓库里，可从网址直接打开。
   - 无人机二级 → apps/drone/（2026-10-23）
   - 期中听写桌（语文/英语） → apps/v2/dictation/（2026-10-24）
   - 两孩数学错题本 → apps/v2/math-mistakes/（2026-10-24）
   - 知识连起来（周末复习册，非 memory 节）→ apps/v2/exam-map/ 考前脑图（2026-11-01）
   - 弟弟 金牌数学 四上第4单元《大数的认识与改写》 → apps/v2/big-numbers/ 大数王国（2026-11-10，家长交办：期中后下一单元预习）
   - 哥哥《面积实验室》（kenton_area_preview_20261107）→ apps/v2/geometry/ 图形思考课（2026-11-11，家长交办：原来教得少、光做题，重新设计成先教怎么想）
    另外加进目录的 v2 自有小项目（正式站没有，不在 data/apps.json 里）：
   - 两枚徽章诞生记 → apps/v2/badge-story/（2026-11-04，家长交办：两孩电子徽章的设计、焊接、工序、电路板、USB 编程和以后的方向，约 15 分钟）
   - 哥哥《22 白鹭 · 四步有声背诵课》 → apps/v2/bailu/（2026-12-07，五上第22课四部分画面记忆+11段内嵌真人有声背诵+分三步默记+8组易错字默写；旧版无损备份于 apps/v2/bailu/_prev_2925be6_backup/）
   - 两孩《GESP C++ 一级真题模拟与自动批改》 → apps/v2/gesp-mock/（2026-12-07，3套CCF官方真题全卷 + 网页端C++11十测试点自动判分 + 历次答卷记录同步）
   - 两孩《GESP C++ 一级 · 核心考点与八段分类练习》 → apps/v2/gesp-lab/（2026-12-08，重点概念SVG图解 + 6类核心考点24张背记卡 + 8段80题分类练习与选项打乱重练 + 12月每日复习日历）
   - 两孩《英数错题每日复习课》 → apps/v2/core-clinic/（2026-12-08，整理近期英数错题为哥哥7个重点、弟弟8个重点；按7天每天15-18分钟学懂1个数学重点+1个英语重点，含15组交互SVG图解与31轨真人语音）
   - 哥哥《阿基米德与国王王冠 · C++ 长题审题与浮点数误差比较》 → apps/v2/kings-crown-cpp/（2026-12-16 新版，首屏 20 秒考场速解、三步剥离长故事与 g=9.8、上下拖动王冠看纯金与掺银排水差及内嵌可拖数字、17 位小数尾差放大镜与 fabs(a*19.32-b)<1e-6、先预测后单步走变量表与 10 测试点判分对比、3 题两阶提示自动换变式闯关）
   - 哥哥《五上语文 · 期末复习索引与听报默写》 → apps/v2/chinese-index/（2026-12-26 分段原位音频版，按学校复习索引拆 6 天标准复习 + 家长 3 分钟抽查台，含多音字/易错字正音、8 篇古诗文三阶遮字背诵与注释、阅读模板及每题原位听音默写与错词重默池）
   - 哥哥《五上英语 · 逐单元全自动连报默写台》 → apps/v2/english-dictation/（2026-12-27 沪教五四新教材 10 单元 165 词全量版，20 轨真人双语录音，含默前挖半空预热、保底 3–5 遍全自动连报、纸笔零泄题/屏幕敲字母、一屏大字对答案与错词一键重默、10 单元脑图、5 份真卷易错抽查单与 A4 四线三格默写纸打印）
   - 弟弟《四上英语 · 逐单元必默单词报写台》 → apps/v2/english-dictation-4a/（2026-12-27 沪教五四新教材四上 U1–U10 全册 148 项必默词与 6 项教辅对照词，308 轨真人中英双语录音，含默前 60 秒遮词速览、保底 3–5 遍全自动连报、纸笔零泄题/屏幕敲字母、对答案与错词一键重默、10 单元语法脑图与 A4 默写纸打印）
   - 两孩《期末真原题复习台 v4.1》 → apps/v2/final-sprint/（2026-12-27 最新版，原卷日期·卷名·题号·原卷错写四要素精准定位 + 顶栏按卷抽查单 + 12 个声文同步手动拖拽/英语拼默/古诗文默写实验台） */
var V2_EXTRA = [
  { child:'kenton', subject:'英语', subjectId:'english', group:'lessons', file:'apps/v2/english-dictation/index.html?who=kenton', title:'哥哥 · 五上英语逐单元全自动连报默写台（10单元165词）', displayTitle:'五上英语 · 逐单元全自动连报默写台',
    summary:'覆盖沪教五四新教材五上全册 10 单元 165 词条（课本词表 132 词 + 5 份实体卷 16 项高频易错词），20 轨真人双语录音：支持默前挖半空预热、保底连报 3–5 遍自动推进（纸笔零泄题或屏幕敲字母）、一屏大字对答案与错词一键重默，附 10 单元脑图、真卷抽查单与 A4 四线三格默写纸打印。',
    added:'2026-12-27', updatedAt:'2026-12-27', kind:'lesson', period:'2026-autumn', state:'active', sourceIndex:'v2' },
  { child:'eddey', subject:'英语', subjectId:'english', group:'lessons', file:'apps/v2/english-dictation-4a/index.html?who=eddey', title:'弟弟 · 四上英语逐单元必默单词报写台（10单元148词）', displayTitle:'四上英语 · 逐单元必默单词报写台',
    summary:'覆盖沪教五四新教材四上全册 U1–U10 共 148 项必默单词与词组（附 6 个教辅对照词），308 轨真人中英双语录音：支持默前 60 秒遮词速览、保底连报 3–5 遍自动推进（纸笔零泄题或屏幕敲字母）、对答案与错词一键重默，附 10 单元语法脑图、A4 四线格默写纸打印与进度备份。',
    added:'2026-12-27', updatedAt:'2026-12-27', kind:'lesson', period:'2026-autumn', state:'active', sourceIndex:'v2' },
  { child:'kenton', subject:'语文', subjectId:'chinese', group:'lessons', file:'apps/v2/chinese-index/index.html?who=kenton&day=1', title:'哥哥 · 五上语文期末复习索引与听报默写', displayTitle:'五上语文 · 期末复习索引与听报默写',
    summary:'按学校《五上语文期末复习索引》拆为 6 天复习与家长 3 分钟抽查台，19 段独立真人语音原位嵌在每块内容与每道默写题内：涵盖多音字与 11 词正音、8 篇古诗文三阶遮字背诵与单字注释、说明文删词四步法、以及每题听音动笔默写和错词重默池。',
    added:'2026-12-26', updatedAt:'2026-12-27', kind:'lesson', period:'2026-autumn', state:'active', sourceIndex:'v2' },
  { child:'kenton', subject:'数学', subjectId:'math', group:'mistakes', file:'apps/v2/final-sprint/index.html?who=kenton&subj=math', title:'哥哥 · 期末真原题复习台（数学 · 原卷溯源 v4.1）', displayTitle:'期末真原题复习台 · 数学原卷精修',
    summary:'标清每道错题的实体原卷日期、卷名、题号与原卷错写，配顶栏按卷抽查单：手动拖拽看懂正方形空白面积、残缺方格补 8×6 外框、2021 个 0 缩零除法与 24 的因数配对，边听原位讲解边动手闯关。',
    added:'2026-12-25', updatedAt:'2026-12-27', kind:'lesson', period:'2026-autumn', state:'active', sourceIndex:'v2' },
  { child:'kenton', subject:'英语', subjectId:'english', group:'lessons', file:'apps/v2/final-sprint/index.html?who=kenton&subj=english', title:'哥哥 · 期末真原题复习台（英语 · 磁贴与拼写 v4.1）', displayTitle:'期末真原题复习台 · 英语拼默与磁贴',
    summary:'聚焦 U6–U9 真原题错点：用磁贴动手配对 just now/last year 过去时、as...as 副词与介词后加 -ing，配合原位音频拼写默写高频易错词并支持按卷回查。',
    added:'2026-12-25', updatedAt:'2026-12-27', kind:'lesson', period:'2026-autumn', state:'active', sourceIndex:'v2' },
  { child:'kenton', subject:'语文', subjectId:'chinese', group:'lessons', file:'apps/v2/final-sprint/index.html?who=kenton&subj=chinese', title:'哥哥 · 期末真原题复习台（语文 · 审题与文言 v4.1）', displayTitle:'期末真原题复习台 · 语文真题与文言',
    summary:'还原练习册原卷题干与错处：动手拆解《古人谈读书》文言易错字与注释、说明文数据上下限范围题及阅读依据定位，自带 15 字本子短笔记与全册脑图。',
    added:'2026-12-25', updatedAt:'2026-12-27', kind:'lesson', period:'2026-autumn', state:'active', sourceIndex:'v2' },
  { child:'eddey', subject:'数学', subjectId:'math', group:'mistakes', file:'apps/v2/final-sprint/index.html?who=eddey&subj=math', title:'弟弟 · 期末真原题复习台（数学 · 原卷溯源 v4.1）', displayTitle:'期末真原题复习台 · 数学原卷精修',
    summary:'标清每道错题的实体原卷日期、卷名、题号与原卷错写，配顶栏按卷抽查单：拖动两条分级隔板看懂 73 亿十位数与复名数换算、动手拼摆几何角度与分数审题，配原位语音讲解。',
    added:'2026-12-25', updatedAt:'2026-12-27', kind:'lesson', period:'2026-autumn', state:'active', sourceIndex:'v2' },
  { child:'eddey', subject:'语文', subjectId:'chinese', group:'lessons', file:'apps/v2/final-sprint/index.html?who=eddey&subj=chinese', title:'弟弟 · 期末真原题复习台（语文 · 批注与转述 v4.1）', displayTitle:'期末真原题复习台 · 语文批注与转述',
    summary:'紧贴四上原卷真题：动手拖拽练书信五要素位置、偏旁辨字与无引号转述人称切换，配原位真人语音讲解与 15 字本子短笔记。',
    added:'2026-12-25', updatedAt:'2026-12-27', kind:'lesson', period:'2026-autumn', state:'active', sourceIndex:'v2' },
  { child:'eddey', subject:'英语', subjectId:'english', group:'lessons', file:'apps/v2/final-sprint/index.html?who=eddey&subj=english', title:'弟弟 · 期末真原题复习台（英语 · 磁贴与自查 v4.1）', displayTitle:'期末真原题复习台 · 英语拼词与自查',
    summary:'结合四上原卷错点：用磁贴拼搭钟点刻度、be good at + ing、复数搭配与三单进行时，自带防橡皮擦改错确认与原位真人朗读。',
    added:'2026-12-25', updatedAt:'2026-12-27', kind:'lesson', period:'2026-autumn', state:'active', sourceIndex:'v2' },
  { child:'kenton', subject:'编程', subjectId:'coding', file:'apps/v2/kings-crown-cpp/index.html?who=kenton', title:'哥哥 · 阿基米德与国王王冠（C++ 长题审题与浮点数误差比较）', displayTitle:'阿基米德与国王王冠 · C++ 长题审题与浮点数误差比较',
    summary:'首屏先学考场 20 秒速解，分四站亲手三步剥离长故事与 g=9.8、上下拖动王冠看纯金与掺银排水差、用 17 位小数放大镜看懂 fabs(a*19.32-b)<1e-6、先预测再单步走变量表及 3 道分层提示变式闯关。',
    added:'2026-12-16', updatedAt:'2026-12-16', kind:'lesson', group:'lessons', period:'2026-autumn', state:'active', sourceIndex:'v2' },
  { child:'kenton', subject:'数学', subjectId:'math', file:'apps/v2/core-clinic/index.html?who=kenton&subject=math', title:'哥哥 · 英数错题每日复习课（数学与英语）', displayTitle:'英数错题每日复习课 · 数学与英语',
    summary:'把近期数学小卷20-24与周练8/10、英语U6U7错题整理成7个重点（钝角三角形在三角形外画高与梯形定义、面积相等求高与底高同时扩大、平行线间等面积三角形与方格实际长度、组合图形审题与速度单位写法等）：每天15-18分钟学透1个数学重点+1个英语重点，配交互图解与真人语音讲解。',
    added:'2026-12-08', updatedAt:'2026-12-08', kind:'lesson', group:'lessons', period:'2026-autumn', state:'active', sourceIndex:'v2' },
  { child:'kenton', subject:'英语', subjectId:'english', file:'apps/v2/core-clinic/index.html?who=kenton&subject=english', title:'哥哥 · 英数错题每日复习课（英语与数学）', displayTitle:'英数错题每日复习课 · 英语与数学',
    summary:'针对U6U7错题重点讲解：didn\'t并列否定句两个动词都用原形、did疑问句动词还原与句末问号、介词后动词加-ing、taught/caught与discovered过去式拼写、were发音辨析、书信人称一致与写完逐词指读检查；配真人美音示范与隔天独立复测。',
    added:'2026-12-08', updatedAt:'2026-12-08', kind:'lesson', group:'lessons', period:'2026-autumn', state:'active', sourceIndex:'v2' },
  { child:'eddey', subject:'数学', subjectId:'math', file:'apps/v2/core-clinic/index.html?who=eddey&subject=math', title:'弟弟 · 英数错题每日复习课（数学与英语）', displayTitle:'英数错题每日复习课 · 数学与英语',
    summary:'把近期数学错题整理成5个数学重点+3个英语重点（吨和千克复名数拆成两部分换算与不同单位排大小抄回原数、递等式改错每步重算与“A被B除”列式、简便计算三种常用方法与运算律名称、总数变化时分母一起变化、十位数四位分级与按顺序连线计数）：每天15-18分钟学懂1个数学重点+1个英语重点。',
    added:'2026-12-08', updatedAt:'2026-12-08', kind:'lesson', group:'lessons', period:'2026-autumn', state:'active', sourceIndex:'v2' },
  { child:'eddey', subject:'英语', subjectId:'english', file:'apps/v2/core-clinic/index.html?who=eddey&subject=english', title:'弟弟 · 英数错题每日复习课（英语与数学）', displayTitle:'英数错题每日复习课 · 英语与数学',
    summary:'针对U6U7错题重点讲解：阅读填表and前后填同类动作短语、同音词see与sea区分、无生命-o名词复数加-s（photos）、juice/fruit/suit中ui的发音、by+交通工具不加冠词，以及一般过去时时间词判断与Did/didn\'t后动词用原形；配真人美音示范与隔天独立复测。',
    added:'2026-12-08', updatedAt:'2026-12-08', kind:'lesson', group:'lessons', period:'2026-autumn', state:'active', sourceIndex:'v2' },
  { child:'kenton', subject:'编程', subjectId:'coding', file:'apps/v2/gesp-lab/index.html?who=kenton', title:'哥哥 · GESP C++ 一级核心考点与八段练习', displayTitle:'GESP C++ 一级 · 核心考点与八段练习',
    summary:'重点概念图解 + 22轨真人语音讲解 + 6类核心考点背记卡（分三步默记+易混对比练习）+ 8段80题分类练习（逐题解析、同类追问与选项打乱重做），联动12月每日复习日历与真题模拟考。',
    added:'2026-12-08', updatedAt:'2026-12-08', kind:'lesson', group:'lessons', period:'2026-autumn', state:'active', sourceIndex:'v2' },
  { child:'eddey', subject:'编程', subjectId:'coding', file:'apps/v2/gesp-lab/index.html?who=eddey', title:'弟弟 · GESP C++ 一级核心考点与八段练习', displayTitle:'GESP C++ 一级 · 核心考点与八段练习',
    summary:'包含乘法运算符*书写、大括号局部变量作用域、循环边界条件与多行输出检查4个互动演示 + 6类核心考点背记卡（分三步默记）+ 8段80题分类练习（逐题解析与选项打乱重做），联动12月每日复习日历与真题模拟考。',
    added:'2026-12-08', updatedAt:'2026-12-08', kind:'lesson', group:'lessons', period:'2026-autumn', state:'active', sourceIndex:'v2' },
  { child:'kenton', subject:'编程', subjectId:'coding', file:'apps/v2/gesp-mock/index.html?who=kenton', title:'哥哥 · GESP C++ 一级真题模拟考', displayTitle:'GESP C++ 一级 · 真题模拟考',
    summary:'3套CCF官方真题原卷（26年3月卷、25年12月卷、26年9月卷）：15单选+10判断+2道C++编程题网页直接写代码测样例、交卷10测试点自动判分，独立保存历次答卷与错题本并自动同步家长端。',
    added:'2026-12-07', updatedAt:'2026-12-07', kind:'lesson', group:'practice', period:'2026-autumn', state:'active', sourceIndex:'v2' },
  { child:'eddey', subject:'编程', subjectId:'coding', file:'apps/v2/gesp-mock/index.html?who=eddey', title:'弟弟 · GESP C++ 一级真题模拟考', displayTitle:'GESP C++ 一级 · 真题模拟考',
    summary:'3套CCF官方真题原卷（26年3月卷、25年12月卷、26年9月卷）：15单选+10判断+2道C++编程题网页直接写代码测样例、交卷10测试点自动判分，独立保存历次答卷与错题本并自动同步家长端。',
    added:'2026-12-07', updatedAt:'2026-12-07', kind:'lesson', group:'practice', period:'2026-autumn', state:'active', sourceIndex:'v2' },
  { child:'kenton', subject:'语文', subjectId:'chinese', file:'apps/v2/bailu/index.html?who=kenton', title:'22 白鹭 · 四步有声背诵课', displayTitle:'22 白鹭 · 四步有声背诵课',
    summary:'先按课文四部分画面理清结构（1分26秒真人导读+部位点读+三幅插画），再做有声分段跟读、分三步默记与8组易错字默写巩固。',
    added:'2026-12-07', updatedAt:'2026-12-07', kind:'lesson', group:'reading', period:'2026-autumn', state:'active', sourceIndex:'v2' },
  { child:'both', subject:'综合', subjectId:'explore', file:'apps/v2/badge-story/index.html', title:'两枚徽章诞生记', displayTitle:'两枚徽章诞生记',
    summary:'哥哥《换心不换轨》、弟弟《虫洞之桥》两枚徽章是怎么设计、怎么焊、哪里没成功、下一版怎么用电路板做得更好；还有为什么插上 USB 就能写程序。8 站，约 15 分钟。',
    added:'2026-11-04', updatedAt:'2026-11-04', kind:'lesson', group:'lessons', period:'2026-autumn', state:'active', sourceIndex:'v2' }
];
window.V2CourseRoutes = function(catalog){
  if(!Array.isArray(catalog)) return catalog;
  var routed = v2Route(catalog);
  V2_EXTRA.forEach(function(extra){
    var ep = String(extra.file || '').split(/[?#]/)[0];
    if(!routed.some(function(x){ return x && (x.child || '') === (extra.child || '') && (x.subjectId || '') === (extra.subjectId || '') && String(x.file || '').split(/[?#]/)[0] === ep; })) routed.push(Object.assign({}, extra));
  });
  // 和 portal-model.js 的 buildCatalog 一样：新的在前，同一天按标题
  return routed.sort(function(a, b){
    return String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')) || String(a.displayTitle || '').localeCompare(String(b.displayTitle || ''), 'zh-CN');
  });
};
function v2Route(catalog){
  return catalog.map(function(item){
    var f = String((item && item.file) || '');
    if(/^apps\/drone_l2_/.test(f)){
      var m = f.match(/[?&]who=(kenton|eddey)/);
      return Object.assign({}, item, {
        file: 'apps/drone/index.html' + (m ? '?who=' + m[1] : ''),
        displayTitle: '无人机二级 · 三天航线',
        summary: '三天 12 站边玩边记：动手物理与飞行模拟实验 → 遮住复述 → 5轮跨天来回混测与48张闪卡抽背，含150道真题机考与双摇杆2分钟实操。',
        updatedAt: '2026-12-01'
      });
    }
    if(/^apps\/midterm-dictation-20261024\.html/.test(f)){
      var c = (f.match(/[?&]child=(kenton|eddey)/) || [])[1] || item.child || 'eddey';
      var s = (f.match(/[?&]subject=(chinese|english)/) || [])[1] || 'chinese';
      return Object.assign({}, item, {
        file: 'apps/v2/dictation/index.html?who=' + c + '&subject=' + s,
        displayTitle: (s === 'english' ? '英语听写' : '语文听写') + ' · 期中',
        summary: '选几课 → 先看一遍 → 立刻计时逐词报读，本子上写 → 对答案点错 → 错词再默。前四单元词库，逐词真人感录音。'
      });
    }
    if(/^apps\/weekend_review_atlas_20261030\.html/.test(f) && !/[?&]section=memory/.test(f)){
      var ac = (f.match(/[?&]child=(kenton|eddey)/) || [])[1] || item.child || 'eddey';
      var as = (f.match(/[?&]subject=(chinese|math|english)/) || [])[1] || 'math';
      var sn = { chinese: '语文', math: '数学', english: '英语' }[as];
      return Object.assign({}, item, {
        file: 'apps/v2/exam-map/index.html?who=' + ac + '&subject=' + as,
        displayTitle: (ac === 'kenton' ? '哥哥' : '弟弟') + ' · ' + sn + '考前脑图',
        summary: '一张脑图看清单元主线和关键关系；★ 知识重点、红圈错题重点（按这学期错题统计）。点节点先看关系再做 5 题，「快速过一遍」10 题几分钟做完。'
      });
    }
    if(/^apps\/eddey_math_gold_g4u4\.html/.test(f)){
      return Object.assign({}, item, {
        file: 'apps/v2/big-numbers/index.html?who=eddey',
        displayTitle: '大数王国 · 第4单元预习',
        summary: '期中后的下一单元：满十进一、数位顺序表、读数写数、比大小、改写（=）、近似数（≈）。8 站，每站先动手看懂一个道理再做题，最后 12 道新题闯关。',
        updatedAt: '2026-11-10'
      });
    }
    if(/^apps\/kenton_area_preview_20261107\.html/.test(f)){
      return Object.assign({}, item, {
        file: 'apps/v2/geometry/index.html?who=kenton',
        displayTitle: '图形思考课 · 多边形的面积',
        summary: '先学会想，再做题。每道图形题先问三句：求哪块、底是哪条、它的高是哪条。8 站：找高、平行四边形、三角形、梯形、等底等高、倒着求、组合图形、10 道新题闯关；每站先动手看、跟着想一遍，再自己做。',
        updatedAt: '2026-11-11'
      });
    }
    if(/^apps\/(kenton|eddey)_math_mistakes_20261024\.html/.test(f)){
      var who = f.match(/^apps\/(kenton|eddey)_/)[1];
      return Object.assign({}, item, {
        file: 'apps/v2/math-mistakes/index.html?who=' + who,
        displayTitle: (who === 'kenton' ? '哥哥' : '弟弟') + ' · 数学错题本',
        summary: '每天 10 题，都是这学期错过的。先自己做；错了只给一个关键关系再试，再错看步骤后回原题重做；换天再独立做对才过关。'
      });
    }
    return item;
  });
}
