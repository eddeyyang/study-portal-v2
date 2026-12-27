/* 哥哥（五年级上）· 12月27日周日上午 100%真原题 + 声文同步 + 手动拖拽乐趣复习库（零假题 · 零今日已讲题炒冷饭） */
window.SPRINT_DATA = window.SPRINT_DATA || {};
window.SPRINT_DATA.kenton = {
  who: "kenton",
  label: "哥哥 · 五年级上",
  habitNails: [
    { id: "kh1", tag: "钉子① 半截停笔/漏枚举", ritual: "看见求“空白/所有因数” → 题尾先画空心框 □，算完最后一步减法或列全配对再打勾" },
    { id: "kh2", tag: "钉子② 助动词/介词后错形", ritual: "看见句首 Did/didn't 或介词 of/at/in → 笔尖先圈信号词，后面动词强制回原形或加 -ing" },
    { id: "kh3", tag: "钉子③ 边界字看滑眼", ritual: "看见“只含有/只有一组/不会超过” → 竖划斜线圈死限定词，答完指着核对一遍" }
  ],
  subjects: [
    {
      id: "math",
      navTitle: "① 数学真题",
      labs: [
        {
          id: "km-lab-geo",
          tabLabel: "🖐️ 动手台A：小卷子20/22 几何三道真原题",
          headline: "亲手拖顶点抓3个等积三角形，掀开阴影看空白",
          dragBadge: "👆 直接按住图上红球、阴影板或句中虚线数字拖动",
          paperSource: "2026-11-25 数学《小卷子(20)》二-4、三-1 & 2026-12-03《小卷子(22)》三-3（TA-M-03/04/06）",
          origMistake: "原卷错写：二-4括号只填“2”个漏1个；三-1算完阴影130mm²直接写答忘拿400减；小卷子22三-3误选A(3倍)",
          habitId: "kh1",
          penRitual: "看见求“空白/共有几个” → 题尾画 □，分同底+等底点清、拿总面积减完阴影再落笔",
          subSpecs: [
            {
              paperSource: "2026-11-25 卷 · 五上数学《小卷子(20)·三角形的高与面积》二、填空题 第(4)题（TA-M-03）",
              origMistake: "原卷括号里只填了“2”（漏数了同高且 AE=EB 的第 3 个等积三角形，被判错扣分）",
              realStem: "【原卷第(4)题】如右图，E 是梯形 ABCD 下底 AB 的中点（AE = EB），与阴影三角形 △CEB 面积相等的三角形有（  ）个。",
              penRitual: "分两批数：①同底EB移顶点找1个 + ②等底AE移顶点找2个 = 3个"
            },
            {
              paperSource: "2026-11-25 卷 · 五上数学《小卷子(20)·三角形的高与面积》三、简答题 第(1)题（TA-M-04）",
              origMistake: "原卷列式 13×20÷2 = 130(mm²) 算出阴影三角形后直接写答交卷，忘了用正方形 20×20=400 去减！",
              realStem: "【原卷三-1题】如右图，正方形 ABCD 的边长是 20 mm，EF = 13 mm，求<b>空白部分</b>的面积。",
              penRitual: "读题先圈“空白部分”并画 □：总面积 400 − 阴影 130 = 270 mm²"
            },
            {
              paperSource: "2026-12-03 卷 · 五上数学《小卷子(22)·平行四边形与三角形面积综合》三、选择题 第(3)题（TA-M-06）",
              origMistake: "原卷括号里误选了 A（3倍），受一维直觉误导忘了底×3 且 高×3 要乘两次（正解选 C：9倍）",
              realStem: "【原卷三-3题】一个三角形的底和高都扩大到原来的 3 倍，它的面积扩大到原来的（  ）倍。 A.3  B.6  C.9",
              penRitual: "面积=底×高÷2：底×3、高×3 各乘一次，必写 3×3=9 倍"
            }
          ],
          realStem: "【原题合集】① E是梯形ABCD下底AB中点，与阴影△CEB面积相等的三角形有几个？ ② 正方形ABCD边长20mm，EF=13mm，求<b>空白部分</b>面积。 ③ 三角形底和高都扩大到原来的3倍，面积扩大到几倍？",
          clipId: "kv4_m_geo",
          storySentences: [
            { start: 0, end: 13.5, html: "① 按住左图红球沿平行边拖动：因 E 是中点（AE=EB）且高相等，你能亲手吸住 <span class=\"c-pill pine\">△DCE、△ACE、△DEB 共 3 个</span> 等积三角形！" },
            { start: 13.5, end: 26.0, html: "② 按住中图橙色 <span class=\"c-pill vermilion\">阴影 130 mm²</span> 往右拖开，底下露出的才是正方形 400 − 130 = <span class=\"c-pill pine\">空白 270 mm²</span>！" },
            { start: 26.0, end: 36.0, html: "③ 左右拖句中倍数：底和高同时扩大 <span class=\"tangle-num\" data-tangle=\"kmScale\" data-min=\"1\" data-max=\"4\" data-step=\"1\">3</span> 倍，铺满的小格就是 <b id=\"kmScaleReadout\">3 × 3 = 9</b> 倍！" }
          ],
          mm: { subject: "math", nodeId: "kh-m-eq3", label: "数学 → U5 多边形面积 → 等积与求空白" },
          noteLine: "等积按同底+等底找3个；求空白=总面积−阴影"
        },
        {
          id: "km-lab-dec",
          tabLabel: "🖐️ 动手台B：周练12 小数余数铅锤线 & 素因数安检",
          headline: "拖动红激光线直落余数小数点，带“只”字拦住外人 5",
          dragBadge: "👆 按住红色小数点铅锤线左右拖 · 把乘数磁贴拖进安检框",
          paperSource: "2026-12-13 数学《周练卷(12)》填空第(1)题 & 2026-12-20《素因数重数专项单》（TA-M-14/30）",
          origMistake: "周练12原卷括号误填 0.04（跟除数一起移错了位）；12-20专项易漏第2个3算成96或带“只”字混入5算成90",
          habitId: "kh3",
          penRitual: "竖式求余从原被除数小数点画垂直虚线直落；见“只含有”立刻圈死“只”字禁掺5",
          subSpecs: [
            {
              paperSource: "2026-12-13 卷 · 五上数学《周练卷(12)》第一部分 填空题 第(1)题（TA-M-14）",
              origMistake: "原卷括号里误填了 0.04（把余数小数点对齐了扩大10倍后的 4.6，漏对齐原被除数 0.46 的千分位）",
              realStem: "【原卷填空(1)】0.46 ÷ 0.6，当商是 0.76 时，余数是（    ）。",
              penRitual: "商看移位后，余数从原被除数 0.46 原小数点笔直落下 → 0.004"
            },
            {
              paperSource: "2026-12-20 卷 · 五上数学《因数与倍数·素因数重数巩固单》第2题（TA-M-30）",
              origMistake: "曾漏看第二个 3 按 6 的倍数误算成 96（96仅1个3）；带“只”字时易把 18×5=90（混入外人素数5）误当答案",
              realStem: "【专项原题】对比：① 含有素因数 2、3、3 的最大两位数是（  ）；② <b>只含有</b>素因数 2、3 且至少两个 3 的最大两位数是（  ）。",
              penRitual: "先圈有没有“只”字！底座 2×3×3=18：无“只”乘5得90，有“只”禁掺5退乘4得72"
            }
          ],
          realStem: "【原题合集】① 0.46 ÷ 0.6，商 0.76 时，余数是（  ）。 ② “含有素因数 2、3、3”与“<b>只</b>含有素因数 2、3 且至少两个 3”的最大两位数分别是多少？",
          clipId: "kv4_m_dec",
          storySentences: [
            { start: 0, end: 20.5, html: "① 按住竖式上的 <span class=\"c-pill vermilion\">红色铅锤激光线</span> 对准原被除数 0.46 的小数点笔直落下：余数 4 在千分位，得 <span class=\"c-pill pine\">0.004</span>（拖句中商试算：0.76×0.6+0.004=0.46）！" },
            { start: 20.5, end: 36.0, html: "② 把下方乘数磁贴拖进右侧 <span class=\"c-pill indigo\">底座 2×3×3=18</span> 安检门：有“只”字时 ×5（混入外人5）当场报警弹回，拖入 ×4 得 <span class=\"c-pill pine\">72</span> 稳稳通关！" }
          ],
          mm: { subject: "math", nodeId: "km-zero", label: "数学 → U1 & U6 → 余数原位与只含素因数" },
          noteLine: "小数余数直落原位(0.004)；有“只”字禁掺5(→72)"
        }
      ],
      questions: [
        {
          id: "ta-m-03",
          paperSource: "2026-11-25 卷 · 五上数学《小卷子(20)·三角形的高与面积》二、填空题 第(4)题（TA-M-03）",
          origMistake: "原卷括号只填了“2”（漏数了第 3 个等积三角形，被判错）",
          habitId: "kh1",
          figureId: "fig-trapezoid-eq3",
          type: "input",
          stem: "【原题】如右图，E 是梯形 ABCD 下底 AB 的中点（AE = EB），图中与阴影三角形 △CEB 面积相等的三角形一共有（  ）个。",
          placeholder: "输入个数（纯数字）",
          accepted: ["3"],
          hint: "分两批找：① 以 EB 为同底、顶点在 DC 上有谁？② 以等长 AE 为底、顶点在 DC 上有谁？",
          steps: [
            "① 同底等高（底都是 EB，高是梯形高）：△DEB（1个）",
            "② 等底同高（底 AE = EB，顶点在平行线 DC 上）：△ACE、△DCE（2个）",
            "合计：1 + 2 = 3（个）"
          ],
          transferCheck: "⚡ 10秒防背答案快检：如果连同阴影 △CEB 自己也算在内，这组等面积三角形一共是 3 + 1 = 4 个；题目问“与它相等的”填 3 个！",
          mm: { subject: "math", nodeId: "kh-m-eq3", label: "数学 → U5 多边形面积 → TA-M-03" },
          noteLine: "梯形中点找等积：同底1个+等底2个=3个"
        },
        {
          id: "ta-m-04",
          paperSource: "2026-11-25 卷 · 五上数学《小卷子(20)·三角形的高与面积》三、简答题 第(1)题（TA-M-04）",
          origMistake: "原卷列式 13×20÷2=130(mm²) 算出阴影后直接作答，忘了拿正方形 20×20=400 去减",
          habitId: "kh1",
          figureId: "fig-square-blank",
          type: "input",
          stem: "【原题】如右图，正方形 ABCD 的边长是 20 mm，EF = 13 mm，求<b>空白部分</b>的面积是多少平方毫米？（只填数字）",
          placeholder: "输入空白面积数字",
          accepted: ["270"],
          hint: "先圈题干“空白部分”！正方形总面积 20×20 减去阴影三角形 13×20÷2。",
          steps: [
            "正方形总面积：20 × 20 = 400（mm²）",
            "阴影三角形面积：13 × 20 ÷ 2 = 130（mm²）",
            "空白部分面积：400 − 130 = 270（mm²）"
          ],
          transferCheck: "⚡ 10秒同坑变式：若长方形长 18 cm、宽 10 cm，剪去底 12 cm、高 10 cm 的阴影三角形，空白面积 = 180 − 60 = 120 cm²。",
          mm: { subject: "math", nodeId: "kh-m-blank", label: "数学 → U5 多边形面积 → TA-M-04" },
          noteLine: "求空白先圈“空白”：总面积 400 − 阴影 130 = 270"
        },
        {
          id: "ta-m-02-06",
          paperSource: "2026-11-25《小卷子(20)》二、填空(2) & 2026-12-03《小卷子(22)》三、选择(3)（TA-M-02/06）",
          origMistake: "小卷子20二-2误把底×高多乘2算成 50.4÷8.4=6(dm)；小卷子22三-3误选 A（3倍）",
          habitId: "kh1",
          type: "mcq",
          stem: "【原题】【问①·小卷子20】面积相等的两个三角形，一个底 4.2 dm、高 6 dm，另一个底 8.4 dm，高是多少？【问②·小卷子22】三角形底和高都扩大到原来的 3 倍，面积扩大到原来的几倍？",
          options: [
            "A. 6 dm ； 3 倍（原卷两次踩坑写法）",
            "B. 3 dm ； 9 倍",
            "C. 3 dm ； 6 倍",
            "D. 6 dm ； 9 倍"
          ],
          answer: 1,
          hint: "两三角形等面积：底1×高1÷2 = 底2×高2÷2，两边的 ÷2 直接抵消！底×3 且 高×3 一共乘了几？",
          steps: [
            "【问①】两边 ÷2 抵消：4.2 × 6 ÷ 8.4 = 25.2 ÷ 8.4 = 3（dm）",
            "【问②】底×3、高×3 → 面积扩大 3 × 3 = 9（倍）"
          ],
          transferCheck: "⚡ 10秒同坑变式：若平行四边形底扩大 4 倍、高缩小到原来的一半（÷2），面积变为原来的 4 ÷ 2 = 2 倍！",
          mm: { subject: "math", nodeId: "kh-m-backhw", label: "数学 → U5 多边形面积 → TA-M-02/06" },
          noteLine: "两三角形等积求高不×2；底高同×3面积×9"
        },
        {
          id: "ta-m-13-14",
          paperSource: "2026-12-13 卷 · 五上数学《周练卷(12)》填空第(1)题 & 文字题第2题（TA-M-14/13）",
          origMistake: "填空(1)原卷填了 0.04；文字第2题列式对但末步把 22.8÷0.4 错算成 5.7（漏同扩10倍）",
          habitId: "kh3",
          type: "mcq",
          stem: "【原题】【问①·周练12填空1】0.46 ÷ 0.6，商是 0.76 时，余数是（  ）。【问②·周练12文字2】计算 (5.7 × 4) ÷ (1 − 0.6) 的得数是（  ）。",
          options: [
            "A. 0.04 ； 5.7（原卷错法）",
            "B. 0.004 ； 5.7",
            "C. 0.004 ； 57",
            "D. 0.4 ； 57"
          ],
          answer: 2,
          hint: "用 0.46 − 0.6×0.76 = 0.46 − 0.456 验余数；22.8 ÷ 0.4 同乘 10 变成几除以 4？",
          steps: [
            "【问①】余数对齐原被除数千分位：0.46 − 0.456 = 0.004",
            "【问②】22.8 ÷ 0.4 = 228 ÷ 4 = 57"
          ],
          transferCheck: "⚡ 10秒同坑变式：0.53 ÷ 0.7 当商是 0.75 时，0.7×0.75=0.525，余数是 0.005（千分位）！",
          mm: { subject: "math", nodeId: "km-zero", label: "数学 → U1 小数除法 → TA-M-13/14" },
          noteLine: "小数余数直落原题位(0.004)；除0.4同扩10倍"
        },
        {
          id: "ta-m-09-16",
          paperSource: "2026-12-07批《周练卷(8)》第二部分概念第8题(老师漏批!) & 2026-12-13《周练卷(12)》应用第(2)题（TA-M-09/16）",
          origMistake: "周练8概念8原卷填“至少有一组互相平行”（漏“只有”和“对边”，老师漏批未画叉！）；周练12应用(2)梯形面积漏写÷2大了一倍",
          habitId: "kh3",
          type: "mcq",
          stem: "【原题】【问①·周练8概念8】（        ）的四边形叫做梯形。【问②·周练12应用2】梯形茶园上底 24 米，下底比上底长 6 米，高 18 米，每棵茶树占地 0.5 平方米，共可种几棵茶树？",
          options: [
            "A. 至少有一组对边平行 ； 1944 棵（漏 ÷2）",
            "B. 只有一组对边平行 ； 972 棵",
            "C. 只有一组边平行 ； 972 棵",
            "D. 两组对边分别平行 ； 486 棵"
          ],
          answer: 1,
          hint: "“至少有一组”会把平行四边形也混进来！下底是 24+6=30 米，梯形面积别忘 ÷2 再 ÷0.5。",
          steps: [
            "【问①】严格定义：只有一组对边平行的四边形叫做梯形",
            "【问②】梯形面积：(24 + 30) × 18 ÷ 2 = 486（m²）",
            "茶树棵数：486 ÷ 0.5 = 972（棵）"
          ],
          transferCheck: "⚡ 10秒自检：除以 0.5 等于乘 2（每平方米种 2 棵），486 × 2 = 972 棵！",
          mm: { subject: "math", nodeId: "kh-m-trap", label: "数学 → U5 多边形面积 → TA-M-09/16" },
          noteLine: "梯形定义“只有一组对边平行”；面积必÷2"
        },
        {
          id: "ta-m-23-30",
          paperSource: "2026-12-14 练习册《一课一练·五上数学》P77 第3(2)题 & 2026-12-20《素因数巩固单》（TA-M-23/30）",
          origMistake: "一课一练P77第3(2)题横线只填了“12”（题干未写最大，漏列 3、6）；素因数带“只”字易误把 90 算入",
          habitId: "kh1",
          type: "mcq",
          stem: "【原题】【问①·一课一练P77第3(2)题】既是 12 的因数，又是 3 的倍数的数有（        ）。【问②】<b>只含有</b>素因数 2、3，且至少有两个 3 的最大两位数是（  ）。",
          options: [
            "A. 12 ； 90（漏枚举 + 掺入外人素数 5）",
            "B. 3、6、12 ； 72",
            "C. 3、6、9、12 ； 72（9不是12的因数）",
            "D. 3、6、12 ； 96（96只有1个素因数3）"
          ],
          answer: 1,
          hint: "第一问没写“最大”，先把 12 的 6 个因数全列出来筛；第二问底座 2×3×3=18，乘几不掺进 5？",
          steps: [
            "【问①】12 的因数：1、2、3、4、6、12 → 其中 3 的倍数有：3、6、12",
            "【问②】保底底座 2×3×3 = 18；18×5=90 掺了 5 出局，退一格 18×4 = 72"
          ],
          transferCheck: "⚡ 10秒对比：若删掉“只”字问“含有素因数 2、3、3 的最大两位数”，才可以带外人 5 填 90！",
          mm: { subject: "math", nodeId: "kx-div-prime", label: "数学 → U6 数的整除 → TA-M-23/30" },
          noteLine: "未写最大必全列(3,6,12)；有“只”字禁掺5(→72)"
        }
      ],
      paperTasks: [
        { id: "kp-m1", book: "《一课一练·五上数学》P77–78 & 《小卷子(20)》原卷遮答重做", task: "遮住旧答案动笔重算 P77 第 3(2)、4(3) 题与《小卷子(20)》正方形求空白，并在白纸上用直尺画 1 道钝角三角形两条短边的外部虚线高（TA-M-01）。" },
        { id: "kp-m2", book: "草稿纸竖式 2 分钟过手（TA-M-14 & TA-M-20）", task: "列竖式算 0.46 ÷ 0.6 标出余数 0.004；再算 220 − 72.45 = 147.55 并倒加验算。" }
      ],
      oralPrompt: "🎤 1分钟合书讲给爸妈听：为什么梯形 ABCD 下底中点 E 能找出 3 个和 △CEB 面积相等的三角形？"
    },
    {
      id: "chinese",
      navTitle: "② 语文真题",
      labs: [
        {
          id: "kc-lab-tang",
          tabLabel: "🖐️ 动手台A：学校《复习索引》Day 2 唐诗与偏旁磁贴",
          headline: "跟读三首唐诗点翻注释，亲手把易错字磁贴拖进空位",
          dragBadge: "👆 点诗中红字翻注释 · 按住下方字块磁贴拖进虚线槽",
          paperSource: "2026-12 学校下发《五上语文期末复习索引》第四板块(古诗词前3首) + 第二板块(第1-2行前10词) + 课本P121",
          habitId: "kh3",
          origMistake: "高频扣分字：口喧/三点浣、无点乌、酉旁酥、恭底两点、足躁、弓弛",
          /* v41-tang-subspecs */
          penRitual: "默写古诗先盯易混偏旁（口喧/氵浣/无点乌/酉酥/恭底两点），连单字注释一起过",
          subSpecs: [
            {
              shortTag: "① 索引四·《山居秋暝》",
              paperSource: "2026-12 学校下发《五上语文期末复习索引》第四板块第1首 ·《山居秋暝》（含课下注释）",
              origMistake: "高频扣分点：“竹喧”易漏口字旁、“浣女”易漏三点水，且常漏背“暝（日落时分）、歇（消散）、王孙”单字注释",
              realStem: "【复习索引原项①】背默王维《山居秋暝》全文，并掌握“空山、暝、竹喧、浣女、随意、歇、王孙”课下注释。",
              penRitual: "默完手指点查“喧（口）”“浣（氵）”两处偏旁"
            },
            {
              shortTag: "② 索引四·《枫桥》《早春》",
              paperSource: "2026-12 学校下发《五上语文期末复习索引》第四板块第2–3首 ·《枫桥夜泊》《早春呈水部张十八员外》",
              origMistake: "高频扣分点：“月落乌啼”易多写一点成鸟、“江枫渔火”渔字漏三点水、“草色遥看近却无/润如酥”酥字漏酉旁",
              realStem: "【复习索引原项②】背默《枫桥夜泊》《早春呈水部张十八员外》全文，重点核对“乌啼、愁眠、姑苏、润如酥、绝胜”字形与注释。",
              penRitual: "写“乌”字心里默念“乌鸦黑得看不见眼珠（无点）”"
            },
            {
              shortTag: "③ 索引二·前10四字词",
              paperSource: "2026-12 学校下发《五上语文期末复习索引》第二板块第1–2行（前10个必默四字词）+ 课本P121词语表",
              origMistake: "高频扣分点：“兄友弟恭”底部少写一点、“心浮气躁”误写火字旁、“一张一弛”误写马字旁驰",
              realStem: "【复习索引原项③】听写索引第二板块前两行四字词：兄友弟恭、家喻户晓、心浮气躁、一张一弛等10词。",
              penRitual: "恭底双点（共字添双点）、急躁跺脚（足字旁）、松弛弓弦（弓字旁）"
            }
          ],
          realStem: "【复习索引原项】背默《山居秋暝》《枫桥夜泊》《早春呈水部张十八员外》（古诗注释都要复习！）+ 索引四字词前两行（兄友弟恭、家喻户晓、心浮气躁、一张一弛等）。",
          clipId: "kv4_c_tang",
          storySentences: [
            { start: 0, end: 36.0, html: "① 点播放跟着真人老师朗读三首唐诗，随时点击下方 <span class=\"c-pill vermilion\">暝 · 浣女 · 歇 · 王孙 · 姑苏 · 酥 · 绝胜</span> 翻看课本必考单字注释。" },
            { start: 36.0, end: 53.5, html: "② 用手指按住托盘里的 <span class=\"c-pill indigo\">喧 · 浣 · 乌 · 恭 · 躁 · 弛</span> 6 块磁贴，亲手拖进对应的诗句和四字词语凹槽里吸附归位！" }
          ],
          mm: { subject: "chinese", nodeId: "kc-tang3", label: "语文 → 复习索引Day2 → 唐诗三首与四字词" },
          noteLine: "暝=天将晚，歇=消散，乌无点；恭底两点足躁弓弛"
        },
        {
          id: "kc-lab-read",
          tabLabel: "🖐️ 动手台B：12号卷《翠鸟》卡尺 & 11号卷书信拖拽排版",
          headline: "拖动翠鸟标尺验“不超过45cm”，拖5块磁贴排对书信格式",
          dragBadge: "👆 左右拖动翠鸟体长滑块 · 把书信5要素拖进顶格/空两格信纸",
          paperSource: "2026-12-07 批 · 语文五六单元【12号卷】阅读(二)《翠鸟》第1(4)题 & 【11号卷】作文《给妈妈的一封信》（TA-C-04/03）",
          origMistake: "12号卷《翠鸟》1(4)原卷括号误打 ×；11号卷作文(-10分)称呼无冒号且次行重复写、“祝”错写顶格、日期涂改成团",
          habitId: "kh3",
          subSpecs: [
            {
              paperSource: "2026-12-07 卷 · 五上语文第五六单元练习卷【12号卷·阅读专项】阅读(二)《翠鸟》第1(4)题（TA-C-04）",
              origMistake: "原卷判断题括号里误打了“×”（把原文“12至45厘米之间”看滑眼，没反应过来最大45cm即≤45cm不会超过45cm）",
              realStem: "【12号卷《翠鸟》1(4)原题】原文：“翠鸟的体长一般在 12 至 45 厘米之间。” 判断：“最大的翠鸟，体长不会超过 45 厘米。”（  ）",
              penRitual: "说明文见数字区间先画数轴标上限：最大=45cm 即 ≤45cm → 打 ✓"
            },
            {
              paperSource: "2026-12-07 卷 · 五上语文第五六单元练习卷【11号卷】作文《给妈妈的一封信》（40☆扣10分 · TA-C-03）",
              origMistake: "原卷格式双硬伤：①开头顶格写称呼漏了冒号且下一行重复写称呼；②结尾“祝”字错写成顶格（应空两格，“身体健康！”另起顶格），日期涂改成团",
              realStem: "【11号卷书信格式订正】把《给妈妈的一封信》五处标准格式（称呼、问候、祝、祝愿语、署名日期）按正确缩进排入信纸。",
              penRitual: "写信动笔前先在信纸左缘轻点 5 个缩进记号：顶-空2-空2(祝)-顶(好)-右(名/日)"
            }
          ],
          realStem: "【原题合集】①《翠鸟》原文“体长在 12 至 45 厘米之间”，判断“最大的翠鸟体长不会超过 45 厘米”（  ）。 ② 纠正《给妈妈的一封信》称呼、祝语与落款格式。",
          clipId: "kv4_c_read",
          storySentences: [
            { start: 0, end: 18.0, html: "① 拖动下方标尺上的翠鸟游标（或拖句中数字 <span class=\"tangle-num\" data-tangle=\"kcBirdLen\" data-min=\"12\" data-max=\"45\" data-step=\"1\">45</span> 厘米）：最大顶到 45 厘米即 <span class=\"c-pill pine\">≤ 45 厘米</span>，所以“不会超过 45 厘米”稳稳打 ✓！" },
            { start: 18.0, end: 35.0, html: "② 按住信纸下方的磁贴拖进方格信纸：<span class=\"c-pill indigo\">称呼顶格带冒号</span>，<span class=\"c-pill vermilion\">“祝”空两格、“身体健康！”另起顶格</span>，右下先署名后日期！" }
          ],
          mm: { subject: "chinese", nodeId: "kh-c-explain", label: "语文 → 11/12号卷真题 → 说明范围与书信格式" },
          noteLine: "12至45含45判不超过打✓；书信祝空2好顶格"
        }
      ],
      questions: [
        {
          id: "kc-idx-d2-1",
          paperSource: "2026-12 学校《五上语文期末复习索引》第四板块第1首 ·《山居秋暝》默写与注释",
          habitId: "kh3",
          origMistake: "重点盯防：竹喧（口旁）归浣（氵）女，以及“暝、歇、王孙”单字注释",
          type: "mcq",
          stem: "【原题】《山居秋暝》默写“竹（  ）归（  ）女，莲动下渔舟。随意春芳歇，王孙自可留”中两字写法及“暝、歇、王孙”课本注释全对的是？",
          options: [
            "A. 宣、洗 ； 夜晚、休息、贵族朋友",
            "B. 喧、浣 ； 日落天色将晚、尽/消散、指诗人自己",
            "C. 喧、涣 ； 日落天色将晚、停止、山中村民",
            "D. 暄、浣 ； 傍晚、休息、诗人自己"
          ],
          answer: 1,
          hint: "人声喧闹用口字旁，在溪水边洗衣用三点水；春天的花草到了秋天自然消散了。",
          steps: [
            "字形：口字旁“竹喧”，三点水“浣女”（洗衣服的女子）",
            "注释：暝 = 日落时分，天色将晚；歇 = 尽、消散；王孙 = 诗人自己"
          ],
          transferCheck: "⚡ 10秒反抽：为什么先写“竹喧、莲动”，后写“浣女、渔舟”？（未见其人先闻其声/先见莲动，以动衬静！）",
          mm: { subject: "chinese", nodeId: "kc-tang3", label: "语文 → 复习索引Day2 → 山居秋暝" },
          noteLine: "口喧三点浣；暝=天将晚，歇=消散，王孙=诗人"
        },
        {
          id: "kc-idx-d2-2",
          paperSource: "2026-12 学校《五上语文期末复习索引》第四板块第2-3首 ·《枫桥夜泊》《早春》",
          habitId: "kh3",
          origMistake: "易把“乌啼”多点成鸟、“渔火”少三点水、“润如酥”错写禾旁",
          type: "mcq",
          stem: "【原题】按《复习索引》原句填空：① 月落（  ）啼霜满天，江枫（  ）火对愁眠。 ② 天街小雨润如（  ）……（  ）胜烟柳满皇都（并解释“姑苏、绝胜”）。",
          options: [
            "A. 鸟、鱼、苏、决 ； 姑苏=杭州，绝胜=绝对胜利",
            "B. 乌、渔、酥、绝 ； 姑苏=苏州，绝胜=远远胜过",
            "C. 乌、鱼、酥、绝 ； 姑苏=苏州，绝胜=美妙绝伦",
            "D. 鸟、渔、酥、绝 ； 姑苏=扬州，绝胜=远远胜过"
          ],
          answer: 1,
          hint: "乌鸦黑漆漆看不见眼珠（无点），打鱼船上的灯火带三点水，酥油左边是酉字旁！",
          steps: [
            "《枫桥夜泊》：乌啼（无点）、渔火（三点水）；姑苏 = 苏州别称",
            "《早春》：润如酥（酉+禾=酥油）、绝胜（远远胜过）"
          ],
          transferCheck: "⚡ 10秒自查：写“对愁眠”的“愁”字——上面是禾+火“秋”，下面是心字底！",
          mm: { subject: "chinese", nodeId: "kc-tang3", label: "语文 → 复习索引Day2 → 枫桥与早春" },
          noteLine: "乌无点渔三点水；姑苏=苏州，酥=酥油，绝胜=远胜"
        },
        {
          id: "kc-idx-d2-3",
          paperSource: "2026-12 学校《五上语文期末复习索引》第二板块第1–2行（前10个必默四字词）",
          habitId: "kh3",
          origMistake: "易错“恭”底少一点、“躁”写火旁、“弛”写马旁",
          type: "mcq",
          stem: "【原题】《期末复习索引》第二板块前两行四字词语中，字形完全正确的一组是？",
          options: [
            "A. 兄友弟恭　家喻户晓　心浮气躁　一张一弛　不卑不亢",
            "B. 兄友弟慕　家谕户晓　心浮气燥　一张一驰　不卑不亢",
            "C. 兄友弟恭　家喻户晓　心浮气燥　一张一弛　不卑不抗",
            "D. 兄友弟恭　家喻户晓　心浮气躁　一张一驰　不卑不亢"
          ],
          answer: 0,
          hint: "恭敬心里踏实底下是“㣺”（两点并排）；急躁跺脚用足旁；拉弓松紧用弓旁“弛”。",
          steps: [
            "兄友弟恭：底部“㣺”两点并排（别写成小）",
            "家喻户晓：口字旁“喻”（知道）+ 日字旁“晓”（明白）",
            "心浮气躁（足字旁）；一张一弛（弓字旁）；不卑不亢（高傲）"
          ],
          transferCheck: "⚡ 10秒对比：弓字旁“一张一弛”（松开弓弦），马字旁“风驰电掣 / 奔驰”（骏马快跑）！",
          mm: { subject: "chinese", nodeId: "kc-idioms10", label: "语文 → 复习索引Day2 → 四字词前10个" },
          noteLine: "恭底两点；口喻日晓；足躁；弓弛(马驰是快跑)"
        },
        {
          id: "ta-c-04",
          paperSource: "2026-12-07 卷 · 语文五六单元【12号卷】《翠鸟》第1(4)题 & 【11号卷】说明文资料卡写话（TA-C-04/02）",
          habitId: "kh3",
          origMistake: "12号卷原卷把“不会超过45厘米”误判为 ×；11号卷资料卡把“10-20厘米”抄成“只有20厘米”漏了下限",
          type: "mcq",
          stem: "【原题】【问①·12号卷《翠鸟》1(4)】原文：“翠鸟的体长一般在 12 至 45 厘米之间。”判断：“最大的翠鸟，体长不会超过 45 厘米。”对还是错？【问②·11号卷资料卡】把资料卡“10～20 厘米”写进说明文时，能写成“只有 20 厘米”吗？",
          options: [
            "A. ✕（错）；能写成“只有 20 厘米”（原卷两次错法）",
            "B. ✓（对，≤45厘米即不超过45厘米）；不能，必须保留上下限写“10 至 20 厘米”",
            "C. ✓（对）；能写成“只有 20 厘米”",
            "D. ✕（错）；不能丢掉下限 10 厘米"
          ],
          answer: 1,
          hint: "“12 至 45 厘米”最大就是 45 厘米，有没有超过 45？写范围数据时能把开头最小的 10 厘米扔掉吗？",
          steps: [
            "【问①】“12 至 45 厘米”表示最大 = 45 厘米，“不会超过 45”（≤45）完全吻合 → 打 ✓",
            "【问②】引用区间数据严禁漏掉下限，“10～20 厘米”必须写全上下限"
          ],
          transferCheck: "⚡ 10秒同坑快检：原文“寿命在 8 至 15 年之间”，判断“最长不超过 15 年” → 同样打 ✓！",
          mm: { subject: "chinese", nodeId: "kh-c-explain", label: "语文 → 12号卷阅读 → TA-C-02/04" },
          noteLine: "“12至45”判“不超过45”打✓；引数据不丢下限"
        },
        {
          id: "ta-c-05-06",
          paperSource: "2026-12-07 卷 · 语文五六单元【12号卷】阅读(二)《翠鸟》第2(1)题释义 & 第5题拟题（TA-C-05/06）",
          habitId: "kh1",
          origMistake: "原卷释义写口语病句“没比翠鸟好”漏译“自叹”；拟题写《翠鸟的捕鱼方法》偷换“捕鱼本领”限定角度",
          type: "mcq",
          stem: "【原题】【问①·《翠鸟》2(1)】解释句意：“其捕鱼的技巧连渔翁都自叹不如。”【问②·《翠鸟》第5题】请从“<b>捕鱼本领</b>”的角度给短文拟一个题目。",
          options: [
            "A. 渔翁没比翠鸟好 ； 《翠鸟的捕鱼方法》（原卷丢分写法）",
            "B. 翠鸟捕鱼技巧高超，连经验丰富的老渔翁都自己感叹比不上它 ； 《捕鱼高手——翠鸟》（或《“渔翁之王”——翠鸟》）",
            "C. 渔翁叹了一口气不抓鱼了 ； 《美丽的翠鸟》",
            "D. 翠鸟比渔翁厉害 ； 《翠鸟的生活习性》"
          ],
          answer: 1,
          hint: "“自叹”=自己感叹，“不如”=比不上；题干限定从“捕鱼本领（多厉害）”拟题，不能偏成“方法步骤”！",
          steps: [
            "【问①】逐字落清：自叹（自己感叹）+ 不如（比不上），通读消除口语病句",
            "【问②】紧扣题干圈出的限定角度“捕鱼本领” → 《捕鱼高手——翠鸟》"
          ],
          transferCheck: "⚡ 10秒审题尺：做拟题或概括题前，先把题干限定的角度词（如“捕鱼本领”）画圈！",
          mm: { subject: "chinese", nodeId: "kh-c-explain", label: "语文 → 12号卷阅读 → TA-C-05/06" },
          noteLine: "释义必逐字拆译(自叹=自己感叹)；拟题紧扣限定词"
        },
        {
          id: "ta-c-03",
          paperSource: "2026-12-07 卷 · 语文【11号卷】作文《给妈妈的一封信》&【12号卷】阅读(一)《狸子纺纱》第5题(4☆)（TA-C-03）",
          habitId: "kh1",
          origMistake: "11号卷“祝”顶格写、称呼漏冒号；12号卷狸子只答1个特点且把“报答”错写成“报达”",
          type: "mcq",
          stem: "【原题】【问①·11号卷书信】书信结尾祝福语和开头的标准格式是？【问②·12号卷《狸子纺纱》4☆题】“结合内容写出对主要人物狸子形象的理解”满分答法与正字是？",
          options: [
            "A. 称呼顶格不加标点，“祝身体健康！”写在同一行 ； 狸子很知恩图报（报达）",
            "B. 称呼顶格加冒号，“祝”空两格、“身体健康！”另起一行顶格 ； 答足2个特点+事例（既聪明爱学模仿纺纱，又知恩图报纺白纱“报答”救命之恩）",
            "C. 称呼空两格加冒号，“祝”顶格写 ； 只写狸子很可爱",
            "D. 称呼顶格加逗号，“祝”空两格 ； 写“也是一个知恩图报的狸子（报达）”"
          ],
          answer: 1,
          hint: "书信口诀“称呼顶格冒号，祝空两格好顶格”；4☆人物题必须答足“2个特点 + 具体事例”，且竹字头“报答”！",
          steps: [
            "【问①】称呼顶格加冒号；正文后“祝”空两格，“身体健康！”另起一行顶格；右下先署名后日期",
            "【问②】4☆人物题 = 主要人物 + 2个四字特点（聪明好学、知恩图报）+ 对应事例（注意竹字头“报答”）"
          ],
          transferCheck: "⚡ 10秒自检：写完主观题默读 1 遍，专抓“也是一个…的狸子”句式杂糅和同音别字“报答”！",
          mm: { subject: "chinese", nodeId: "kx-c-letter", label: "语文 → 11/12号卷真题 → TA-C-03" },
          noteLine: "书信祝空2好顶格；4☆人物答2特点+事例(报答)"
        }
      ],
      paperTasks: [
        { id: "kp-c1", book: "五上《语文书》第 121 页 + 默写本（《复习索引》Day 2 落笔）", task: "在默写本上听写 P121 挑出的 5 个易错词，并亲手默写“喧、浣、乌、酥、恭、躁、弛、报答” 8 个字。" },
        { id: "kp-c2", book: "白纸 1 分钟默画书信 5 框（清零 11 号卷格式扣分）", task: "不用写正文，1 分钟在草稿纸画出“亲爱的妈妈： / 您好！ / 祝 / 身体健康！ / 署名+日期”五处缩进位置。" }
      ],
      oralPrompt: "🎤 1分钟合书讲给爸妈听：为什么《翠鸟》写“体长在12至45厘米之间”，判断“最大不会超过45厘米”要打 ✓？"
    },
    {
      id: "english",
      navTitle: "③ 英语真题",
      labs: [
        {
          id: "ke-lab-magnet",
          tabLabel: "🖐️ 动手台A：U6–U8 评价卷“二次复发”磁铁手术台",
          headline: "把 didn't 磁铁拖到句首吸回双原形，给介词 of 扣上 -ing",
          dragBadge: "👆 按住蓝色语法磁铁直接拖进真原题红框里看联动变形",
          paperSource: "2026-12-07《U6&U7课后评价卷》改否定#2/词形#4 & 2026-12-15《U6–U8单元评价卷》III.5/IV.1（二次复发 TA-E-02/05/11/13）",
          habitId: "kh2",
          origMistake: "afraid of 后两次填原形 fail；改否定句两次多写第二个 didn't；句首有 Did 仍选 won",
          /* v41-kemag-subspecs */
          penRitual: "句首见 Did/didn't 或空前见介词 of/at/in → 先拿笔圈死信号词，后面强制回原形或加 -ing",
          subSpecs: [
            {
              shortTag: "① 12-07卷 改否定#2(连错2次)",
              paperSource: "2026-12-07 卷 · 五上英语《U6&U7课后评价卷》按要求改句子 第2题（初做+订正页连错两次 · TA-E-05）",
              origMistake: "🔁 二次复发：原卷初做写 didn't film me and didn't give；订正页改对了 or 却又多写第二个 didn't give！",
              realStem: "【原卷改句#2】They filmed me and gave me useful tips.（改为否定句）",
              penRitual: "同一主语共享句首 1 个 didn't：后面两个动词全回原形 film / give，且 and 变 or"
            },
            {
              shortTag: "② 12-07&12-15 两卷同错 failing",
              paperSource: "2026-12-07《U6&U7课后评价卷》词形#4 & 2026-12-15《U6–U8单元评价卷》III.5（两卷同题连错！TA-E-02/11）",
              origMistake: "🔁 二次复发：12月7日和12月15日两张卷子考到同一句 afraid of ___ (fail)，原卷两次全都填了原形 fail！",
              realStem: "【两卷同考原题】Tom is afraid of ________ (fail), so he works very hard.",
              penRitual: "笔尖圈出空前介词 of → 介词后动作一律加 -ing 填 failing"
            },
            {
              shortTag: "③ 12-15卷 IV.1 Did...win",
              paperSource: "2026-12-15 卷 · 五上英语《U6–U8单元评价卷》词句部分 IV.1 单选题（二次复发 · TA-E-13）",
              origMistake: "🔁 二次复发：原卷在句尾框出了 last week，却忽略句首已有助动词 Did，错选了过去式 won！",
              realStem: "【原卷单选IV.1】— Did Shenshen ________ (win / won) a prize in the competition last week?",
              penRitual: "一般疑问句先看句首！有 Did 已吸走过去时，后面必选原形 win"
            }
          ],
          realStem: "【二次复发真原题】① They filmed me and gave me tips.（改否定句） ② Tom is afraid of ____ (fail). ③ — Did Shenshen ____ (win / won) a prize last week?",
          clipId: "kv4_e_magnet",
          storySentences: [
            { start: 0, end: 19.5, html: "① 用手指按住托盘里的 <span class=\"c-pill indigo\">didn't 强力磁铁</span> 拖进第①题：它一个词管到底，把 filmed 和 gave 同时吸回原形 <span class=\"c-pill pine\">film ... or give</span>（千万别写第二个 didn't）！" },
            { start: 19.5, end: 30.0, html: "② 再把 <span class=\"c-pill vermilion\">failing (-ing)</span> 拖到介词 of 后面，把 <span class=\"c-pill pine\">win (原形)</span> 拖进句首有老大 Did 的问句里！" }
          ],
          mm: { subject: "english", nodeId: "kx-e-did", label: "英语 → U6–U8评价卷 → 二次复发清零" },
          noteLine: "一个didn't管到底(原形+or)；介词of后必加-ing"
        },
        {
          id: "ke-lab-spell",
          tabLabel: "🖐️ 动手台B：评价卷易错词形磁贴分拣台",
          headline: "亲手把 taught · discovered · practice · to win 拖回原卷",
          dragBadge: "👆 按住词形磁贴拖进对应的评价卷真原题句子凹槽",
          paperSource: "2026-12-07《U6&U7课后评价卷》词形#5/#6 & 2026-12-15《U6–U8单元评价卷》词句III.1/III.3/III.8（TA-E-03/04/09/10/12）",
          habitId: "kh2",
          origMistake: "原卷曾错写：tought、discoved（漏er）、practises（加了s）、invents、won",
          /* v41-kespell-subspecs */
          penRitual: "填词形先判词性（不可数/复数名词/不定式 to do）与过去式原词尾（discover本自带er）",
          subSpecs: [
            {
              shortTag: "① 12-07卷 词形#5 taught",
              paperSource: "2026-12-07 卷 · 五上英语《U6&U7课后评价卷》用所给词适当形式填空 第5题（TA-E-03）",
              origMistake: "原卷横线上错拼成 tought（把 teach 过去式 taught 的 au 和 bought 的 ou 混在一起）",
              realStem: "【原卷词形#5】When I was little, my mum ________ (teach) me how to read.",
              penRitual: "teach 原本就有字母 a → 过去式保留 a 写作 taught（只有 buy/think 才是 ou）"
            },
            {
              shortTag: "② 12-07卷 词形#6 discovered",
              paperSource: "2026-12-07 卷 · 五上英语《U6&U7课后评价卷》用所给词适当形式填空 第6题（TA-E-04）",
              origMistake: "原卷横线上错拼成 discoved（把原词尾自带的 er 吞掉了，直接接了 d）",
              realStem: "【原卷词形#6】Isaac Newton saw an apple fall and ________ (discover) gravity.",
              penRitual: "先完整照抄原词 discover（8个字母一个不漏），再在末尾加 -ed"
            },
            {
              shortTag: "③ 12-15卷 III.1/3/8 三道词形",
              paperSource: "2026-12-15 卷 · 五上英语《U6–U8单元评价卷》词句部分 III.1、III.3 & III.8（TA-E-09/10/12）",
              origMistake: "原卷 III.1 写成 practises（名词不可数且英式名词是c）；III.3 写成 invents（These后缺名词复数）；III.8 写成 won（the first...后缺 to win）",
              realStem: "【原卷III.1/3/8】① It needs a lot of ___ (practise). ② These new ___ (invent) help people. ③ She was the first woman ___ (win) the prize.",
              penRitual: "a lot of + 不可数名词 practice；These new + 复数 inventions；the first... + to win"
            }
          ],
          realStem: "【原题合集】① my mum ___ (teach) me ② he ___ (discover) gravity ③ a lot of ___ (practise) ④ These new ___ (invent) ⑤ the first woman ___ (win)",
          clipId: "kv4_e_spell",
          storySentences: [
            { start: 0, end: 16.0, html: "① 把正确过去式拖回原题：教书是 <span class=\"c-pill indigo\">taught (a-u)</span>；发现万有引力先保住原词尾 er 再加 ed → <span class=\"c-pill pine\">discovered</span>！" },
            { start: 16.0, end: 29.0, html: "② 名词“练习” <span class=\"c-pill vermilion\">practice</span> 不可数永不加 s；These 后变复数名词 <span class=\"c-pill indigo\">inventions</span>；the first woman 后接 <span class=\"c-pill pine\">to win</span>！" }
          ],
          mm: { subject: "english", nodeId: "kx-e-spell", label: "英语 → U6–U8评价卷 → 词形与过去式拼写" },
          noteLine: "taught(au)；discovered保er；practice不可数"
        }
      ],
      questions: [
        {
          id: "ta-e-02-11",
          paperSource: "2026-12-07《U6&U7评价卷》词形填空#4 & 2026-12-15《U6–U8评价卷》词句III.5（两卷同题连错！TA-E-02/11）",
          habitId: "kh2",
          origMistake: "12月7日和12月15日两张卷子遇到同一道题，两次都填了原形 fail",
          type: "input",
          stem: "【原题】用所给词的适当形式填空：Tom is afraid of ____ (fail), but he still tries again and again.",
          placeholder: "输入正确单词",
          accepted: ["failing"],
          hint: "先盯紧空格左边的介词 of！介词后面紧跟动作必须加什么尾巴？",
          steps: [
            "圈左边信号词：of 是介词（be afraid of 害怕做某事）",
            "介词 of / in / at / for / without 后动词必加 -ing → failing"
          ],
          transferCheck: "⚡ 10秒同源快检：She is good at ____ (draw) and interested in ____ (read). → drawing / reading！",
          mm: { subject: "english", nodeId: "kx-e-ing", label: "英语 → U6–U8评价卷 → TA-E-02/11" },
          noteLine: "见介词 of/at/in/for 后接动作必加 -ing(failing)"
        },
        {
          id: "ta-e-05",
          paperSource: "2026-12-07 卷 · 五上英语《U6&U7课后评价卷》按要求改句子 #2（初做+订正页连错两次 · TA-E-05）",
          habitId: "kh2",
          origMistake: "初做写 didn't film... and didn't give；订正页又写成 didn't film... or didn't give",
          type: "mcq",
          stem: "【原题】Rewrite the sentence（改为否定句）：They filmed me and gave me tips.",
          options: [
            "A. They didn't film me and didn't give me tips.",
            "B. They didn't film me or didn't give me tips.",
            "C. They didn't film me or give me tips.",
            "D. They didn't filmed me or gave me tips."
          ],
          answer: 2,
          hint: "前面一个 didn't 已经管住整句话了，后面第二个动词还要再写 didn't 吗？and 要变谁？",
          steps: [
            "① 句首借一个助动词 didn't 管到底（绝不写第二个 didn't）",
            "② 两个过去式动词全部还原成原形：filmed → film，gave → give",
            "③ 否定句并列连词 and 变成 or → They didn't film me or give me tips."
          ],
          transferCheck: "⚡ 10秒同坑变式：He sang and danced at the party. 改否定句 → He didn't sing or dance at the party.",
          mm: { subject: "english", nodeId: "kx-e-did", label: "英语 → U6–U8评价卷 → TA-E-05" },
          noteLine: "否定并列：一个didn't管到底，双回原形且and变or"
        },
        {
          id: "ta-e-13-15",
          paperSource: "2026-12-15 卷 · 五上英语《U6–U8单元评价卷》词句 IV.1 单选 & V.2 改一般疑问句（TA-E-13/15）",
          habitId: "kh2",
          origMistake: "IV.1 框了 last week 误选 won；V.2 改疑问句误借现在时 Does",
          type: "mcq",
          stem: "【原题】【问①·IV.1】— Did Shenshen ____ a prize in the competition last week?【问②·V.2 改一般疑问句】Yuan Longping developed hybrid rice.",
          options: [
            "A. won ； Does Yuan Longping develop hybrid rice?（原卷错法）",
            "B. win ； Did Yuan Longping develop hybrid rice?",
            "C. win ； Did Yuan Longping developed hybrid rice?",
            "D. won ； Did Yuan Longping develop hybrid rice?"
          ],
          answer: 1,
          hint: "句首有老大 Did 吸走过去时，后面填原形；原句 developed 带 -ed，改疑问句句首该借谁？",
          steps: [
            "【问①】句首已有 Did，过去时已被吸走 → 填原形 win",
            "【问②】原句 developed 是过去时 → 句首借 Did，动词还原 develop（句末加问号）"
          ],
          transferCheck: "⚡ 10秒顺查（TA-E-06）：划线提问 What did he say? 写完必查① say回原形、② 句末是问号“?”不是句号！",
          mm: { subject: "english", nodeId: "kx-e-did", label: "英语 → U6–U8评价卷 → TA-E-13/15" },
          noteLine: "见Did动词必回原形；过去时提问句首借Did"
        },
        {
          id: "ta-e-03-04",
          paperSource: "2026-12-07 卷 · 五上英语《U6&U7课后评价卷》词形填空 #5 & #6（TA-E-03/04）",
          habitId: "kh2",
          origMistake: "原卷分别误拼成 tought（au/ou混）和 discoved（漏了原词尾 er）",
          type: "mcq",
          stem: "【原题】【词形#5】When I was little, my mum ____ (teach) me how to read and write.【词形#6】Newton thought hard and later he ____ (discover) the law of gravity.",
          options: [
            "A. tought ； discoved（原卷错拼）",
            "B. taught ； discoved",
            "C. taught ； discovered",
            "D. thought ； discovered"
          ],
          answer: 2,
          hint: "teach 里本来就有字母 a，变过去式用 au；discover 先原封不动写完再加 -ed！",
          steps: [
            "teach（含字母 a）→ taught（t-a-u-g-h-t，对比 buy→bought / think→thought）",
            "discover（原词尾带 er）+ ed → discovered（共 10 个字母，不吞 er）"
          ],
          transferCheck: "⚡ 10秒拼写快检：catch 的过去式（同样含 a）→ caught（a-u）！remember + ed → remembered！",
          mm: { subject: "english", nodeId: "kx-e-spell", label: "英语 → U6&U7评价卷 → TA-E-03/04" },
          noteLine: "teach/catch变au(taught)；discover保er加ed"
        },
        {
          id: "ta-e-09-10-12",
          paperSource: "2026-12-15 卷 · 五上英语《U6–U8单元评价卷》词句 III.1、III.3 & III.8 适当形式（TA-E-09/10/12）",
          habitId: "kh2",
          origMistake: "原卷分别错写成 practises、invents、won",
          type: "mcq",
          stem: "【原题】【III.1】If you do a lot of ____ (practise) every day...【III.3】These new ____ (invent) make our life much easier.【III.8】Marie Curie was the first woman ____ (win) the Nobel Prize.",
          options: [
            "A. practises ； invents ； won（原卷三处错法）",
            "B. practice ； inventions ； to win",
            "C. practices ； inventions ； winning",
            "D. practice ； invention ； to win"
          ],
          answer: 1,
          hint: "a lot of 后“练习”是不可数名词（c结尾）；These new 后跟“发明物”复数；the first (+人) 固定接 to do！",
          steps: [
            "【III.1】名词“练习”拼作 practice（不可数名词，永不加 s）",
            "【III.3】These new 后接复数名词“发明物” → inventions",
            "【III.8】主句已有 was，“第一个做某事的人”用 the first woman to win"
          ],
          transferCheck: "⚡ 10秒考场窍门：做这套卷子时，同卷听力短文和阅读页往往就印着 practice 和 inventions 原词！",
          mm: { subject: "english", nodeId: "kx-e-noun", label: "英语 → U6–U8评价卷 → TA-E-09/10/12" },
          noteLine: "practice不可数；These+inventions；the first…to do"
        },
        {
          id: "ta-e-01-14-16",
          paperSource: "2026-12-07《U6&U7卷》语音辨音#3 & 2026-12-15《U6–U8卷》词句IV.11 / 语篇II小作文（TA-E-01/14/16）",
          habitId: "kh1",
          origMistake: "辨音漏选 were；useful 前误选 an；小作文写 In 1960s 漏 the 且 was short 写成 of short",
          type: "mcq",
          stem: "【原题】【问①·辨音#3】选出发音不同的一项：(where / were / wear / there)。【问②·IV.11】The wheel is ____ (a / an) useful invention.【问③·小作文改错】____ 1960s, the nation ____ short of food.",
          options: [
            "A. there ； an ； In ... of（原卷错法）",
            "B. were ； a ； In the ... was",
            "C. wear ； a ； In ... was",
            "D. were ； an ； In the ... was"
          ],
          answer: 1,
          hint: "were 读 /ɜː/，其余三个读 /eə/；useful 第一个音是“优/j/”不是元音；年代 1960s 前面必带谁？",
          steps: [
            "【问①】were 读 /ɜː/，where / wear / there 都读 /eə/",
            "【问②】useful 开头读辅音 /juː/（像 you）→ 配 a useful invention",
            "【问③】年代固定写 In the 1960s；“短缺食物”固定写 was short of food"
          ],
          transferCheck: "⚡ 10秒小作文三查（TA-E-07/16）：写完 45 词作文手指点读 10 秒查：① 人称一致（防 You/I 混跳）、② be proud of / was short of、③ 句首大写！",
          mm: { subject: "english", nodeId: "kx-e-phon", label: "英语 → U6–U8评价卷 → TA-E-01/14/16" },
          noteLine: "were异音；a useful；In the 1960s + was short of"
        }
      ],
      paperTasks: [
        { id: "kp-e1", book: "《U6&U7》与《U6–U8 单元评价卷》错题遮答重默（5分钟）", task: "拿纸盖住旧红笔，在本子上重默 failing、taught、discovered、practice、inventions、They didn't film me or give me tips。" },
        { id: "kp-e2", book: "《一课一练·五上英语》Unit 8–9 综合页（5分钟）", task: "做完用干净橡皮彻底擦净改过的旧选项残影（防机器/肉眼误判），手指点读核对首字母大写与句末问号。" }
      ],
      oralPrompt: "🎤 1分钟合书讲给爸妈听：为什么 They filmed me and gave me tips 改否定句时，后面不能写两个 didn't？"
    }
  ]
};
