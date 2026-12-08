window.CORE_CLINIC_DATA = window.CORE_CLINIC_DATA || {};

window.CORE_CLINIC_DATA.kenton = {
  who: "kenton",
  childLabel: "哥哥 · Kenton",
  shortLabel: "哥哥",
  gradeLabel: "五年级上 · 英数错题每日复习课",
  scheduleIntro: "每天 15–18 分钟学懂 1 个数学重点 + 1 个英语重点；如果当天学校书面作业超过 60 分钟，可切换为 8 分钟只学 1 个重点，按时休息不熬夜。",
  days: [
    {
      day: 1,
      date: "2026-12-09",
      weekday: "周三",
      windowTag: "周三早放学 · 18分钟",
      normalMinutes: 18,
      lightMinutes: 9,
      title: "第 1 天 · 钝角三角形在三角形外画高与图形定义 + 一般过去时 didn't / did 句型",
      reason: "周三下午放学早、时间充裕，先把钝角三角形延长短边画高和一般过去时 didn't 并列否定句两个重点学扎实。",
      coreIds: ["km1", "ke1"],
      reviewCoreIds: []
    },
    {
      day: 2,
      date: "2026-12-10",
      weekday: "周四",
      windowTag: "放学后 · 15分钟",
      normalMinutes: 15,
      lightMinutes: 8,
      title: "第 2 天 · 等面积三角形求高与底高同时扩大 + 介词后加 -ing 与过去式拼写",
      reason: "周四放学后用 15 分钟学懂两个三角形面积相等时怎样求高、底和高同时扩大后的面积变化，以及英语介词后加 -ing 和 taught / discovered 的拼写。",
      coreIds: ["km2", "ke2"],
      reviewCoreIds: []
    },
    {
      day: 3,
      date: "2026-12-11",
      weekday: "周五",
      windowTag: "周五早放学 · 18分钟",
      normalMinutes: 18,
      lightMinutes: 9,
      title: "第 3 天 · 梯形中找等面积三角形与方格图长度计算 + 书信小作文人称与检查（附第 1 天复习）",
      reason: "周五下午时间充裕，学习按类别找齐等面积三角形、方格图先标实际厘米数和小作文收尾检查，并复习周三学过的两个重点。",
      coreIds: ["km3", "ke3"],
      reviewCoreIds: ["km1", "ke1"]
    },
    {
      day: 4,
      date: "2026-12-12",
      weekday: "周六",
      windowTag: "周六轻松练 · 12分钟",
      normalMinutes: 12,
      lightMinutes: 8,
      title: "第 4 天 · 组合图形先圈所求部分 · 分段平均数 & 速度单位写法",
      reason: "周六安排了模拟测试，只花 12 分钟轻松复习 1 个数学应用题重点：看清求空白还是求阴影、分段平均数用加法验算、规范书写速度单位。",
      coreIds: ["km4"],
      reviewCoreIds: []
    },
    {
      day: 5,
      date: "2026-12-13",
      weekday: "周日",
      windowTag: "周日巩固练 · 15分钟",
      normalMinutes: 15,
      lightMinutes: 8,
      title: "第 5 天 · 周四、周五 4 个重点隔天巩固测验",
      reason: "周日不安排新内容，把周四和周五学过的 4 个重点打乱顺序独立做一遍，检验不看提示能不能一次做对。",
      coreIds: [],
      reviewCoreIds: ["km2", "ke2", "km3", "ke3"]
    },
    {
      day: 6,
      date: "2026-12-14",
      weekday: "周一",
      windowTag: "放学后 · 12分钟",
      normalMinutes: 12,
      lightMinutes: 8,
      title: "第 6 天 · 应用题单位与平均数复习 + 第 1 天两个重点二次巩固",
      reason: "周一放学后用 12 分钟复习周六的应用题重点和第 1 天的两个重点，确保每一类错题都能连续两次独立答对。",
      coreIds: [],
      reviewCoreIds: ["km4", "km1", "ke1"]
    },
    {
      day: 7,
      date: "2026-12-15",
      weekday: "周二",
      windowTag: "综合测验 · 15分钟",
      normalMinutes: 15,
      lightMinutes: 9,
      title: "第 7 天 · 五年级上英数 7 个重点综合测验",
      reason: "把 7 个重点全部打乱顺序、不看提示随机抽题综合测验，原题和同类练习都能独立做对就真正掌握了！",
      coreIds: [],
      reviewCoreIds: ["km1", "km2", "km3", "km4", "ke1", "ke2", "ke3"],
      isFinalMix: true
    }
  ],
  cores: [
    {
      id: "km1",
      subject: "math",
      subjectLabel: "数学",
      code: "数学重点 1",
      title: "钝角三角形在三角形外画高 & 高与梯形的定义",
      minutes: 9,
      sourceTag: "小卷子(20)作图题 · 周练卷(8)概念填空",
      errorIds: ["钝角三角形作高", "三角形高的定义", "梯形的定义"],
      coachAudioId: "km1-coach",
      diagnosis: {
        wrongSnapshot: "① 画钝角三角形两条短边上的高时，没有先把短边延长到三角形外部再作垂线；② 高的定义填成“顶点和对边之间的线段”；③ 梯形定义填成“至少有一组互相平行”。",
        rootWhy: "画图时习惯把高画在三角形内部，遇到钝角旁边的短边时，没先用虚线把底边向三角形外延长；概念填空时把“顶点到垂足（点到点）”写成了“顶点到对边（点到线）”，又把梯形“只有一组对边平行”写成了“至少有一组”，把平行四边形也算进去了。",
        oneRule: "钝角三角形夹钝角的短边要先用【虚线向三角形外延长】，再从对面顶点作垂线并标直角符号；高是【顶点】到【垂足】的线段；梯形是【只有一组对边平行】的四边形。"
      },
      diagramId: "km1",
      guidedCheck: {
        prompt: "想一想：给钝角三角形的一条短边画高时，三角尺一条直角边贴住短边平移，发现对面顶点在短边外侧，第一步应该怎么做？",
        options: [
          "直接把对面顶点和短边端点连起来当成高",
          "先把这条短边向钝角外侧画虚线延长，再从对面顶点向延长线作垂线并标上直角符号",
          "把高斜着画在三角形内部，不标直角符号"
        ],
        answerIndex: 1,
        explain: "高必须垂直于底边所在的直线。当对面顶点在短边外侧时，先用虚线把短边向外延长，再贴紧三角尺直角边作垂线并标上直角符号，垂足落在延长线上。"
      },
      mantra: {
        title: "分三步默记要点",
        full: "延长夹钝角的短边画【虚线】，再从对面顶点【作垂线】标直角符号；高是【顶点到垂足】的线段；梯形是【只有一组对边平行】的四边形。"
      },
      voiceDrill: [],
      questions: [
        {
          id: "km1-q1",
          tag: "原卷错题 · 钝角三角形画高",
          kind: "choice",
          prompt: "画钝角三角形夹住钝角的两条短边上的高时，完全规范的作图步骤是哪一项？",
          options: [
            "三条高全都画在三角形内部，分别连向三条边的中点",
            "先用虚线把短边向钝角外侧延长，再从相对顶点向延长线作垂线并标直角符号",
            "只需要画最长边上的 1 条高，钝角三角形的两条短边没有高",
            "从钝角顶点向短边延长线画一条斜线，不用贴三角尺直角边"
          ],
          answer: "先用虚线把短边向钝角外侧延长，再从相对顶点向延长线作垂线并标直角符号",
          hint1: "任何三角形都有 3 条高；当短边不够长、对面顶点在短边外侧时，底边要先做什么准备才能作垂线？",
          steps: [
            "第一步（看位置）：夹住钝角的两条短边，它们对面的锐角顶点都在短边的外侧。",
            "第二步（画延长线）：先用直尺把短边向钝角外侧画【虚线延长】。",
            "第三步（作垂线标直角）：把三角尺一条直角边贴紧延长线，另一条直角边靠住相对顶点画垂线，并在垂足处标上直角符号。请回到题目选出正确做法。"
          ]
        },
        {
          id: "km1-q2",
          tag: "原卷错题 · 三角形高的定义",
          kind: "choice",
          prompt: "课本概念填空：从三角形的一个顶点到它的对边作一条垂线，（ ）和（ ）之间的线段叫做三角形的高。",
          options: [
            "顶点；对边",
            "对边；垂足",
            "顶点；垂足",
            "底边；顶角"
          ],
          answer: "顶点；垂足",
          hint1: "抓住关键词“线段”：线段的两个端点必须都是【点】。“对边”是一条线，垂线与对边（或延长线）相交的那个点叫什么？",
          steps: [
            "第一步（看清几何名称）：高是一条“线段”，线段连接的是两个确定的【点】。",
            "第二步（找准两个端点）：一端是出发的【顶点】，另一端是垂线与对边（或延长线）相交的点，叫做【垂足】（不能填“对边”）。",
            "第三步：两个空依次填出发点与垂直交点。请回到题目选出正确选项。"
          ]
        },
        {
          id: "km1-q3",
          tag: "易错对比 · 梯形定义",
          kind: "choice",
          prompt: "关于梯形的课本定义，下面哪一句话完全准确？",
          options: [
            "至少有一组互相平行的四边形叫做梯形",
            "至少有一组对边平行的四边形叫做梯形",
            "有一组对边相等的四边形叫做梯形",
            "只有一组对边平行的四边形叫做梯形"
          ],
          answer: "只有一组对边平行的四边形叫做梯形",
          hint1: "对比“只有一组”和“至少有一组”：如果一个四边形有两组对边都平行，它是平行四边形还是梯形？另外还要写清楚平行的是哪两条边。",
          steps: [
            "第一步（区分数量）：“至少有一组”包含了 1 组和 2 组，而两组对边分别平行的是平行四边形，不是梯形，所以必须写【只有一组】。",
            "第二步（写清对象）：必须写明是【对边】平行，不能漏掉“对边”两个字。",
            "第三步：合起来就是“只有一组对边平行的四边形叫做梯形”。请回到题目选出正确选项。"
          ]
        },
        {
          id: "km1-q4",
          tag: "同类练习 · 钝角三角形三条高的位置",
          kind: "input",
          prompt: "把一个钝角三角形的 3 条高全部画完整，其中落在三角形【外部】的高一共有几条？",
          answers: ["2", "2条", "两", "两条"],
          unit: "条",
          placeholder: "输入条数",
          trapHints: {
            "0": "0 条在外部那是锐角三角形！钝角三角形两条短边上的高都要延长到三角形外部去作垂线哦。",
            "1": "最长边（钝角对边）上的那 1 条高在三角形【内部】，而两条短边上的高都在三角形【外部】哦！",
            "3": "从钝角顶点往最长边画的那 1 条高落在三角形【内部】，不会 3 条全在外面哦。"
          },
          hint1: "把三条边分开数一数：钝角对面的那 1 条最长边，高在三角形内部；夹住钝角的那 2 条短边，高画在哪里？",
          steps: [
            "第一步：从钝角顶点向对面的最长边作垂线，这 1 条高落在三角形内部。",
            "第二步：夹住钝角的两条短边，画高时都要向钝角外侧画虚线延长，垂足都落在三角形外部。",
            "第三步：数清落在外部的高一共有几条，填入输入框。"
          ]
        },
        {
          id: "km1-q5",
          tag: "同类练习 · 几何概念用词规范",
          kind: "choice",
          prompt: "概念判断与填空：“至少有一组对边平行的四边形一定是梯形”这句话对吗？另外，两条平行线之间的垂直线段长度在填空题里应规范填什么词？",
          options: [
            "不对（平行四边形有两组对边平行）；规范填“处处相等”",
            "对（梯形也符合至少一组）；填口语“都一样”即可",
            "不对（梯形没有平行对边）；填“对角一样”即可",
            "对（平行四边形也是特殊梯形）；填“顶点到对边”"
          ],
          answer: "不对（平行四边形有两组对边平行）；规范填“处处相等”",
          hint1: "先用平行四边形检验前半句对不对；后半句想一想课本上的几何规范用词，不用口语“都一样”，应该用哪四个字？",
          steps: [
            "第一步（举反例判断）：长方形、平行四边形都有两组对边平行，符合“至少有一组”，但它们不是梯形，所以前半句是错的。",
            "第二步（课本规范用词）：几何概念填空不写口语“一样/差不多”，平行线间的距离规范写法是“处处相等”。",
            "第三步：核对后回到题目选出正确选项。"
          ]
        }
      ]
    },
    {
      id: "km2",
      subject: "math",
      subjectLabel: "数学",
      code: "数学重点 2",
      title: "两个三角形面积相等求高 & 底和高同时扩大的面积变化",
      minutes: 8,
      sourceTag: "小卷子(20)填空(2) · 小卷子(22)选择(3)",
      errorIds: ["等面积三角形求高", "底和高同时扩大的面积变化"],
      coachAudioId: "km2-coach",
      diagnosis: {
        wrongSnapshot: "① 两个三角形面积相等求高时，把 4.2×6 又多乘了一次 2，算成 50.4÷8.4＝6 dm；② 三角形底和高都扩大到原来的 3 倍，误选面积扩大 3 倍。",
        rootWhy: "平时已知三角形面积求高习惯先乘 2，但这里等号两边都是三角形，两个“÷2”已经互相抵消了，再乘 2 就会翻倍算错；底和高同时扩大时只看了一条边扩大 3 倍，忘了底扩大 3 倍、高也扩大 3 倍，面积要乘两次 3。",
        oneRule: "两个三角形面积相等时，【底₁×高₁＝底₂×高₂】，不用多乘 2；底和高同时扩大 3 倍，面积扩大【3×3＝9 倍】（可以代简单数字验算）。"
      },
      diagramId: "km2",
      guidedCheck: {
        prompt: "想一想：甲、乙两个三角形面积相等，也就是 底₁×高₁÷2 ＝ 底₂×高₂÷2。把等号两边的“÷2”同时约掉后，求高₂应该怎样列式？",
        options: [
          "高₂ ＝ 底₁ × 高₁ ÷ 底₂（两边的÷2已经抵消，不用把 底₁×高₁ 再乘 2）",
          "高₂ ＝ 底₁ × 高₁ × 2 ÷ 底₂",
          "高₂ ＝ 底₁ × 高₁ ÷ 2 ÷ 底₂"
        ],
        answerIndex: 0,
        explain: "已知具体面积求高时才用“面积×2÷底”；但这里是两个三角形面积相等，底₁×高₁ 本身就已经等于 2 倍面积了，直接算 底₁×高₁÷底₂，或者看底扩大到几倍、高就除以几。"
      },
      mantra: {
        title: "分三步默记要点",
        full: "面积相等的两个三角形满足【底₁×高₁＝底₂×高₂】，【不用多乘 2】；底和高同时扩大 k 倍，面积扩大【k×k】倍。"
      },
      voiceDrill: [],
      questions: [
        {
          id: "km2-q1",
          tag: "原卷错题 · 等面积三角形求高",
          kind: "input",
          prompt: "面积相等的两个三角形，第一个底是 4.2 dm、高是 6 dm；第二个底是 8.4 dm，它的高是多少 dm？",
          answers: ["3", "3dm", "3.0", "3分米"],
          unit: "dm",
          placeholder: "输入高",
          trapHints: {
            "6": "注意不要多乘 2 哦！4.2×6＝25.2 已经是“底₁×高₁”（即 2 倍面积），不用再乘 2！也可以这样想：底从 4.2 变成 8.4 扩大到 2 倍，面积不变，高 6 dm 应该除以 2。",
            "1.5": "多除了一次 2 哦！两个三角形都有“÷2”已经抵消了，直接用 4.2×6÷8.4 计算。",
            "12": "面积不变时，底变长了，高要变【短】才能保持面积相等，不能反而乘 2 哦！"
          },
          hint1: "面积相等时，第二个底 8.4 dm 刚好是第一个底 4.2 dm 的 2 倍；底扩大到原来的 2 倍，高 6 dm 应该除以几？",
          steps: [
            "第一步（列等式）：两个三角形面积相等，两边同时去掉“÷2”，得到 底₁×高₁ ＝ 底₂×高₂，即 4.2 × 6 ＝ 8.4 × 高₂。",
            "第二步（计算求高）：4.2 × 6 ＝ 25.2，再用 25.2 ÷ 8.4；或者看底扩大到 2 倍（4.2→8.4），高直接用 6 ÷ 2。",
            "第三步：检验两边“底×高”是不是都等于 25.2，再把结果填入输入框。"
          ]
        },
        {
          id: "km2-q2",
          tag: "同类练习 · 等面积三角形求高",
          kind: "input",
          prompt: "两个三角形的面积相等，其中一个三角形底是 3.6 cm、高是 5 cm；另一个三角形底是 7.2 cm，它的高是多少 cm？",
          answers: ["2.5", "2.5cm", "2.5厘米"],
          unit: "cm",
          placeholder: "输入高（可填小数）",
          trapHints: {
            "5": "又把 3.6×5 多乘了一次 2 啦！3.6×5＝18 已经是去掉“÷2”后的乘积，直接用 18÷7.2（或看底扩大到 2 倍、高除以 2）。",
            "10": "底从 3.6 cm 扩大到 2 倍变成 7.2 cm，面积不变，高 5 cm 要除以 2，不是乘 2 哦！"
          },
          hint1: "看底的倍数关系：新底 7.2 cm 是原底 3.6 cm 的 2 倍，面积相等时，原来的高 5 cm 除以 2 是多少？",
          steps: [
            "第一步：两边同时去掉“÷2”，得到 底₁×高₁ ＝ 3.6 × 5 ＝ 18。",
            "第二步：求第二个三角形的高 ＝ 18 ÷ 7.2（或看 7.2 ÷ 3.6 ＝ 2，直接算 5 ÷ 2）。",
            "第三步：算出小数结果后代入验算（7.2 × 高 是否等于 18），再填入答案。"
          ]
        },
        {
          id: "km2-q3",
          tag: "原卷错题 · 底和高同时扩大",
          kind: "choice",
          prompt: "一个三角形的底和高都扩大到原来的 3 倍，它的面积扩大到原来的多少倍？",
          options: [
            "3 倍",
            "6 倍",
            "9 倍",
            "4.5 倍"
          ],
          answer: "9 倍",
          hint1: "代一组简单数字算一算最清楚：假设原来底＝1、高＝2（原面积＝1），现在底和高都乘 3 变成新底＝3、新高＝6，算算新面积是多少？",
          steps: [
            "第一步（假设简单数）：设原来三角形底＝1、高＝2，原面积 ＝ 1 × 2 ÷ 2 ＝ 1。",
            "第二步（算出变化后面积）：底和高都扩大到 3 倍，新底 ＝ 3，新高 ＝ 6，新面积 ＝ 3 × 6 ÷ 2 ＝ 9。",
            "第三步：新面积是原面积的 3 × 3 ＝ 9 倍。请回到题目选出正确选项。"
          ]
        },
        {
          id: "km2-q4",
          tag: "易错对比 · 底扩大同时高缩小",
          kind: "input",
          prompt: "一个平行四边形的底扩大到原来的 4 倍，高缩小到原来的一半（即除以 2），它的面积扩大到原来的几倍？",
          answers: ["2", "2倍", "两倍"],
          unit: "倍",
          placeholder: "输入倍数",
          trapHints: {
            "4": "只算了底扩大到 4 倍，别忘了高还同时缩小到原来的一半（÷2）哦！",
            "8": "看清题意：高是【缩小】到原来的一半（÷2），不是扩大到 2 倍哦！"
          },
          hint1: "同样代简单数字验算：设原平行四边形底＝1、高＝2（原面积＝2）；新底＝1×4＝4，新高＝2÷2＝1，新面积是原面积的几倍？",
          steps: [
            "第一步：设原来底＝1、高＝2，平行四边形原面积 ＝ 1 × 2 ＝ 2。",
            "第二步：变化后新底 ＝ 1 × 4 ＝ 4，新高 ＝ 2 ÷ 2 ＝ 1，新面积 ＝ 4 × 1 ＝ 4。",
            "第三步：用新面积 4 除以原面积 2（4 ÷ 2 ＝ 2 倍），填入输入框。"
          ]
        }
      ]
    },
    {
      id: "km3",
      subject: "math",
      subjectLabel: "数学",
      code: "数学重点 3",
      title: "梯形与平行线间找等面积三角形 & 方格图先标实际厘米数",
      minutes: 9,
      sourceTag: "小卷子(20)填空(4) · 小卷子(20)简答(3)",
      errorIds: ["梯形中找等面积三角形", "方格图求空白部分面积"],
      coachAudioId: "km3-coach",
      diagnosis: {
        wrongSnapshot: "① 梯形 ABCD 下底中点 E，找与阴影 △CEB 面积相等的三角形只填了 2 个（漏数 1 个）；② 16 格大正方形周长 32 cm，求四角空白三角形面积时把 1 格(2cm)与 3 格(6cm)混算成 3×2÷2×4＝12。",
        rootWhy: "找等面积三角形时没有分类按顺序数，容易漏掉同底或等底的情况；做方格图面积题时，没有先在图形边上写出实际是几厘米，列式时一边用了“3 格”，另一边用了“每格 2 厘米”，把格数和厘米数混在了一起。",
        oneRule: "在平行线间找等面积三角形，按【同底等高】和【等底同高】两类按顺序找全；方格图先算出 1 格长几厘米，在边上【写出实际厘米数】再列式计算面积。"
      },
      diagramId: "km3",
      guidedCheck: {
        prompt: "想一想：4×4 方格拼成的大正方形周长是 32 cm，角上直角三角形两条直角边分别是 1 格和 3 格。列面积算式之前，怎样做最不容易算错？",
        options: [
          "直接拿 1×3÷2 算出格数就写答句",
          "把 3 格和每格 2 cm 混着写成 3×2÷2",
          "先算出 1 小格边长＝32÷4÷4＝2 cm，马上在图边把 1 格标成“2 cm”、3 格标成“6 cm”，列式时只用厘米数"
        ],
        answerIndex: 2,
        explain: "只要先在图边写清楚“2 cm”和“6 cm”，列式就是 2×6÷2×4＝24 cm²，不会再把“3 格”误当成“3 厘米”去计算。"
      },
      mantra: {
        title: "分三步默记要点",
        full: "平行线间找等面积三角形，按【同底等高】和【等底同高】两类按顺序找全；方格图先在边上写出【实际几厘米】，再列式算面积。"
      },
      voiceDrill: [],
      questions: [
        {
          id: "km3-q1",
          tag: "原卷错题 · 梯形中找等面积三角形",
          kind: "input",
          prompt: "在梯形 ABCD 中，上底 CD 平行于下底 AB（CD＜AB），E 是下底 AB 的中点，连接 DE、CE、AC、BD。除了阴影三角形 △CEB 本身以外，图中与 △CEB 面积相等的三角形一共有几个？",
          answers: ["3", "3个", "三个"],
          unit: "个",
          placeholder: "输入个数",
          trapHints: {
            "2": "还漏数了 1 个哦！分两类按顺序数一数：第一类【同底等高】以 EB 为底（顶点换到 D 有 1 个）；第二类【等底同高】以 AE 为底（AE＝EB，上底有 D、C 两个顶点，能连出几个？）。",
            "4": "注意 △CEB 本身要除外，而且上底 CD＜EB，以 CD 为底的 △DCE 面积比 △CEB 小，不算在内哦！",
            "1": "不止同底的 △DEB 哦！别忘了 E 是 AB 中点，左半边 AE＝EB，以 AE 为底、顶点在 CD 上的三角形也是等底同高！"
          },
          hint1: "两条平行线之间的高都相等！分两类按顺序找：① 以 EB 为底（同底等高，顶点换到 D）；② 以 AE 为底（AE＝EB 等底同高，顶点分别取 D 和 C）。",
          steps: [
            "第一步（第一类：同底等高）：固定底边 EB，上底平行线上除了 C 还有顶点 D，找到第 1 个：△DEB。",
            "第二步（第二类：等底同高）：因为 E 是中点，AE ＝ EB；以 AE 为底，上底平行线上有 D、C 两个顶点，找到 △ADE 和 △ACE（共 2 个）。",
            "第三步：两类合起来一共 1 ＋ 2 ＝ 3 个（上底 CD＜EB，以 CD 为底的三角形面积不相等），填入输入框。"
          ]
        },
        {
          id: "km3-q2",
          tag: "同类练习 · 平行线间找等面积三角形",
          kind: "input",
          prompt: "直线 l₁ 平行于 l₂，在 l₂ 上依次取 A、E、B 三点使 AE＝EB；在平行线 l₁ 上有 C、D、F 三个不同顶点，分别与 A、E、B 连成三角形。除 △CEB 本身外，与 △CEB 面积相等的三角形有几个？",
          answers: ["5", "5个", "五个"],
          unit: "个",
          placeholder: "输入个数",
          trapHints: {
            "3": "不要记上一题的数字 3 哦！这里上面那条平行线有 C、D、F 三个顶点，按【同底 EB】和【等底 AE】两类重新数一遍！",
            "4": "快数齐了，还差 1 个！检查第二类（以 AE 为底）：顶点分别取 C、D、F 三个点时，3 个都不和 △CEB 重合哦！",
            "6": "2 段相等的底 × 3 个顶点 ＝ 6 个等面积三角形没错，但题目问【除 △CEB 本身外】，记得减去它自己这 1 个！"
          },
          hint1: "按两类清楚地数：① 底取 EB 时，上排 C、D、F 去掉 C 本身有几个？② 底取 AE 时，上排 C、D、F 能连出几个？",
          steps: [
            "第一步（第一类：同底 EB）：顶点在 l₁ 上可选 D、F（C 是 △CEB 本身除外），共 2 个（△DEB、△FEB）。",
            "第二步（第二类：等底 AE）：因为 AE＝EB，顶点在 l₁ 上取 C、D、F 面积都与 △CEB 相等，共 3 个（△CAE、△DAE、△FAE）。",
            "第三步：把两类的个数相加，填入输入框。"
          ]
        },
        {
          id: "km3-q3",
          tag: "原卷错题 · 方格图先标实际厘米数",
          kind: "input",
          prompt: "大正方形由 16 个相等的小正方形（4×4 方格）组成，大正方形周长是 32 cm。四个角上各有一个直角边分别为 1 格和 3 格的空白直角三角形，求四个角【空白部分】的总面积是多少 cm²？",
          answers: ["24", "24cm²", "24cm2", "24平方厘米"],
          unit: "cm²",
          placeholder: "输入空白总面积",
          trapHints: {
            "12": "注意不要把“格数”和“厘米数”混在一起算哦！1 格＝2 cm，3 格不是 3 cm，而是 3×2＝6 cm！请用实际长度 2 cm 和 6 cm 重新算一次。",
            "6": "6 cm² 只是【1 个角】空白三角形的面积，大正方形四个角一共有 4 个同样大的空白三角形哦！",
            "36": "大正方形边长是 32÷4＝8 cm，每小格边长是 8÷4＝2 cm，先写出每条直角边的实际厘米数再算。",
            "40": "40 cm² 是中间围成的阴影正方形面积（64－24＝40），题目问的是四个角【空白部分】的总面积哦！"
          },
          hint1: "按三步算清楚：① 大正方形边长 32÷4＝8 cm，除以 4 格得 1 格＝2 cm；② 把“1 格、3 格”都换算成实际几厘米；③ 算 1 个角的面积再乘 4。",
          steps: [
            "第一步（求 1 小格边长）：大正方形边长 ＝ 32 ÷ 4 ＝ 8（cm）；4×4 方格每边有 4 格，1 小格边长 ＝ 8 ÷ 4 ＝ 2（cm）。",
            "第二步（标出实际厘米数）：每个空白直角三角形的两条直角边分别是 1 格 ＝ 2 cm，3 格 ＝ 3 × 2 ＝ 6 cm。",
            "第三步（算 4 个角总面积）：先算 1 个三角形面积（2 × 6 ÷ 2 ＝ 6 cm²），再乘 4 个角，填入输入框。"
          ]
        },
        {
          id: "km3-q4",
          tag: "同类练习 · 3×3 方格图求面积",
          kind: "input",
          prompt: "大正方形由 9 个相等的小正方形（3×3 方格）组成，大正方形周长是 36 cm。在四个角各剪去一个直角边分别为 1 格和 2 格的直角三角形，求剪去的四个三角形总面积是多少 cm²？",
          answers: ["36", "36cm²", "36cm2", "36平方厘米"],
          unit: "cm²",
          placeholder: "输入四个角总面积",
          trapHints: {
            "12": "又把“2 格”直接当成 2 cm 算啦！这里 1 格＝3 cm，所以 2 格的实际长度是 2×3＝6 cm！",
            "9": "9 cm² 只是 1 个角的三角形面积，别忘了四个角一共剪去了 4 个！",
            "4": "4 只是四个三角形合起来占的【小方格格数】，每 1 小格的面积是 3×3＝9 cm²，不是 1 cm² 哦！"
          },
          hint1: "这次是 9 格（3×3 方格）！先算大正方形边长 36÷4＝9 cm，再除以 3 格算出 1 小格是几厘米，把 1 格、2 格都换成厘米再列式。",
          steps: [
            "第一步（求 1 小格边长）：大正方形边长 ＝ 36 ÷ 4 ＝ 9（cm）；3×3 方格每边 3 格，1 小格边长 ＝ 9 ÷ 3 ＝ 3（cm）。",
            "第二步（标出实际厘米数）：每个直角三角形两条直角边的实际长度分别是 1 格 ＝ 3 cm，2 格 ＝ 2 × 3 ＝ 6 cm。",
            "第三步：算出 1 个三角形面积（3 × 6 ÷ 2 ＝ 9 cm²），再乘 4 个角，填入输入框。"
          ]
        }
      ]
    },
    {
      id: "km4",
      subject: "math",
      subjectLabel: "数学",
      code: "数学重点 4",
      title: "组合图形先圈所求部分 · 分段平均数 & 速度单位写法",
      minutes: 10,
      sourceTag: "小卷子(20)/(22)应用题 · 周练卷(10)平均数与行程问题",
      errorIds: ["组合图形求空白面积", "三角形花圃求株数", "分段平均数计算", "速度单位书写"],
      coachAudioId: "km4-coach",
      diagnosis: {
        wrongSnapshot: "① 求空白面积时算出阴影面积 130 就直接作答；② 花圃高 20 米看成 50 米，订正算出 500 后单位误写成 m²；③ 前 3 个月平均工资误乘 4，且 3800－2700 算成 1140；④ 速度单位写成 70(km/时) 和 125(米)。",
        rootWhy: "应用题列式思路其实很清楚，扣分主要出在审题和最后写单位：做题前没圈出问的是“空白”还是“多少株”，算分段总和时没有对准对应的月数，写速度单位时把中英文符号混写在一起或漏写了“/分”。",
        oneRule: "做题前先圈出求【空白还是阴影、最终单位是什么】；分段平均数按【总和＝平均数×对应月数】计算并用加法验算；速度单位写【千米/时】或【米/分】（也可写 km/h、m/min），中英文符号不混写。"
      },
      diagramId: "km4",
      guidedCheck: {
        prompt: "想一想：两道行程题分别问“乙车平均每小时行多少千米”（得数 70）和“妈妈平均每分钟骑多少米”（得数 125），下面哪组答案的单位写法完全规范？",
        options: [
          "70 km/时 与 125 米",
          "70 千米/时（或 70 km/h）与 125 米/分",
          "70 千米 与 125 m/分"
        ],
        answerIndex: 1,
        explain: "凡是问“平均每小时/每分钟行多少”，求的都是速度，单位要写成“路程/时间”（千米/时、米/分），而且要么全写中文（千米/时、米/分），要么全写英文符号（km/h、m/min），不混写成 km/时，也不能只写“米”。"
      },
      mantra: {
        title: "分三步默记要点",
        full: "先圈出求【空白还是阴影】；分段平均数用【平均数×对应月数】，算完用【加法验算】；速度单位写【千米/时或米/分】，中英文符号不混写。"
      },
      voiceDrill: [],
      questions: [
        {
          id: "km4-q1",
          tag: "原卷错题 · 组合图形求空白面积",
          kind: "input",
          prompt: "正方形 ABCD 边长是 20 mm，内部阴影三角形的底 EF＝13 mm、高等于正方形边长 20 mm。求正方形内【空白部分】的面积是多少 mm²？",
          answers: ["270", "270mm²", "270mm2", "270平方毫米"],
          unit: "mm²",
          placeholder: "输入空白部分面积",
          trapHints: {
            "130": "看清题目求的是哪一部分哦！130 mm² 是【阴影三角形】的面积，题目问的是【空白部分】的面积，还要用正方形总面积减去 130！",
            "140": "正方形面积是 20×20＝400，阴影三角形面积记得除以 2（13×20÷2＝130，不是 260），再用 400 减去 130！",
            "400": "400 mm² 是整个正方形的面积，还要减去里面的阴影三角形面积才是空白部分面积哦。"
          },
          hint1: "先看清题目问的是【空白部分】：空白面积 ＝ 正方形面积（20×20）－ 阴影三角形面积（13×20÷2），算出 130 后别忘了做减法。",
          steps: [
            "第一步（算正方形总面积）：正方形 ABCD 面积 ＝ 20 × 20 ＝ 400（mm²）。",
            "第二步（算阴影部分面积）：阴影三角形面积 ＝ 13 × 20 ÷ 2 ＝ 130（mm²）。",
            "第三步（求空白部分面积）：用正方形面积 400 减去阴影面积 130，把得数填入输入框。"
          ]
        },
        {
          id: "km4-q2",
          tag: "原卷错题 · 分段平均数与加法验算",
          kind: "input",
          prompt: "某人前 3 个月平均每月工资 900 元，加上第 4 个月后，这 4 个月的月平均收入变成 950 元。求他【第 4 个月】收入多少元？（算完请用加法验算！）",
          answers: ["1100", "1100元"],
          unit: "元",
          placeholder: "输入第4个月收入",
          trapHints: {
            "200": "注意对应月数哦！前 3 个月的总工资只能乘 3（900×3），不能乘 4（950×4－900×4）！",
            "1140": "减法算错了一位，用加法验算一下：2700 ＋ 1140 ＝ 3840 ≠ 3800！十位上是 0－0＝0，请重新减一次！",
            "925": "不能把两个平均数直接相加除以 2 哦！要用“4 个月总收入 － 前 3 个月总收入”来求第 4 个月收入。"
          },
          hint1: "对准每段的实际月数：第 4 个月收入 ＝ 4 个月总和（950×4）－ 前 3 个月总和（900×3），写答案前把得数加回 2700 看看等不等于 3800。",
          steps: [
            "第一步（算 4 个月总和）：950 × 4 ＝ 3800（元）。",
            "第二步（算前 3 个月总和）：前 3 个月有 3 个月，所以 900 × 3 ＝ 2700（元）。",
            "第三步（相减并用加法验算）：3800 － 2700 ＝ 1100（元），验算 1100 ＋ 2700 ＝ 3800（元），填入输入框。"
          ]
        },
        {
          id: "km4-q3",
          tag: "原卷错题 · 速度单位规范写法",
          kind: "input",
          prompt: "甲、乙两车从相距 600 千米的两地同时相向开出，4 小时相遇。甲车速度是 80 千米/时，乙车平均每小时行多少千米？（请将【得数与速度单位】一起输入，如 80千米/时）",
          answers: ["70千米/时", "70km/h", "70 千米/时", "70 km/h"],
          placeholder: "输入得数+速度单位，如 80千米/时",
          strictCheck: "unit-kmh",
          trapHints: {
            "70km/时": "注意单位不要中英文混写哦！km 是英文符号，“时”是中文汉字，请统一写成全中文（70千米/时）或全英文（70km/h）。",
            "70千米/h": "单位中英文混写啦！请统一写全中文 70千米/时，或全英文 70km/h。",
            "70": "得数 70 算对了！本题同时练习【速度单位】的规范写法，请把速度单位一起填进去。",
            "70千米": "少了斜杠和时间！“平均每小时行多少千米”求的是速度，单位要写成 70千米/时（或 70km/h）。"
          },
          hint1: "先用总路程÷相遇时间（600÷4＝150）算出速度和，再减甲车速度 80；写单位时统一用“千米/时”或“km/h”，不要中英文混写。",
          steps: [
            "第一步（求速度和）：两车 4 小时共行 600 千米，速度和 ＝ 600 ÷ 4 ＝ 150（千米/时）。",
            "第二步（求乙车速度）：150 － 80 ＝ 70。",
            "第三步（写好速度单位）：统一写全中文【70千米/时】或全英文符号【70km/h】，不写成 km/时。请将得数和单位一起填入。"
          ]
        },
        {
          id: "km4-q4",
          tag: "原卷错题 · 速度单位写全时间",
          kind: "input",
          prompt: "孩子步行以 75 米/分的速度先走 10 分钟后，妈妈从家骑车追赶，15 分钟追上。求妈妈平均每分钟骑多少米？（请将【得数与速度单位】一起输入）",
          answers: ["125米/分", "125m/min", "125 米/分", "125 m/min"],
          placeholder: "输入得数+完整速度单位",
          strictCheck: "unit-mmin",
          trapHints: {
            "125米": "注意看问题！“125米”是路程单位，题目问“平均每分钟骑多少米”求的是速度，单位要带上时间写成 125米/分！",
            "125m": "漏写了时间部分“/min”！速度单位要写成“路程/时间”，请写 125米/分 或 125m/min。",
            "125m/分": "中英文符号混写啦！请统一全中文 125米/分，或全英文 125m/min。",
            "125米/min": "中英文符号混写啦！请统一全中文 125米/分，或全英文 125m/min。",
            "125": "得数 125 算对了！请把速度单位（米/分 或 m/min）一起补完整。"
          },
          hint1: "追上时两人走的总路程相等：步行一共走了 10＋15＝25 分钟，算出总路程再除以妈妈骑车的 15 分钟；最后看清“平均每分钟骑多少米”要写速度单位“米/分”。",
          steps: [
            "第一步（算追上时的总路程）：妈妈追上时，步行一共走了 10 ＋ 15 ＝ 25（分钟），总路程 ＝ 75 × 25 ＝ 1875（米）。",
            "第二步（算妈妈骑车速度）：妈妈用 15 分钟骑完 1875 米，1875 ÷ 15 ＝ 125。",
            "第三步（写完整速度单位）：问“平均每分钟骑多少米”，单位写成【米/分】（或【m/min】），不能只写“米”。请把得数和单位一起填入。"
          ]
        },
        {
          id: "km4-q5",
          tag: "原卷错题 · 核对数据与最终单位",
          kind: "choice",
          prompt: "一块三角形花圃底是 25 米、高是 20 米。如果每株鲜花占地 0.5 平方米，这块花圃一共可以种鲜花多少？（注意核对题目数字与所求单位！）",
          options: [
            "1250 株",
            "500 m²",
            "500 株",
            "250 株"
          ],
          answer: "500 株",
          hint1: "分三步仔细核对：① 看清题干高是 20 米（不要看成 50 米）；② 面积 250 平方米里每 0.5 平方米种 1 株，用 250 ÷ 0.5；③ 最后问的是鲜花数量，用什么单位？",
          steps: [
            "第一步（核对数字算面积）：底＝25 米、高＝20 米，三角形花圃面积 ＝ 25 × 20 ÷ 2 ＝ 250（平方米）。",
            "第二步（算鲜花数量）：每株占地 0.5 平方米，可种数量 ＝ 250 ÷ 0.5 ＝ 500。",
            "第三步（核对单位）：问题求的是种多少鲜花，单位是【株】，不是面积单位 m²。请回到题目选出正确选项。"
          ]
        }
      ]
    },
    {
      id: "ke1",
      subject: "english",
      subjectLabel: "英语",
      code: "英语重点 1",
      title: "一般过去时 didn't 并列否定句 & did 特殊疑问句",
      minutes: 9,
      sourceTag: "U6–U7 课后评价 · 改写否定句 #2 & 划线部分提问 #6",
      errorIds: ["过去时并列否定句改写", "过去时划线部分提问"],
      coachAudioId: "ke1-coach",
      diagnosis: {
        wrongSnapshot: "① They filmed me and gave me tips. 改否定句先写 and didn't give，订正时仍多写了一个 didn't（or didn't give）；② 划线提问初做写成 What did ... said?，订正时漏写问号写成了句号。",
        rootWhy: "同一个主语做两个并列动作时，主语后面的一个 didn't 已经同时管住后面的两个动词了，不需要在第二个动词前再重复写 didn't；写特殊疑问句时，助动词 did 后面要把过去式改回动词原形，并且疑问句句末要写问号。",
        oneRule: "主语后一个【didn't】后接两个并列【动词原形】，肯定句的 and 改为【or】，不重复写 didn't；有助动词【did】时后面的动词用原形，疑问句句末加【问号 ?】。"
      },
      diagramId: "ke1",
      guidedCheck: {
        prompt: "想一想：把一般过去时并列句“主语 + 过去式A + and + 过去式B”改成否定句，最规范、地道的写法是哪一种？",
        options: [
          "主语 + didn't + 原形A + and + didn't + 原形B",
          "主语 + didn't + 原形A + or + didn't + 原形B",
          "主语 + didn't + 原形A + or + 原形B（一个 didn't 后接两个并列原形动词，and 改 or，不重复写 didn't）"
        ],
        answerIndex: 2,
        explain: "主语后面的一个 didn't 已经表示“过去没有做”了，后面的两个并列动词都用原形，并用 or 连接，不需要再写第二个 didn't。"
      },
      mantra: {
        title: "分三步默记要点",
        full: "主语后一个【didn't】接两个并列【原形动词】，【and 改 or】，不重复写 didn't；有【did】时动词用原形，疑问句句末加【问号】。"
      },
      voiceDrill: [
        {
          audioId: "ke1-s1",
          en: "They didn't film me or give me tips.",
          zh: "主语后一个 didn't 后接 film 和 give 两个动词原形，and 改 or，不重复写 didn't。"
        },
        {
          audioId: "ke1-s2",
          en: "He didn't sing or dance at the party.",
          zh: "同类例句：sang 和 danced 在 didn't 后面都改回原形 sing or dance。"
        },
        {
          audioId: "ke1-s3",
          en: "What did Tom say? What did she buy yesterday?",
          zh: "特殊疑问句有 did 时，后面的动词用原形 say / buy，句末写问号“?”。"
        }
      ],
      questions: [
        {
          id: "ke1-q1",
          tag: "原卷错题 · 过去时并列否定句",
          kind: "input",
          prompt: "将原句改为一般过去时否定句（请输入完整英文句子，注意连词变化与句末句号）：They filmed me and gave me tips.",
          answers: [
            "They didn't film me or give me tips.",
            "They did not film me or give me tips."
          ],
          placeholder: "They didn't ...",
          strictCheck: "en-exact",
          trapHints: {
            "They didn't film me or didn't give me tips.": "and 改成 or 很对！但前面的 didn't 已经同时管住两个并列动作了，把第二个 didn't 去掉就完全正确啦！",
            "They didn't film me and didn't give me tips.": "有两处需要修改：① 否定句里并列连词 and 要改为 or；② 去掉后面重复的第二个 didn't！",
            "They didn't film me and give me tips.": "两个动词都正确改回原形啦！只差连词：否定句里的并列连词要把 and 改成 or。",
            "They didn't filmed me or gave me tips.": "didn't 后面要接动词原形，filmed 和 gave 都要改回原形 film 和 give 哦！",
            "They didn't film me or give me tips": "单词全部正确！别忘了英文陈述句结尾要加上句号“.”。"
          },
          hint1: "按三点检查：① filmed→film、gave→give 都改回原形了吗？② and 改成 or 了吗？③ give 前面不重复写 didn't。",
          steps: [
            "第一步（加助动词改原形）：在主语 They 后加 didn't，第一个动词 filmed 改回原形 film。",
            "第二步（改连词接第二个原形）：肯定句的连词 and 在否定句中改为 or；第二个动词 gave 改回原形 give（前面不再写 didn't）。",
            "第三步：通读一遍并加上句末句号“.”，在输入框写出完整句子。"
          ]
        },
        {
          id: "ke1-q2",
          tag: "原卷错题 · 过去时特殊疑问句",
          kind: "input",
          prompt: "对括号内部分提问（写出完整英文特殊疑问句，注意动词原形与句末标点）：Tom said (\"Where there is a will, there is a way.\")",
          answers: [
            "What did Tom say?",
            "What did he say?"
          ],
          placeholder: "What did ...",
          strictCheck: "en-exact",
          trapHints: {
            "What did Tom said?": "句子里已经有过去时助动词 did 了，后面的过去式 said 要改回动词原形 say 哦！",
            "What did Tom say.": "注意句末标点！这是特殊疑问句，句末一定要写问号“?”，不能写句号“.”！",
            "What did Tom said.": "有两处要注意：① did 后面的 said 要改回原形 say；② 疑问句末尾要用问号“?”！",
            "What did Tom say": "单词和动词原形都写对了！最后一步：给疑问句末尾加上问号“?”。"
          },
          hint1: "对说的内容提问用 What 开头 ＋ 过去时助动词 did ＋ 主语 Tom ＋ 动词原形 ＋ 句末问号“?”。",
          steps: [
            "第一步（选疑问词与助动词）：括号里是说的话，疑问词用 What；原句 said 是一般过去时，助动词用 did。",
            "第二步（动词改回原形）：有 did 时动词用原形，把主语 Tom 后面的过去式 said 改为 say。",
            "第三步（检查标点）：确认疑问句句末是问号“?”，在输入框写出完整句子。"
          ]
        },
        {
          id: "ke1-q3",
          tag: "同类练习 · 过去时并列否定句",
          kind: "choice",
          prompt: "把“He sang and danced at the party.”改为一般过去时否定句，完全正确的一项是：",
          options: [
            "He didn't sing or didn't dance at the party.",
            "He didn't sang or danced at the party.",
            "He didn't sing or dance at the party.",
            "He didn't sing and dance at the party."
          ],
          answer: "He didn't sing or dance at the party.",
          hint1: "按三点核对：① sang 和 danced 都改回原形了吗？② and 改成 or 了吗？③ 有没有重复写第二个 didn't？",
          steps: [
            "第一步：主语 He 后加 didn't，不规则过去式 sang 改回原形 sing，规则过去式 danced 改回原形 dance。",
            "第二步：否定句中连接两个并列动作把 and 改为 or，且 dance 前面不再加 didn't。",
            "第三步：对照“didn't + 原形A + or + 原形B”，选出正确句子。"
          ]
        },
        {
          id: "ke1-q4",
          tag: "同类练习 · 过去时划线提问",
          kind: "input",
          prompt: "对括号内部分提问（输入完整英文疑问句，注意过去式 bought 改原形、保留时间词及句末问号）：She bought (a book) yesterday.",
          answers: ["What did she buy yesterday?"],
          placeholder: "What did she ...",
          strictCheck: "en-exact",
          trapHints: {
            "What did she bought yesterday?": "前面已经有助动词 did 了，后面的过去式 bought 要改回原形 buy 哦！",
            "What did she buy yesterday.": "看清句末标点：特殊疑问句结尾要用问号“?”，不能写句号“.”！",
            "What did she buy?": "漏抄了原句末尾的时间词 yesterday 哦！除了提问部分以外，原句其余词语要写完整。",
            "What did she buy yesterday": "句子全对，只差句末的问号“?”啦！"
          },
          hint1: "三项检查：① bought 的原形是什么？② 原句末尾的 yesterday 写上了吗？③ 句末加问号“?”了吗？",
          steps: [
            "第一步：提问部分 a book 是物品，用 What 提问；原句 bought 是过去式，加助动词 did。",
            "第二步：主语 she 后面把过去式 bought 改回原形 buy，并抄上句末时间状语 yesterday。",
            "第三步：在句末加上问号“?”，填入输入框。"
          ]
        },
        {
          id: "ke1-q5",
          tag: "易错对比 · 一般过去时句子检查",
          kind: "choice",
          prompt: "下面四个一般过去时句子中，哪一句的语法和标点【全部正确】？",
          options: [
            "We didn't watch TV or didn't play games last night.",
            "What did your grandpa told you last week?",
            "Where did they went yesterday.",
            "We didn't watch TV or play games last night."
          ],
          answer: "We didn't watch TV or play games last night.",
          hint1: "逐句检查三个要点：有没有重复写第二个 didn't？did 后面有没有误用过去式（told / went）？问句末尾是不是问号？",
          steps: [
            "第一步：检查含 didn't 的否定句——一个 didn't 后接 watch 和 play 两个原形并用 or 连接，重复写第二个 didn't 的不对。",
            "第二步：检查含 did 的特殊疑问句——did 后面的 told（应为 tell）、went（应为 go）没改回原形，且用句号结尾的也不对。",
            "第三步：选出语法和标点都完全正确的一句。"
          ]
        }
      ]
    },
    {
      id: "ke2",
      subject: "english",
      subjectLabel: "英语",
      code: "英语重点 2",
      title: "介词后动词加 -ing · 过去式拼写（taught / discovered）& were 发音辨析",
      minutes: 8,
      sourceTag: "U6–U7 课后评价 · 语音辨析 #3 & 词形填空 #4–#6",
      errorIds: ["介词后接动词 -ing", "teach 与 discover 过去式", "were 元音发音辨析"],
      coachAudioId: "ke2-coach",
      diagnosis: {
        wrongSnapshot: "① afraid of 后直接填原形 fail；② teach 过去式误拼成 tought；③ discover 过去式漏掉原形末尾的 -er 拼成 discoved；④ where / were / wear / there 发音辨析误选 there。",
        rootWhy: "填词时只看了括号里的动词，没注意空格前面有介词 of；记过去式拼写时把 teach（含字母 a，变 taught）和 think（变 thought）记混了，又把规则动词 discover 词尾的 -er 漏写了；were 看着和 where 字母相近，没注意它单独读 /ɜː/。",
        oneRule: "介词（of / at / in / for）后面的动词要加【-ing】；原形含 a 的 teach / catch 过去式写【aught】（taught / caught），不含 a 的 think / buy 写【ought】；规则动词先【完整写好原形】再加 -ed（discovered）；were 发【/ɜː/】音。"
      },
      diagramId: "ke2",
      guidedCheck: {
        prompt: "想一想：记忆 teach 和 discover 的过去式拼写时，下面哪种记法最清楚、最不容易拼错？",
        options: [
          "teach 原形里有字母 a → 过去式写 t-a-u-g-h-t；discover 原形词尾是 -er → 先完整写完 8 个字母 discover 再加 -ed",
          "所有不规则过去式都写 ought；长单词加 ed 时可以删掉中间的 er",
          "teach 直接加 ed 变 teached；discover 不用加 ed"
        ],
        answerIndex: 0,
        explain: "看原形里的字母特点最清楚：teach / catch 原形里都有字母 a，过去式也保留 a（taught / caught），而 think / buy 没有 a 才写 ought（thought / bought）；discover 词尾是 -er，原形一个字母不少，直接在后面加 -ed。"
      },
      mantra: {
        title: "分三步默记要点",
        full: "介词（of / at / in / for）后动词加【-ing】；teach 含 a 变【taught】，discover 先写全【原形 -er】再加 ed；were 单独读【/ɜː/】。"
      },
      voiceDrill: [
        {
          audioId: "ke2-s1",
          en: "Tom is afraid of failing, but he still tries again and again.",
          zh: "注意空格前面的介词 of，介词后面的动词加 -ing：afraid of failing。"
        },
        {
          audioId: "ke2-s2",
          en: "When I was little, my mum taught me how to read and write.",
          zh: "teach 原形带有字母 a，过去式拼作 t-a-u-g-h-t：taught。"
        },
        {
          audioId: "ke2-s3",
          en: "Newton thought hard and later he discovered the law of gravity.",
          zh: "think 变 thought（o-u-g-h-t）；discover 先写完整原形 -er 再加 -ed：discovered。"
        },
        {
          audioId: "ke2-s4",
          en: "were — where, wear, there.",
          zh: "were 读 /ɜː/（和 her 元音相同）；where、wear、there 都读 /eə/。"
        }
      ],
      questions: [
        {
          id: "ke2-q1",
          tag: "原卷错题 · 介词后动词加 -ing",
          kind: "input",
          prompt: "用括号内单词的适当形式填空：Tom is afraid of ______ (fail), but he still tries again and again.",
          answers: ["failing"],
          placeholder: "输入正确词形",
          strictCheck: "en-exact",
          trapHints: {
            "fail": "看一看空格前面紧挨着的词：of 是介词！介词（of / at / in / for）后面接动词时，要加 -ing 变成动名词形式。",
            "failling": "fail 中间是两个元音字母 ai，直接加 -ing 即可，不需要双写 l 哦！",
            "failed": "空格前面是介词 of，介词后面接动词 -ing 形式（be afraid of doing sth.），不用过去式 -ed 哦。"
          },
          hint1: "先圈出空格左边紧挨着的介词 of！在英语里，of / at / in / for 后面接动词要加什么词尾？",
          steps: [
            "第一步（看前面的词）：空格前紧挨着介词 of（固定搭配 be afraid of...）。",
            "第二步（用语法规则）：介词后面的动词要变成动名词 -ing 形式。",
            "第三步：在原形 fail 后面直接加上 -ing，填入输入框。"
          ]
        },
        {
          id: "ke2-q2",
          tag: "原卷错题 · taught 过去式拼写",
          kind: "input",
          prompt: "用括号内单词的适当形式填空（注意过去时间与 au / ou 拼写）：When I was little, my mum ______ (teach) me how to read and write.",
          answers: ["taught"],
          placeholder: "输入 teach 的过去式",
          strictCheck: "en-exact",
          trapHints: {
            "tought": "注意元音字母哦！原形 teach 里面有字母【a】，它的过去式也是 a 开头（t-a-u-g-h-t），不是 o-u-g-h-t！",
            "thought": "thought 是 think（思考）的过去式！这里是妈妈“教”（teach，原形含 a）我读写，过去式是 taught 哦。",
            "teached": "teach 是不规则动词，不能直接加 -ed，它的过去式是 taught。",
            "teach": "前半句 When I was little（当我小时候）表示过去的时间，teach 要用过去式哦！"
          },
          hint1: "When I was little 表示一般过去时；再看一眼原形 t-e-a-c-h 里有字母 a，过去式用 aught 还是 ought？",
          steps: [
            "第一步（看时间定过去时）：When I was little 表示事情发生在过去，用一般过去时。",
            "第二步（看原形字母拼写）：原形 teach 含字母 a（和 catch→caught 一样），过去式拼作 taught（区分不含 a 的 think→thought）。",
            "第三步：检查 6 个字母拼写无误后填入输入框。"
          ]
        },
        {
          id: "ke2-q3",
          tag: "原卷错题 · discovered 过去式拼写",
          kind: "input",
          prompt: "用括号内单词的适当形式填空（注意先把原形字母写完整）：Newton thought hard and later he ______ (discover) the law of gravity.",
          answers: ["discovered"],
          placeholder: "输入 discover 的过去式",
          strictCheck: "en-exact",
          trapHints: {
            "discoved": "漏掉了原形末尾的 -er 两个字母哦！原形是 discover（8 个字母），先把 discover 完整写好，再在后面加 -ed！",
            "discover": "前半句 Newton thought hard 是一般过去时，and later 连接的动作也要用一般过去时哦！",
            "discoverd": "discover 末尾字母是 r 不是 e，变过去式时要加上完整的 -ed 两个字母！"
          },
          hint1: "Newton thought hard 说明是一般过去时；discover 是规则动词，先把括号里的 8 个原形字母完整写出来，再在词尾加哪两个字母？",
          steps: [
            "第一步（判断时态）：前半句 thought 是过去式，and later 后面的动词同样用一般过去时。",
            "第二步（先写全原形再加词尾）：discover 是规则动词，先完整保留原形 discover（词尾 -er 不能漏），再直接加 -ed。",
            "第三步：按音节 dis-cov-er-ed 核对共 10 个字母，填入输入框。"
          ]
        },
        {
          id: "ke2-q4",
          tag: "原卷错题 · were 发音辨析",
          kind: "choice",
          prompt: "语音辨析：选出下列四个单词中元音发音与其他三个【不同】的一项：",
          options: [
            "where",
            "were",
            "wear",
            "there"
          ],
          answer: "were",
          hint1: "轻声读一遍对比元音：哪一个词读 /ɜː/（和 her 元音一样），另外三个都读双元音 /eə/（和 air 元音一样）？",
          steps: [
            "第一步：读 where /weə/、wear /weə/、there /ðeə/——这三个词都发双元音 /eə/。",
            "第二步：读 were /wɜː/（are 的过去式）——它单独发长元音 /ɜː/，和 her 元音相同。",
            "第三步：选出发音不同的 were。"
          ]
        },
        {
          id: "ke2-q5",
          tag: "同类练习 · 介词加 -ing 与过去式综合",
          kind: "choice",
          prompt: "依次填出“She is good at ____ (draw) and interested in ____ (read). Yesterday she ____ (catch) a butterfly and ____ (remember) its colours.”四空全对的一项：",
          options: [
            "draw / read / cought / remembed",
            "drawing / reading / thought / remembered",
            "drawing / reading / caught / remembered",
            "drawing / reading / caught / remembed"
          ],
          answer: "drawing / reading / caught / remembered",
          hint1: "逐空检查：① 介词 at 和 in 后面动词怎么变；② catch 原形里有字母 a，过去式用 aught 还是 ought；③ remember 变过去式能不能漏掉 -er？",
          steps: [
            "第一步：前两空前面分别是介词 at 和 in，动词都要加 -ing，填 drawing、reading。",
            "第二步：Yesterday 表示过去时；catch 原形含字母 a（同 teach→taught），过去式是 caught；remember 完整保留原形 -er 再加 -ed 变为 remembered。",
            "第三步：核对四个空后选出正确选项。"
          ]
        }
      ]
    },
    {
      id: "ke3",
      subject: "english",
      subjectLabel: "英语",
      code: "英语重点 3",
      title: "书信小作文《Dear future me》人称一致（通篇用 you）· be proud of & 写完逐词指读检查",
      minutes: 8,
      sourceTag: "U6–U7 课后评价 · 英语书信小作文 A letter to future me",
      errorIds: ["书信小作文人称与短语检查"],
      coachAudioId: "ke3-coach",
      diagnosis: {
        wrongSnapshot: "小作文《A letter to future me》有三处扣分：① 开头用 you 对未来的自己说话，写到中间突然改成了 I；②“为……感到骄傲”误写成 be happy of；③ 抄写到最后一行时着急收笔，漏抄了半句 give up storytelling.。",
        rootWhy: "写信给“未来的自己”时没有保持统一的收信人称呼 you，写着写着换成了第一人称 I；按中文意思凑出了英语里没有的 happy of；抄写到最后一句时没有用手指逐词指读核对到句号。",
        oneRule: "写《Dear future me》时通篇统一用主语【you】；“为……感到骄傲”用固定短语【be proud of】；写完或抄完后用手指【逐词指读检查】到最后一个句号。"
      },
      diagramId: "ke3",
      guidedCheck: {
        prompt: "想一想：书信小作文写完（或抄完）交卷前花 10 秒钟检查，按哪三个步骤检查能把这三处错误全都避免？",
        options: [
          "只数一数够不够词数就交卷",
          "① 圈出每句主语检查是否通篇统一用 you → ② 检查固定短语（如 be proud of）→ ③ 用手指逐词指读到句末句号，防止漏词漏句",
          "只看第一句开头有没有写 Dear future me"
        ],
        answerIndex: 1,
        explain: "写完花 10 秒按这三步检查：一查每句主语是不是统一用 you，二查固定短语（be proud of），三用手指逐词指读到末尾句号（一眼就能发现 will never 后面漏抄的 give up storytelling.）。"
      },
      mantra: {
        title: "分三步默记要点",
        full: "《Dear future me》通篇统一用【主语 you】；“为……感到骄傲”用【be proud of】；写完【逐词指读检查】到最后一个句号。"
      },
      voiceDrill: [
        {
          audioId: "ke3-s1",
          en: "You work hard every day and never give up storytelling. You will be proud of yourself!",
          zh: "写给未来的自己：通篇统一用主语 you，记准短语 be proud of，写完逐词指读到句号不漏词。"
        }
      ],
      questions: [
        {
          id: "ke3-q1",
          tag: "原卷错题 · 书信人称一致",
          kind: "choice",
          prompt: "在《A letter to future me》正文中：“Dear future me, you are tall and confident now. You tell wonderful stories to children. ______ never stop reading good books.”横线处填哪个主语才能保持全篇人称一致？",
          options: [
            "I",
            "You",
            "He",
            "We"
          ],
          answer: "You",
          hint1: "把前两句的主语圈出来：you are... / You tell...，整封信都在对“未来的你”说话，第三句的主语应该继续用哪个词？",
          steps: [
            "第一步（看前文主语）：书信开头是 Dear future me，前两句的主语都是 you / You。",
            "第二步（保持人称一致）：第三句继续对未来的自己说话，保持第二人称 You，不中途换成 I。",
            "第三步：注意句首首字母大写，选出 You。"
          ]
        },
        {
          id: "ke3-q2",
          tag: "原卷错题 · be proud of 固定短语",
          kind: "input",
          prompt: "补全英文固定短语（输入两个英文单词）：You worked hard and never gave up. You should be ______ ______ yourself!（为自己感到骄傲）",
          answers: ["proud of"],
          placeholder: "输入两个单词，如 good at",
          strictCheck: "en-exact",
          trapHints: {
            "happy of": "英语里没有 be happy of 这个搭配哦！“为……感到骄傲/自豪”的固定短语是 be proud of！",
            "proud": "形容词写对啦！后面还要加上搭配的介词（be proud ____），请把两个词一起写完整。",
            "proud for": "proud 后面固定搭配介词 of（be proud of），不用 for 哦！"
          },
          hint1: "英语里不说 be happy of，表达“为……感到骄傲/自豪”用形容词 p____d 搭配介词 of。",
          steps: [
            "第一步（选准形容词）：表达“自豪、骄傲”用形容词 proud。",
            "第二步（记准搭配介词）：“为某人感到骄傲”的固定短语是 be proud of sb./oneself。",
            "第三步：在输入框中填入 proud of。"
          ]
        },
        {
          id: "ke3-q3",
          tag: "原卷错题 · 逐词指读防漏抄",
          kind: "input",
          prompt: "抄写检查练习：草稿原句是“You love reading and you will never give up storytelling.”，誊写时写到“You love reading and you will never”就停笔了。请补齐漏抄的后半句（三个词加句号）：",
          answers: [
            "give up storytelling.",
            "give up storytelling"
          ],
          placeholder: "补齐漏抄部分",
          strictCheck: "en-exact",
          trapHints: {
            "give up": "用手指继续往右指读到句末！“放弃”（give up）后面还有宾语“讲故事”（storytelling.）没写上呢！",
            "give up story.": "对照原句逐个字母看清楚：“讲故事”是合成词 storytelling（story + telling 连写），不是单写一个 story 哦！",
            "give up story telling.": "storytelling 是一个连写的单词，story 和 telling 中间不加空格哦！"
          },
          hint1: "用手指指着原句里的“never”往后逐词读到句号：will never 后面要接动词短语“放弃”＋名词“讲故事”。",
          steps: [
            "第一步（指读发现残缺）：“you will never”后面还没有写动作，句子没写完。",
            "第二步（逐词核对原句）：往后补齐动词短语 give up（放弃）和宾语 storytelling（讲故事，连写不空格），再加上句末句号“.”。",
            "第三步：把漏抄的部分完整输入，养成写完逐词指读检查的好习惯。"
          ]
        },
        {
          id: "ke3-q4",
          tag: "同类练习 · 书信小作文三项检查",
          kind: "choice",
          prompt: "下面四段《A letter to future me》的结尾句中，哪一段同时做到了【人称一致用 you】、【固定短语正确】、【句子完整不漏词】？",
          options: [
            "You practise every day, and I never give up storytelling.",
            "You practise every day and you are happy of your books.",
            "You practise every day and never give up storytelling. You should be proud of yourself!",
            "You practise every day and you will never."
          ],
          answer: "You practise every day and never give up storytelling. You should be proud of yourself!",
          hint1: "按三项要求逐个检查：① 有没有从 You 换成 I？② 有没有误写 happy of？③ 有没有像 will never. 那样没把句子写完？",
          steps: [
            "第一步（查人称）：前半句用 You、后半句换成 I 的句子人称不一致，排除。",
            "第二步（查短语和句子完整）：写 happy of（应为 proud of）以及停在 will never. 缺动作的句子都排除。",
            "第三步：选出通篇用 You、正确使用 be proud of 且句子完整的一项。"
          ]
        }
      ]
    }
  ]
};
