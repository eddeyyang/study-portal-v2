/* 弟弟（四年级上）· 12月27日周日上午 100%真原题 + 声文同步 + 手动拖拽乐趣复习库（衔接课时册P103、增强版P76与英语P81） */
window.SPRINT_DATA = window.SPRINT_DATA || {};
window.SPRINT_DATA.eddey = {
  who: "eddey",
  label: "弟弟 · 四年级上",
  habitNails: [
    { id: "eh1", tag: "钉子① 中间数停笔忘看题尾", ritual: "先把题尾最后3个字画双横线（宽是多少/借出最多/原数/总马数），草稿末写『问=___』再抄上卷" },
    { id: "eh2", tag: "钉子② 心虚把对的第一反应改错", ritual: "只要在题干圈出了铁证（如 cookies 的 s、介词 at），立刻锁上●笃定锁，检查时禁止拿橡皮乱改" },
    { id: "eh3", tag: "钉子③ 脱草稿漏画隔板/漏标90°", ritual: "写大数前必画『亿｜万｜个』两条竖线；见直角方框先标 90° 再遮半边算平角" }
  ],
  subjects: [
    {
      id: "math",
      navTitle: "① 数学真题",
      labs: [
        {
          id: "em-lab-big",
          tabLabel: "🖐️ 动手台A：周练9 七十三亿十位数隔板 & 小练习16 吨千克",
          headline: "拖两条红隔板固定10位数，只拆前半截吨数相加",
          dragBadge: "👆 把红色分级隔板拖进数位格 · 左右拖句中虚线吨数",
          paperSource: "2026-12-04 数学《周练卷(9)》填空 M-29 & 2026-12-07《小练习(16)》二-6/四（M-33/34）",
          origMistake: "周练9原卷少写1位填成9位数734999999与725555555；小练习16二-6初填1510、右侧订正区又错写成15100(老师复批漏抓!)",
          habitId: "eh3",
          subSpecs: [
            {
              paperSource: "2026-12-04 卷 · 四上数学《周练卷(9)》填空题（错题账 M-29 · 衔接课时册P103）",
              origMistake: "原卷未画分级线少写1位：最大填成9位数 734999999，最小填成 725555555（误以为五入后面全填5）",
              realStem: "【周练卷(9)原题】一个<b>十位数</b>，“四舍五入”到亿位后是 73 亿，这个十位数<b>最大是（      ）</b>，<b>最小是（      ）</b>。",
              penRitual: "动笔前先画 □□｜□□□□｜□□□□ 锁满10位：最大千万位4后全9，最小千万位5后全0"
            },
            {
              paperSource: "2026-12-07 卷 · 四上数学《小练习(16)·质量单位换算与排序》二-6 及右侧订正区（M-33 · 老师复批漏抓!）",
              origMistake: "原卷初做在 10t 下标 1000 错填 1510；右侧订正区未重算直接在末尾盲补0错写成 15100 kg（老师复批漏抓！）",
              realStem: "【小练习(16)二-6原题】10 t 510 kg =（      ）<b>kg</b>。（附第四大题排序：比完大小横线上必须抄回原题原数！）",
              penRitual: "复名数中间画加号：只换前半截 10t=10000kg，加后半截 510kg = 10510kg"
            }
          ],
          realStem: "【原题合集】①“四舍五入”到亿位后是 73 亿，这个<b>十位数最大是多少、最小是多少</b>？ ② 10 t 510 kg =（    ）<b>kg</b>；排序题换算后横线上写什么数？",
          clipId: "ev4_m_big",
          storySentences: [
            { start: 0, end: 26.5, html: "① 先点或拖两条 <span class=\"c-pill vermilion\">亿｜万｜个 红隔板</span> 锁满 2+4+4=10 位数！切最大四舍：千万位填 4 后 7 位全 9 得 <span class=\"c-pill pine\">73｜4999｜9999</span>；切最小五入：千万位填 5 后 7 位全 0 得 <span class=\"c-pill indigo\">72｜5000｜0000</span>（绝不是全填5）！" },
            { start: 26.5, end: 38.0, html: "② 左右拖句中吨数：<span class=\"tangle-num\" data-tangle=\"emTons\" data-min=\"1\" data-max=\"20\" data-step=\"1\">10</span> t 510 kg 只把前半截换成 <b id=\"emTonsReadout\">10000</b> kg，加 510 得 <span class=\"c-pill pine\" id=\"emTonsTotal\">10510 kg</span>！" }
          ],
          mm: { subject: "math", nodeId: "ex-m-73b", label: "数学 → U4 大数与换算 → M-29/33/34" },
          noteLine: "先锁10位数(最大4后全9，最小5后全0)；复名数只换前半截"
        },
        {
          id: "em-lab-geo",
          tabLabel: "🖐️ 动手台B：P73 手拨钟面转角 + 周练10 拖挡板求角 + 白马栅栏",
          headline: "手拨钟面看360°与30°，拖宣纸挡板遮半边推平角",
          dragBadge: "👆 按住钟面分针绕圈转 · 上下拖宣纸挡板遮直线 · 拖白马进栅栏",
          paperSource: "2026-12-15《一课一练增强版》P73第3(3)题、2026-12-19《周练卷(10)》压轴第5题 & 2026-12-01 P62填空(6)（M-60/73/15）",
          origMistake: "P73原卷填了格数“1”和“60”；周练10压轴几何题原卷整题留空；一课一练P62第(6)题第2空原卷填了 16/20",
          habitId: "eh3",
          subSpecs: [
            {
              paperSource: "2026-12-15 练习册 ·《一课一练(增强版)·7线与角》P73 第3(3)题（错题账 M-60）",
              origMistake: "原卷两个括号分别填了“1”和“60”（算对了时针走1大格、分针走60小格，但把格数直接当成“度数”填上去了）",
              realStem: "【一课一练P73第3(3)题】从 5 时 15 分到 6 时 15 分，钟面上时针转过（  ）<b>度</b>，分针转过（  ）<b>度</b>。",
              penRitual: "先把括号外的“度”字画双圈：1大格=30°，分针满1圈=360°"
            },
            {
              paperSource: "2026-12-19 卷 · 四上数学《周练卷(10)》几何压轴第5题（错题账 M-73 · 直接衔接今日增强版P76）",
              origMistake: "原卷整道题空白未动笔（没先给 ∠5 直角方框标上 90°，也没用纸遮住半边拆成 180° 平角）",
              realStem: "【周练卷(10)压轴第5题】如右图，两条直线相交与直角射线组合，已知 ∠1 = 45°、∠5 标有直角方框，求 ∠2、∠3、∠4 的度数。",
              penRitual: "见直角方框立刻标 90°！拿橡皮/手遮住半边只看一条直线 180° 顺推"
            },
            {
              paperSource: "2026-12-01 练习册 ·《一课一练》第十一周《分一分(二)小练习(8)》P62 填空第(6)题第2空（错题账 M-15）",
              origMistake: "原卷填了 16/20（只给分子白马 15+1=16，忘了新来1匹白马后草原总马数分母也要同步 20+1=21）",
              realStem: "【一课一练P62填空(6)原题】草原上有 20 匹马，白马占总数的 3/4（15 匹）。此时<b>又来了一匹白马</b>，现在白马占总数的<b>几分之几</b>？",
              penRitual: "凡有“又来了/又放进”：分子和分母同时写 +1 → (15+1)/(20+1)=16/21"
            }
          ],
          realStem: "【原题合集】① 从 5 时 15 分到 6 时 15 分，时针转过（  ）<b>度</b>，分针转过（  ）<b>度</b>。 ② 已知 ∠1=45°、∠5是直角，求 ∠2、∠3、∠4。 ③ 20匹马中白马15匹，又来1匹白马，现占总数<b>几分之几</b>？",
          clipId: "ev4_m_geo",
          storySentences: [
            { start: 0, end: 18.0, html: "① 按住左图钟面指针绕圈拖动：过 1 小时分针跑满一圈是 <span class=\"c-pill vermilion\">360 度</span>，时针只走 1 大格是 <span class=\"c-pill indigo\">30 度</span>（千万别填成格数 1 和 60）！" },
            { start: 18.0, end: 31.5, html: "② 在中图相交线上按住 <span class=\"c-pill pine\">半透明宣纸挡板</span> 拖上来遮住下半边：只看一条 180° 平角直线，秒推 ∠2=135°、∠4=180°−90°−45°=45°！" },
            { start: 31.5, end: 42.0, html: "③ 把栅栏外那匹新白马拖进牧场：白马变 16 匹，总马数也同步变成 <span class=\"c-pill vermilion\">21 匹</span>，答案是 <span class=\"c-pill pine\">16/21</span>！" }
          ],
          mm: { subject: "math", nodeId: "ex-m-clockdeg", label: "数学 → U6 几何求角与变分母 → M-60/73/15" },
          noteLine: "1h时针30°分针360°；标90°遮半边找180°；来1匹分母+1"
        }
      ],
      questions: [
        {
          id: "tb-m-29",
          paperSource: "2026-12-04 卷 · 四上数学《周练卷(9)》填空题（错题账 M-29 · 衔接课时册P103）",
          origMistake: "原卷最大填 734999999（9位数少1位），最小填 725555555（9位数且误以为后面全填5）",
          habitId: "eh3",
          type: "mcq",
          stem: "【原题】一个<b>十位数</b>，“四舍五入”到亿位后是 73 亿，这个十位数<b>最大是多少</b>？<b>最小是多少</b>？",
          options: [
            "A. 最大 734999999 ， 最小 725555555（原卷错法：少1位且全填5）",
            "B. 最大 7349999999 ， 最小 7250000000",
            "C. 最大 7399999999 ， 最小 7250000000",
            "D. 最大 7349999999 ， 最小 7255555555"
          ],
          answer: 1,
          hint: "先画“亿｜万｜个”两条竖线数够 2+4+4=10 位！千万位填 5 已经够进位成 73 亿了，后面 7 位填几最小？",
          steps: [
            "先画分级线固定 10 位数：□□｜□□□□｜□□□□",
            "最大（四舍）：73｜4999｜9999（千万位填 4，后 7 位全填 9）",
            "最小（五入）：72｜5000｜0000（千万位填 5 已进位，后 7 位全填 0）"
          ],
          transferCheck: "⚡ 10秒同坑变式：十位数四舍五入到亿位是 48 亿 → 最大 4849999999，最小 4750000000！",
          mm: { subject: "math", nodeId: "ex-m-73b", label: "数学 → U4 大数近似数 → M-29" },
          noteLine: "73亿十位数：最大73|4999|9999，最小72|5000|0000"
        },
        {
          id: "tb-m-33-34",
          paperSource: "2026-12-07 卷 · 四上数学《小练习(16)·质量单位》二-6(老师复批漏抓!) & 四、排序题（M-33/34）",
          origMistake: "二-6初做填 1510、右侧订正区又错写 15100kg(老师复批漏抓)；第四题横线直接抄中间换算数，订正又把 1.8吨 挤写成 18吨",
          habitId: "eh1",
          type: "mcq",
          stem: "【原题】【问①·小练习16二-6】10 t 510 kg =（      ）<b>kg</b>。【问②·小练习16四】按<b>从小到大的顺序</b>排列：1.8 吨、1080 千克、1 吨 8 千克、18000 克。",
          options: [
            "A. 15100 ； 18 千克 < 1008 千克 < 1080 千克 < 1800 千克（未还原原数）",
            "B. 10510 ； 18000 克 < 1 吨 8 千克 < 1080 千克 < 1.8 吨",
            "C. 1510 ； 18000 克 < 1 吨 8 千克 < 1080 千克 < 1.8 吨",
            "D. 10510 ； 1.8 吨 > 1080 千克 > 1 吨 8 千克 > 18000 克（顺序排反）"
          ],
          answer: 1,
          hint: "10 吨是 10000 千克（不是 1000），后半截 510 千克不用放大！排序最后必须抄回题目原来的数！",
          steps: [
            "【问①】只换前半截：10 t = 10000 kg → 10000 + 510 = 10510（kg）",
            "【问②】草稿统一换千克：18 kg < 1008 kg < 1080 kg < 1800 kg",
            "横线抄回原题原数：18000 克 < 1 吨 8 千克 < 1080 千克 < 1.8 吨"
          ],
          transferCheck: "⚡ 10秒快检：20 t 450 kg = 20000 + 450 = 20450 kg；10 kg 85 g = 10085 g（百位有 0）！",
          mm: { subject: "math", nodeId: "ex-m-unit", label: "数学 → U4 复名数与排序 → M-33/34" },
          noteLine: "复名数只换前半截(10510)；排序横线必抄原题数"
        },
        {
          id: "tb-m-60-73",
          paperSource: "2026-12-15《一课一练增强版》P73第3(3)题 & 2026-12-19《周练卷(10)》压轴第5题（M-60/73）",
          origMistake: "P73原卷把度数填成格数“1”和“60”；周练10压轴第5题原卷整题留空未写",
          habitId: "eh3",
          figureId: "fig-intersect-angles",
          type: "mcq",
          stem: "【原题】【问①·P73第3(3)题】从 5 时 15 分到 6 时 15 分，时针转过（  ）<b>度</b>，分针转过（  ）<b>度</b>。【问②·周练10压轴题】如右图，已知 ∠1 = 45°，∠5 标有直角方框，求 <b>∠2 和 ∠4 的度数</b>。",
          options: [
            "A. 1 度、60 度 ； ∠2 = 135°、∠4 = 45°",
            "B. 30 度、360 度 ； ∠2 = 135°、∠4 = 45°",
            "C. 30 度、360 度 ； ∠2 = 145°、∠4 = 55°",
            "D. 30 度、180 度 ； ∠2 = 135°、∠4 = 90°"
          ],
          answer: 1,
          hint: "问的是“多少度”不是几大格！右图先给直角方框标 90°，横线上下各是一个 180° 平角！",
          steps: [
            "【问①】经过 1 小时：时针走 1 大格 = 30°，分针转 1 整圈 = 360°",
            "【问②】横线上半边平角：∠2 = 180° − 45° = 135°",
            "对顶角 ∠3 = 45°，横线下半边平角：∠4 = 180° − 90° − 45° = 45°"
          ],
          transferCheck: "⚡ 10秒衔接增强版P76：如果右图 ∠1 改成 35°、∠5 仍是直角 90°，那么 ∠4 = 180° − 90° − 35° = 55°！",
          mm: { subject: "math", nodeId: "ex-m-clockdeg", label: "数学 → U6 角的计算 → M-60/73" },
          noteLine: "1h时针30°分针360°；求角标90°遮半边用180°减"
        },
        {
          id: "tb-m-61-69",
          paperSource: "2026-12-15《一课一练增强版》P74第3(5)题 & 2026-12-19《周练卷(10)》五、填空第6题（M-61/69）",
          origMistake: "P74第3(5)原卷直接拿面积 64÷2 错填“32”；周练10五-6原卷算到半径 r=5 就停笔填“5”被判 ✗（漏乘2求宽10cm）",
          habitId: "eh1",
          figureId: "fig-circle-semicircle",
          type: "mcq",
          stem: "【原题】【问①·P74第3(5)题】正方形的面积是 64 平方厘米，里面最大圆的<b>半径是多少厘米</b>？【问②·周练10五-6】如右图，长方形内左放 1 个整圆、右贴 1 个同半径的半圆，总长 15 厘米，长方形的<b>宽是多少厘米</b>？",
          options: [
            "A. 32 厘米 ； 5 厘米（原卷两次踩坑写法）",
            "B. 8 厘米 ； 10 厘米",
            "C. 4 厘米 ； 5 厘米（第二问半截停笔）",
            "D. 4 厘米 ； 10 厘米"
          ],
          answer: 3,
          hint: "面积 64 是哪两个相同的边长乘出来的（几×几=64）？右图总长 15 厘米包含几条半径 r，而宽是直径 2r！",
          steps: [
            "【问①】由 8 × 8 = 64 得正方形边长（即圆直径）= 8 cm → 半径 = 8 ÷ 2 = 4（cm）",
            "【问②】1整圆(2r) + 1半圆(1r) = 3r = 15 → r = 5 cm",
            "圈题尾“宽是多少”：宽 = 整圆直径 2 × 5 = 10（cm）"
          ],
          transferCheck: "⚡ 10秒同坑变式：若正方形面积是 36 平方厘米，6×6=36 → 内切圆半径 = 6 ÷ 2 = 3 厘米！",
          mm: { subject: "math", nodeId: "ex-m-circlerect", label: "数学 → U6 圆与长方形 → M-61/69" },
          noteLine: "面积64先想8×8得直径8再÷2；1圆1半圆宽=2r"
        },
        {
          id: "tb-m-01-32",
          paperSource: "2026-12-01《计算专项阶段练习》第1题 & 2026-12-07批《周练卷(8)》三-3 递等式(老师漏批! · M-01/32)",
          origMistake: "12-01计算卷漏并 40×124 且千位多进1错算成 13648；周练8三-3中间行写成 400−12×4=400−48=336（400÷25误算12，老师漏批!）",
          habitId: "eh3",
          type: "mcq",
          stem: "【原题】【问①·M-01】简便计算：124 × 63 − 124 + 40 × 124 =（      ）。【问②·周练8三-3】递等式计算：400 − 400 ÷ 25 × 4 =（    ）。",
          options: [
            "A. 13648 ； 352（漏并第3项 + 400÷25算成12）",
            "B. 12648 ； 336",
            "C. 12772 ； 0（误先算25×4=100）",
            "D. 12648 ； 0"
          ],
          answer: 1,
          hint: "单独的“− 124”就是“− 124 × 1”，把三项一次合进括号 (63 − 1 + 40)！100 里有 4 个 25，400 里有几个 25？",
          steps: [
            "【问①】补 ×1 一次提尽：124 × (63 − 1 + 40) = 124 × 102 = 12400 + 248 = 12648",
            "【问②】同级先除后乘：400 ÷ 25 = 16 → 400 − 16 × 4 = 400 − 64 = 336"
          ],
          transferCheck: "⚡ 10秒口诀：100 ÷ 25 = 4，所以 400 ÷ 25 = 4 × 4 = 16（绝不是 12）！",
          mm: { subject: "math", nodeId: "em-calc", label: "数学 → U1–U3 巧算与递等式 → M-01/32" },
          noteLine: "单数补×1三项一次提尽；牢记400÷25=16"
        },
        {
          id: "tb-m-42-15",
          paperSource: "2026-12-11《同步练习·单元练习六》P67 第6(5)题 & 2026-12-01《一课一练》P62 填空(6)第2空（M-42/15）",
          origMistake: "P67第6(5)原卷问法看反填了“排球”（剩最多）；P62填空(6)第2空原卷填了“16/20”（忘给总马数分母+1）",
          habitId: "eh1",
          type: "mcq",
          stem: "【原题】【问①·P67第6(5)题】体育室排球还剩 5/8、足球还剩 5/9、篮球还剩 4/9，<b>借出最多的是哪种球</b>？【问②·M-15】草原上有 20 匹马，白马有 15 匹，此时<b>又来了一匹白马</b>，现在白马占总数的<b>几分之几</b>？",
          options: [
            "A. 排球 ； 16/20（原卷两次踩坑写法）",
            "B. 篮球 ； 16/20",
            "C. 篮球 ； 16/21",
            "D. 足球 ； 15/21"
          ],
          answer: 2,
          hint: "原来一样多，借走越多剩下的就越少！新来 1 匹白马走进草原，草原上的总马数还是 20 匹吗？",
          steps: [
            "【问①】比剩余大小：5/8 > 5/9 > 4/9，篮球剩得最少 → 借出最多的是篮球",
            "【问②】新白马 = 15 + 1 = 16（匹），新总马数 = 20 + 1 = 21（匹）→ 16/21"
          ],
          transferCheck: "⚡ 10秒同坑变式：盒子里 12 个球其中红球 8 个，又放进 2 个红球，现在红球占总数的 (8+2)/(12+2) = 10/14！",
          mm: { subject: "math", nodeId: "ex-m-frac", label: "数学 → U5 分数审题与变分母 → M-42/15" },
          noteLine: "借最多=剩最少(篮球)；来1匹马分子分母同步+1"
        }
      ],
      paperTasks: [
        { id: "ep-m1", book: "《一课一练·四上数学课时册》第 103 页（上午第1项纸笔）", task: "往后新做 4 道题：写大数前先画“亿｜万｜个”两条竖线；递等式换行用手指按住上一行符号防抄错。" },
        { id: "ep-m2", book: "《一课一练·增强版》第 76 页（上午第2项纸笔）", task: "新做 3 道直角/平角顺推求角题（先标 90° 方框不手量，写单位前圈出题尾最后 3 个字）。" }
      ],
      oralPrompt: "🎤 1分钟合书讲给爸妈听：十位数凑整到 73 亿，为什么最小是 7250000000 而不是 725555555？"
    },
    {
      id: "chinese",
      navTitle: "② 语文真题",
      labs: [
        {
          id: "ec-lab-drag",
          tabLabel: "🖐️ 动手台A：12号卷病句拖拽调序 + 13号卷《古猗园》五框环线",
          headline: "按住病句词块左右拖换语序，把古猗园景点拖回闭合环线",
          dragBadge: "👆 按住词块交换顺序 · 把景点与偏旁正字磁贴拖进空框",
          paperSource: "2026-12-07 语文周练8【12号卷】一#7(1)、五六单元【13号卷】《游古猗园》第1题/《难忘零分》2(1) & 12-22《一课一练》P90–94",
          habitId: "eh1",
          origMistake: "12号卷首订漏移“的”字；13号卷漏“竹枝山”且两次把“缺角亭”倒写成“缺亭角”；理睬写成理采",
          /* v41-ecdrag-subspecs */
          penRitual: "改病句搬家要连“的”一起搬；写游览路线逐段圈动词，专名逐字手指核对防写反",
          subSpecs: [
            {
              shortTag: "① 12-07【12号卷】#7(1)病句",
              paperSource: "2026-12-07 卷 · 四上语文周练8【12号卷·敦煌莫高窟】一、基础 第7(1)题 病段第4处（TB-C-02）",
              origMistake: "✏️ 订正再错：首次订正把“这一幅幅”移前了，却把“的”字留在原地写成“这一幅幅栩栩如生的的壁画”二次扣分！",
              realStem: "【原卷一-#7(1)】用修改符号修改病段第4处：“望着栩栩如生的这一幅幅壁画，我赞叹不已。”",
              penRitual: "数量词“这一幅幅”永远排在形容词“栩栩如生的”最前头，改完默读一遍查有没有多“的”"
            },
            {
              shortTag: "② 12-07【13号卷】古猗园第1题",
              paperSource: "2026-12-07 卷 · 四上语文第五六单元练习-1【13号卷】阅读(一)《游古猗园》第1题（C-02）",
              origMistake: "🔁 两次倒写：原卷漏抓第4段“登上竹枝山”，且在卷面两处把“缺角亭”写颠倒成“缺亭角”！",
              realStem: "【原卷阅读(一)第1题】梳理游览闭合环线：①照壁 → ②九曲石桥 → ③（  ）→（  ）→ ④浮筠阁（绕回①照壁）。",
              penRitual: "逐段圈过渡动词（登竹枝山→见缺角亭），专名落笔前指着原文逐字对顺序：缺-角-亭"
            },
            {
              shortTag: "③ 13/15号卷 & P90 易混形近字",
              paperSource: "2026-12-07【13号卷】《难忘零分》2(1)、2026-12-17【15号卷】基础#2(3) & 12-22《一课一练》P90–94（C-04/TB-C-06/12）",
              origMistake: "13号卷原卷把“理睬”漏目字旁写成“理采”；15号卷把“羡慕”底部恭字底少写一点写成“小”！",
              realStem: "【三卷高频错字】辨析并准确书写：震耳欲聋 / 精神一振 ｜ 挖掘 / 崛起 ｜ 理睬（目旁）｜ 羡慕（㣺底两点）。",
              penRitual: "用眼看人才理睬（目旁），心里敬慕添两点（㣺底绝不是小）"
            }
          ],
          realStem: "【原题合集】① 修改病句：“望着栩栩如生的这一幅幅壁画”。 ② 补全《游古猗园》闭合路线：①照壁 → ②九曲石桥 → ③（  ）→（  ）→ ④浮筠阁（绕回①照壁）。 ③ 辨字：震/振、掘/崛、理睬、羡慕。",
          clipId: "ev4_c_drag",
          storySentences: [
            { start: 0, end: 13.5, html: "① 点或拖第①题里的两个词块互换位置：数量词 <span class=\"c-pill indigo\">这一幅幅</span> 永远排在描写词 <span class=\"c-pill pine\">栩栩如生的</span> 前面（连着“的”一起搬家）！" },
            { start: 13.5, end: 26.0, html: "② 把下方 <span class=\"c-pill pine\">竹枝山</span> 和 <span class=\"c-pill vermilion\">缺角亭</span>（瞪大眼别拖错成缺亭角！）拖进古猗园五框环线里！" },
            { start: 26.0, end: 36.5, html: "③ 偏旁画面秒记：雨字头打雷 <span class=\"c-pill indigo\">震耳欲聋</span>，提手旁挥手 <span class=\"c-pill pine\">精神一振</span>，目字旁看人 <span class=\"c-pill vermilion\">理睬</span>，慕底多一点！" }
          ],
          mm: { subject: "chinese", nodeId: "ec-order", label: "语文 → 12/13号卷真题 → 调序·环线·辨字" },
          noteLine: "数量词排描写词前；看准缺角亭；目睬慕底㣺"
        },
        {
          id: "ec-lab-retell",
          tabLabel: "🖐️ 动手台B：15号卷《神枪手》标点转述 & 《精卫填海》默字",
          headline: "提示语居中点逗号，剥掉“嘛”换人称，拖对常衔金字旁",
          dragBadge: "👆 把标点与古文字块拖入原题凹槽 · 一键剥掉口语外壳",
          paperSource: "2026-12-17 语文周练8【15号卷】二、阅读《神枪手》#3第⑨段标点、#4(2)转述 & 四上U4必背《精卫填海》（TB-C-08/10）",
          habitId: "eh1",
          origMistake: "15号卷夹在话中间的“称赞”后误点句号；无引号转述原封照抄“嘛”“我们”",
          /* v41-ecretell-subspecs */
          penRitual: "提示语夹在两句话中间必点逗号；无引号转述三步走：删语气词“嘛”→换人称→顺通句子",
          subSpecs: [
            {
              shortTag: "① 12-17【15号卷】阅读#3标点",
              paperSource: "2026-12-17 卷 · 四上语文周练8【15号卷】二、阅读《神枪手》第3题 第⑨段方框加标点（TB-C-08）",
              origMistake: "原卷在夹在两句引号话中间的“啧啧称赞”后面误点了句号（。），句末赞叹又点成平淡句号",
              realStem: "【原卷阅读#3】给第⑨段方框加标点：“好枪法！”警卫员们异口同声地啧啧称赞□“刘总长真不愧为百步穿杨的神枪手□”",
              penRitual: "看说话人位置：前后都有引号说话时，中间“某某说/称赞”后面一律点逗号（，）！"
            },
            {
              shortTag: "② 12-17【15号卷】阅读#4(2)转述",
              paperSource: "2026-12-17 卷 · 四上语文周练8【15号卷】二、阅读《神枪手》第4(2)题末空 无引号转述（TB-C-10）",
              origMistake: "原卷横线上原封照抄口语原话“这不算什么嘛，什么老师、学生的，我们都是革命同志”，未删语气词也未换第三人称",
              realStem: "【原卷阅读#4(2)】刘伯承摆摆手说：“这不算什么嘛……我们都是革命同志，应该互相学习。” → 他告诉大家________________。",
              penRitual: "横线前无冒号引号＝转述：剥掉“嘛/什么…的”，把“我们”换成“大家/他们”"
            },
            {
              shortTag: "③ 课本U4第13课《精卫填海》",
              paperSource: "2026-12-22 复习排查 · 四上语文课本第四单元第13课（P48）《精卫填海》全文默写与注释",
              origMistake: "易错重点：“溺而不返”三点水、“常衔西山之木石”中间金字旁钅易写错，且“少女＝小女儿”古今异义易混",
              realStem: "【课本必背小古文】炎帝之少女，名曰女娃。女娃游于东海，溺而不返，故为精卫，常衔西山之木石，以堙于东海。",
              penRitual: "嘴里含物像马嚼铁（衔字中间是钅），填塞大海用土块（堙是土字旁）"
            }
          ],
          realStem: "【原题合集】①“好枪法！”警卫员们异口同声地啧啧称赞（  ）“刘总长真不愧为百步穿杨的神枪手（  ）” ② 他告诉大家____（无冒号引号转述刘伯承的话）。 ③ 默写《精卫填海》溺、衔、堙。",
          clipId: "ev4_c_retell",
          storySentences: [
            { start: 0, end: 21.0, html: "① 说话人夹在两句引号正中间时，把 <span class=\"c-pill indigo\">逗号 ，</span> 拖进“称赞”后，句末强烈夸奖拖进 <span class=\"c-pill vermilion\">感叹号 ！</span>；横线前无引号时点一下剥掉口语“嘛”，把“我们”换成“老师和学生”！" },
            { start: 21.0, end: 34.5, html: "② 跟读《精卫填海》并把 <span class=\"c-pill pine\">溺 · 衔（中间钅）· 堙</span> 3 块正字磁贴拖进古文空位！" }
          ],
          mm: { subject: "chinese", nodeId: "ec-retell", label: "语文 → 15号卷与小古文 → 标点·转述·精卫填海" },
          noteLine: "话中点逗号；无引号删“嘛”换人称；常衔中间钅"
        }
      ],
      questions: [
        {
          id: "tb-c-words",
          paperSource: "2026-12-22《一课一练》第16周P90–94、2026-12-07【13号卷】阅读(二)2(1) & 2026-12-17【15号卷】基础#2(3)（TB-C-12/C-04/TB-C-06）",
          habitId: "eh3",
          origMistake: "原卷“理睬”漏目字旁写“理采”，“羡慕”底少一点写“小”，震/振与掘/崛易混",
          type: "mcq",
          stem: "【原题】依次选出全对的一组字：①（  ）耳欲聋 / 精神一（  ）； ② 挖（  ） / 奇（  ）； ③《难忘零分》“理会”的近义词“理（  ）”； ④ 改错字“羡幕”应改为单字（  ）。",
          options: [
            "A. 振、震 ； 掘、崛 ； 采 ； 慕（底下写小）",
            "B. 震、振 ； 掘、崛 ； 睬（目字旁） ； 慕（底下是㣺比小多一点）",
            "C. 震、振 ； 崛、掘 ； 睬 ； 幕",
            "D. 震、振 ； 掘、崛 ； 彩 ； 慕"
          ],
          answer: 1,
          hint: "打雷晃动用雨字头，挥手振作用提手旁；用手挖土用提手旁，高山耸立用山字旁；用眼睛看人搭理用什么旁？",
          steps: [
            "雨字头“震”耳欲聋 vs 提手旁精神一“振”",
            "提手旁挖“掘” vs 山字旁奇“崛”/“崛”起",
            "目字旁“理睬”；“慕”字底部是“㣺”（比“小”右边多一点，写错只用修正带不叠黑字！）"
          ],
          transferCheck: "⚡ 10秒卷面提醒（TB-C-06）：改错字题横线上如果要求改错字，只写那 1 个正确的单字，别连词写两个字！",
          mm: { subject: "chinese", nodeId: "ec-words", label: "语文 → P90-94与13/15号卷 → 偏旁辨字" },
          noteLine: "雨震手振，手掘山崛；目旁理睬，慕底㣺多一点"
        },
        {
          id: "tb-c-02-03",
          paperSource: "2026-12-07 卷 · 四上语文周练8【12号卷·敦煌莫高窟】一、基础 #7(1)病段第4处 & #8古诗默写（TB-C-02/03）",
          habitId: "eh1",
          origMistake: "首订把“的”留在原地二次错；“孤帆远影碧空尽”误写成了风景的“景”",
          type: "mcq",
          stem: "【原题】【问①·12号卷#7(1)】修改病段语序不当：“望着栩栩如生的这一幅幅壁画”。【问②·12号卷#8】默写填空：孤帆远影碧空（  ），唯见长江天际流。",
          options: [
            "A. 望着这一幅幅的栩栩如生壁画 ； 景（原卷错法）",
            "B. 望着这一幅幅栩栩如生的壁画 ； 尽",
            "C. 栩栩如生的望着这一幅幅壁画 ； 尽",
            "D. 望着这一幅幅栩栩如生的壁画 ； 净"
          ],
          answer: 1,
          hint: "“栩栩如生的”五个字是一个整体搬到“这一幅幅”后面；帆船影子渐渐消失不见了是哪个字？",
          steps: [
            "【问①】数量词在前、描写词（连同“的”）在后 → 望着这一幅幅栩栩如生的壁画",
            "【问②】孤帆远影碧空尽（“尽”= 消失殆尽，对比“白日依山尽”，绝不是“景”）"
          ],
          transferCheck: "⚡ 10秒同坑变式：修改“博物馆展出了精美的三件青铜器” → 博物馆展出了三件精美的青铜器！",
          mm: { subject: "chinese", nodeId: "ec-order", label: "语文 → 12号卷真题 → TB-C-02/03" },
          noteLine: "多重定语数量词排最前；孤帆远影碧空尽(消失)"
        },
        {
          id: "tb-c-08-10",
          paperSource: "2026-12-17 卷 · 四上语文周练8【15号卷】二、阅读《神枪手》#3第⑨段方框标点 & #4(2)末空转述（TB-C-08/10）",
          habitId: "eh1",
          origMistake: "原卷在中间“称赞”后点句号、句末点句号；转述原封照抄“嘛”“什么老师、学生的”“我们”",
          type: "mcq",
          stem: "【原题】【问①·#3填标点】“好枪法！”警卫员们异口同声地啧啧称赞（  ）“刘总长真不愧为百步穿杨的神枪手（  ）”【问②·#4(2)无引号转述】刘伯承说：“功多艺熟，业精于勤嘛！什么老师、学生的，我们互相学习好了……” → 他告诉大家________。",
          options: [
            "A. 。 和 。 ； 功多艺熟，业精于勤嘛！我们互相学习好了。（原卷错法）",
            "B. ， 和 ！ ； 功多艺熟，业精于勤，老师和学生互相学习，枪法愈准，才能更好地消灭敌人。",
            "C. ： 和 ！ ； 什么老师、学生的，他们互相学习好了。",
            "D. ， 和 。 ； 功多艺熟，业精于勤嘛，大家互相学习。"
          ],
          answer: 1,
          hint: "同一个人的话分前后两截时，中间说话人后面点逗号！“真不愧为…”强烈赞叹用感叹号；无引号转述必须脱掉“嘛”和反问！",
          steps: [
            "【问①】提示语在两句引语正中间 → 点逗号（，）；“真不愧为…”强烈赞叹 → 点感叹号（！）",
            "【问②】横线前无冒号引号：删掉口语“嘛”和“什么老师、学生的”，把“我们”换成“老师和学生/大家”"
          ],
          transferCheck: "⚡ 10秒对比：说话人在最前面点冒号（说：“……”）；在正中间点逗号（“……”说，“……”）；在最后面点句号（“……”说。）！",
          mm: { subject: "chinese", nodeId: "ec-retell", label: "语文 → 15号卷《神枪手》 → TB-C-08/10" },
          noteLine: "提示语在中间点逗号；无引号转述删“嘛”换人称"
        },
        {
          id: "tb-c-09",
          paperSource: "2026-12-17 卷 · 四上语文周练8【15号卷】二、阅读《神枪手》#4(1) 第3–8段三空概括（TB-C-09）",
          habitId: "eh1",
          origMistake: "原卷三空全丢分：①漏“枪法最准的警卫员”、②照抄玩笑比喻“倒打一耙”、③半截停笔漏写第8段末打落乌鸦的结果",
          type: "mcq",
          stem: "【原题】阅读《神枪手》第 3–8 自然段，补全事件经过与结果：① 大家起哄让（        ）打一只乌鸦 → ② 警卫员却“倒打一耙”，（        ） → ③ 刘伯承同意了，（            ）。",
          options: [
            "A. 警卫 ； 倒打一耙 ； 就去试试看打乌鸦（原卷半截松手写法）",
            "B. 枪法最准的警卫员 ； 反过来请刘伯承打乌鸦 ； 举枪瞄准，轻松打下了一只乌鸦",
            "C. 战士们 ； 不肯打乌鸦 ； 开了一枪",
            "D. 警卫员 ； 倒打一耙 ； 打下了一只乌鸦"
          ],
          answer: 1,
          hint: "概括题三把尺：① 保留关键难度修饰词、② 把人物玩笑词翻译成真动作、③ 追到最后一段把结果写出来！",
          steps: [
            "空①保难度限定词：枪法最准的警卫员",
            "空②玩笑话翻真动作：“倒打一耙”在文中指反过来请刘伯承打乌鸦",
            "空③追到第 8 段末写全结果：轻松打下了一只乌鸦（绝不在“去试试”半截停笔！）"
          ],
          transferCheck: "⚡ 10秒串联（P92《竺可桢》）：概括 4–7 段同样必须追到最后一句结果“赢得同学们敬佩和老师赞叹”！",
          mm: { subject: "chinese", nodeId: "ec-retell", label: "语文 → 15号卷《神枪手》 → TB-C-09" },
          noteLine: "概括三律：留难度词+玩笑翻真动作+追到末段结果"
        },
        {
          id: "tb-c-guyiyuan",
          paperSource: "2026-12-07 卷 · 四上语文第五六单元练习-1【13号卷】阅读(一)《游古猗园》第1题路线图 & 第5题寓意（C-02/03）",
          habitId: "eh1",
          origMistake: "原卷漏抓第4段“登上竹枝山”、两次把“缺角亭”写颠倒成“缺亭角”，寓意只抄半截“以示伤痛”缺历史主语",
          type: "mcq",
          stem: "【原题】【问①·《游古猗园》第1题】补全闭合游览路线：①照壁 → ②九曲石桥 → ③（    ）→（    ）→ ④浮筠阁（绕回①照壁）。【问②·第5题】缺角亭缺东北角的设计寓意是什么？",
          options: [
            "A. 缺亭角、微音阁 ； 寓意“以示伤痛”（原卷颠倒+缺主语错法）",
            "B. 竹枝山、缺角亭 ； 铭记日本侵略者侵占我国东北三省的民族伤痛",
            "C. 竹枝山、缺亭角 ； 铭记日本侵占东北三省的伤痛",
            "D. 白鹤亭、缺角亭 ； 造型别致好看"
          ],
          answer: 1,
          hint: "先看准亭子名字是“缺了一个角的亭子 → 缺角亭”！写寓意绝不能只抄“以示伤痛”，必须写清哪件历史事件！",
          steps: [
            "【问①】圈过渡句移动词：登上竹枝山 → 看到缺角亭（专名一字不颠倒：缺-角-亭！）",
            "【问②】写寓意必补齐具体历史事件主干：铭记日本侵占我国东北三省的伤痛"
          ],
          transferCheck: "⚡ 10秒审图窍门：看到路线图末尾 ④→① 闭合箭头，代表游览一圈回到起点“照壁”！",
          mm: { subject: "chinese", nodeId: "ec-route", label: "语文 → 13号卷《游古猗园》 → C-02/03" },
          noteLine: "游览图先圈移动动词；专名防颠倒(缺角亭)；寓意写全主语"
        },
        {
          id: "tb-c-jw-letter",
          paperSource: "2026-12-22 倒序快刷 ·《一课一练·四上语文》第17周 P100 书信框 & 课本第四单元第13课《精卫填海》",
          habitId: "eh3",
          origMistake: "小古文易错“少女(shào)”字义与“衔”字中间金字旁；书信“祝”与“好”缩进必考",
          type: "mcq",
          stem: "【原题】【问①·《精卫填海》】“炎帝之少女……女娃游于东海，（  ）而不返，故为精卫，常（  ）西山之木石，以（  ）于东海”填字与“少女、故”解释全对的是？【问②·P100书信】书信结尾祝语怎么写？",
          options: [
            "A. 弱、街、烟（年轻女孩、故事） ； “祝身体健康！”顶格写一行",
            "B. 溺、衔（中间钅）、堙（小女儿、因此） ； “祝”空两格，“身体健康！”另起一行顶格",
            "C. 溺、衔、堙（很少的女儿、原来） ； “祝”顶格，“身体健康！”空两格",
            "D. 溺、含、填（小女儿、因此） ； 右下角先写日期再写署名"
          ],
          answer: 1,
          hint: "用嘴叼着木石是双人旁+钅+亍“衔”；炎帝的小女儿读 shào nǚ；“祝”跟正文一样空两格！",
          steps: [
            "【问①】正字：溺（三点水）、衔（彳+钅+亍）、堙（土+西+土=填塞）；少女=小女儿，故=因此",
            "【问②】书信五处：称呼顶格冒号 → 问候空2格 → 正文空2格 → 祝空2格、颂语另起顶格 → 右下先名后日"
          ],
          transferCheck: "⚡ 10秒默写自查：马上伸出食指在桌面上写一遍“衔”（左彳、中钅、右亍）！",
          mm: { subject: "chinese", nodeId: "ec-letterjw", label: "语文 → U4小古文与P100书信 → 精卫与书信" },
          noteLine: "常衔(钅)以堙东海(少女=小女儿)；祝空2好顶格"
        }
      ],
      paperTasks: [
        { id: "ep-c1", book: "《一课一练·四上语文》倒序精刷 P76《牛和鹅》批注 & P100 书信框", task: "桌上只放修正带（严禁重墨叠字涂黑！）：核对 P76 批注动词前用土字“地”，在白纸上 2 分钟默画 P100 书信 5 框。" },
        { id: "ep-c2", book: "默写本 2 分钟真字过手", task: "一字不差默写：震耳欲聋、精神一振、挖掘、崛起、理睬、羡慕、缺角亭、碧空尽、常衔西山之木石。" }
      ],
      oralPrompt: "🎤 1分钟合书讲给爸妈听：《神枪手》里“他告诉大家____”前面没有冒号引号，转述时为什么要删掉“嘛”还要改人称？"
    },
    {
      id: "english",
      navTitle: "③ 英语真题",
      labs: [
        {
          id: "ee-lab-tiles",
          tabLabel: "🖐️ 动手台A：12-13读写卷 留空连词成句拖拽 & 进行时双齿轮",
          headline: "亲手拖7块词卡拼通原卷留空题，扣齐 is + cooking 双齿轮",
          dragBadge: "👆 按住英文词卡拖进上方轨道排句 · 拖词形齿轮入槽",
          paperSource: "2026-12-13 卷 · 四上《英语读写卷(56/75分)》第2页 VI-5连词成句(原卷留空!) & V-1(2)/V-2/V-3（TB-E-13/15）",
          habitId: "eh2",
          origMistake: "读写卷 VI-5 连词成句留空未写；V-1(2) 只写 cooking 漏了 is；invite 未转名词；helpful 改回 help",
          /* v41-eetiles-subspecs */
          penRitual: "连词成句先划掉已用词卡防漏；看到 Look!/now 必须画双格填 am/is/are + doing 两颗齿轮",
          subSpecs: [
            {
              shortTag: "① 12-13读写卷 VI-5(原卷留空!)",
              paperSource: "2026-12-13 卷 · 四上《英语读写卷(56/75分)》第2页 VI-5 连词成句（原卷整题留空！TB-E-15）",
              origMistake: "⬜ 原卷留空：看到 7 块词组不知从哪下手，原卷横线整题空白未写，直接白丢整道句子分！",
              realStem: "【原卷VI-5】tradition / it's / clean / to / a / the house / before the Spring Festival (.)",
              penRitual: "先抓句首骨架 It's a tradition + to do 动作（to clean the house）+ 时间放句尾"
            },
            {
              shortTag: "② 12-13读写卷 V-1(2) 漏写 is",
              paperSource: "2026-12-13 卷 · 四上《英语读写卷(56/75分)》第五大题 V-1(2) 适当形式填空（TB-E-13）",
              origMistake: "原卷看到 Look!...now 知道加 ing，但横线上只写了单腿 cooking，漏掉了前面的 be 动词 is！",
              realStem: "【原卷V-1(2)】Look! Mum ________ (cook) nice food in the kitchen now.",
              penRitual: "现在进行时是两颗咬合齿轮：be (am/is/are) + V-ing，少写 is 句子就散架"
            },
            {
              shortTag: "③ 12-13读写卷 V-2/V-3 词性转换",
              paperSource: "2026-12-13 卷 · 四上《英语读写卷(56/75分)》第五大题 V-2 & V-3 适当形式填空（TB-E-13）",
              origMistake: "原卷 V-2 在形容词性物主代词 your 后照抄动词 invite；V-3 在 be 后把写对方向的词又改回动词原形 help",
              realStem: "【原卷V-2/V-3】② Thank you for your ________ (invite). ③ Robots could be ________ (help) to people.",
              penRitual: "your/my 后面跟名词 invitation（去e加ation）；be 动词后表性质跟形容词 helpful"
            }
          ],
          realStem: "【原题合集】① 连词成句：tradition / it's / clean / to / a / the house / before the Spring Festival (.) ② Look! Mum ___ (cook) now. ③ your ___ (invite) ④ could be ___ (help).",
          clipId: "ev4_e_tiles",
          storySentences: [
            { start: 0, end: 14.5, html: "① 按顺序点或拖动 7 块英文磁贴排进句子轨道：先放句架 <span class=\"c-pill indigo\">It's a tradition</span>，再接 <span class=\"c-pill pine\">to clean the house</span>，最后放时间 <span class=\"c-pill vermilion\">before the Spring Festival.</span>！" },
            { start: 14.5, end: 25.0, html: "② 把下方词形磁贴拖进真原题：见 Look!/now 必扣齐 <span class=\"c-pill pine\">is cooking</span>；your 后填名词 <span class=\"c-pill indigo\">invitation</span>；be 后填形容词 <span class=\"c-pill vermilion\">helpful</span>！" }
          ],
          mm: { subject: "english", nodeId: "ee-trad", label: "英语 → 12-13读写卷真题 → 连词成句与词形" },
          noteLine: "It's a tradition to+原形；见Look/now写is+ing"
        },
        {
          id: "ee-lab-check",
          tabLabel: "🖐️ 动手台B：找回“第一反应改错”的3道真题 & 圈 only 放大镜",
          headline: "相信有依据的第一反应，阅读判断先把 only 圈红",
          dragBadge: "👆 把防改错锁扣拖回原题 · 拖动红框圈出阅读陷阱词 only",
          paperSource: "2026-12-13 卷 · 四上《英语读写卷(56/75分)》IV-3单选、IV-7介词、V-6(2)词形(两处改错!) & VIII阅读(二)#5（TB-E-11~16）",
          habitId: "eh2",
          origMistake: "把写对的 Are there 和 singing 划掉改错；不敢选两个 by；Buddy Benches 漏圈 only 误判 T",
          /* v41-eecheck-subspecs */
          penRitual: "第一反应有语法依据时扣上【笃定锁】绝不乱擦改！阅读判断先把 only / all / never 圈出来再判 T/F",
          subSpecs: [
            {
              shortTag: "① 12-13读写卷 IV-3(B改错成A!)",
              paperSource: "2026-12-13 卷 · 四上《英语读写卷(56/75分)》第四大题 IV-3 单选题（写对又擦改错！TB-E-11）",
              origMistake: "✏️ 写对擦改错：原卷第一反应选对了 B（Are there... there are），检查时心里发虚擦掉改成了单数 A（Is there）！",
              realStem: "【原卷IV-3】— ________ there any cookies in the box? — Yes, ________.",
              penRitual: "圈出复数名词 cookies(-s) → 直接锁定复数 Are there / there are，绝不擦改！"
            },
            {
              shortTag: "② 12-13读写卷 V-6(2)(划掉ing!)",
              paperSource: "2026-12-13 卷 · 四上《英语读写卷(56/75分)》第五大题 V-6(2) 词形填空（写对又划掉！TB-E-14）",
              origMistake: "✏️ 写对擦改错：原卷已经写对了 singing，交卷前又拿笔把末尾的 ing 划掉改回原形 sing 扣分！",
              realStem: "【原卷V-6(2)】Kitty is good at ________ (sing) English songs.",
              penRitual: "圈出空前介词 at → be good at doing 牢记固定 singing，无反证禁止动橡皮！"
            },
            {
              shortTag: "③ 12-13读写卷 IV-7双by & 阅读#5 only",
              paperSource: "2026-12-13 卷 · 四上《英语读写卷(56/75分)》IV-7 介词单选 & VIII阅读(二) Buddy Benches #5（TB-E-12/16）",
              origMistake: "IV-7 不敢选两个一样的 by 误选 C；VIII阅读#5 漏圈句中绝对词 only，把 False 误判成 True！",
              realStem: "【原卷IV-7 & VIII#5】① We can ride ___ bike ___ the town. ② Buddy Benches: Children only sit and wait on the bench. (T/F)",
              penRitual: "by bike（交通工具）+ by the town（在旁边）可同句出现；阅读见 only 先画红圈回原文核对"
            }
          ],
          realStem: "【原题合集】① ___ there any cookies? Yes, ___. ② Kitty is good at ___ (sing). ③ We can ride ___ bike ___ the town. ④ Buddy Benches: Children <b>only</b> sit and wait on the bench. (T/F)",
          clipId: "ev4_e_check",
          storySentences: [
            { start: 0, end: 17.5, html: "① 把三把绿锁拖进原题：cookies 带 s 固定 <span class=\"c-pill pine\">Are there / there are</span>；介词 at 后固定 <span class=\"c-pill indigo\">singing</span>；骑车 by bike + 在镇旁 by the town 同句完全能用 <span class=\"c-pill vermilion\">两个 by</span>！" },
            { start: 17.5, end: 25.0, html: "② 点亮或把红圈拖到阅读题的限定词 <span class=\"c-pill vermilion\">only</span> 上：回原文一对 does not only stay，当场锁定 False！" }
          ],
          mm: { subject: "english", nodeId: "ee-trust1", label: "英语 → 12-13读写卷真题 → 规则自信与圈only" },
          noteLine: "cookies复数锁Are there；同句可用两by；阅读必圈only"
        }
      ],
      questions: [
        {
          id: "tb-e-13",
          paperSource: "2026-12-13 卷 · 四上《英语读写卷(56/75分)》第五大题 V-1(2)、V-2 & V-3 词形填空（TB-E-13）",
          habitId: "eh1",
          origMistake: "原卷 V-1(2) 漏了 is 只写 cooking；V-2 照抄动词 invite；V-3 把 helpful 改回 help",
          type: "mcq",
          stem: "【原题】【V-1(2)】Look! Mum ____ (cook) nice food in the kitchen now.【V-2】Thank you for your ____ (invite).【V-3】The robot could be very ____ (help).",
          options: [
            "A. cooking ； invite ； help（原卷三处错法）",
            "B. is cooking ； invitation ； helpful",
            "C. cooks ； invitation ； helpful",
            "D. is cooking ； inviting ； help"
          ],
          answer: 1,
          hint: "看到 Look! 和 now 必须配齐“be动词 + ing”两样零件；your（你的）后面接名词；be very 后面接形容词！",
          steps: [
            "【V-1(2)】Look! + now → 现在进行时（Mum单数）：is cooking（be与ing缺一不可）",
            "【V-2】物主代词 your 后接名词“邀请卡”：invite 去 e 加 -ation → invitation",
            "【V-3】could be very 后接形容词“有帮助的”：help + ful → helpful"
          ],
          transferCheck: "⚡ 10秒自检口诀：写进行时默念“左有 am/is/are，右有 -ing，少一个就漏气”！",
          mm: { subject: "english", nodeId: "ee-forms", label: "英语 → 12-13读写卷 → TB-E-13" },
          noteLine: "见Look/now写is+ing；your+invitation；be+helpful"
        },
        {
          id: "tb-e-11-14",
          paperSource: "2026-12-13 卷 · 四上《英语读写卷(56/75分)》IV-3单选 & V-6(2)、V-7词形（第一反应写对却改错! · TB-E-11/14）",
          habitId: "eh2",
          origMistake: "原卷 IV-3 原写 B 改错成 A；V-6(2) 原写 singing 又划掉 ing；V-7 写成 to saies",
          type: "mcq",
          stem: "【原题】【IV-3】— ____ there any cookies in the box? — Yes, ____.【V-6(2)】Kitty is good at ____ (sing).【V-7】People usually go to visit relatives ____ (say) \"Happy New Year\".",
          options: [
            "A. Is; there is ； sing ； to saies（原卷改错后的写法）",
            "B. Are; there are ； singing ； to say",
            "C. Are; they are ； singing ； saying",
            "D. Do; there are ； singing ； to says"
          ],
          answer: 1,
          hint: "cookies 词尾有 s 是复数！be good at 的 at 是介词；去拜访亲戚“为了说新年好”用 to + 动词原形！",
          steps: [
            "【IV-3】cookies 是复数 → Are there...? Yes, there are.（相信符合语法规则的第一反应！）",
            "【V-6(2)】介词 at 后面动词必加 -ing → singing",
            "【V-7】表目的用不定式 to + 动词原形 → to say（顺记：say 的三单也是直接加 s 写 says）"
          ],
          transferCheck: "⚡ 10秒考场定心丸：只要找到了明确证据（比如圈出了 cookies 的 s、圈出了介词 at），检查时绝不凭感觉乱改第一反应！",
          mm: { subject: "english", nodeId: "ee-trust1", label: "英语 → 12-13读写卷 → TB-E-11/14" },
          noteLine: "cookies复数锁Are there；at+singing；to后跟原形say"
        },
        {
          id: "tb-e-02-12",
          paperSource: "2026-12-07《英语U6U7评价卷》三、单选#4 & 2026-12-13《英语读写卷》IV-7 介词单选（TB-E-02/12）",
          habitId: "eh2",
          origMistake: "读写卷 IV-7 看到两个空不敢选两个一样的 by 而误选 C",
          type: "mcq",
          stem: "【原题】【问①·U6U7三-4】People in Venice go around ____ boat.【问②·读写卷IV-7】We can ride ____ bike ____ the quiet town.",
          options: [
            "A. on ； by ... at（不敢选两个相同介词）",
            "B. by ； by ... by",
            "C. in ； on ... near",
            "D. by ； on ... by"
          ],
          answer: 1,
          hint: "单数无 a/the 的交通工具前用 by（by boat / by bike）；“在安静的小镇旁边”也是哪个词？",
          steps: [
            "【问①】boat 前面没有冠词 a/the → go around by boat",
            "【问②】空1“骑自行车” = by bike；空2“在小镇旁/沿小镇” = by the quiet town（同句完全能用两个不同意思的 by！）"
          ],
          transferCheck: "⚡ 10秒对比：go to school by bus（无冠词用 by） vs go to school on a bus（有 a 用 on/in）！",
          mm: { subject: "english", nodeId: "ee-by2", label: "英语 → U6U7与读写卷 → TB-E-02/12" },
          noteLine: "无冠词交通工具用by；by the town=在镇旁"
        },
        {
          id: "tb-e-15",
          paperSource: "2026-12-13 卷 · 四上《英语读写卷(56/75分)》第六大题 VI-3划线提问 & VI-5连词成句(原卷留空! · TB-E-15)",
          habitId: "eh1",
          origMistake: "VI-3 把被提问的动词 cooking 又抄回问句；VI-5 连词成句整题留空",
          type: "mcq",
          stem: "【原题】【问①·VI-3对划线动作提问】Mum is <u>cooking nice food</u> in the kitchen. → ____ is Mum ____ in the kitchen?【问②·VI-5连词成句】tradition / it's / clean / to / a / the house / before the Spring Festival (.)",
          options: [
            "A. What, cooking ； It's a tradition clean the house before the Spring Festival.",
            "B. What, doing ； It's a tradition to clean the house before the Spring Festival.",
            "C. Who, doing ； Before the Spring Festival it's to clean a tradition the house.",
            "D. What, do ； It's a tradition to cleaning the house before the Spring Festival."
          ],
          answer: 1,
          hint: "划线部分包含正在做的动作“做美食”，问“妈妈正在做什么”必须拿哪个万能词代替 cooking nice food？",
          steps: [
            "【问①】对正在做的整件事（含动词）提问：用 What ... doing?（绝不能把 cooking 抄回去）",
            "【问②】固定句架：It's a tradition to + 动词原形（clean the house）+ 时间（before the Spring Festival）."
          ],
          transferCheck: "⚡ 10秒区分：如果只对名词 <u>nice food</u> 划线（没划 cooking），才写 What is Mum cooking? 划了动作就用 doing！",
          mm: { subject: "english", nodeId: "ee-trad", label: "英语 → 12-13读写卷 → TB-E-15" },
          noteLine: "划整件动作用What…doing；It's a tradition to+原形"
        },
        {
          id: "tb-e-01-05",
          paperSource: "2026-12-07 卷 · 四上《英语U6U7评价卷》一、辨音#6 & 四、阅读填表 Beijing/Sanya 三空（TB-E-01/03/04/05）",
          habitId: "eh1",
          origMistake: "juice/fruit 误判不同音 D；阅读把 see 抄成 sea、photos 多加 e 成 photoes、and 后照抄名词海",
          type: "mcq",
          stem: "【原题】【问①·辨音#6】j<u>ui</u>ce 与 fr<u>ui</u>t 划线发音相同(S)还是不同(D)？【问②·阅读填表】climb the Great Wall and ____ red leaves；take ____；swim in the sea and ____ on the beach.",
          options: [
            "A. D ； sea ； photoes ； clear blue sea（原卷四处错法）",
            "B. S ； see ； photos ； make sandcastles",
            "C. S ； see ； photoes ； make sandcastles",
            "D. D ； see ； photos ； make sandcastles"
          ],
          answer: 1,
          hint: "juice 和 fruit 里的 ui 都读长音 /uː/；看红叶是动词 see，照片 photo 词尾直接加 s，and 前后必须都是动作！",
          steps: [
            "【问①】juice 与 fruit 划线 ui 都发 /uː/ → 填 S（注意 biscuit 才是短音不同）",
            "【问②】看见红叶用动词 see（sea是大海）；无生命 o 结尾 photo/piano/zoo 直接加 s → photos",
            "swim in the sea and ____：连词 and 连接两个并列动作 → make sandcastles"
          ],
          transferCheck: "⚡ 10秒拼写对比：无生命 photos / pianos / zoos 直接加 s；有生命英雄土豆西红柿 potatoes / tomatoes 才加 es！",
          mm: { subject: "english", nodeId: "ee-read", label: "英语 → U6U7评价卷 → TB-E-01~05" },
          noteLine: "juice/fruit同音S；take photos无e；and连并列动作"
        },
        {
          id: "tb-e-16-20",
          paperSource: "2026-12-13《英语读写卷》VIII阅读(二)Buddy Benches判断#5 & 12-20《一课一练》Unit 9 P76/P78（TB-E-16/20）",
          habitId: "eh1",
          origMistake: "阅读漏圈 only 把 False 判成 True；连写三单后半句松手写 She go，time to 后直接写名词 bed",
          type: "mcq",
          stem: "【原题】【问①·Buddy Benches判断#5】原文：“A child does not only stay on the bench. He or she can also invite others to play.” 判断：Children <b>only</b> sit and wait on the Buddy Bench. (T / F)【问②·U9 P76/78】It's time to ____. She ____ breakfast and ____ to school.",
          options: [
            "A. T ； bed ； has ... go（原卷漏圈only+后半句松手）",
            "B. F ； go to bed ； has ... goes",
            "C. F ； bed ； has ... goes",
            "D. T ； go to bed ； have ... goes"
          ],
          answer: 1,
          hint: "先把判断句里的 only 圈红回原文比对！time to 后跟动作（time for 后才跟名词 bed）；She 管着 and 前后两个动作！",
          steps: [
            "【问①】圈限定词 only：原文写 does not only stay（不仅坐在那儿）→ 判 F",
            "【问②】It's time to + 动作原形（go to bed）｜It's time for + 名词（bed）",
            "主语 She 是三单，后半句不松手：She has breakfast and goes to school."
          ],
          transferCheck: "⚡ 10秒衔接今日英语P81：做阅读判断先圈 only / doesn't / not；做阅读问答必抄主谓写完整句并查大写句号！",
          mm: { subject: "english", nodeId: "ee-read", label: "英语 → 读写卷与一课一练 → TB-E-16/20" },
          noteLine: "阅读必圈only/not；time to+动作；三单后半句不松手"
        }
      ],
      paperTasks: [
        { id: "ep-e1", book: "《一课一练·四上英语》第 81–82 页（上午英语落笔）", task: "先顺手补上 P76 空着的 14:00 → two o'clock，再往后新做 P81–82 共 5 道题（阅读简答必写完整主谓句）。" },
        { id: "ep-e2", book: "错词本 1 分钟默写清零", task: "动笔默写 is cooking、invitation、helpful、take photos、It's a tradition to clean the house. 五项。" }
      ],
      oralPrompt: "🎤 1分钟合书讲给爸妈听：Grandma is making dumplings 对划线部分 making dumplings 提问，为什么问句里写 doing 不写 making？"
    }
  ]
};
