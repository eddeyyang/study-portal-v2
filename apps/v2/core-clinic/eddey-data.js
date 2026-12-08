/* 弟弟 Eddey（四年级上）· 英数错题每日复习课题库 (apps/v2/core-clinic/eddey-data.js)
   严格物理隔离：仅含弟弟四年级上数学 5 个重点 + 英语 3 个重点（共 34 道原卷错题与同类练习），零敏感信息 */
window.CORE_CLINIC_DATA = window.CORE_CLINIC_DATA || {};

window.CORE_CLINIC_DATA.eddey = {
  who: "eddey",
  childLabel: "弟弟 · Eddey",
  shortLabel: "弟弟",
  gradeLabel: "四年级上 · 英数错题每日复习课",
  scheduleIntro: "每天 15–18 分钟学懂 1 个数学重点 + 1 个英语重点；把容易算到一半停笔、跳步口算或抄错单位的地方用图解一步步讲明白。如果当天学校书面作业已超过 60 分钟，点右上按钮可切换为 8 分钟只学 1 个重点，按时休息不熬夜。",
  days: [
    {
      day: 1,
      date: "2026-12-09",
      weekday: "周三",
      windowTag: "周三早放学 · 18分钟",
      normalMinutes: 18,
      lightMinutes: 9,
      title: "第 1 天 · 吨和千克复名数换算与排大小 + 阅读填表 and 并列动作与 see / sea",
      reason: "周三下午时间充裕，先把 10吨510千克 复名数换算、不同单位排大小，以及英语阅读填表 and 前后填同类动作短语学明白。",
      coreIds: ["em3", "ee1"],
      reviewCoreIds: []
    },
    {
      day: 2,
      date: "2026-12-10",
      weekday: "周四",
      windowTag: "放学后 · 15分钟",
      normalMinutes: 16,
      lightMinutes: 8,
      title: "第 2 天 · 递等式改错每一步重算与“被……除” + 名词复数 photos / ui 发音 / by boat",
      reason: "复习 400−400÷25×4 的每一步计算与改错方法，巩固“A 被 B 除”的列式顺序，同时掌握 photos、juice / fruit 发音与 by boat 用法。",
      coreIds: ["em2", "ee2"],
      reviewCoreIds: []
    },
    {
      day: 3,
      date: "2026-12-11",
      weekday: "周五",
      windowTag: "周五早放学 · 18分钟",
      normalMinutes: 18,
      lightMinutes: 9,
      title: "第 3 天 · 简便计算三种常用方法与运算定律名称 + 一般过去时 Did / didn't（附第 1 天复习）",
      reason: "把单独的公因数补写“×1”、拆成 11 的倍数、25 和 125 写出拆数配对步骤掌握好，分清乘法结合律与乘法分配律，练熟过去时动词原形，并复习周三的两个重点。",
      coreIds: ["em1", "ee3"],
      reviewCoreIds: ["em3", "ee1"]
    },
    {
      day: 4,
      date: "2026-12-12",
      weekday: "周六",
      windowTag: "周六轻松练 · 12分钟",
      normalMinutes: 12,
      lightMinutes: 8,
      title: "第 4 天 · 总数变化时分母一起变化 · 分数基本性质 & 多问先标序号",
      reason: "周六有编程模拟测试，只花 12 分钟轻松学习 1 个分数与审题重点：注意部分增加或减少时总数分母也跟着变化，一题多问先标 ①② 做完打勾。",
      coreIds: ["em4"],
      reviewCoreIds: []
    },
    {
      day: 5,
      date: "2026-12-13",
      weekday: "周日",
      windowTag: "周日巩固练 · 18分钟",
      normalMinutes: 18,
      lightMinutes: 10,
      title: "第 5 天 · 十位数四位分级求最大最小数 · 连直线计数 & 几倍少几反求原数（附第 2、3 天复习）",
      reason: "周末静下心学懂十位数约 73 亿求最大和最小数、几个点按顺序连直线计数、几倍少几反求原数和相向而行两种情况，并复习周四、周五的重点。",
      coreIds: ["em5"],
      reviewCoreIds: ["em2", "ee2", "em1", "ee3"]
    },
    {
      day: 6,
      date: "2026-12-14",
      weekday: "周一",
      windowTag: "放学后 · 14分钟",
      normalMinutes: 14,
      lightMinutes: 8,
      title: "第 6 天 · 分数应用与大数四舍五入隔天无提示巩固",
      reason: "不看提示独立复习周末学过的分数总数变化、十位数四舍五入求最大最小数与连直线计数，把易错处再巩固一遍。",
      coreIds: [],
      reviewCoreIds: ["em4", "em5", "em3"]
    },
    {
      day: 7,
      date: "2026-12-15",
      weekday: "周二",
      windowTag: "综合测验 · 16分钟",
      normalMinutes: 16,
      lightMinutes: 10,
      title: "第 7 天 · 四年级上英数 8 个重点 16 题综合测验",
      reason: "把数学 5 个重点与英语 3 个重点随机打乱测验，不看提示也能一次全对的重点就真正掌握啦！",
      coreIds: [],
      reviewCoreIds: ["em1", "em2", "em3", "em4", "em5", "ee1", "ee2", "ee3"],
      isFinalMix: true
    }
  ],
  cores: [
    {
      id: "em3",
      subject: "math",
      subjectLabel: "数学",
      code: "数学重点 3",
      title: "吨和千克复名数换算 & 不同单位排大小抄回原数",
      minutes: 9,
      sourceTag: "数学小练习(16) 单位换算与按大小排列",
      errorIds: ["吨与千克复名数换算", "不同质量单位排大小"],
      coachAudioId: "em3-coach",
      diagnosis: {
        wrongSnapshot: "① 10 t 510 kg = ( ) kg 初做填 1510，订正时直接在旧得数末尾添 0 写成 15100 kg；② 1.8吨、1080千克、1吨8千克、18000克排大小时，横线上抄了草稿换算后的千克数，订正时又漏掉小数点写成 18 吨。",
        rootWhy: "做复名数换算时没有把整吨部分和千克部分分开看：10 t 是 10000 kg，后面的 510 kg 已经是千克了，不能跟着乘 10；不同单位排大小时，比完大小忘了横线上要抄回题目原来的数和单位，还要核对小于号和小数点。",
        oneRule: "10吨510千克分成【整吨 10吨=10000千克】和【510千克】两部分相加得 10510千克，不在旧得数末尾随便添 0；排大小先统一换算成千克写在上方，横线上【抄回题目原来的数和单位】并检查小数点。"
      },
      diagramId: "em3",
      guidedCheck: {
        prompt: "想一想：把 10 t 510 kg 换算成千克时，为什么在旧得数 1510 后面直接添一个 0 变成 15100 是错的？",
        options: [
          "因为后面的 510 kg 本来就是千克不用变，在末尾添 0 会把 510 kg 也放大 10 倍变成 5100 kg；应该把 10 t 换算成 10000 kg 再加 510 = 10510 kg",
          "因为 1 吨等于 100 千克",
          "因为 10 t 510 kg 应该用减法"
        ],
        answerIndex: 0,
        explain: "说得非常清楚！订正时要遮住旧得数重新算：整吨部分 10 t = 10000 kg，加上原有的 510 kg，合起来是 10510 kg。"
      },
      mantra: {
        title: "分三步默记要点",
        full: "复名数分成两部分，只换算【整吨部分】，原有千克数【保持不变】再相加；排大小先在上方【统一换算成千克】，横线上【抄回题目原来的数和单位】并核对小数点。"
      },
      voiceDrill: [],
      questions: [
        {
          id: "em3-q1",
          tag: "原卷错题 · 吨与千克换算",
          kind: "input",
          prompt: "单位换算：10 t 510 kg = （ ） kg",
          answers: ["10510", "10510kg", "10510千克"],
          unit: "kg",
          strictCheck: "exact-digits",
          placeholder: "只填换算后的数字",
          trapHints: {
            "1510": "10 t 是 10 个 1000 kg = 10000 kg，不是 1000 kg 哦！",
            "15100": "注意不能在 1510 末尾直接添 0 哦，后面的 510 kg 已经是千克，不能跟着乘 10！算一算 10000 + 510 是多少？"
          },
          hint1: "把 10 t 510 kg 分成两部分：前面 10 t 等于多少 kg？后面 510 kg 用不用换算？",
          steps: [
            "第一步：整吨部分 10 t = 10 × 1000 kg = 10000 kg。",
            "第二步：后面的 510 kg 已经是千克，保持不变。",
            "第三步：10000 + 510 = 10510（kg）。请填入上方输入框。"
          ]
        },
        {
          id: "em3-q2",
          tag: "同类练习 · 吨与千克换算",
          kind: "input",
          prompt: "单位换算：20 t 450 kg = （ ） kg",
          answers: ["20450", "20450kg", "20450千克"],
          unit: "kg",
          strictCheck: "exact-digits",
          placeholder: "填数字",
          trapHints: {
            "2450": "20 t 是 20000 kg（2 后面有 4 个 0），不是 2000 kg！",
            "24500": "后面的 450 kg 已经是千克，不能跟着乘 10！请用 20000 + 450 计算。"
          },
          hint1: "前面 20 t 在 20 后面添 3 个 0 变成多少 kg？再加上后面的 450 kg。",
          steps: [
            "第一步：20 t = 20000 kg。",
            "第二步：20000 + 450 = 20450（kg）。",
            "第三步：正确答案是 20450，请填上去。"
          ]
        },
        {
          id: "em3-q3",
          tag: "同类练习 · 千克与克复名数换算",
          kind: "input",
          prompt: "单位换算：10 kg 85 g = （ ） g",
          answers: ["10085", "10085g", "10085克"],
          unit: "g",
          strictCheck: "exact-digits",
          placeholder: "填数字",
          trapHints: {
            "1085": "10 kg 是 10000 g，加上两位数 85 g，百位和千位都有 0 占位哦！",
            "10850": "后面是 85 g 不是 850 g，末尾不能多添 0！"
          },
          hint1: "1 kg = 1000 g，所以前面 10 kg = 10000 g，再加上 85 g 是几位数？",
          steps: [
            "第一步：整千克部分 10 kg = 10000 g。",
            "第二步：10000 + 85 = 10085（g）。",
            "第三步：填入 10085。"
          ]
        },
        {
          id: "em3-q4",
          tag: "原卷错题 · 不同质量单位排大小",
          kind: "choice",
          prompt: "按从小到大的顺序排列：1.8 吨、1080 千克、1 吨 8 千克、18000 克，书写完全规范的是哪一项？",
          options: [
            "18000克 < 1吨8千克 < 1080千克 < 1.8吨",
            "18千克 < 1008千克 < 1080千克 < 1800千克",
            "18000克 < 1吨8千克 < 1080千克 < 18吨",
            "1.8吨 > 1080千克 > 1吨8千克 > 18000克"
          ],
          answer: "18000克 < 1吨8千克 < 1080千克 < 1.8吨",
          hint1: "先在每个数上方统一换算成千克（1800kg、1080kg、1008kg、18kg），注意横线上必须抄回题目原来的数和单位，从小到大用“<”，且 1.8 吨不能漏写小数点！",
          steps: [
            "第一步：统一换算成千克写在上方：1.8吨=1800kg，1080千克=1080kg，1吨8千克=1008kg，18000克=18kg。",
            "第二步：按从小到大排：18kg < 1008kg < 1080kg < 1800kg。",
            "第三步：抄回题目原来的数和单位并检查小数点：18000克 < 1吨8千克 < 1080千克 < 1.8吨。"
          ]
        },
        {
          id: "em3-q5",
          tag: "易错对比 · 末尾多个 0 的质量单位比大小",
          kind: "choice",
          prompt: "比大小：4300000 g ○ 43 t，圆圈里应该填什么？（提示：从右往左每 3 个 0 分一组看清进率）",
          options: [
            "<（因为 4300000 g = 4300 kg = 4.3 t，小于 43 t）",
            "=（都是 43）",
            ">（左边 0 很多所以更大）",
            "无法比较"
          ],
          answer: "<（因为 4300000 g = 4300 kg = 4.3 t，小于 43 t）",
          hint1: "1 千克 = 1000 克，1 吨 = 1000 千克：先把 4300000 g 除以 1000 换成千克，再除以 1000 换成吨比一比。",
          steps: [
            "第一步：4300000 g 去掉末尾 3 个 0 = 4300 kg。",
            "第二步：4300 kg 等于 4.3 t，小于 43 t。",
            "第三步：选“<”。"
          ]
        }
      ]
    },
    {
      id: "ee1",
      subject: "english",
      subjectLabel: "英语",
      code: "英语重点 1",
      title: "阅读填表 and 前后填同类动作短语 & see / sea 同音词区分",
      minutes: 9,
      sourceTag: "英语 U6–U7 评价卷 四、阅读填表（Beijing & Sanya Activities）",
      errorIds: ["阅读填表 and 并列动作", "see 与 sea 同音词拼写"],
      coachAudioId: "ee1-coach",
      diagnosis: {
        wrongSnapshot: "① Sanya 活动栏 swim in the sea and ____ 后抄成了前一句末尾的名词短语 clear blue sea；② Beijing 活动栏 climb the Great Wall and ____ 把原文 see red and yellow leaves 的动词 see 误抄成同音词 sea。",
        rootWhy: "填表时没留意横线前面的并列连词 and：and 前面是动词短语 swim in the sea（表示做什么活动），and 后面也要填同类动词短语；抄单词时被下文的 sea 干扰，没有根据词义核对拼写。",
        oneRule: "阅读填表看到【A and ____】，先看前面 A 是动作短语，后面也要回原文找【第二个动作短语】；【see】有两个 e（像两只眼睛）是动词“看见”，【sea】带 a 是名词“大海”。"
      },
      diagramId: "ee1",
      guidedCheck: {
        prompt: "想一想：表格里写着 Activities: swim in the sea and ________，为什么不能填 clear blue sea？",
        options: [
          "因为 and 前面是动词短语 swim in the sea（做的活动），and 后面也要填第二个同类动作短语 make sandcastles，不能填名词短语",
          "因为三亚没有大海",
          "因为 blue 拼写太长"
        ],
        answerIndex: 0,
        explain: "答对了！Activities 这一栏填的是“做什么活动”，and 前后应该填同类的动词短语：动词短语 + and + 动词短语。"
      },
      mantra: {
        title: "分三步默记要点",
        full: "阅读填表先看横线前的【and】，前面是动作短语，后面也回原文找【第二个动作短语】；同音词看清词义，【see】是动词“看见”，【sea】是名词“大海”。"
      },
      voiceDrill: [
        {
          audioId: "ee1-s1",
          en: "We climb the Great Wall and see red and yellow leaves.",
          zh: "and 连接两个动作短语：climb... 和 see...（注意“看见”拼作 s-e-e）。"
        },
        {
          audioId: "ee1-s2",
          en: "We swim in the clear blue sea and make sandcastles on the beach.",
          zh: "swim in the sea 是第一个动作，and 后面接第二个动作 make sandcastles on the beach。"
        },
        {
          audioId: "ee1-s3",
          en: "See the red leaves with your eyes, and swim in the blue sea.",
          zh: "同音词对比跟读：see（s-e-e 看见）和 sea（s-e-a 大海）。"
        }
      ],
      questions: [
        {
          id: "ee1-q1",
          tag: "原卷错题 · 阅读填表 and 并列动作",
          kind: "choice",
          prompt: "阅读原文：\"In Sanya, people can swim in the clear blue sea. They can also make sandcastles on the beach.\" 填写表格 Sanya Activities: swim in the sea and ________",
          options: [
            "make sandcastles on the beach",
            "clear blue sea",
            "in Sanya",
            "on the beach"
          ],
          answer: "make sandcastles on the beach",
          hint1: "看清横线前的 and！前面 swim in the sea 是动词开头的动作短语，请回原文第二句找 can also 后面的第二个动作短语。",
          steps: [
            "第一步：看清表格栏目是 Activities（活动），and 前面是动词短语 swim in the sea。",
            "第二步：回原文第二句找到另一个并列动作短语：make sandcastles on the beach。",
            "第三步：选 make sandcastles on the beach。"
          ]
        },
        {
          id: "ee1-q2",
          tag: "原卷错题 · see 与 sea 同音词区分",
          kind: "input",
          prompt: "阅读原文：\"In autumn, we climb the Great Wall and see red and yellow leaves.\" 请准确补全表格：climb the Great Wall and ____ red and yellow leaves（填1个动词）",
          answers: ["see"],
          strictCheck: "en-exact",
          placeholder: "输入这个3字母英语动词",
          trapHints: {
            "sea": "注意同音词区分哦！s-e-a 是名词“大海”，这里要填动词“看见”（两个 e 像两只眼睛）！",
            "saw": "前面并列的是动词原形 climb，and 后面也保持动词原形哦！"
          },
          hint1: "表示“用眼睛看见”树叶，哪两个相同字母像两只眼睛？",
          steps: [
            "第一步：这里需要填和 climb 并列的动词“看见”。",
            "第二步：“看见”拼作 s-e-e（“大海”才是 s-e-a）。",
            "第三步：输入 see。"
          ]
        },
        {
          id: "ee1-q3",
          tag: "同类练习 · 阅读填表提取并列动作",
          kind: "choice",
          prompt: "阅读原文：\"In Harbin, children play in the white snow. They make cute snowmen too.\" 填表 Harbin Activities: play in the snow and ________",
          options: [
            "make cute snowmen",
            "white snow",
            "in Harbin",
            "children play"
          ],
          answer: "make cute snowmen",
          hint1: "and 前面是 play in the snow（动词开头），后面不能抄第一句末尾的名词 white snow，要找第二句里的动作短语。",
          steps: [
            "第一步：排除名词短语 white snow 和地点短语 in Harbin。",
            "第二步：找出第二句里的第二个动作短语 make cute snowmen。",
            "第三步：选 make cute snowmen。"
          ]
        },
        {
          id: "ee1-q4",
          tag: "同类练习 · see 与 sea 选词填空",
          kind: "choice",
          prompt: "选出拼写完全正确的一句：I want to ____ the ships on the blue ____.",
          options: [
            "see; sea",
            "sea; see",
            "see; see",
            "sea; sea"
          ],
          answer: "see; sea",
          hint1: "第一空 want to 后面接动词“看见”；第二空 blue 后面接名词“大海”。",
          steps: [
            "第一步：want to + 动词原形“看见” → see（ee）。",
            "第二步：the blue + 名词“大海” → sea（ea）。",
            "第三步：选 see; sea。"
          ]
        }
      ]
    },
    {
      id: "em2",
      subject: "math",
      subjectLabel: "数学",
      code: "数学重点 2",
      title: "递等式改错每一步重新算 · 估算得数大小 & 分清“除以”和“被……除”",
      minutes: 8,
      sourceTag: "周练卷(8)/(9) 递等式与验算 + 小练习(8)/(21) 计算与文字题",
      errorIds: ["递等式分步计算与改错", "整十整百乘法进位与末尾0", "文字题“A被B除”列式"],
      coachAudioId: "em2-coach",
      diagnosis: {
        wrongSnapshot: "① 400−400÷25×4 初做写成 400−12×4=400−48，订正时只把最后得数改成 336，没有同步改正中间步骤；② 5400−60=5440（减完反而变大）、90×45=405（漏写末尾 0）、200×86=16200（漏加进位 1）；③ 文字题“A 被 B 除”容易把被除数和除数写反。",
        rootWhy: "口算时跳过草稿，算完没有估算一下得数大约是多少（比如减法得数比被减数还大、90×45 得数不到一千）；订正递等式时只改最后一行，忘了中间每一步等号都要上下相等。",
        oneRule: "记住【100÷25=4、400÷25=16】；递等式改一个数要把【下面每一步和验算都跟着重新算】；减法算完看是不是比原数小、乘法数清末尾有几个 0；看到【A 被 B 除】，A 是被除数写在除号前面。"
      },
      diagramId: "em2",
      guidedCheck: {
        prompt: "想一想：计算 400 − 400 ÷ 25 × 4 时，发现 400 ÷ 25 不是 12 而是 16，订正时只把最后一行得数改成 336 行不行？",
        options: [
          "不行！400 − 48 并不等于 336，必须从出错那一步起依次改成 400 − 16 × 4 = 400 − 64 = 336，让上下每一步都相等",
          "只要最后得数对就行，中间步骤不用改",
          "应该先算 400 − 400 = 0"
        ],
        answerIndex: 0,
        explain: "完全正确！递等式的每一个等号都表示上下两行得数相等，改了中间一个数，下面的每一步都要跟着重新算。"
      },
      mantra: {
        title: "分三步默记要点",
        full: "记住【400÷25=16】，递等式改一个数要把【下面每一步都跟着重算】；减法看是不是比原数小，整十乘法数清【末尾几个 0】；看到【A 被 B 除】，A 是被除数写在除号前面。"
      },
      voiceDrill: [],
      questions: [
        {
          id: "em2-q1",
          tag: "原卷错题 · 递等式分步计算",
          kind: "choice",
          prompt: "递等式计算 400 − 400 ÷ 25 × 4，下面哪一组的中间步骤与最后得数全部正确？",
          options: [
            "= 400 − 16 × 4 = 400 − 64 = 336",
            "= 400 − 12 × 4 = 400 − 48 = 336",
            "= 400 − 400 ÷ 100 = 400 − 4 = 396",
            "= 0 ÷ 25 × 4 = 0"
          ],
          answer: "= 400 − 16 × 4 = 400 − 64 = 336",
          hint1: "先算乘除、后算减法，乘除同级要从左往右依次算（不能先算 25×4）！100 里有 4 个 25，400 里有几个 25？",
          steps: [
            "第一步：先算除法 400 ÷ 25 = 16，抄下未算部分写成 400 − 16 × 4。",
            "第二步：再算乘法 16 × 4 = 64，写成 400 − 64。",
            "第三步：400 − 64 = 336。"
          ]
        },
        {
          id: "em2-q2",
          tag: "同类练习 · 递等式运算顺序",
          kind: "input",
          prompt: "计算：600 − 600 ÷ 25 × 4 = （ ）",
          answers: ["504"],
          placeholder: "先在草稿纸写清三步再填得数",
          trapHints: {
            "594": "不能先算 25×4=100 哦！除法和乘法是同级运算，要从左往右先算 600÷25=24，再乘 4！",
            "0": "有减法又有除法，要先算除法 600÷25，不能先算 600−600！"
          },
          hint1: "600 里有 6 个 100，每个 100 除以 25 得 4，所以 600÷25 = 24；接着算 24×4，最后用 600 去减。",
          steps: [
            "第一步：600 ÷ 25 = 24。",
            "第二步：24 × 4 = 96。",
            "第三步：600 − 96 = 504。"
          ]
        },
        {
          id: "em2-q3",
          tag: "同类练习 · 整十数乘法末尾 0 与退位减法",
          kind: "input",
          prompt: "计算：8500 − 4320 ÷ 48 × 35 = （ ）",
          answers: ["5350"],
          placeholder: "注意整十乘法末尾 0 与退位减法",
          trapHints: {
            "8185": "检查一下 90 × 35 的末尾 0！9×35=315，所以 90×35 是 3150，不是 315！",
            "5450": "退位减法百位借了 1 给十位后，百位是 5−1−3 = 1，千位和百位合起来是 5350（用 5350+3150 验算才等于 8500）！"
          },
          hint1: "先算 4320 ÷ 48 = 90；再算 90 × 35（先算 9×35=315，记得添上末尾的 0 得 3150），最后用 8500 减 3150。",
          steps: [
            "第一步：4320 ÷ 48 = 90。",
            "第二步：90 × 35 = 3150（估算一下：接近 100×35=3500，是四位数）。",
            "第三步：8500 − 3150 = 5350（加法验算：5350 + 3150 = 8500）。"
          ]
        },
        {
          id: "em2-q4",
          tag: "原卷错题 · 整百数乘两位数进位",
          kind: "input",
          prompt: "巧算并检查进位：25 × 86 × 8 = （ ）",
          answers: ["17200"],
          placeholder: "填最终得数",
          trapHints: {
            "16200": "注意进位哦！算 200 × 86 时，2×6=12 向十位进 1，2×8=16 加上进位的 1 是 17，不是 16！"
          },
          hint1: "先把 25 × 8 凑成 200；算 200 × 86 时，记得加上 2×6=12 进上来的 1！",
          steps: [
            "第一步：(25 × 8) × 86 = 200 × 86。",
            "第二步：2 × 86 = 172（2×6=12 进 1，2×8+1=17），再添两个 0 得 17200。",
            "第三步：填入 17200。"
          ]
        },
        {
          id: "em2-q5",
          tag: "原卷错题 · 分清“除以”和“被……除”",
          kind: "input",
          prompt: "文字题列式求商：96 被 150 减去 118 的差除，商是多少？（直接填商的得数）",
          answers: ["3"],
          placeholder: "先圈出“被”字再列式算商",
          trapHints: {
            "0": "看到“96 被……除”，96 后面紧跟“被”字，说明 96 是被除数，应该写在除号前面：96 ÷ (150 − 118)！"
          },
          hint1: "先圈出“被”字！“96 被（差）除”，96 是被除数写在除号前面，150 减 118 的差加小括号做除数。",
          steps: [
            "第一步：看到“A 被 B 除”，A 是被除数写在除号前面：96 ÷ (150 − 118)。",
            "第二步：96 ÷ 32 = 3。",
            "第三步：商是 3。"
          ]
        }
      ]
    },
    {
      id: "ee2",
      subject: "english",
      subjectLabel: "英语",
      code: "英语重点 2",
      title: "无生命 -o 结尾名词复数加 -s · ui 发音辨析 & by + 交通工具用法",
      minutes: 8,
      sourceTag: "英语 U6–U7 评价卷 语音辨析 #6 + 单选 #4 + 阅读填表 #2",
      errorIds: ["photo 复数拼写", "字母组合 ui 发音辨析", "by + 交通工具用法"],
      coachAudioId: "ee2-coach",
      diagnosis: {
        wrongSnapshot: "① take photos 词尾多加了 e 写成 photoes；② juice 与 fruit 中的 ui 误判为发音不同（填了 D）；③ go around ___ boat 初做时在介词上犹豫擦改。",
        rootWhy: "把 potato / tomato 变复数加 -es 的规则套用到了无生命名词 photo 上；没有记住 juice / fruit / suit 里的 ui 都发长音 /uː/；对“by + 单数交通工具（中间不加冠词）”和“in a boat（中间有冠词）”区分还不够熟。",
        oneRule: "无生命的 -o 结尾名词【photos / pianos / zoos 复数直接加 -s】；【juice / fruit / suit】里的 ui 都发长音 /uː/（发音相同选 S）；表示乘某种交通工具且中间不加 a / the 时用【by boat】。"
      },
      diagramId: "ee2",
      guidedCheck: {
        prompt: "想一想：为什么 tomato 的复数是 tomatoes（加 -es），而 photo 的复数却是 photos（只加 -s）？",
        options: [
          "因为小学常见的有生命名词（potato / tomato / hero）加 -es，而 photo（照片）、piano（钢琴）、zoo（动物园）表示无生命事物，复数直接加 -s",
          "因为 photo 字母比较少",
          "两种写法都可以"
        ],
        answerIndex: 0,
        explain: "记得很清楚！photo（照片）、piano（钢琴）、zoo（动物园）表示无生命事物，变复数直接在词尾加 -s，不要多加 e。"
      },
      mantra: {
        title: "分三步默记要点",
        full: "无生命 -o 结尾名词【photos / pianos / zoos】复数直接加 -s；【juice / fruit / suit】中的 ui 都读长音 /uː/；交通工具前不加冠词用【by boat】，有 a 时用【in a boat】。"
      },
      voiceDrill: [
        {
          audioId: "ee2-s1",
          en: "We take photos at the zoo and play the pianos.",
          zh: "无生命 -o 结尾名词：photos、zoos、pianos，复数直接加 -s。"
        },
        {
          audioId: "ee2-s2",
          en: "Drink fruit juice in a suit, and eat a biscuit.",
          zh: "听读音对比：fruit、juice、suit 里的 ui 都发长音 /uː/；biscuit 里的 ui 发短音 /ɪ/。"
        },
        {
          audioId: "ee2-s3",
          en: "People in Venice go around by boat, or sit in a boat.",
          zh: "boat 前面没有冠词时用 by boat；前面有 a 时用 in a boat。"
        }
      ],
      questions: [
        {
          id: "ee2-q1",
          tag: "原卷错题 · 无生命 -o 名词复数",
          kind: "input",
          prompt: "用所给单词的正确复数形式填空：We like to take ________ (photo) in autumn.",
          answers: ["photos"],
          strictCheck: "en-exact",
          placeholder: "输入 photo 的复数形式",
          trapHints: {
            "photoes": "注意哦，photo（照片）是无生命名词，不像 tomatoes 那样加 -es，直接在词尾加 -s 就可以啦！"
          },
          hint1: "照片 photo 是无生命名词，和 piano、zoo 一样，变复数时词尾加什么？",
          steps: [
            "第一步：photo（照片）属于无生命名词。",
            "第二步：无生命 -o 结尾名词直接加 -s → photos。",
            "第三步：输入 photos。"
          ]
        },
        {
          id: "ee2-q2",
          tag: "原卷错题 · ui 字母组合发音辨析",
          kind: "choice",
          prompt: "判断括号中字母组合的发音是否相同（相同选 S，不同选 D）：j[ui]ce   fr[ui]t",
          options: [
            "S（相同，都发长音 /uː/）",
            "D（不同）"
          ],
          answer: "S（相同，都发长音 /uː/）",
          hint1: "想一想“穿西装 suit 喝水果汁 fruit juice”，这三个词里的 ui 发音相同吗？",
          steps: [
            "第一步：juice /dʒuːs/ 中的 ui 发长音 /uː/。",
            "第二步：fruit /fruːt/ 中的 ui 也发长音 /uː/。",
            "第三步：发音相同，选 S。"
          ]
        },
        {
          id: "ee2-q3",
          tag: "同类练习 · ui 发音不同词辨析",
          kind: "choice",
          prompt: "选出字母组合 ui 发音与其他三个【不同】的一项：",
          options: [
            "biscuit",
            "juice",
            "fruit",
            "suit"
          ],
          answer: "biscuit",
          hint1: "juice / fruit / suit 里的 ui 都发长音 /uː/，剩下的 biscuit（饼干）读什么音？",
          steps: [
            "第一步：juice、fruit、suit 中的 ui 都发长音 /uː/。",
            "第二步：biscuit /ˈbɪskɪt/ 中的 ui 发短音 /ɪ/。",
            "第三步：选 biscuit。"
          ]
        },
        {
          id: "ee2-q4",
          tag: "原卷错题与对比 · by + 交通工具用法",
          kind: "choice",
          prompt: "People in Venice go around ____ boat, and today we are sitting ____ a small boat.",
          options: [
            "by; in",
            "in; by",
            "on; by",
            "by; by"
          ],
          answer: "by; in",
          hint1: "先看 boat 前面有没有冠词 a：第一空直接接单数名词 boat（没有冠词），第二空前面有 a small！",
          steps: [
            "第一步：第一空 boat 前没有冠词，表示乘坐某种交通工具用 by（by boat）。",
            "第二步：第二空前面有冠词 a small boat，不能用 by，坐在小船里用 in（in a small boat）。",
            "第三步：选 by; in。"
          ]
        }
      ]
    },
    {
      id: "em1",
      subject: "math",
      subjectLabel: "数学",
      code: "数学重点 1",
      title: "简便计算三种常用方法 & 区分乘法结合律与乘法分配律",
      minutes: 10,
      sourceTag: "计算专项卷 + 简便计算练习卷 + 周练卷(8)/(9)",
      errorIds: ["三项乘法分配律补×1", "拆出11的倍数巧算", "25与125拆数配对", "区分乘法结合律与乘法分配律"],
      coachAudioId: "em1-coach",
      diagnosis: {
        wrongSnapshot: "① 124×63−124+40×124 只合并了前两项就开始硬算，78×78+78×21+78 漏了把单独的 78 改写成 78×1；② 11×43+22×18+33×7 没把 22、33 拆成 11 的倍数；③ 25×(8+4)×125 直接写 25×12×125=37500，跳过了把 12 拆成 4×3 配对的那一步；④ 6×99+4×99 多写一个 0 算成 9900；⑤ 乘法结合律和乘法分配律的名称写反。",
        rootWhy: "做三项乘法分配律时，遇到单独的公因数或因数位置交换的项没有一次性提完；遇到 11、22、33 或 25、125 时没有先把拆数配对的括号步骤写出来；区分运算定律名称时，没看清算式里“全是乘号”还是“有乘有加减”。",
        oneRule: "单独的公因数补写【×1】把三项一次提完；【22、33 拆成 11 的倍数】；遇到【25 找 4、125 找 8】先写出拆数配对那一步；全是乘号改括号叫【乘法结合律】，有加减号拆开乘再合起来叫【乘法分配律】。"
      },
      diagramId: "em1",
      guidedCheck: {
        prompt: "想一想：怎样准确分清“乘法结合律”和“乘法分配律”，不会把两个定律的名字写反？",
        options: [
          "看算式里有没有加减号：全都是乘号、只改变括号相乘顺序（如 45×(2×9)=(45×2)×9）是乘法结合律；有乘有加减、拆开分别相乘再相加减（如 45×20−45×2）是乘法分配律",
          "数字大的叫乘法分配律，数字小的叫乘法结合律",
          "只要有括号的都叫乘法分配律"
        ],
        answerIndex: 0,
        explain: "分得非常清楚！全都是乘号、只改变相乘顺序的是乘法结合律；有乘号又有加减号、拆开分别乘或提取公因数合起来的是乘法分配律。"
      },
      mantra: {
        title: "分三步默记要点",
        full: "单独的公因数补写【×1】把三项提完；22、33 拆成【11 的倍数】；25 找【4】、125 找【8】先写出拆数配对那一步；全是乘号改括号叫【乘法结合律】，有加减号拆开乘再合起来叫【乘法分配律】。"
      },
      voiceDrill: [],
      questions: [
        {
          id: "em1-q1",
          tag: "原卷错题 · 三项乘法分配律",
          kind: "input",
          prompt: "简便计算：124 × 63 − 124 + 40 × 124 = （ ）",
          answers: ["12648"],
          placeholder: "把单独的 124 补写 ×1，三项一起提取再算",
          trapHints: {
            "13648": "不要只算前两项就列竖式硬算哦！把三项里的 124 一次性提出来：124 × (63 − 1 + 40) = 124 × 102，这样好算又不容易进位出错！",
            "12772": "注意中间是减去 1 个 124（63 − 1 + 40 = 102），不是加 1 哦！"
          },
          hint1: "先把中间单独的“− 124”改写成“− 124 × 1”，再把三项共有的 124 提出来：括号里 63 − 1 + 40 等于多少？",
          steps: [
            "第一步：原式 = 124 × 63 − 124 × 1 + 40 × 124 = 124 × (63 − 1 + 40)。",
            "第二步：括号内得 102，写成 124 × (100 + 2)。",
            "第三步：12400 + 248 = 12648。"
          ]
        },
        {
          id: "em1-q2",
          tag: "原卷错题 · 拆成 11 的倍数巧算",
          kind: "input",
          prompt: "简便计算：11 × 43 + 22 × 18 + 33 × 7 = （ ）",
          answers: ["1100"],
          placeholder: "把 22 和 33 拆成 11 的倍数再提取 11",
          trapHints: {
            "1103": "不用逐个硬算乘法！把 22×18 改写成 11×36，33×7 改写成 11×21，提取 11 后括号里刚好凑成整百 100！"
          },
          hint1: "11、22、33 都是 11 的倍数！把 22×18 改写成 11×(2×18)，把 33×7 改写成 11×(3×7)，再提取公因数 11。",
          steps: [
            "第一步：原式 = 11×43 + 11×36 + 11×21。",
            "第二步：提取公因数 11 → 11 × (43 + 36 + 21) = 11 × 100。",
            "第三步：得 1100。"
          ]
        },
        {
          id: "em1-q3",
          tag: "原卷错题 · 区分乘法结合律与乘法分配律",
          kind: "choice",
          prompt: "① 25 × 36 = (25 × 4) × 9 运用了（ ）；② 25 × 36 = 25 × 30 + 25 × 6 运用了（ ）。",
          options: [
            "乘法结合律；乘法分配律",
            "乘法分配律；乘法结合律",
            "乘法交换律；乘法结合律",
            "乘法分配律；乘法分配律"
          ],
          answer: "乘法结合律；乘法分配律",
          hint1: "看算式里有没有加号“+”：①式把 36 拆成 4×9，全都是乘号只改变括号位置；②式把 36 拆成 30+6，分别和 25 相乘再相加！",
          steps: [
            "第一步：①式 25×(4×9)=(25×4)×9 全是乘号、只改变相乘括号位置 → 乘法结合律。",
            "第二步：②式 25×(30+6)=25×30+25×6 有乘有加、拆开分别相乘 → 乘法分配律。",
            "第三步：选“乘法结合律；乘法分配律”。"
          ]
        },
        {
          id: "em1-q4",
          tag: "原卷错题 · 25 与 125 写出拆数配对步骤",
          kind: "choice",
          prompt: "用简便方法计算 25 × (80 − 16) × 125，下面哪一项写全了拆数配对步骤且结果正确？",
          options: [
            "= 25 × 64 × 125 = (25 × 8) × (8 × 125) = 200 × 1000 = 200000",
            "= 25 × 64 × 125 = 1600 × 125 = 875",
            "= 25 × 64 × 125 = 20000",
            "= (25 × 80) − (16 × 125) = 2000 − 2000 = 0"
          ],
          answer: "= 25 × 64 × 125 = (25 × 8) × (8 × 125) = 200 × 1000 = 200000",
          hint1: "80 − 16 = 64，看到两边的 25 和 125，把 64 拆成哪两个数相乘正好能两边都凑成整百、整千？",
          steps: [
            "第一步：先算括号内 80 − 16 = 64。",
            "第二步：把 64 拆成 8 × 8，写出配对步骤 (25 × 8) × (8 × 125)。",
            "第三步：200 × 1000 = 200000（注意数清一共有 5 个 0）。"
          ]
        },
        {
          id: "em1-q5",
          tag: "同类练习 · 估算检验末尾 0 的个数",
          kind: "input",
          prompt: "简便计算（算完估算一下得数是几位数）：7 × 98 + 3 × 98 = （ ）",
          answers: ["980"],
          strictCheck: "exact-digits",
          placeholder: "填得数",
          trapHints: {
            "9800": "多写了一个 0 哦！7 个 98 加 3 个 98 是 10 个 98（比 1000 小一点），不是 100 个 98！"
          },
          hint1: "7 + 3 = 10（不是 100），10 × 98 是三位数还是四位数？",
          steps: [
            "第一步：(7 + 3) × 98 = 10 × 98。",
            "第二步：10 × 98 = 980（估算检查：比 10×100=1000 略小，三位数 980 正确）。"
          ]
        }
      ]
    },
    {
      id: "ee3",
      subject: "english",
      subjectLabel: "英语",
      code: "英语重点 3",
      title: "一般现在时与一般过去时的时间词判断 & Did / didn't 后动词用原形",
      minutes: 8,
      sourceTag: "一般现在时与一般过去时对比练习 + 句型转换巩固",
      errorIds: ["一般现在时与一般过去时时间词", "规则与不规则动词过去式", "Did / didn't 后动词用原形"],
      coachAudioId: "ee3-coach",
      diagnosis: {
        wrongSnapshot: "① every summer（经常发生）与 yesterday / last... / ...ago（已经过去）混在一起考时容易弄混；② study→studied 与 take→took 等过去式拼写偶尔写错；③ 句子里出现 Did / didn't 后忘了把 took / visited 改回动词原形 take / visit。",
        rootWhy: "做题前没有先圈出句子里的时间词来判断时态；改一般疑问句或否定句时，忽略了助动词 Did / didn't 已经表示过去时，后面的实义动词要用原形。",
        oneRule: "先圈时间词区分【经常发生 (every / usually) 用一般现在时】和【过去发生 (yesterday / last / ago) 用一般过去时】；辅音字母 + y 结尾改 y 为 i 加 -ed；看到【Did / didn't】，后面的动词一定要用【原形】。"
      },
      diagramId: "ee3",
      guidedCheck: {
        prompt: "想一想：把 He took photos yesterday. 改成一般疑问句时，为什么不能写成 Did he took photos yesterday?",
        options: [
          "因为句首的助动词 Did 已经表示一般过去时了，后面的实义动词不能再用过去式，要把 took 改回动词原形 take",
          "因为疑问句不能用 photos",
          "因为 yesterday 要删掉"
        ],
        answerIndex: 0,
        explain: "说得真准！一个简单句里有了过去时助动词 Did，后面的动词就要用原形 take，不能重复用过去式。"
      },
      mantra: {
        title: "分三步默记要点",
        full: "一圈时间词：【every / usually】用一般现在时，【yesterday / last / ago】用一般过去时；二记过去式：辅音字母加 y 变【ied】，【take 变 took】；三看【Did 和 didn't】，后面的动词一律用【原形】。"
      },
      voiceDrill: [
        {
          audioId: "ee3-s1",
          en: "He takes photos every summer, and he took photos yesterday.",
          zh: "对比时间词：every summer 用一般现在时（第三人称单数 takes），yesterday 用一般过去时（took）。"
        },
        {
          audioId: "ee3-s2",
          en: "Did she study English last night? No, she didn't study last night.",
          zh: "肯定句用过去式 studied；出现 Did 和 didn't 后，动词用原形 study。"
        }
      ],
      questions: [
        {
          id: "ee3-q1",
          tag: "同类练习 · 一般现在时与一般过去时时间词",
          kind: "choice",
          prompt: "My brother usually ____ football every Sunday, but last Sunday he ____ kites in the park.",
          options: [
            "plays; flew",
            "played; flies",
            "plays; fly",
            "play; flew"
          ],
          answer: "plays; flew",
          hint1: "先圈出两处时间词：前半句 usually + every Sunday（经常发生 + 第三人称单数主语），后半句 last Sunday（上周日，已经过去）！",
          steps: [
            "第一步：前半句有 every Sunday，用一般现在时，主语 My brother 是第三人称单数 → plays。",
            "第二步：后半句有 last Sunday，用一般过去时，fly 的过去式是 flew。",
            "第三步：选 plays; flew。"
          ]
        },
        {
          id: "ee3-q2",
          tag: "同类练习 · 辅音字母 + y 结尾过去式拼写",
          kind: "input",
          prompt: "用所给动词的过去式填空：She ________ (study) hard for the math test last night.",
          answers: ["studied"],
          strictCheck: "en-exact",
          placeholder: "注意辅音字母 + y 结尾的变化规则",
          trapHints: {
            "studyed": "study 是“辅音字母 d + y”结尾，变过去式要先改 y 为 i 再加 -ed 哦！",
            "studies": "last night 是昨晚（过去的时间），要用过去式 studied，不是第三人称单数 studies！"
          },
          hint1: "last night 表示过去的时间；study 是“辅音字母 d + y”结尾，变过去式时要把 y 改成什么字母再加 ed？",
          steps: [
            "第一步：圈出时间词 last night → 用一般过去时。",
            "第二步：study 以辅音字母 d + y 结尾，改 y 为 i 再加 -ed → studied。",
            "第三步：输入 studied。"
          ]
        },
        {
          id: "ee3-q3",
          tag: "同类练习 · Did 一般疑问句动词用原形",
          kind: "input",
          prompt: "把句子改为一般疑问句，填出横线上的两个词：He took many photos two days ago. → ____ he ____ many photos two days ago?",
          answers: ["Did take", "did take", "Did, take", "did, take"],
          placeholder: "填两个词，中间用空格隔开",
          trapHints: {
            "did took": "句首的 Did 已经表示过去时了，后面的 took 要改回动词原形 take 哦！",
            "does take": "two days ago 是两天前（一般过去时），助动词要用 Did，不用 Does 哦！"
          },
          hint1: "two days ago 是一般过去时，句首用助动词 Did；有 Did 时，后面的过去式 took 要改回什么原形？",
          steps: [
            "第一步：一般过去时的一般疑问句句首用助动词 Did。",
            "第二步：后面的过去式 took 改回动词原形 take。",
            "第三步：输入 Did take。"
          ]
        },
        {
          id: "ee3-q4",
          tag: "同类练习 · didn't 否定句动词用原形",
          kind: "choice",
          prompt: "改写否定句：They visited the museum yesterday. 正确的一项是：",
          options: [
            "They didn't visit the museum yesterday.",
            "They didn't visited the museum yesterday.",
            "They don't visit the museum yesterday.",
            "They not visited the museum yesterday."
          ],
          answer: "They didn't visit the museum yesterday.",
          hint1: "yesterday 是一般过去时，否定句用 didn't，并且 didn't 后面的 visited 要去掉 -ed 改回动词原形！",
          steps: [
            "第一步：一般过去时否定句加助动词 didn't。",
            "第二步：visited 改回动词原形 visit。",
            "第三步：选 They didn't visit the museum yesterday."
          ]
        }
      ]
    },
    {
      id: "em4",
      subject: "math",
      subjectLabel: "数学",
      code: "数学重点 4",
      title: "总数变化时分母一起变化 · 分数基本性质 & 多问先标序号",
      minutes: 9,
      sourceTag: "小练习(8) P62 + 周练卷(8)/(9) + 小练习(20)",
      errorIds: ["总数变化时求占几分之几", "分数基本性质（分子加几化为乘几）", "一题多问先标①②检查"],
      coachAudioId: "em4-coach",
      diagnosis: {
        wrongSnapshot: "① 20 匹马里有 15 匹白马，又跑来 1 匹白马占总数的几分之几，误填 16/20；② 3/7 的分子加上 6 分母怎样变化，顺口选成“加 6”；③ 要求编“同分母加减法”全写了加法漏了减法、“涂一涂并填一填”漏了涂色、做第(2)小问时漏减了大题干里爸爸吃的 2 块。",
        rootWhy: "新来 1 匹白马时，只给分子加了 1，忘了马的总数也增加了 1；分数的基本性质是分子和分母同时乘或除以相同的数（0 除外），没有“同时加相同的数”；一题有两项要求或有第(2)小问时，没先标上 ①② 也没回头看完整大题干。",
        oneRule: "遇到“新来 / 借走”时同时算清【新的部分数量（分子）】和【新的总数量（分母）】；分子加几要先算出【分子扩大到原来的几倍】，分母也乘几；一题有两项要求时先标【①②】做完打勾，做第(2)问要回头读一遍完整大题干。"
      },
      diagramId: "em4",
      guidedCheck: {
        prompt: "想一想：盒子里原有 12 个球，其中红球有 8 个；现在又往盒子里放进 2 个红球。现在红球占总数的几分之几？",
        options: [
          "10/14（红球变成 8+2=10 个，盒子里球的总数也一起变成 12+2=14 个）",
          "10/12（只给分子加 2，分母还是原来的 12）",
          "8/14（分子不变，只给分母加 2）"
        ],
        answerIndex: 0,
        explain: "想得真周到！新放进盒子的 2 个红球，既让红球变成了 10 个，也让整盒球的总数变成了 14 个，所以是 10/14。"
      },
      mantra: {
        title: "分三步默记要点",
        full: "数量增加或减少时，分子变了，【总数分母也要一起变】；分子加几先算出【扩大到几倍】，分母也乘几；一题有两项要求先标【①②】做完打勾，做第(2)问要【回头看完整大题干】。"
      },
      voiceDrill: [],
      questions: [
        {
          id: "em4-q1",
          tag: "原卷错题 · 总数变化时分母一起变化",
          kind: "input",
          prompt: "草原上有 20 匹马，白马有 15 匹。这时又跑来 1 匹白马，现在白马占总数的几分之几？（用 a/b 格式填写，如 3/4）",
          answers: ["16/21"],
          placeholder: "如 3/4",
          trapHints: {
            "16/20": "注意总数也变了哦！新跑来 1 匹白马后，草原上的总马数不再是 20 匹，而是 20 + 1 = 21 匹！",
            "4/5": "总马数已经变成 20 + 1 = 21 匹了，不是 16/20 哦！"
          },
          hint1: "分别算清两个数：① 现在白马有几匹（分子）？② 现在草原上所有马一共有几匹（分母）？",
          steps: [
            "第一步：现在的白马数量（分子）= 15 + 1 = 16（匹）。",
            "第二步：现在的总马数（分母）= 20 + 1 = 21（匹）。",
            "第三步：填入 16/21。"
          ]
        },
        {
          id: "em4-q2",
          tag: "同类练习 · 数量减少时分母一起变化",
          kind: "input",
          prompt: "书架上原有 24 本书，其中故事书占 3/8（即 9 本）。借走 1 本故事书后，剩下的故事书占【剩下总书数】的几分之几？（填 a/b）",
          answers: ["8/23"],
          placeholder: "如 3/8",
          trapHints: {
            "8/24": "故事书借走 1 本剩 8 本，书架上的总书数也少了 1 本，变成 24 − 1 = 23 本哦！",
            "1/3": "剩下的总书数是 24 − 1 = 23 本，不是 24 本哦！"
          },
          hint1: "借走 1 本故事书后：故事书剩 9 − 1 = 8 本；书架上剩下的总书数是多少本？",
          steps: [
            "第一步：剩下的故事书（分子）= 9 − 1 = 8（本）。",
            "第二步：剩下的总书数（分母）= 24 − 1 = 23（本）。",
            "第三步：填入 8/23。"
          ]
        },
        {
          id: "em4-q3",
          tag: "原卷错题 · 分数基本性质（分子加几化为乘几）",
          kind: "choice",
          prompt: "分数 4/9 的分子加上 8，要使分数的大小不变，分母应该怎样变化？",
          options: [
            "乘 3（或加上 18）",
            "加上 8",
            "乘 2（或加上 9）",
            "乘 8"
          ],
          answer: "乘 3（或加上 18）",
          hint1: "先算一算：原分子 4 加上 8 变成了几？新分子是原分子 4 的几倍？根据分数的基本性质，分母也要乘几？",
          steps: [
            "第一步：新分子 = 4 + 8 = 12；12 ÷ 4 = 3，说明分子扩大到原来的 3 倍。",
            "第二步：要使分数大小不变，分母也要乘 3：9 × 3 = 27（如果问加上几，就是 27 − 9 = 18）。",
            "第三步：选“乘 3（或加上 18）”。"
          ]
        },
        {
          id: "em4-q4",
          tag: "原卷错题 · 做第(2)问回头看完整大题干",
          kind: "input",
          prompt: "一盘饺子平均分成 15 个，小明吃了 6 个，妈妈吃了 5 个，爸爸吃了 2 个。(1)小明和妈妈共吃了 11/15；(2)这盘饺子还剩几分之几？（填 a/b）",
          answers: ["2/15"],
          placeholder: "回头看完整大题干有几个人吃了饺子",
          trapHints: {
            "4/15": "只减了第(1)问里小明和妈妈吃的 11/15，漏掉了大题干里“爸爸吃了 2 个”哦！"
          },
          hint1: "做第(2)问时要回头看一遍大题干里的所有条件：除了小明和妈妈共吃 11/15，大题干里还有谁吃了 2 个？",
          steps: [
            "第一步：看清大题干里三个人吃的个数：小明 6 个 + 妈妈 5 个 + 爸爸 2 个 = 一共吃了 13 个（13/15）。",
            "第二步：还剩 1 − 13/15 = 2/15。",
            "第三步：填入 2/15。"
          ]
        },
        {
          id: "em4-q5",
          tag: "原卷错题 · 多项要求先标 ①② 检查",
          kind: "choice",
          prompt: "只能用给定数 { 2/9, 5/9, 7/9, 1 } 里的数，各写【①一道同分母分数加法】和【②一道减法】（算式里的数和得数都必须在这组数里），完全符合要求的是：",
          options: [
            "① 2/9 + 5/9 = 7/9；② 1 − 2/9 = 7/9",
            "① 2/9 + 5/9 = 7/9；② 5/9 + 2/9 = 7/9",
            "① 5/9 + 7/9 = 12/9；② 7/9 − 2/9 = 5/9",
            "① 2/9 + 2/9 = 4/9；② 1 − 5/9 = 4/9"
          ],
          answer: "① 2/9 + 5/9 = 7/9；② 1 − 2/9 = 7/9",
          hint1: "对照两条题目要求逐一核对：① 必须一道加法、一道减法（不能两道都写加法）；② 等号右边的得数也必须在 { 2/9, 5/9, 7/9, 1 } 里面！",
          steps: [
            "第一步：核对①加法：2/9 + 5/9 = 7/9（三个数都在给定数里）。",
            "第二步：核对②减法：1 − 2/9 = 7/9（三个数也都在给定数里；含 12/9、4/9 或写了两道加法的都不符合要求）。",
            "第三步：选 ① 2/9 + 5/9 = 7/9；② 1 − 2/9 = 7/9。"
          ]
        }
      ]
    },
    {
      id: "em5",
      subject: "math",
      subjectLabel: "数学",
      code: "数学重点 5",
      title: "十位数四位分级与四舍五入求最大最小数 · 连直线计数 & 几倍少几反求原数",
      minutes: 10,
      sourceTag: "周练卷(8)/(9) + 几何 P91 + 应用题综合卷",
      errorIds: ["十位数四舍五入求最大最小数", "几个点连直线计数", "几倍少几反求一倍数", "相向而行相距某距离的两种情况"],
      coachAudioId: "em5-coach",
      diagnosis: {
        wrongSnapshot: "① 十位数四舍五入到亿位是 73 亿，少写一位写成九位数 734999999，求最小数时把后面 7 位全填了 5（725555555）；② 5 个点画直线数成 6 条，且漏答后面 7 个点、10 个点两问；③“比 5 倍少 20 米”反求原数时没先加 20 再除以 5；④ 相向而行求何时相距 27 千米漏掉了相遇后的第二种情况。",
        rootWhy: "写十位数时没有画四位分级线检查是不是够 10 个数位，误以为“五入”需要后面每一位都填 5；数几个点连成的直线时靠眼睛数交叉线容易数漏，没按顺序依次连线相加；做“几倍少几”和相向行程题时没画线段图。",
        oneRule: "十位数按【亿级2位 | 万级4位 | 个级4位】数清 10 个数位，约 73 亿最大是 7349999999，五入最小千万位填 5 后【后面 7 位全填 0】（7250000000）；5 个点连直线按顺序连【4+3+2+1=10 条】；比 5 倍少 20 米反求 1 份要【先加 20 再除以 5】；相向而行相距某距离分【相遇前和相遇后】两种情况。"
      },
      diagramId: "em5",
      guidedCheck: {
        prompt: "想一想：一个十位数“四舍五入”到亿位是 73 亿，求这个十位数【最小】是多少时，千万位填了 5 向亿位进 1 后，后面的百万位到个位这 7 个数位该填 5 还是填 0？",
        options: [
          "全填 0（72|5000|0000）！千万位上的 5 已经满 5 向亿位进 1 让 72 亿变成 73 亿了，后面 7 位全填 0 才能让这个十位数最小",
          "全填 5（72|5555|5555）",
          "写成九位数 725000000"
        ],
        answerIndex: 0,
        explain: "完全正确！画上四位分级线 72|5000|0000：数一数 2+4+4 正好是 10 个数位，千万位填 5 满五进一，后面 7 个数位全填 0 才是最小的十位数。"
      },
      mantra: {
        title: "分三步默记要点",
        full: "十位数按【四位一级】数清 10 个数位，四舍最大后八位填【49999999】，五入最小后八位填【50000000】；5 个点连直线按顺序算【4+3+2+1】；比几倍少几反求原数【先加上少的数再除】；相向而行相距某距离分【相遇前和相遇后】两种情况。"
      },
      voiceDrill: [],
      questions: [
        {
          id: "em5-q1",
          tag: "原卷错题 · 十位数四舍五入求最小数",
          kind: "input",
          prompt: "一个【十位数】用“四舍五入”法凑整到亿位后是 73 亿，这个十位数【最小】是多少？（写完请按四位一级数清是不是 10 个数位）",
          answers: ["7250000000"],
          strictCheck: "exact-digits",
          placeholder: "输入完整的 10 位数字",
          trapHints: {
            "725000000": "少写了一个 0，这只有 9 位数哦！按四位一级核对：72|5000|0000 才是 10 位数！",
            "725555555": "有两处需要改正：① 只有 9 位数；② 千万位填 5 已经满五进一了，后面 7 位全填 0 才最小！",
            "7255555555": "千万位填 5 已经满五向亿位进 1 啦，后面的百万位到个位这 7 位全填 0 才会最小！"
          },
          hint1: "先定亿级前两位是 72（靠千万位满五进一变成 73 亿）；千万位填 5 后，剩下的百万位到个位共 7 个数位全填几最小？",
          steps: [
            "第一步：求最小数用“五入”，亿级写 72，千万位填 5（向亿位进 1 得到约 73 亿）。",
            "第二步：后面 7 个数位全部填最小的 0 → 72|5000|0000。",
            "第三步：按四位一级数清位数：2 + 4 + 4 = 10 位数，填入 7250000000。"
          ]
        },
        {
          id: "em5-q2",
          tag: "同类练习 · 十位数四舍五入最大与最小数",
          kind: "choice",
          prompt: "一个【十位数】四舍五入到亿位后是 48 亿，这个十位数最大和最小分别是多少？",
          options: [
            "最大 4849999999，最小 4750000000",
            "最大 484999999，最小 475000000",
            "最大 4849999999，最小 4755555555",
            "最大 4899999999，最小 4800000000"
          ],
          answer: "最大 4849999999，最小 4750000000",
          hint1: "先排除只有 9 位数的选项！再核对：最大用“四舍”（48亿后面填 49999999），最小用“五入”（47亿后面填 50000000）。",
          steps: [
            "第一步：按四位一级检查够 10 个数位（亿级2位 + 万级4位 + 个级4位）。",
            "第二步：四舍最大 = 48|4999|9999；五入最小 = 47|5000|0000。",
            "第三步：选“最大 4849999999，最小 4750000000”。"
          ]
        },
        {
          id: "em5-q3",
          tag: "原卷错题 · 按顺序连直线计数",
          kind: "choice",
          prompt: "平面上任意三点不在同一直线上：过 5 个点中的任意两点画直线能画（ ）条；如果是 7 个点能画（ ）条；10 个点能画（ ）条。",
          options: [
            "10；21；45",
            "6；14；20",
            "10；15；36",
            "5；7；10"
          ],
          answer: "10；21；45",
          hint1: "从第 1 个点开始按顺序往后连（不重复回头连）：5 个点是 4+3+2+1；7 个点从 6 加到 1；10 个点从 9 加到 1！",
          steps: [
            "第一步：5 个点按顺序连：4 + 3 + 2 + 1 = 10（条）。",
            "第二步：7 个点按顺序连：6 + 5 + 4 + 3 + 2 + 1 = 21（条）。",
            "第三步：10 个点按顺序连：9 + 8 + 7 + 6 + 5 + 4 + 3 + 2 + 1 = 45（条）。"
          ]
        },
        {
          id: "em5-q4",
          tag: "原卷错题 · 几倍少几反求原数",
          kind: "input",
          prompt: "小升走了 320 米，比小雪走的路程的 5 倍【少 20 米】。小雪走了多少米？",
          answers: ["68", "68米", "68m"],
          unit: "米",
          placeholder: "先加上少的 20 米凑满 5 倍再除以 5",
          trapHints: {
            "1580": "小升走的路程是小雪的 5 倍少 20 米，小雪是 1 份，不能拿 320 去乘 5 哦！",
            "84": "不能先除以 5 再加 20！320 米还差 20 米才够整整 5 倍，要先算 (320 + 20) 凑满 5 倍再除以 5！"
          },
          hint1: "画线段图看一看：小雪是 1 份，小升画 5 份还少一截 20 米。先把少的 20 米加到 320 米上凑满整 5 份，再除以 5！",
          steps: [
            "第一步：给 320 米加上少的 20 米，正好等于小雪路程的 5 倍：320 + 20 = 340（米）。",
            "第二步：求 1 份（小雪走的路程）：340 ÷ 5 = 68（米）。",
            "第三步：代回检验：68 × 5 − 20 = 340 − 20 = 320（米），完全正确！"
          ]
        },
        {
          id: "em5-q5",
          tag: "原卷错题 · 相向而行相距某距离的两种情况",
          kind: "choice",
          prompt: "A、B 两地相距 54 千米，甲 15 千米/时、乙 12 千米/时同时从两地出发相向而行，经过几小时两人相距 27 千米？",
          options: [
            "1 小时 或 3 小时（相遇前还差 27 千米，或相遇后继续走又相距 27 千米）",
            "只有 1 小时",
            "9 小时",
            "2 小时"
          ],
          answer: "1 小时 或 3 小时（相遇前还差 27 千米，或相遇后继续走又相距 27 千米）",
          hint1: "两人的速度和是 15 + 12 = 27 千米/时。想一想：除了还没相遇时两人相距 27 千米，两人相遇以后继续往前走，会不会再一次相距 27 千米？",
          steps: [
            "第一步：速度和 = 15 + 12 = 27（千米/时）。",
            "第二步：第一种情况（相遇前还差 27 千米）：两人合走了 (54 − 27) ÷ 27 = 1（小时）。",
            "第三步：第二种情况（相遇后继续往前走又拉开 27 千米）：两人合走了 (54 + 27) ÷ 27 = 3（小时）。两种情况都符合题意！"
          ]
        }
      ]
    }
  ]
};
