/* Study Portal V2 · 每日主线与预留补漏规划日历数据（v2 自有文件，上游同步工具不覆盖）
   设计目标：
   1. 统一驱动 school_day.html（门户主日程页）、apps/v2/gesp-lab/（GESP 讲透巧背舱日历页）与备考日历，一处更新全站联动。
   2. 每天同时包含两部分：
      - readyTasks: 已排定的每日主线任务（直接带 href 一键打开对应 V2 软件与指定段落）
      - gapSlots: 预留的「每日查漏补缺空位」（status: "empty" 时在日历上诚实显示为待生成留空槽，绝不编造假链接；
        每天批改完当天校内作业/小卷、生成专属补漏内容后，只需把对应日期槽位改为 status: "ready" 并填入 href 与 title，推送即上线！）
*/
window.V2_DAILY_PLAN = {
  version: "v2-daily-plan-202612",
  updatedAt: "2026-12-08",
  rangeStart: "2026-12-08",
  rangeEnd: "2026-12-20",
  milestones: [
    { date: "2026-12-12", tag: "闭卷实测①", title: "首套 CCF 官方原卷闭卷摸底（检验 68 分硬线）" },
    { date: "2026-12-15", tag: "报名拍板日", title: "核对 ≥6 段再刷 ≥85% + 真题实测表现，决定是否报考" },
    { date: "2026-12-16", tag: "报名截止", title: "GESP 12 月认证报名截止核对" },
    { date: "2026-12-26", tag: "正式认证日", title: "CCF GESP 12 月上机认证（如拍板报考）" }
  ],
  days: [
    {
      date: "2026-12-08",
      weekday: "周二",
      phaseTag: "冲刺第1天 · 今日已就绪",
      dayTheme: "GESP 讲透巧背首日开营（实验台1-2站 + 抽屉1-2 + 题库第1-2段）+ 校内重点回炉",
      kenton: {
        readyTasks: [
          {
            id: "v2-plan-1208-k-gesp1",
            badge: "GESP讲透巧背",
            minutes: 18,
            duration: "约18分钟",
            text: "先走通哥哥实验台第1-2站（continue单步走表 + 语法冷规则沙盒），再过巧背抽屉一、二，完成8段题库【第1段+第2段】（首刷→开口讲→打乱再刷）。",
            note: "重点记住：冯诺依曼五部件、RAM断电清空、ASCII 48/65/97 楼层门牌与 long long 防爆杯。",
            goal: "第1、2段解释后再刷正确率 ≥ 85%，能脱稿背出 ASCII 三锚点与变量取名三关。",
            href: "apps/v2/gesp-lab/index.html?who=kenton&seg=1"
          },
          {
            id: "v2-plan-1208-k-bailu",
            badge: "语文有声背诵",
            minutes: 10,
            duration: "约10分钟",
            text: "五上第22课《白鹭》隔天回炉：直接开「三阶遮字」二阶留首字背第6-8段三幅图，再刷一遍8个易错字（嵌、匣、嗜、清澄）。",
            note: "昨天首背完，今天隔天提取最防遗忘。",
            goal: "第6-8段不跳段，易错字零添字漏字。",
            href: "apps/v2/bailu/index.html?who=kenton"
          }
        ],
        gapSlots: []
      },
      eddey: {
        readyTasks: [
          {
            id: "v2-plan-1208-e-gesp1",
            badge: "GESP讲透巧背",
            minutes: 18,
            duration: "约18分钟",
            text: "先走通弟弟实验台第1-2站（乘号 ab→a*b 排雷 + 大括号玻璃围墙），再过巧背抽屉一、二，完成8段题库【第1段+第2段】（首刷→开口讲→打乱再刷）。",
            note: "重点记住：C++绝不能省略乘号*，{ }里新建的变量出门即消失。",
            goal: "亲手修通两站编译绿灯，第1、2段再刷正确率 ≥ 85%。",
            href: "apps/v2/gesp-lab/index.html?who=eddey&seg=1"
          },
          {
            id: "v2-plan-1208-e-math",
            badge: "数学错题回炉",
            minutes: 10,
            duration: "约10分钟",
            text: "数学错题本每日回炉：重点盯紧复名数质量换算（10t510kg 先分拆再合体）与 400-400÷25×4 运算顺序。",
            note: "动笔前先圈双指令标①②，写完花1秒估量级。",
            goal: "同类错题独立一次做对，不跳步。",
            href: "apps/v2/math-mistakes/index.html?who=eddey"
          }
        ],
        gapSlots: []
      }
    },
    {
      date: "2026-12-09",
      weekday: "周三",
      phaseTag: "冲刺第2天 · 补漏槽留空",
      dayTheme: "GESP 第3段（输入输出格式暗号与斜杠滑梯）+ 周三15:00放学语数英每日补漏槽",
      kenton: {
        readyTasks: [
          {
            id: "v2-plan-1209-k-gesp",
            badge: "GESP第3段",
            minutes: 15,
            duration: "约15分钟",
            text: "先练实验台第3站（//行内注释X光镜与反选圈词）+ 背熟巧背抽屉三（%d截断、%.2f、\\n斜杠滑梯），再刷【第3段 10题】。",
            note: "周三15:00接走时间充裕，做题前先在题干圈出“正确/错误/最不合适”。",
            goal: "看清 // 吃半行代码后的真算式，第3段再刷 ≥ 85%。",
            href: "apps/v2/gesp-lab/index.html?who=kenton&seg=3"
          }
        ],
        gapSlots: [
          {
            id: "gap-1209-k-1",
            subject: "语文 / 数学",
            plannedTopic: "五上数学周练易错（梯形定义/复合单位速度/分段加权平均）或第五单元字词补漏",
            status: "empty",
            placeholderNote: "空位已预留：待 12月9日校内作业/小卷批改后，生成当日专项补漏内容并推送填充。",
            href: null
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
            text: "先练实验台第3站（循环边界差1亮灯器：锁死 0配<n、1配<=n）+ 背熟巧背抽屉三，再刷【第3段 10题】。",
            note: "重点分清反斜杠 \\n 真换行与正斜杠 /n 假换行，scanf 读 double 用 %lf 带 &。",
            goal: "循环次数一眼算准不差 1，第3段再刷 ≥ 85%。",
            href: "apps/v2/gesp-lab/index.html?who=eddey&seg=3"
          }
        ],
        gapSlots: [
          {
            id: "gap-1209-e-1",
            subject: "英语 / 语文",
            plannedTopic: "四上英语 U6-U7 易错（ui辨音/by boat/see-sea/photos复数）或语文第五六单元词句补漏",
            status: "empty",
            placeholderNote: "空位已预留：待 12月9日校内作业/订正卷核对后，生成当日专项补漏内容并推送填充。",
            href: null
          }
        ]
      }
    },
    {
      date: "2026-12-10",
      weekday: "周四",
      phaseTag: "冲刺第3天 · 补漏槽留空",
      dayTheme: "GESP 第4段（取模认左脸、乘号铁律与自增拍照）+ 4站实验台全通关 + 每日补漏槽",
      kenton: {
        readyTasks: [
          {
            id: "v2-plan-1210-k-gesp",
            badge: "GESP第4段",
            minutes: 15,
            duration: "约15分钟",
            text: "完成实验台第4站（正误代码并排小裁判抓虫）达成4站全通关 + 背熟抽屉四（%禁小数+负数取模认左脸 + x++/++x），刷透【第4段 10题】。",
            note: "把 -99 % 10 = -9 和 10 % 0.5 编译报错彻底钉牢。",
            goal: "4站实验台全部点亮小老师复述关，第4段再刷 ≥ 85%。",
            href: "apps/v2/gesp-lab/index.html?who=kenton&seg=4"
          }
        ],
        gapSlots: [
          {
            id: "gap-1210-k-1",
            subject: "英语 / 数学",
            plannedTopic: "五上英语 U5 句型词汇或多边形面积（图形思考课变式）当日查漏补缺",
            status: "empty",
            placeholderNote: "空位已预留：待 12月10日根据当天课堂与作业薄弱点生成补漏内容后推送上线。",
            href: null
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
            text: "完成实验台第4站（双指令收尾评测机 & while末行聚光灯）达成4站全通关 + 背熟抽屉四（数位剥洋葱 n/10%10），刷透【第4段 10题】。",
            note: "牢记考场编程题数清输出行数，少一行直接 WA 0 分。",
            goal: "4站实验台全部通关，三位数拆个十百位脱口而出。",
            href: "apps/v2/gesp-lab/index.html?who=eddey&seg=4"
          }
        ],
        gapSlots: [
          {
            id: "gap-1210-e-1",
            subject: "数学 / 语文",
            plannedTopic: "四上数学计算与文字题（「A被B除」第二次独立过关销号/中括号递等式）当日补漏",
            status: "empty",
            placeholderNote: "空位已预留：待 12月10日根据当天小练习批改结果生成补漏内容后推送上线。",
            href: null
          }
        ]
      }
    },
    {
      date: "2026-12-11",
      weekday: "周五",
      phaseTag: "冲刺第4天 · 补漏槽留空",
      dayTheme: "GESP 第5段（链式比较骗局、短路开关与拆括号三变）+ 前4段闪卡混抽 + 每日补漏槽",
      kenton: {
        readyTasks: [
          {
            id: "v2-plan-1211-k-gesp",
            badge: "GESP第5段",
            minutes: 16,
            duration: "约16分钟",
            text: "背熟巧背抽屉五（3<X<5恒为1、! > && > || 排队、!进括号三处全翻、闰年两关口诀），完成【第5段 10题】+ 闪卡舱前4抽屉遮字快抽5分钟。",
            note: "周五15:00放学，为周六闭卷摸底卷扫清所有客观题逻辑陷阱。",
            goal: "见到 = 和 ==、&& 短路与 !(a>5 && b<10) 零犹豫秒判。",
            href: "apps/v2/gesp-lab/index.html?who=kenton&seg=5"
          }
        ],
        gapSlots: [
          {
            id: "gap-1211-k-1",
            subject: "语文 / 英语",
            plannedTopic: "周五校内听写/古诗文日积月累默写与阅读答题链（「观点+原文锚点+推理」）补漏",
            status: "empty",
            placeholderNote: "空位已预留：待 12月11日校内周清后生成针对性补漏练习并推送上线。",
            href: null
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
            text: "背熟巧背抽屉五（区间必拆 &&、单等号赋值陷阱、闰年公式），完成【第5段 10题】+ 复习2页大字防坑手卡。",
            note: "周六要做全真模考卷，今晚重点确认编程题本地编译与测样例流程。",
            goal: "第5段再刷 ≥ 85%，编程题写完必查 * 号、{ } 位置与输出行数。",
            href: "apps/v2/gesp-lab/index.html?who=eddey&seg=5"
          }
        ],
        gapSlots: [
          {
            id: "gap-1211-e-1",
            subject: "语文 / 英语",
            plannedTopic: "四上语文重点字形（如陵寝、碧空尽、地/得）与英语词句听写补漏",
            status: "empty",
            placeholderNote: "空位已预留：待 12月11日校内周清后生成针对性补漏练习并推送上线。",
            href: null
          }
        ]
      }
    },
    {
      date: "2026-12-12",
      weekday: "周六",
      phaseTag: "闭卷实测日① · 68分硬线检验",
      dayTheme: "GESP 第6段热身 + 《全真模考舱》首套 CCF 官方原卷（2026-03卷）闭卷实测 + 周末补漏槽",
      kenton: {
        readyTasks: [
          {
            id: "v2-plan-1212-k-seg6",
            badge: "GESP第6段",
            minutes: 12,
            duration: "约12分钟",
            text: "模考前热身：过一遍巧背抽屉六（if多分号、switch漏break一路滑穿、作用域围墙），完成【第6段 10题】。",
            note: "热身完休息10分钟再进全真考场。",
            goal: "switch 穿透走表零失误。",
            href: "apps/v2/gesp-lab/index.html?who=kenton&seg=6"
          },
          {
            id: "v2-plan-1212-k-mock1",
            badge: "官方原卷闭卷考",
            minutes: 60,
            duration: "60-90分钟",
            text: "打开《GESP 全真模考舱》，闭卷独立完成首选摸底卷【2026年03月 GESP C++ 一级真题】（客观题草稿纸走表 + 编程题跑通全部样例再交卷）。",
            note: "全程不看提示、大人不提醒，测真实裸考分（目标跨过 68 分报名硬线）。",
            goal: "检验客观题走表准确率与总分是否站稳 ≥ 68 分。",
            href: "apps/v2/gesp-mock/index.html?who=kenton"
          }
        ],
        gapSlots: [
          {
            id: "gap-1212-k-1",
            subject: "周末学科补漏",
            plannedTopic: "本周语数英周练卷集中错题返场补漏（留空待周五/周六卷子批改后生成）",
            status: "empty",
            placeholderNote: "空位已预留：待本周校内周练卷批改归档后，生成周末专属错题补漏包并推送。",
            href: null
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
            text: "模考前热身：过一遍巧背抽屉六（大括号墙外禁用墙内变量、if幽灵分号、switch穿透），完成【第6段 10题】。",
            note: "把最容易丢编程题25分的作用域围墙再核对一次。",
            goal: "第6段再刷 ≥ 85%。",
            href: "apps/v2/gesp-lab/index.html?who=eddey&seg=6"
          },
          {
            id: "v2-plan-1212-e-mock1",
            badge: "官方原卷闭卷考",
            minutes: 60,
            duration: "60-90分钟",
            text: "打开《GESP 全真模考舱》，闭卷独立完成首选摸底卷【2026年03月 GESP C++ 一级真题】（编程题必点「编译并测样例」绿灯后再交卷）。",
            note: "全程脱拐杖独立读题敲代码，测真实裸考分（目标跨过 68 分报名硬线）。",
            goal: "杜绝 CE 编译报错 0 分，检验总分是否达 ≥ 68 分。",
            href: "apps/v2/gesp-mock/index.html?who=eddey"
          }
        ],
        gapSlots: [
          {
            id: "gap-1212-e-1",
            subject: "周末学科补漏",
            plannedTopic: "本周四上数学/语文/英语集中错题返场补漏（留空待周五/周六卷子批改后生成）",
            status: "empty",
            placeholderNote: "空位已预留：待本周校内练习卷批改归档后，生成周末专属错题补漏包并推送。",
            href: null
          }
        ]
      }
    },
    {
      date: "2026-12-13",
      weekday: "周日",
      phaseTag: "闭卷复盘日② · 订正与二卷核验",
      dayTheme: "昨日真题错题逐题开口复盘 + GESP 第7段（循环边界与 continue/break）+ 周日补漏槽",
      kenton: {
        readyTasks: [
          {
            id: "v2-plan-1213-k-gesp7",
            badge: "GESP第7段",
            minutes: 15,
            duration: "约15分钟",
            text: "完成 8 段题库【第7段 · 循环边界与 continue/break/do-while 10题】（首刷→开口讲→打乱再刷）。",
            note: "结合昨天模考卷里的循环题一起对照草稿纸走表习惯。",
            goal: "continue、break、do-while 三兄弟零混淆。",
            href: "apps/v2/gesp-lab/index.html?who=kenton&seg=7"
          },
          {
            id: "v2-plan-1213-k-mockrev",
            badge: "模考错题重练",
            minutes: 25,
            duration: "约25分钟",
            text: "在《GESP 全真模考舱》打开昨日错题重练舱逐题清零；若首卷处在 60-67 分临界区，加测一套【2025年12月真题卷】复核稳定性。",
            note: "已稳超 72 分则只做错题清零，不搞疲劳战术。",
            goal: "昨日真题错题全部能当小老师讲清错因并独立改对。",
            href: "apps/v2/gesp-mock/index.html?who=kenton"
          }
        ],
        gapSlots: [
          {
            id: "gap-1213-k-1",
            subject: "周日读写背补漏",
            plannedTopic: "下周新课预习或古诗文/英语单词专项补漏（留空待生成）",
            status: "empty",
            placeholderNote: "空位已预留：待周日根据本周复盘情况生成下周衔接补漏内容并推送。",
            href: null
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
            text: "完成 8 段题库【第7段 · 循环边界与 continue/break/do-while 10题】（首刷→开口讲→打乱再刷）。",
            note: "重点巩固二重循环总次数 = 外层次数 × 内层次数。",
            goal: "第7段再刷 ≥ 85%。",
            href: "apps/v2/gesp-lab/index.html?who=eddey&seg=7"
          },
          {
            id: "v2-plan-1213-e-mockrev",
            badge: "模考错题重练",
            minutes: 25,
            duration: "约25分钟",
            text: "在《GESP 全真模考舱》把昨天编程题和客观题错题重敲/重做一遍；若首卷临界，加测【2025年12月真题卷】确认。",
            note: "不抄标准代码，看懂思路后关掉解析自己重敲通过 10 个测试点。",
            goal: "昨日错题 100% 独立复现 AC。",
            href: "apps/v2/gesp-mock/index.html?who=eddey"
          }
        ],
        gapSlots: [
          {
            id: "gap-1213-e-1",
            subject: "周日读写背补漏",
            plannedTopic: "下周新课预习或四上语文/英语高频易错词补漏（留空待生成）",
            status: "empty",
            placeholderNote: "空位已预留：待周日根据本周复盘情况生成下周衔接补漏内容并推送。",
            href: null
          }
        ]
      }
    },
    {
      date: "2026-12-14",
      weekday: "周一",
      phaseTag: "冲刺第7天 · 80题全收官",
      dayTheme: "GESP 第8段压轴收官（//注释吃字、末行追踪、考场防0分铁律）+ 周一每日补漏槽",
      kenton: {
        readyTasks: [
          {
            id: "v2-plan-1214-k-gesp8",
            badge: "GESP第8段收官",
            minutes: 15,
            duration: "约15分钟",
            text: "完成 8 段题库最后一段【第8段 · 代码阅读与考场隐蔽坑 10题】，达成 80 道必背母题首轮全覆盖！",
            note: "做完点进「巧背闪卡舱」把标了“有点混”的余留卡片过一遍。",
            goal: "8 段全部完成首刷→解释→再刷闭环。",
            href: "apps/v2/gesp-lab/index.html?who=kenton&seg=8"
          }
        ],
        gapSlots: [
          {
            id: "gap-1214-k-1",
            subject: "校内当日补漏",
            plannedTopic: "周一语数英课堂与作业新暴露薄弱点即时补漏（留空待生成）",
            status: "empty",
            placeholderNote: "空位已预留：待 12月14日放学作业批改后生成补漏内容并推送。",
            href: null
          }
        ]
      },
      eddey: {
        readyTasks: [
          {
            id: "v2-plan-1214-e-gesp8",
            badge: "GESP第8段收官",
            minutes: 15,
            duration: "约15分钟",
            text: "完成 8 段题库最后一段【第8段 · 代码阅读与考场隐蔽坑 10题】，达成 80 道必背母题首轮全覆盖！",
            note: "重点强化累加器 int s=0 初始化与 long long 数据范围判断。",
            goal: "8 段全部完成首刷→解释→再刷闭环。",
            href: "apps/v2/gesp-lab/index.html?who=eddey&seg=8"
          }
        ],
        gapSlots: [
          {
            id: "gap-1214-e-1",
            subject: "校内当日补漏",
            plannedTopic: "周一语数英课堂与作业新暴露薄弱点即时补漏（留空待生成）",
            status: "empty",
            placeholderNote: "空位已预留：待 12月14日放学作业批改后生成补漏内容并推送。",
            href: null
          }
        ]
      }
    },
    {
      date: "2026-12-15",
      weekday: "周二",
      phaseTag: "报名前总评估拍板日",
      dayTheme: "GESP 六大抽屉盲背总抽查 + 导出《报名前变化评估战报》客观拍板 + 每日补漏槽",
      kenton: {
        readyTasks: [
          {
            id: "v2-plan-1215-k-eval",
            badge: "报名前总评估",
            minutes: 15,
            duration: "约15分钟",
            text: "打开《讲透巧背舱 · 冲刺日历与评估》，用「三阶全遮盲背」抽查 6 张重点卡，核对首刷→再刷提分幅度与周六模考分，生成战报拍板是否报名。",
            note: "硬标准：完成 ≥6 段且再刷 ≥85% + 闭卷真题 ≥68 分即绿灯直报 12月26日场次。",
            goal: "用客观实测数据做最终报考决策，不靠猜。",
            href: "apps/v2/gesp-lab/index.html?who=kenton&tab=dashboard"
          }
        ],
        gapSlots: [
          {
            id: "gap-1215-k-1",
            subject: "校内当日补漏",
            plannedTopic: "周二数学/语文校内新错点补漏（留空待生成）",
            status: "empty",
            placeholderNote: "空位已预留：待 12月15日作业批改后生成补漏内容并推送。",
            href: null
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
            text: "打开《讲透巧背舱 · 冲刺日历与评估》，抽查编程防0分四铁律（乘号*、大括号围墙、循环0<n/1<=n、输出行数），核对战报拍板是否报名。",
            note: "若达标绿灯即明日截止前报名；若仍需沉淀则稳扎3月场，零焦虑。",
            goal: "用客观实测数据做最终报考决策。",
            href: "apps/v2/gesp-lab/index.html?who=eddey&tab=dashboard"
          }
        ],
        gapSlots: [
          {
            id: "gap-1215-e-1",
            subject: "校内当日补漏",
            plannedTopic: "周二数学/语文校内新错点补漏（留空待生成）",
            status: "empty",
            placeholderNote: "空位已预留：待 12月15日作业批改后生成补漏内容并推送。",
            href: null
          }
        ]
      }
    },
    {
      date: "2026-12-16",
      weekday: "周三",
      phaseTag: "报名截止日 · 补漏槽留空",
      dayTheme: "GESP 12月认证报名截止确认 + 错题轻度保温 + 周三15:00校内期末前滚动补漏槽",
      kenton: {
        readyTasks: [
          {
            id: "v2-plan-1216-k-keep",
            badge: "错题闪卡保温",
            minutes: 10,
            duration: "约10分钟",
            text: "报名截止确认后转入轻度保温：只抽背《巧背闪卡舱》里曾标过“有点混”的卡片，保持手感不加量。",
            note: "把主要精力分给期末前校内语数英查漏补缺。",
            goal: "10分钟内快速过完薄弱闪卡。",
            href: "apps/v2/gesp-lab/index.html?who=kenton&tab=memory"
          }
        ],
        gapSlots: [
          {
            id: "gap-1216-k-1",
            subject: "期末前滚动补漏",
            plannedTopic: "五上语数英单元薄弱点专项补漏（留空待当日生成推送）",
            status: "empty",
            placeholderNote: "空位已预留：待 12月16日批改与学情汇总后生成补漏专项并推送。",
            href: null
          }
        ]
      },
      eddey: {
        readyTasks: [
          {
            id: "v2-plan-1216-e-keep",
            badge: "错题闪卡保温",
            minutes: 10,
            duration: "约10分钟",
            text: "只抽背《巧背闪卡舱》里曾卡壳的卡片，回顾一眼编程防坑四条线，10分钟即停。",
            note: "剩余时间留给校内期末前滚动补漏。",
            goal: "10分钟内快速过完薄弱闪卡。",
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
      dayTheme: "校内数学核心关系回炉 + 当日作业错点补漏槽",
      kenton: {
        readyTasks: [
          {
            id: "v2-plan-1217-k-geo",
            badge: "数学图形回炉",
            minutes: 12,
            duration: "约12分钟",
            text: "打开《图形思考课 · 多边形的面积》，抽做「倒着求底或高」与「组合图形」各2题，先问三句再列式。",
            note: "期末必考大题提前稳住手感。",
            goal: "不漏乘2/除2，底高对应零找错。",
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
            text: "打开《数学错题本》完成今日10题回炉，重点检验单位换算、运算律名称与分数题。",
            note: "连续两天独立做对才算正式销号。",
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
      dayTheme: "校内语文古诗文/字词默写与英语听写 + 周五补漏槽",
      kenton: {
        readyTasks: [
          {
            id: "v2-plan-1218-k-dict",
            badge: "双语听写巩固",
            minutes: 12,
            duration: "约12分钟",
            text: "打开《听写台》抽测本学期高频易错语文词语/英语单词1组，当场错词重默清零。",
            note: "周五15:00放学后先清听写硬仗。",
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
            text: "打开《听写台》抽测四上高频易错字词/英语单词1组，重点核对笔画细节与复数拼写。",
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
      phaseTag: "考前一周模考 & 周末补漏",
      dayTheme: "GESP 考前一周《2026年09月复仇卷》节奏热身（如已报考）+ 周末语数英单元补漏槽",
      kenton: {
        readyTasks: [
          {
            id: "v2-plan-1219-k-gesp",
            badge: "GESP考前一周",
            minutes: 45,
            duration: "约45分钟",
            text: "若已报考12月26日场次：在《GESP 全真模考舱》做【2026年09月真题卷】检验稳态；若未报则转做校内考前脑图快速过一遍。",
            note: "考前一周不抠偏怪题，只求会做的题一分不丢。",
            goal: "客观题审题与走表稳定发挥。",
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
            text: "若已报考12月26日场次：在《GESP 全真模考舱》做【2026年09月真题卷】巩固上机编译节奏；若未报则转做校内考前脑图。",
            note: "巩固读题→敲代码→测样例→查行数标准动作。",
            goal: "两道编程题稳稳编译通过跑通样例。",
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
      phaseTag: "考前稳态 & 周日补漏",
      dayTheme: "考前脑图单元串联 + 错题闪卡轻复盘 + 周日补漏槽",
      kenton: {
        readyTasks: [
          {
            id: "v2-plan-1220-k-map",
            badge: "考前脑图串联",
            minutes: 15,
            duration: "约15分钟",
            text: "打开《考前脑图》点红圈错题重点节点快速过10题 + GESP 巧背闪卡抽查5分钟。",
            note: "周日留足休息与户外时间。",
            goal: "红圈高频错点关系链清晰。",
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
            text: "打开《考前脑图》点红圈错题重点节点快速过10题 + GESP 巧背闪卡抽查5分钟。",
            note: "周日留足休息与户外时间。",
            goal: "红圈高频错点关系链清晰。",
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
    }
  ]
};
