window.SPRINT_DATA = window.SPRINT_DATA || {};
window.SPRINT_DATA.kenton = {
  who: "kenton",
  label: "哥哥",
  gradeLabel: "五年级上 · 周六周日四站精修",
  slotTag: "高年级学习轨",
  days: [
    {
      day: 1,
      title: "周六这两站，你先攻哪一个？",
      stations: [0, 1]
    },
    {
      day: 2,
      title: "周日这两站，你先攻哪一个？",
      stations: [2, 3]
    }
  ],
  stations: [
    {
      id: 0,
      day: 1,
      navLabel: "周六①",
      kicker: "周六第 1 站 · 数学 · 因数与倍数速算",
      headline: "多倍数打包取整数商，素因数盯紧重复个数与“只”字",
      voiceTrack: "k-s1",
      minutes: 16,
      canvasMode: "kenton-divisibility",
      stageTitle: "动手试一试：切换条件或拖动上限数 N",
      speedStrip: [
        "<b>1. 同时是2和3倍数：</b>直接打包算 100 ÷ 6 = 16（取整数商）。",
        "<b>2. 素因数看两处：</b>重复写先全乘保底（2×3×3=18），有“只”字不掺 5（退到 72）。",
        "<b>3. 百以内素数：</b>尾数看 1、3、7、9，只反记 4 个合数 51、57、87、91。"
      ],
      preGuess: {
        prompt: "先猜一步：只含有素因数 2、3、3 的最大两位数是多少？",
        options: ["96", "90", "72"],
        answer: 2,
        okMsg: "猜对了！底座 2×3×3=18，18×5=90 混进了 5，有“只”字要退一格到 18×4=72。",
        nudgeMsg: "先激活记忆就好！90 = 2×3×3×5 混进了素数 5，点亮下面三步树看看为什么是 72。"
      },
      logicTree: [
        {
          title: "看有没有“只”字和重复素因数",
          bad: "漏看第二个 3 算成 96，或忽略“只”字填了掺进 5 的 90。",
          good: "重复写的全乘作底座（2×3×3=18）。没“只”字取 18×5=90；有“只”字退一格取 18×4=72。"
        },
        {
          title: "多倍数计数用“捆包周期”20秒算",
          bad: "画百数表一个个硬划，耗时还容易漏看边界数。",
          good: "同时是2和3倍数 100÷6=16；非2非3按 6 个一捆留 2 个（16×2+1=33）；非2非3非5按 30 个一捆留 8 个（3×8+2=26）。"
        },
        {
          title: "被4整除看末两位，多问先标①②③",
          bad: "末两位 31 写成 +5，或 x59y 递增末步 4+3 跳成 8 且漏答后两问。",
          good: "被 4 整除只看末两位（31+1=32 填 1，必小于 4）；写出 1590、4590、7590 后核对数位和 7+5+9+0=21。"
        }
      ],
      recallPrompt: "盖住屏幕，用自己的话说出：①“含有 2、3、3”与“只含有 2、3、3”结果为什么差 18？② 哪 4 个两位数最容易假装素数？",
      recallAnswer: "“只含有”不准掺进 5、7 等别的素数，所以 90（18×5）出局，退到 72（18×4）。4 个易混合数是 51（3×17）、57（3×19）、87（3×29）、91（7×13）。"
    },
    {
      id: 1,
      day: 1,
      navLabel: "周六②",
      kicker: "周六第 2 站 · 英语 · 动词变形与词性判断",
      headline: "先瞄句首有没有 Did，再看横线左边是介词还是填名词",
      voiceTrack: "k-s2",
      minutes: 16,
      canvasMode: "kenton-english-xray",
      stageTitle: "动手试一试：切换 4 道易错真句看结构连线",
      speedStrip: [
        "<b>1. 见 Did / didn't：</b>过去时已被吸走，后面动词一律回原形（win / film or give）。",
        "<b>2. 左挨介词：</b>of / in / for / at 后接动作必加 -ing（afraid of failing）。",
        "<b>3. 辨清词性：</b>不可数名词 practice、复数 inventions、副词 carelessly；useful 读 you 配 a。"
      ],
      preGuess: {
        prompt: "先猜一步：—Did Shenshen ___ a prize in the contest last week?",
        options: ["won（看到 last week）", "win（句首已有 Did）", "winning"],
        answer: 1,
        okMsg: "漂亮！第一眼就瞄到了句首老大 Did，没被尾巴上的 last week 带跑。",
        nudgeMsg: "这正是最近连续错过的老熟人！句首已有 Did，过去时已经被它吸走了，点开判断树看透它。"
      },
      logicTree: [
        {
          title: "第一眼瞄句首：Did / didn't 吸走过去时",
          bad: "盯句尾 last week 选 won，或否定并列重复写 or didn't give。",
          good: "有 Did / didn't 动词全回原形 win；并列否定只留前一个 didn't（film me or give me tips）；developed 改疑问借 Did 不借 Does。"
        },
        {
          title: "第二眼看左邻：介词配 -ing，the first 配 to do",
          bad: "afraid of 后填原形 fail；句子已有 was 又填过去式 won。",
          good: "圈出介词 of / in / for 顺手加 -ing（failing）；the first woman to win；should / need to / shouldn't 后跟原形。"
        },
        {
          title: "第三眼辨词性与读音，作文点读三查",
          bad: "a lot of practises、These new invents、an useful、In 1960s 漏 the。",
          good: "practice 作名词不可数；inventions 先变名词再加 s；care → careless → carelessly 修饰动作；作文查 In the 1960s、过去式 began、句首大写。"
        }
      ],
      recallPrompt: "盖住屏幕，口头说出：① didn't 后面并列两个动词怎么改否定句？② afraid of 后面跟动词要加什么？③ useful 前用 a 还是 an？",
      recallAnswer: "① They didn't film me or give me tips.（and 变 or，两个动词都用原形）；② failing（介词后加 -ing）；③ a（读 you 辅音音素开头）。"
    },
    {
      id: 2,
      day: 2,
      navLabel: "周日③",
      kicker: "周日第 3 站 · 数学 · 小数除法余数与多边形面积",
      headline: "商按扩大算，余数对齐原题小数点，三角形梯形先盯除以二",
      voiceTrack: "k-s3",
      minutes: 16,
      canvasMode: "kenton-decimal-area",
      stageTitle: "动手试一试：切换小数余数对齐与钝角三角形画高",
      speedStrip: [
        "<b>1. 商与余数分开算：</b>22.8 ÷ 0.4 = 57；0.46 ÷ 0.6 商 0.76，余数对齐原题是 0.004。",
        "<b>2. 计算 30 秒四招：</b>估整数头、减法倒着加、乘法比大小、两步口算点符号。",
        "<b>3. 图形三必查：</b>梯形“只有一组对边平行”、面积盯 ÷2、等面积求高不乘 2。"
      ],
      preGuess: {
        prompt: "先猜一步：0.46 ÷ 0.6 算到商是 0.76 时，余数是多少？",
        options: ["4", "0.04", "0.004"],
        answer: 2,
        okMsg: "稳！用 0.46 − 0.6 × 0.76 = 0.46 − 0.456 = 0.004，小数点直落千分位。",
        nudgeMsg: "算余数时不能跟着除数一起放大！点开右边实验台看原题小数点怎么垂直落下来。"
      },
      logicTree: [
        {
          title: "商变大、余数留原位，各归各家",
          bad: "22.8 ÷ 0.4 算成 5.7，或 0.46 ÷ 0.6 余数跟着放大填 0.04。",
          good: "算商同步扩 10 倍得 228 ÷ 4 = 57；求余数用“被除数 − 除数 × 商”一秒验（0.46 − 0.456 = 0.004）。"
        },
        {
          title: "30 秒四招查计算：专抓退位漏 1 与停笔",
          bad: "220 − 72.45 写 148.55；324.78 + 125.22 多进百位成 550；4.2 × 0.6 + 1.8 忘加 1.8。",
          good: "减完倒加 147.55 + 72.45 = 220；估大头 300+100 顶多四百五；口算填完数一下运算符号个数。"
        },
        {
          title: "多边形面积、外部画高与复合速度单位",
          bad: "钝角短边高画内部；等面积求高多乘 2；梯形漏 ÷2 或定义漏“只有”；速度写 125 米或 km/时。",
          good: "钝角短边先虚线延长再作垂线标直角；等面积求高直接 4.2×6÷8.4=3；求空白用总减阴影；速度统一写 千米/时 或 米/分。"
        }
      ],
      recallPrompt: "盖住屏幕，说出：① 两个三角形面积相等时已知两组数求高，为什么要直接 底1×高1÷底2？② 梯形定义的两个关键词是什么？",
      recallAnswer: "① 因为两边公式里的“÷2”互相抵消了，不用再乘 2；②“只有一组”和“对边平行”。"
    },
    {
      id: 3,
      day: 2,
      navLabel: "周日④",
      kicker: "周日第 4 站 · 语文 · 文言背默与阅读习作审题",
      headline: "心眼口推骨牌背熟文言，阅读盯紧数据边界与限定角度",
      voiceTrack: "k-s4",
      minutes: 16,
      canvasMode: "kenton-classical-domino",
      stageTitle: "动手试一试：逐级遮字背默《古人谈读书（二）》",
      speedStrip: [
        "<b>1. 文言骨牌与易错字：</b>两处“谓”前“说”后“叫做”；盯两点水“决”、双“记亦”、“朱熹”。",
        "<b>2. 说明文与童话阅读：</b>范围“12至45厘米”判“不超45厘米”打 ✓；人物答“2特点+事例”。",
        "<b>3. 书信与慢镜头习作：</b>称呼顶格冒号、祝空两格颂语顶格；高潮写“手/脚/眼”3秒微动作。"
      ],
      preGuess: {
        prompt: "先猜一步：《古人谈读书（二）》里“（ ）不能记，记亦不能久也”，括号填哪个字？",
        options: ["绝（绞丝旁）", "决（两点水）", "抉（提手旁）"],
        answer: 1,
        okMsg: "记牢啦！两点水“决不能记”，后面紧跟着第二个“记”字“记亦不能久也”。",
        nudgeMsg: "这里最容易写成绞丝旁“绝”！原文是两点水的“决”，点开右边逐级遮字再巩固一遍。"
      },
      logicTree: [
        {
          title: "《古人谈读书（二）》65 字推骨牌与古诗易错字",
          bad: "中间反例长句卡壳，“决”错写绞丝旁，漏第二个“记”，“死去元知”写成“原知”。",
          good: "先点名三到（心眼口）→ 心不在此推倒眼、口、脑 → 心到最急反问收尾；单独过“谓、矣、岂、熹、元知、今宵、碧霄”。"
        },
        {
          title: "说明文数据范围与童话阅读三步",
          bad: "看到“不会超过 45 厘米”误判错；概括直接照抄动作过程；拟题漏限定角度词。",
          good: "“12 至 45 厘米”就是 ≤45，打 ✓；特点用 4 字短语提炼，人物印象写“2 个特点 + 文中事例”，续写先圈后文伏笔。"
        },
        {
          title: "书信 5 要素格式与记叙文 3 秒慢镜头",
          bad: "称呼无冒号或重复、“祝”顶格写；矛盾心理只写“我想拿又想还”干巴概括。",
          good: "称呼顶格冒号 → 问候空两格 → 正文 → 祝空两格、颂语另起顶格 → 落款右对齐；高潮段拆成脚/手/眼连续微动作 + 1 秒犹豫。"
        }
      ],
      recallPrompt: "盖住屏幕，背诵《古人谈读书（二）》中“心不在此”到“记亦不能久也”这几句，并说出“谓”字的两处意思。",
      recallAnswer: "心不在此，则眼不看仔细，心眼既不专一，却只漫浪诵读，决不能记，记亦不能久也。前一个“谓”是“说”，后一个“谓”是“叫做”。"
    }
  ],
  quiz: [
    {
      id: "k-q1",
      subject: "数学 · 素因数",
      variants: [
        {
          prompt: "只含有素因数 2、3、3 的最大两位数是多少？",
          options: ["96", "90", "72", "54"],
          answer: 2,
          hint: "先乘底座 2×3×3=18；题目里有“只”字，检查 18×5=90 有没有掺进别的素数。",
          steps: "底座 2×3×3=18。90=18×5 混入了素数 5 不合要求；退一格 18×4=72，分解出来全是 2 和 3，正解 72。"
        },
        {
          prompt: "只含有素因数 2、5 的最大两位数是多少？",
          options: ["90", "80", "95", "60"],
          answer: 1,
          hint: "底座 2×5=10，90 分解后有没有混进 2、5 以外的素数？",
          steps: "90 = 2×3×3×5 掺了 3 出局；80 = 2×2×2×2×5 只含 2 和 5，正解 80。"
        }
      ],
      selfAsk: "为什么不选 90？因为“只含有”三个字挡掉了掺进去的素数 5（或 3）。"
    },
    {
      id: "k-q2",
      subject: "英语 · 助动词与过去时",
      variants: [
        {
          prompt: "改否定句：They filmed me and gave me tips.",
          options: [
            "They didn't film me and didn't give me tips.",
            "They didn't film me or give me tips.",
            "They didn't filmed me or gave me tips.",
            "They didn't film me or didn't give me tips."
          ],
          answer: 1,
          hint: "句首一个 didn't 可以同时管两个动词，中间的 and 在否定句里要变成什么？",
          steps: "否定并列共享一个 didn't，and 改 or，两个动词都用原形：They didn't film me or give me tips."
        },
        {
          prompt: "改一般疑问句：Yuan Longping developed hybrid rice.",
          options: [
            "Does Yuan Longping develop hybrid rice?",
            "Did Yuan Longping developed hybrid rice?",
            "Did Yuan Longping develop hybrid rice?",
            "Do Yuan Longping develop hybrid rice?"
          ],
          answer: 2,
          hint: "先看原句动词 developed 是现在时还是过去时？借哪个助动词？借完动词怎么办？",
          steps: "developed 是过去式，须借过去助动词 Did，后面动词还原成原形 develop。"
        }
      ],
      selfAsk: "为什么后面的动词不能再带 -ed，也不用再写第二个 didn't？因为句首的 Did / didn't 已经把过去时和否定扛走了。"
    },
    {
      id: "k-q3",
      subject: "数学 · 小数除法余数",
      variants: [
        {
          prompt: "0.46 ÷ 0.6 算到商是 0.76 时，余数是多少？",
          options: ["4", "0.4", "0.04", "0.004"],
          answer: 3,
          hint: "用“被除数 − 除数 × 商”算一下，小数点对齐原题 0.46。",
          steps: "0.6 × 0.76 = 0.456，0.46 − 0.456 = 0.004，余数是千分位的 0.004。"
        },
        {
          prompt: "0.53 ÷ 0.7 算到商是 0.75 时，余数是多少？",
          options: ["5", "0.05", "0.005", "0.5"],
          answer: 2,
          hint: "先算 0.7 × 0.75，再用原题被除数 0.53 去减。",
          steps: "0.7 × 0.75 = 0.525，0.53 − 0.525 = 0.005。"
        }
      ],
      selfAsk: "为什么不选 0.04 或 0.05？因为余数要对齐原题的小数点位置，不能跟着扩大。"
    },
    {
      id: "k-q4",
      subject: "英语 · 介词与词性",
      variants: [
        {
          prompt: "Tom is afraid of ___ (fail), and Marie Curie was the first woman ___ (win) the prize.",
          options: [
            "fail; won",
            "failing; won",
            "failing; to win",
            "fail; to win"
          ],
          answer: 2,
          hint: "第一空左挨介词 of，第二空前面已有 was 且是“第一个做某事的人”。",
          steps: "介词 of 后接动名词 failing；the first (+人) 后用不定式 to win。"
        },
        {
          prompt: "He dropped the cup ___ (care) because he didn't do a lot of ___ (practise).",
          options: [
            "careless; practises",
            "carelessly; practice",
            "careless; practice",
            "carelessly; practises"
          ],
          answer: 1,
          hint: "第一空修饰动词 dropped 要用副词；第二空跟在 a lot of 后是不可数名词（c 结尾，不加 s）。",
          steps: "修饰动作 dropped 用副词 carelessly；名词 practice 不可数不加 s。"
        }
      ],
      selfAsk: "为什么不能因为前面有 a lot of 就给 practise 加 s？因为“练习”是不可数名词 practice。"
    },
    {
      id: "k-q5",
      subject: "数学 · 面积与多倍数速算",
      variants: [
        {
          prompt: "两个三角形面积相等，一个底 4.2dm、高 6dm，另一个底 8.4dm，它的高是多少？",
          options: ["6 dm", "3 dm", "12 dm", "1.5 dm"],
          answer: 1,
          hint: "底从 4.2 扩大到 8.4（扩大 2 倍），面积不变，高要怎么变？",
          steps: "直接列 4.2×6÷8.4 = 3（dm），不用多乘 2；或者底×2 则高÷2，6÷2=3。"
        },
        {
          prompt: "在 1～300 的正整数中，既不是 2、3 也不是 5 的倍数共有几个？（提示：30 个一捆留 8 个）",
          options: ["60 个", "75 个", "80 个", "90 个"],
          answer: 2,
          hint: "300 正好可以分成几捆“30 个一捆”？每捆留下几个数？",
          steps: "300 ÷ 30 = 10 捆，每捆固定留 8 个（1、7、11、13、17、19、23、29），共 10×8 = 80 个。"
        }
      ],
      selfAsk: "为什么等面积三角形求高不用先乘 2？因为两边都是底×高÷2，两个 ÷2 正好抵消。"
    },
    {
      id: "k-q6",
      subject: "语文 · 文言与阅读范围",
      variants: [
        {
          prompt: "原文写“翠鸟体长在 12 至 45 厘米之间”，下面哪个判断是对的？",
          options: [
            "最大的翠鸟体长不会超过 45 厘米（正确）",
            "最大的翠鸟体长不会超过 45 厘米（错误）",
            "最小的翠鸟一定大于 20 厘米（正确）"
          ],
          answer: 0,
          hint: "“不会超过 45 厘米”翻译成数学符号就是 ≤ 45 厘米。",
          steps: "12～45 厘米表示最大就是 45 厘米，不会超过 45 厘米完全符合原文，判正确。"
        },
        {
          prompt: "《古人谈读书（二）》中“余尝谓读书有三到，谓心到、眼到、口到”，两处“谓”的意思依次是？",
          options: ["都是“说”", "前“叫做”，后“说”", "前“说”，后“叫做”"],
          answer: 2,
          hint: "“余尝谓……”是我曾经____；“……谓心到”是____心到。",
          steps: "前一个“谓”译为“说”，后一个“谓”译为“叫做”。"
        }
      ],
      selfAsk: "为什么“不会超过 45 厘米”不是错误？因为“不超过”包含“等于 45 厘米”。"
    }
  ]
};
