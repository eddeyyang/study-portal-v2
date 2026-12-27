/* Study Portal V2 · 每日主线与预留补漏规划日历数据（v2 自有文件，上游同步工具不覆盖）
   设计目标：
   1. 统一驱动 school_day.html（门户主日程页）、apps/v2/gesp-lab/（GESP 核心考点练习日历页）与备考日历，一处更新全站联动。
   2. 每天同时包含两部分：
      - readyTasks: 已排定的每日主线任务（直接带 href 一键打开对应 V2 软件与指定段落）
      - gapSlots: 预留的「每日查漏补缺空位」（status: "empty" 时在日历上诚实显示为待生成留空位，绝不编造假链接；
        每天批改完当天校内作业/小卷、生成专属补漏内容后，只需把对应日期槽位改为 status: "ready" 并填入 href 与 title，推送即上线！）
*/
window.V2_DAILY_PLAN = {
  version: "v2-daily-plan-202612",
  updatedAt: "2026-12-27",
  rangeStart: "2026-12-08",
  rangeEnd: "2026-12-28",
  milestones: [
    { date: "2026-12-26", tag: "期末周末复习", title: "五上语文期末索引与听报默写 + 双孩真原题复习台上线" },
    { date: "2026-12-12", tag: "闭卷实测①", title: "首套 CCF 官方原卷闭卷测试（检验 68 分达标线）" },
    { date: "2026-12-15", tag: "报名决定日", title: "核对 ≥6 段重做正确率 ≥85% + 真题实测表现，决定是否报考" },
    { date: "2026-12-16", tag: "报名截止", title: "GESP 12 月认证报名截止核对" },
    { date: "2026-12-27", tag: "真原题复查日", title: "期末真原题复习台 v4.1 + 哥哥五上/弟弟四上英语10单元全自动连报默写台上线" }
  ],
  days: [
    {
      date: "2026-12-08",
      weekday: "周二",
      phaseTag: "复习第1天 · 今日已就绪",
      dayTheme: "GESP 核心考点第1天（互动演示1-2站 + 考点第1-2类 + 题库第1-2段）+ 校内重点复习",
      kenton: {
        readyTasks: [
          {
            id: "v2-plan-1208-k-gesp1",
            badge: "GESP核心考点",
            minutes: 18,
            duration: "约18分钟",
            text: "先完成哥哥互动演示第1-2站（continue与break单步追踪 + 取模与连写不等式演示），再看核心考点第一、二类，完成8段题库【第1段+第2段】（初做→复述思路→选项打乱重做）。",
            note: "重点记住：冯·诺依曼五大部件、内存RAM断电清空、常用ASCII码 48/65/97 与 long long 取值范围。",
            goal: "第1、2段重做正确率 ≥ 85%，能独立说出常用 ASCII 起始值与标识符命名三条规则。",
            href: "apps/v2/gesp-lab/index.html?who=kenton&seg=1"
          },
          {
            id: "v2-plan-1208-k-bailu",
            badge: "语文有声背诵",
            minutes: 10,
            duration: "约10分钟",
            text: "五上第22课《白鹭》隔天巩固：用分步默记只看开头提示背第6-8段三幅图，再默写一遍8个易错字（嵌、匣、嗜、清澄）。",
            note: "昨天初背完成，今天隔天默背最容易巩固。",
            goal: "第6-8段不漏句，易错字零添字漏字。",
            href: "apps/v2/bailu/index.html?who=kenton"
          }
        ],
        gapSlots: [
          {
            id: "gap-1208-k-clinic",
            subject: "数学 + 英语",
            minutes: 10,
            duration: "约10分钟（可选预习）",
            plannedTopic: "新上线《英数错题每日复习课》：先浏览五上7个重点的7天复习安排，有余力可先看第1天第一个重点",
            filledNote: "学校书面作业若满60分钟则今晚不加做，明天周三15:00早放学正式开始第1天。",
            goal: "清楚近期需要重点掌握的7个数学与英语知识点。",
            status: "ready",
            href: "apps/v2/core-clinic/index.html?who=kenton&day=1"
          }
        ]
      },
      eddey: {
        readyTasks: [
          {
            id: "v2-plan-1208-e-gesp1",
            badge: "GESP核心考点",
            minutes: 18,
            duration: "约18分钟",
            text: "先完成弟弟互动演示第1-2站（乘法运算符 ab→a*b 改错 + 大括号局部变量作用域），再看核心考点第一、二类，完成8段题库【第1段+第2段】（初做→复述思路→选项打乱重做）。",
            note: "重点记住：C++不能省略乘号 *，{ } 内定义的局部变量出了大括号就不能再用。",
            goal: "独立改对两站示例代码并通过编译，第1、2段重做正确率 ≥ 85%。",
            href: "apps/v2/gesp-lab/index.html?who=eddey&seg=1"
          },
          {
            id: "v2-plan-1208-e-math",
            badge: "数学错题复习",
            minutes: 10,
            duration: "约10分钟",
            text: "新上线《英数错题每日复习课》：重点复习吨和千克复名数换算（10吨510千克拆成两部分换算）与 400-400÷25×4 运算顺序。",
            note: "动笔前先给两项题目要求标上①②，算完先估一下得数大小。",
            goal: "同类错题独立一次做对，步骤写完整。",
            href: "apps/v2/core-clinic/index.html?who=eddey&day=1"
          }
        ],
        gapSlots: []
      }
    },
    {
      date: "2026-12-09",
      weekday: "周三",
      phaseTag: "复习第2天 · 英数复习Day1已就绪",
      dayTheme: "GESP 第3段 + 周三15:00早放学《英数错题每日复习 Day 1》（18分钟学懂1个数学重点+1个英语重点）",
      kenton: {
        readyTasks: [
          {
            id: "v2-plan-1209-k-gesp",
            badge: "GESP第3段",
            minutes: 15,
            duration: "约15分钟",
            text: "先练互动演示第3站（//单行注释识别与反选题圈词）+ 记熟第三类考点（%d截断、%.2f保留两位小数、\\n换行转义字符），再做【第3段 10题】。",
            note: "周三15:00放学时间充裕，做题前先在题干圈出“正确/错误/最不合适”。",
            goal: "认准 // 注释后面的代码不执行，第3段重做正确率 ≥ 85%。",
            href: "apps/v2/gesp-lab/index.html?who=kenton&seg=3"
          }
        ],
        gapSlots: [
          {
            id: "gap-1209-k-1",
            subject: "数学 + 英语（复习Day1）",
            minutes: 18,
            duration: "约18分钟",
            plannedTopic: "【Day 1 重点讲解】数学重点1：钝角三角形在三角形外画高 & 高（顶点到垂足的线段）与梯形（只有一组对边平行）定义 ＋ 英语重点1：didn't 并列否定句两个动词都用原形与 did 疑问句动词还原加问号",
            filledNote: "利用周三15:00早放学时间，先把梯形定义和 didn't 并列否定句彻底弄懂。",
            goal: "两个重点按四步学完，并一次独立答对原题与同类练习（进度 1/2）。",
            status: "ready",
            href: "apps/v2/core-clinic/index.html?who=kenton&day=1"
          }
        ]
      },
      eddey: {
        readyTasks: [
          {
            id: "v2-plan-1209-e-gesp",
            badge: "GESP第3段",
            minutes: 15,
            duration: "约15分钟",
            text: "先练互动演示第3站（循环次数与边界条件：记住 0配<n、1配<=n）+ 记熟第三类考点，再做【第3段 10题】。",
            note: "重点分清反斜杠 \\n 换行与正斜杠 /n 普通字符，scanf 读 double 用 %lf 并加 &。",
            goal: "循环执行次数算准不差 1，第3段重做正确率 ≥ 85%。",
            href: "apps/v2/gesp-lab/index.html?who=eddey&seg=3"
          }
        ],
        gapSlots: [
          {
            id: "gap-1209-e-1",
            subject: "数学 + 英语（复习Day1）",
            minutes: 18,
            duration: "约18分钟",
            plannedTopic: "【Day 1 重点讲解】数学重点3：10吨510千克拆成两部分换算 & 不同单位排大小抄回题目原数 ＋ 英语重点1：阅读填表 and 前后填同类动作短语与 see/sea 同音词区分",
            filledNote: "利用周三15:00早放学时间，重点解决质量单位换算和英语阅读填表并列短语。",
            goal: "两个重点按四步学完，并一次独立答对原题与同类练习（进度 1/2）。",
            status: "ready",
            href: "apps/v2/core-clinic/index.html?who=eddey&day=1"
          }
        ]
      }
    },
    {
      date: "2026-12-10",
      weekday: "周四",
      phaseTag: "复习第3天 · 英数复习Day2已就绪",
      dayTheme: "GESP 第4段 + 放学后《英数错题每日复习 Day 2》（15分钟学懂1个数学重点+1个英语重点）",
      kenton: {
        readyTasks: [
          {
            id: "v2-plan-1210-k-gesp",
            badge: "GESP第4段",
            minutes: 15,
            duration: "约15分钟",
            text: "完成互动演示第4站（相似代码正误对比练习）+ 记熟第四类考点（%两边必须是整数、余数正负号与左边被除数相同、x++与++x区别），做完【第4段 10题】。",
            note: "把 -99 % 10 = -9 和 10 % 0.5 编译报错记清楚。",
            goal: "4站互动演示全部完成思路复述，第4段重做正确率 ≥ 85%。",
            href: "apps/v2/gesp-lab/index.html?who=kenton&seg=4"
          }
        ],
        gapSlots: [
          {
            id: "gap-1210-k-1",
            subject: "数学 + 英语（复习Day2）",
            minutes: 15,
            duration: "约15分钟",
            plannedTopic: "【Day 2 重点讲解】数学重点2：两个三角形面积相等求高（不用多乘2）与底高同时扩大的面积变化 ＋ 英语重点2：介词后动词加-ing、过去式 taught/caught 与 discovered、were 发音辨析",
            filledNote: "若周四校内书面作业满60分钟，在页面内开启「8分钟单重点轻量模式」自动顺延第2个重点。",
            goal: "面积相等求高不再多乘2，taught/discovered/failing/were 一次全对。",
            status: "ready",
            href: "apps/v2/core-clinic/index.html?who=kenton&day=2"
          }
        ]
      },
      eddey: {
        readyTasks: [
          {
            id: "v2-plan-1210-e-gesp",
            badge: "GESP第4段",
            minutes: 15,
            duration: "约15分钟",
            text: "完成互动演示第4站（多行输出检查与 while 循环结束值追踪）+ 记熟第四类考点（整数按位拆分 n/10%10），做完【第4段 10题】。",
            note: "记住编程题提交前数清输出行数，漏写一行输出会不得分。",
            goal: "4站互动演示全部完成，三位数拆分个十百位熟练写出。",
            href: "apps/v2/gesp-lab/index.html?who=eddey&seg=4"
          }
        ],
        gapSlots: [
          {
            id: "gap-1210-e-1",
            subject: "数学 + 英语（复习Day2）",
            minutes: 16,
            duration: "约16分钟",
            plannedTopic: "【Day 2 重点讲解】数学重点2：递等式 400-400÷25×4 改错每步重新算、估算得数大小 & 分清「A被B除」 ＋ 英语重点2：无生命 -o 名词复数 photos、ui=/uː/ 发音与 by boat 用法",
            filledNote: "若周四校内书面作业满60分钟，可切换8分钟单重点轻量模式。",
            goal: "记准 400÷25=16 并每步同步重算，「A被B除」独立列对算式。",
            status: "ready",
            href: "apps/v2/core-clinic/index.html?who=eddey&day=2"
          }
        ]
      }
    },
    {
      date: "2026-12-11",
      weekday: "周五",
      phaseTag: "复习第4天 · 英数复习Day3已就绪",
      dayTheme: "GESP 第5段 + 周五15:00早放学《英数错题每日复习 Day 3 + Day1隔天复测》",
      kenton: {
        readyTasks: [
          {
            id: "v2-plan-1211-k-gesp",
            badge: "GESP第5段",
            minutes: 16,
            duration: "约16分钟",
            text: "记熟第五类考点（3<X<5不能连写、优先级 ! 高于 && 高于 ||、括号前加 ! 的条件取反、闰年判断条件），完成【第5段 10题】+ 前四类背记卡默记5分钟。",
            note: "周五15:00放学，为周六闭卷真题测试理清关系与逻辑运算易错点。",
            goal: "分清 = 赋值与 == 判等、逻辑短路规则与 !(a>5 && b<10) 取反写法。",
            href: "apps/v2/gesp-lab/index.html?who=kenton&seg=5"
          }
        ],
        gapSlots: [
          {
            id: "gap-1211-k-1",
            subject: "数学 + 英语（复习Day3）",
            minutes: 18,
            duration: "约18分钟",
            plannedTopic: "【Day 3 重点讲解+隔天复测】数学重点3：梯形与平行线间按两类找全3个等面积三角形、方格图先标实际厘米数 ＋ 英语重点3：书信 You 人称一致、be proud of 与写完逐词指读（附 Day1 隔天复测）",
            filledNote: "周五15:00早放学，顺带把周三学过的 Day 1 两个重点不看提示复测一遍巩固掌握。",
            goal: "平行线间等面积三角形不漏数，Day 1 两个重点达成隔天连续 2 次独立全对。",
            status: "ready",
            href: "apps/v2/core-clinic/index.html?who=kenton&day=3"
          }
        ]
      },
      eddey: {
        readyTasks: [
          {
            id: "v2-plan-1211-e-gesp",
            badge: "GESP第5段",
            minutes: 16,
            duration: "约16分钟",
            text: "记熟第五类考点（区间条件用 && 连接、if 单等号赋值误区、闰年条件），完成【第5段 10题】+ 复习前五类核心考点背记卡。",
            note: "周六要做真题模拟卷，今晚重点确认编程题编译与测试样例步骤。",
            goal: "第5段重做正确率 ≥ 85%，编程题写完主动检查乘号 *、{ } 位置与输出行数。",
            href: "apps/v2/gesp-lab/index.html?who=eddey&seg=5"
          }
        ],
        gapSlots: [
          {
            id: "gap-1211-e-1",
            subject: "数学 + 英语（复习Day3）",
            minutes: 18,
            duration: "约18分钟",
            plannedTopic: "【Day 3 重点讲解+隔天复测】数学重点1：简便计算三种常用方法（单独项补×1·拆11的倍数·25/125写出拆数步骤）与结合律/分配律名称 ＋ 英语重点3：过去时时间词判断与 Did/didn't 后动词用原形（附 Day1 隔天复测）",
            filledNote: "周五15:00早放学，把简算书写步骤和过去时动词还原彻底练熟。",
            goal: "结合律与分配律名称不记混，Day 1 两个重点达成隔天连续 2 次独立全对。",
            status: "ready",
            href: "apps/v2/core-clinic/index.html?who=eddey&day=3"
          }
        ]
      }
    },
    {
      date: "2026-12-12",
      weekday: "周六",
      phaseTag: "闭卷实测日① · 68分达标检验",
      dayTheme: "GESP 第6段热身 + 《真题模拟考》首套 CCF 官方原卷（2026-03卷）闭卷实测 + 周末轻量复习",
      kenton: {
        readyTasks: [
          {
            id: "v2-plan-1212-k-seg6",
            badge: "GESP第6段",
            minutes: 12,
            duration: "约12分钟",
            text: "模拟考前热身：看一遍第六类考点（if后多余分号、switch缺少break顺序往下执行、大括号变量作用域），完成【第6段 10题】。",
            note: "热身完休息10分钟再开始真题闭卷考。",
            goal: "switch 分支执行流程判断零失误。",
            href: "apps/v2/gesp-lab/index.html?who=kenton&seg=6"
          },
          {
            id: "v2-plan-1212-k-mock1",
            badge: "官方原卷闭卷考",
            minutes: 60,
            duration: "60-90分钟",
            text: "打开《GESP 真题模拟考》，闭卷独立完成【2026年03月 GESP C++ 一级真题】（客观题在草稿纸列变量表推算 + 编程题跑通全部样例再交卷）。",
            note: "全程不看提示、大人不提醒，测出真实水平（目标达到 68 分以上）。",
            goal: "检验客观题推算准确率与总分是否达到 ≥ 68 分。",
            href: "apps/v2/gesp-mock/index.html?who=kenton"
          }
        ],
        gapSlots: [
          {
            id: "gap-1212-k-1",
            subject: "数学单重点轻量练（Day4）",
            minutes: 12,
            duration: "约12分钟",
            plannedTopic: "【Day 4 周六轻量1个重点】数学重点4：组合图形先圈求空白还是阴影、分段平均数（950×4-900×3）加法验算 & 速度单位规范写法（不写成 km/时 混搭、不漏时间单位）",
            filledNote: "周六有 GESP 真题模拟，英数复习减半只学 1 个数学审题与单位重点。",
            goal: "复合速度单位与分段平均数一次独立全对。",
            status: "ready",
            href: "apps/v2/core-clinic/index.html?who=kenton&day=4"
          }
        ]
      },
      eddey: {
        readyTasks: [
          {
            id: "v2-plan-1212-e-seg6",
            badge: "GESP第6段",
            minutes: 12,
            duration: "约12分钟",
            text: "模拟考前热身：看一遍第六类考点（大括号外不能用大括号内定义的局部变量、if后多余分号、switch缺少break），完成【第6段 10题】。",
            note: "把编程题里最容易引发编译错误的变量作用域再确认一次。",
            goal: "第6段重做正确率 ≥ 85%。",
            href: "apps/v2/gesp-lab/index.html?who=eddey&seg=6"
          },
          {
            id: "v2-plan-1212-e-mock1",
            badge: "官方原卷闭卷考",
            minutes: 60,
            duration: "60-90分钟",
            text: "打开《GESP 真题模拟考》，闭卷独立完成【2026年03月 GESP C++ 一级真题】（编程题先点「编译并测样例」通过后再交卷）。",
            note: "全程独立读题写代码，测出真实分数（目标达到 68 分以上）。",
            goal: "避免编译错误丢分，检验总分是否达到 ≥ 68 分。",
            href: "apps/v2/gesp-mock/index.html?who=eddey"
          }
        ],
        gapSlots: [
          {
            id: "gap-1212-e-1",
            subject: "数学单重点轻量练（Day4）",
            minutes: 12,
            duration: "约12分钟",
            plannedTopic: "【Day 4 周六轻量1个重点】数学重点4：部分增加时总数分母也一起增加（16/21）、分数分子加6转成扩大3倍 & 一题多问先标①②核对",
            filledNote: "周六有 GESP 真题模拟，主动减负只学 1 个分数与审题重点。",
            goal: "遇到数量增加记得同步加总分母，一题多问不漏答第二问。",
            status: "ready",
            href: "apps/v2/core-clinic/index.html?who=eddey&day=4"
          }
        ]
      }
    },
    {
      date: "2026-12-13",
      weekday: "周日",
      phaseTag: "真题订正日② · 错题巩固",
      dayTheme: "昨日真题错题逐题讲清订正 + GESP 第7段（循环边界与 continue/break）+ 周日英数复习",
      kenton: {
        readyTasks: [
          {
            id: "v2-plan-1213-k-gesp7",
            badge: "GESP第7段",
            minutes: 15,
            duration: "约15分钟",
            text: "完成 8 段题库【第7段 · 循环边界与 continue/break/do-while 10题】（初做→复述思路→选项打乱重做）。",
            note: "结合昨天模拟卷里的循环题，巩固在草稿纸列变量表一步步算的习惯。",
            goal: "continue、break、do-while 三种用法完全分清。",
            href: "apps/v2/gesp-lab/index.html?who=kenton&seg=7"
          },
          {
            id: "v2-plan-1213-k-mockrev",
            badge: "真题错题重练",
            minutes: 25,
            duration: "约25分钟",
            text: "在《GESP 真题模拟考》打开昨日错题重练逐题改对；若首套卷在 60-67 分之间，加测一套【2025年12月真题卷】检验稳定性。",
            note: "已超过 72 分则只把错题订正明白，不搞疲劳加练。",
            goal: "昨日真题错题全部能讲清错因并独立改对。",
            href: "apps/v2/gesp-mock/index.html?who=kenton"
          }
        ],
        gapSlots: [
          {
            id: "gap-1213-k-1",
            subject: "英数隔天复测（Day5）",
            minutes: 15,
            duration: "约15分钟",
            plannedTopic: "【Day 5 隔天交叉复测】不看提示混合测验 Day 2 + Day 3 的 4 个英数重点（数学重点2/3 + 英语重点2/3），达成隔天连续 2 次独立全对",
            filledNote: "不看提示检验隔天真实掌握情况，答错的题当场回看图解。",
            goal: "4 个重点无提示复测全部独立答对。",
            status: "ready",
            href: "apps/v2/core-clinic/index.html?who=kenton&day=5"
          }
        ]
      },
      eddey: {
        readyTasks: [
          {
            id: "v2-plan-1213-e-gesp7",
            badge: "GESP第7段",
            minutes: 15,
            duration: "约15分钟",
            text: "完成 8 段题库【第7段 · 循环边界与 continue/break/do-while 10题】（初做→复述思路→选项打乱重做）。",
            note: "重点巩固双重循环总执行次数 = 外层次数 × 内层次数。",
            goal: "第7段重做正确率 ≥ 85%。",
            href: "apps/v2/gesp-lab/index.html?who=eddey&seg=7"
          },
          {
            id: "v2-plan-1213-e-mockrev",
            badge: "真题错题重练",
            minutes: 25,
            duration: "约25分钟",
            text: "在《GESP 真题模拟考》把昨天编程题和选择题错题独立重做一遍；若首套卷接近及格线，加测【2025年12月真题卷】确认。",
            note: "不照抄参考代码，看懂思路后关掉解析自己重写并通过全部测试点。",
            goal: "昨日错题 100% 独立重写通过。",
            href: "apps/v2/gesp-mock/index.html?who=eddey"
          }
        ],
        gapSlots: [
          {
            id: "gap-1213-e-1",
            subject: "数学第5重点+复测（Day5）",
            minutes: 18,
            duration: "约18分钟",
            plannedTopic: "【Day 5 重点讲解+复测】数学重点5：十位数四位分级与四舍五入求最大最小数（五入最小数后7位全填0）、5个点按顺序连直线计数、0-9数字谜与「几倍少几」反求原数（附 Day2/3 隔天复测）",
            filledNote: "周日把大数近似数与计数应用题一步步讲明白。",
            goal: "十位数最大最小数写够10位不漏位，连直线条数算准。",
            status: "ready",
            href: "apps/v2/core-clinic/index.html?who=eddey&day=5"
          }
        ]
      }
    },
    {
      date: "2026-12-14",
      weekday: "周一",
      phaseTag: "复习第7天 · 80题全部完成",
      dayTheme: "GESP 第8段完成（//单行注释识别、循环结束值追踪、上机检查三步）+ 周一英数隔天复测",
      kenton: {
        readyTasks: [
          {
            id: "v2-plan-1214-k-gesp8",
            badge: "GESP第8段完成",
            minutes: 15,
            duration: "约15分钟",
            text: "完成 8 段题库最后一段【第8段 · 综合代码阅读与上机检查要点 10题】，完成全部 80 道典型题第一轮练习！",
            note: "做完点进「核心考点背记卡」把标过“还不太熟”的卡片再看一遍。",
            goal: "8 段全部完成初做、思路复述与打乱重做。",
            href: "apps/v2/gesp-lab/index.html?who=kenton&seg=8"
          }
        ],
        gapSlots: [
          {
            id: "gap-1214-k-1",
            subject: "英数隔天复测（Day6）",
            minutes: 12,
            duration: "约12分钟",
            plannedTopic: "【Day 6 隔天巩固复测】不看提示复测数学重点4（组合图形审题/分段平均数/复合速度单位）与前面用过提示的重点",
            filledNote: "为明天的7个重点综合测验把剩余薄弱处补齐。",
            goal: "全部7个重点都至少达成1次不看提示独立全对。",
            status: "ready",
            href: "apps/v2/core-clinic/index.html?who=kenton&day=6"
          }
        ]
      },
      eddey: {
        readyTasks: [
          {
            id: "v2-plan-1214-e-gesp8",
            badge: "GESP第8段完成",
            minutes: 15,
            duration: "约15分钟",
            text: "完成 8 段题库最后一段【第8段 · 综合代码阅读与上机检查要点 10题】，完成全部 80 道典型题第一轮练习！",
            note: "重点巩固累加变量 int s=0 初始化与 long long 数据范围判断。",
            goal: "8 段全部完成初做、思路复述与打乱重做。",
            href: "apps/v2/gesp-lab/index.html?who=eddey&seg=8"
          }
        ],
        gapSlots: [
          {
            id: "gap-1214-e-1",
            subject: "英数隔天复测（Day6）",
            minutes: 14,
            duration: "约14分钟",
            plannedTopic: "【Day 6 隔天巩固复测】不看提示复测数学重点4（总数变化分母一起变/一题多问）与数学重点5（十位数四舍五入/按顺序连线/几倍少几反求原数）",
            filledNote: "为明天的8个重点综合测验把剩余薄弱处补齐。",
            goal: "全部8个重点都至少达成1次不看提示独立全对。",
            status: "ready",
            href: "apps/v2/core-clinic/index.html?who=eddey&day=6"
          }
        ]
      }
    },
    {
      date: "2026-12-15",
      weekday: "周二",
      phaseTag: "报名前综合评估日",
      dayTheme: "GESP 六类考点默背抽查 + 导出《报名前学习进度评估表》决定是否报考 + 英数全部重点综合测验",
      kenton: {
        readyTasks: [
          {
            id: "v2-plan-1215-k-eval",
            badge: "报名前总评估",
            minutes: 15,
            duration: "约15分钟",
            text: "打开《GESP 核心考点练习 · 复习日历与评估》，用「独立默背」抽查 6 张重点卡，核对初做→重做正确率变化与周六真题得分，决定是否报名。",
            note: "参考标准：完成 ≥6 段且重做正确率 ≥85% + 闭卷真题 ≥68 分即可稳妥报名 12月26日场次。",
            goal: "按真实练习与模拟得分做报考决定。",
            href: "apps/v2/gesp-lab/index.html?who=kenton&tab=dashboard"
          }
        ],
        gapSlots: [
          {
            id: "gap-1215-k-1",
            subject: "英数7重点综合测验（Day7）",
            minutes: 15,
            duration: "约15分钟",
            plannedTopic: "【Day 7 全部重点打乱综合测验】五上数学4个重点+英语3个重点共14题无提示随机混测，导出学习记录报告",
            filledNote: "综合测验一次全对的重点直接标为【已掌握】，有错的题可一键返回重新看图解。",
            goal: "综合测验正确率 ≥ 85%，7个重点稳固掌握。",
            status: "ready",
            href: "apps/v2/core-clinic/index.html?who=kenton&day=7"
          }
        ]
      },
      eddey: {
        readyTasks: [
          {
            id: "v2-plan-1215-e-eval",
            badge: "报名前总评估",
            minutes: 15,
            duration: "约15分钟",
            text: "打开《GESP 核心考点练习 · 复习日历与评估》，抽查编程题四项基本规范（乘号*、大括号作用域、循环边界 0<n/1<=n、核对输出行数），按评估结果决定是否报名。",
            note: "若达标即可在明日截止前报名；若还需巩固则稳步准备3月场次。",
            goal: "按真实练习与模拟得分做报考决定。",
            href: "apps/v2/gesp-lab/index.html?who=eddey&tab=dashboard"
          }
        ],
        gapSlots: [
          {
            id: "gap-1215-e-1",
            subject: "英数8重点综合测验（Day7）",
            minutes: 16,
            duration: "约16分钟",
            plannedTopic: "【Day 7 全部重点打乱综合测验】四上数学5个重点+英语3个重点共16题无提示随机混测，导出学习记录报告",
            filledNote: "综合测验一次全对的重点直接标为【已掌握】，有错的题可一键返回重新看图解。",
            goal: "综合测验正确率 ≥ 85%，8个重点稳固掌握。",
            status: "ready",
            href: "apps/v2/core-clinic/index.html?who=eddey&day=7"
          }
        ]
      }
    },
    {
      date: "2026-12-16",
      weekday: "周三",
      phaseTag: "报名截止日 · 补漏位留空",
      dayTheme: "GESP 12月认证报名截止确认 + 易混卡片轻度复习 + 周三15:00校内期末前滚动补漏位",
      kenton: {
        readyTasks: [
          {
            id: "v2-plan-1216-k-keep",
            badge: "考点卡片复习",
            minutes: 10,
            duration: "约10分钟",
            text: "报名截止确认后转入日常保持：只抽背《核心考点背记卡》里标过“还不太熟”的卡片，保持熟悉度不加量。",
            note: "把主要时间留给期末前校内语数英查漏补缺。",
            goal: "10分钟内快速复习完易混考点卡。",
            href: "apps/v2/gesp-lab/index.html?who=kenton&tab=memory"
          }
        ],
        gapSlots: [
          {
            id: "gap-1216-k-1",
            subject: "编程 · C++ 专题补漏",
            minutes: 15,
            duration: "约15分钟",
            plannedTopic: "【C++ 王冠模拟题讲透】长故事题先看输入输出与样例反推算式、小数误差 fabs(a*19.32-b)<1e-6 与单步变量追踪练习",
            filledNote: "分四站做完后，可点顶栏“试数 · 疑问”自由输入 12.3 和 237.636 对比小数尾差。",
            goal: "能独立说出长题剥壳三步，并默写出 #include <cmath> 与 fabs(...) < 1e-6 判断句。",
            status: "ready",
            href: "apps/v2/kings-crown-cpp/index.html?who=kenton"
          }
        ]
      },
      eddey: {
        readyTasks: [
          {
            id: "v2-plan-1216-e-keep",
            badge: "考点卡片复习",
            minutes: 10,
            duration: "约10分钟",
            text: "只抽背《核心考点背记卡》里曾不熟的卡片，回顾编程题四项检查规范，10分钟即停。",
            note: "剩余时间留给校内期末前滚动补漏。",
            goal: "10分钟内快速复习完易混考点卡。",
            href: "apps/v2/gesp-lab/index.html?who=eddey&tab=memory"
          }
        ],
        gapSlots: [
          {
            id: "gap-1216-e-1",
            subject: "期末前滚动补漏",
            plannedTopic: "四上语数英单元薄弱点专项补漏（留空待当日生成推送）",
            status: "empty",
            placeholderNote: "空位已预留：待 12月16日批改与学情汇总后生成补漏专项并推送。",
            href: null
          }
        ]
      }
    },
    {
      date: "2026-12-17",
      weekday: "周四",
      phaseTag: "滚动补漏期 · 待生成",
      dayTheme: "校内数学重点关系巩固 + 当日作业错点补漏位",
      kenton: {
        readyTasks: [
          {
            id: "v2-plan-1217-k-geo",
            badge: "数学图形巩固",
            minutes: 12,
            duration: "约12分钟",
            text: "打开《图形思考课 · 多边形的面积》，抽做「倒着求底或高」与「组合图形」各2题，先问三句再列式。",
            note: "期末常考图形大题提前保持熟练度。",
            goal: "不漏乘2或除2，底和高一一对应。",
            href: "apps/v2/geometry/index.html?who=kenton"
          }
        ],
        gapSlots: [
          {
            id: "gap-1217-k-1",
            subject: "数学 / 语文补漏",
            plannedTopic: "12月17日当日校内练习暴露薄弱点补漏（留空待生成）",
            status: "empty",
            placeholderNote: "空位已预留：待当日批改后生成针对性补漏内容并推送上线。",
            href: null
          }
        ]
      },
      eddey: {
        readyTasks: [
          {
            id: "v2-plan-1217-e-bignum",
            badge: "数学大数与错题",
            minutes: 12,
            duration: "约12分钟",
            text: "打开《数学错题本》完成今日10题巩固，重点检验单位换算、运算律名称与分数题。",
            note: "连续两天独立做对才算真正掌握。",
            goal: "今日错题本一次正确率 ≥ 80%。",
            href: "apps/v2/math-mistakes/index.html?who=eddey"
          }
        ],
        gapSlots: [
          {
            id: "gap-1217-e-1",
            subject: "数学 / 语文补漏",
            plannedTopic: "12月17日当日校内练习暴露薄弱点补漏（留空待生成）",
            status: "empty",
            placeholderNote: "空位已预留：待当日批改后生成针对性补漏内容并推送上线。",
            href: null
          }
        ]
      }
    },
    {
      date: "2026-12-18",
      weekday: "周五",
      phaseTag: "滚动补漏期 · 待生成",
      dayTheme: "校内语文古诗文/字词默写与英语听写 + 周五补漏位",
      kenton: {
        readyTasks: [
          {
            id: "v2-plan-1218-k-dict",
            badge: "双语听写巩固",
            minutes: 12,
            duration: "约12分钟",
            text: "打开《语文/英语听写》抽测本学期高频易错语文词语/英语单词1组，当场把错词重新默写正确。",
            note: "周五15:00放学后先完成听写巩固。",
            goal: "错词当场二次默写全对。",
            href: "apps/v2/dictation/index.html?who=kenton&subject=chinese"
          }
        ],
        gapSlots: [
          {
            id: "gap-1218-k-1",
            subject: "语文 / 英语补漏",
            plannedTopic: "12月18日周五校内周练与背默薄弱项补漏（留空待生成）",
            status: "empty",
            placeholderNote: "空位已预留：待当日批改后生成针对性补漏内容并推送上线。",
            href: null
          }
        ]
      },
      eddey: {
        readyTasks: [
          {
            id: "v2-plan-1218-e-dict",
            badge: "双语听写巩固",
            minutes: 12,
            duration: "约12分钟",
            text: "打开《语文/英语听写》抽测四上高频易错字词/英语单词1组，重点核对笔画细节与复数拼写。",
            note: "周五15:00放学后完成，错词当场重默。",
            goal: "错词当场二次默写全对。",
            href: "apps/v2/dictation/index.html?who=eddey&subject=chinese"
          }
        ],
        gapSlots: [
          {
            id: "gap-1218-e-1",
            subject: "语文 / 英语补漏",
            plannedTopic: "12月18日周五校内周练与背默薄弱项补漏（留空待生成）",
            status: "empty",
            placeholderNote: "空位已预留：待当日批改后生成针对性补漏内容并推送上线。",
            href: null
          }
        ]
      }
    },
    {
      date: "2026-12-19",
      weekday: "周六",
      phaseTag: "考前一周模拟 & 周末补漏",
      dayTheme: "GESP 考前一周《2026年09月真题卷》节奏练习（如已报考）+ 周末语数英单元补漏位",
      kenton: {
        readyTasks: [
          {
            id: "v2-plan-1219-k-gesp",
            badge: "GESP考前一周",
            minutes: 45,
            duration: "约45分钟",
            text: "若已报考12月26日场次：在《GESP 真题模拟考》做【2026年09月真题卷】保持状态；若未报则转做校内考前脑图快速过一遍。",
            note: "考前一周不钻偏怪题，只求会做的题一分不丢。",
            goal: "客观题审题与草稿推算稳定发挥。",
            href: "apps/v2/gesp-mock/index.html?who=kenton"
          }
        ],
        gapSlots: [
          {
            id: "gap-1219-k-1",
            subject: "周末期末单元补漏",
            plannedTopic: "五上期末前本周语数英综合错题补漏包（留空待生成）",
            status: "empty",
            placeholderNote: "空位已预留：待该周错题汇总后生成周末专项补漏内容并推送。",
            href: null
          }
        ]
      },
      eddey: {
        readyTasks: [
          {
            id: "v2-plan-1219-e-gesp",
            badge: "GESP考前一周",
            minutes: 45,
            duration: "约45分钟",
            text: "若已报考12月26日场次：在《GESP 真题模拟考》做【2026年09月真题卷】熟悉上机编译节奏；若未报则转做校内考前脑图。",
            note: "巩固读题→写代码→测样例→查行数的标准步骤。",
            goal: "两道编程题稳稳编译通过并跑通样例。",
            href: "apps/v2/gesp-mock/index.html?who=eddey"
          }
        ],
        gapSlots: [
          {
            id: "gap-1219-e-1",
            subject: "周末期末单元补漏",
            plannedTopic: "四上期末前本周语数英综合错题补漏包（留空待生成）",
            status: "empty",
            placeholderNote: "空位已预留：待该周错题汇总后生成周末专项补漏内容并推送。",
            href: null
          }
        ]
      }
    },
    {
      date: "2026-12-20",
      weekday: "周日",
      phaseTag: "考前巩固 & 周日补漏",
      dayTheme: "考前脑图单元串联 + 考点背记卡轻度复习 + 周日补漏位",
      kenton: {
        readyTasks: [
          {
            id: "v2-plan-1220-k-map",
            badge: "考前脑图串联",
            minutes: 15,
            duration: "约15分钟",
            text: "打开《考前脑图》点红圈错题重点节点快速过10题 + GESP 核心考点背记卡抽查5分钟。",
            note: "周日留足休息与户外时间。",
            goal: "红圈高频错点知识脉络清晰。",
            href: "apps/v2/exam-map/index.html?who=kenton&subject=math"
          }
        ],
        gapSlots: [
          {
            id: "gap-1220-k-1",
            subject: "周日专项补漏",
            plannedTopic: "下周考前最后一周重点补漏预留位（留空待生成）",
            status: "empty",
            placeholderNote: "空位已预留：待根据当周复习表现生成补漏内容并推送。",
            href: null
          }
        ]
      },
      eddey: {
        readyTasks: [
          {
            id: "v2-plan-1220-e-map",
            badge: "考前脑图串联",
            minutes: 15,
            duration: "约15分钟",
            text: "打开《考前脑图》点红圈错题重点节点快速过10题 + GESP 核心考点背记卡抽查5分钟。",
            note: "周日留足休息与户外时间。",
            goal: "红圈高频错点知识脉络清晰。",
            href: "apps/v2/exam-map/index.html?who=eddey&subject=math"
          }
        ],
        gapSlots: [
          {
            id: "gap-1220-e-1",
            subject: "周日专项补漏",
            plannedTopic: "下周考前最后一周重点补漏预留位（留空待生成）",
            status: "empty",
            placeholderNote: "空位已预留：待根据当周复习表现生成补漏内容并推送。",
            href: null
          }
        ]
      }
    },
    {
      date: "2026-12-26",
      weekday: "周六",
      phaseTag: "期末周末主力日 · 已升级最新版",
      dayTheme: "上午双科真原题精修 + 下午语文期末索引与原位听报默写（晚 20:30 准时停笔）",
      kenton: {
        readyTasks: [
          {
            id: "v2-plan-1226-k-s1",
            badge: "09:10 数学真原题",
            minutes: 25,
            duration: "约25分钟",
            text: "《期末真原题复习台 v4.1》数学：补满残缺方格 8×6 虚线外框、拖动缩零台算多零小数除法、核对平均数与 24 的 8 个因数配对，并对照按卷抽查单在纸面落笔。",
            note: "每题可查看实体原卷日期、卷名、题号与原卷错写，并一键打开全册脑图定位。",
            goal: "残缺方格保留虚线外框，多零小数除法一次算准。",
            href: "apps/v2/final-sprint/index.html?who=kenton&subj=math"
          },
          {
            id: "v2-plan-1226-k-s2",
            badge: "09:35 英语真原题",
            minutes: 20,
            duration: "约20分钟",
            text: "《期末真原题复习台 v4.1》英语：整词圈出 just now / last year 定过去时，练熟 as...as 副词、Did/didn't 回原形与介词后加 -ing，并完成高频词拼默。",
            note: "改答案前用橡皮把旧铅笔印擦干净，句首字母记得大写。",
            goal: "时间词与词性一次辨准，拼写不漏字母。",
            href: "apps/v2/final-sprint/index.html?who=kenton&subj=english"
          },
          {
            id: "v2-plan-1226-k-s3",
            badge: "15:30 语文索引与默写",
            minutes: 35,
            duration: "约35分钟",
            text: "《五上语文 · 期末复习索引与听报默写》Day 1（分段原位音频版）：正音 3 多音字与 11 易错词，三阶遮字背诵《古人谈读书》两则及注释，逐题听原位语音动笔默写 7 组易错词。",
            note: "写错的词点“记入重默”进入错词重默池，晚 20:30 准时停笔。",
            goal: "两点水“决”、双“记亦”与“朱熹”零错字，删词四步法说顺。",
            href: "apps/v2/chinese-index/index.html?who=kenton&day=1"
          }
        ],
        gapSlots: []
      },
      eddey: {
        readyTasks: [
          {
            id: "v2-plan-1226-e-s1",
            badge: "09:10 数学真原题",
            minutes: 25,
            duration: "约25分钟",
            text: "《期末真原题复习台 v4.1》数学：拖动两条红隔板练 73 亿十位数与复名数换算、看清除号后括号不能拆与 32 拆成 4×8，配合练习册落笔核对。",
            note: "点顶栏「按卷抽查单」可直接对照原卷日期与题号回查。",
            goal: "写大数先画亿｜万｜个分级线，不再漏百位或拆错除号括号。",
            href: "apps/v2/final-sprint/index.html?who=eddey&subj=math"
          },
          {
            id: "v2-plan-1226-e-s2",
            badge: "09:35 语文真原题",
            minutes: 20,
            duration: "约20分钟",
            text: "《期末真原题复习台 v4.1》语文：动手拖拽书信五处格式框与偏旁辨字（震/振、掘/崛），巩固动作前用提土旁“地”与无引号转述。",
            note: "书写保持卷面整洁，不黑墨叠改。",
            goal: "书信五要素位置全对，转述人称与标点准确。",
            href: "apps/v2/final-sprint/index.html?who=eddey&subj=chinese"
          },
          {
            id: "v2-plan-1226-e-s3",
            badge: "15:30 英语真原题",
            minutes: 25,
            duration: "约25分钟",
            text: "《期末真原题复习台 v4.1》英语：拼词磁贴巩固钟点刻度、复数搭配与 be good at + ing，练熟先圈句中铁证词、不轻易擦改第一反应。",
            note: "晚 20:30 准时停笔休息。",
            goal: "钟面刻度、三单与进行时一次写准。",
            href: "apps/v2/final-sprint/index.html?who=eddey&subj=english"
          }
        ],
        gapSlots: []
      }
    },
    {
      date: "2026-12-27",
      weekday: "周日",
      phaseTag: "真原题复习台 v4.1 + 语文索引 Day 2",
      dayTheme: "上午 35 分钟原卷四要素精准过关 + 下午安心上编程课（晚 20:30 停笔）",
      kenton: {
        readyTasks: [
          {
            id: "v2-plan-1227-k-v41",
            badge: "09:10 真原题复习台 v4.1",
            minutes: 25,
            duration: "约25分钟",
            text: "《期末真原题复习台 v4.1》：按实体试卷逐题过关（数/英/语 6 个动手实验台 + 12 题真原题），听每段原位语音配手动拖拽与纸笔落本。",
            note: "家长可点右上角「按卷抽查单」对照原卷题号与原卷错处快速抽查。",
            goal: "每道高频错题能口述 15 字本子短笔记并独立做对。",
            href: "apps/v2/final-sprint/index.html?who=kenton&subj=math"
          },
          {
            id: "v2-plan-1227-k-cn2",
            badge: "09:40 语文索引 Day 2 & 默写",
            minutes: 20,
            duration: "约20分钟",
            text: "《五上语文 · 期末复习索引与听报默写》Day 2：继续背默古诗与重点字词，复默昨天错词重默池中的未过关词条。",
            note: "下午编程正课结束后不再额外加练。",
            goal: "错词重默池清空，重点古诗文与单字注释准确默出。",
            href: "apps/v2/chinese-index/index.html?who=kenton&day=2"
          },
          {
            id: "v2-plan-1227-k-engdict",
            badge: "英语全自动报默",
            minutes: 15,
            duration: "约15分钟",
            text: "《五上英语 · 逐单元全自动连报默写台》：优先冲刺 U6–U10 期末高频单元与全册 16 项真卷易错词，每词保底连报 3 遍纸笔零泄题默写并一键重默错词。",
            note: "先点「挖半空自补」热身 2 分钟再开连报，晚 20:30 准时停笔。",
            goal: "本轮真卷高频词拼写与过去式、副词词尾零失误。",
            href: "apps/v2/english-dictation/index.html?who=kenton&unit=6"
          }
        ],
        gapSlots: []
      },
      eddey: {
        readyTasks: [
          {
            id: "v2-plan-1227-e-v41",
            badge: "09:10 真原题复习台 v4.1",
            minutes: 30,
            duration: "约30分钟",
            text: "《期末真原题复习台 v4.1》：按实体试卷逐题过关（数/语/英 6 个动手拖拽实验台 + 12 题真原题），配原位语音讲解、防橡皮擦改错确认与按卷抽查单。",
            note: "写完后对照全册考前脑图看清所在单元，晚 20:30 下课直接休息。",
            goal: "原卷易错题独立一次做对，合书说清关键一步。",
            href: "apps/v2/final-sprint/index.html?who=eddey&subj=math"
          },
          {
            id: "v2-plan-1227-e-engdict",
            badge: "英语全自动报默",
            minutes: 15,
            duration: "约15分钟",
            text: "《四上英语 · 逐单元必默单词报写台》：优先推进期末高频 U9（时间）与 U10（天气），先做 60 秒遮词速览，再开启保底 3 遍全自动纸笔连报并一键重默错词。",
            note: "写完错词点标红直接进错词重默，晚 20:30 准时停笔。",
            goal: "U9–U10 必默词与词组拼写准确、不漏字母。",
            href: "apps/v2/english-dictation-4a/index.html?who=eddey&unit=9"
          }
        ],
        gapSlots: []
      }
    }
  ]
};
