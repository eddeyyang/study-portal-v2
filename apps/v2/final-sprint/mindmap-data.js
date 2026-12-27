/* 全学期 U1–U6 考前脑图与真实错题编号 1:1 映射树（done=已稳固 / today=12月27日主攻待过关真原题 / next=后续间隔排期） */
window.SPRINT_MINDMAP = {
  kenton: {
    grade: "五年级上",
    subjects: {
      math: {
        label: "数学",
        branches: [
          {
            id: "u1", label: "U1–U2 小数乘除与余数定位",
            leaves: [
              { id: "km-zero", title: "TA-M-13/14：小数除法商移位与余数落原位", status: "today", cue: "周练12原题：0.46÷0.6商0.76余0.004；22.8÷0.4=57", note: "小数余数：小数点直落原被除数位(0.004)" },
              { id: "km-quotient", title: "TA-M-37/38：2021个0缩零与倍数减尾巴", status: "done", cue: "周练14已打通，排周一竖式复检", note: "多零同划留0.；(总数−尾巴)÷倍数" },
              { id: "kx-range", title: "U2 近似数反推最小五入与最大四舍", status: "next", cue: "学而思清单口头过筛项", note: "保留一位3.0：最小2.95，最大3.04" }
            ]
          },
          {
            id: "u3", label: "U3 平均数与行程单位",
            leaves: [
              { id: "km-weight", title: "TA-M-10/35：分批平均数与反求单次", status: "done", cue: "周练10/14：950×4−900×3=1100", note: "平均数必夹最小最大间；总和相减求单次" },
              { id: "km-unit", title: "TA-M-11/12：复合速度单位禁中英混写", status: "next", cue: "统一写 千米/时 或 米/分", note: "速度必带时间维度：写 米/分 禁混写 km/时" }
            ]
          },
          {
            id: "hb5", label: "U5 多边形的面积（待过关重灾区）",
            leaves: [
              { id: "kh-m-eq3", title: "TA-M-03：梯形下底中点找3个等积三角形", status: "today", cue: "小卷子20二-4原题：△DCE、△ACE、△DEB共3个", note: "等积枚举：分同底等高+等底同高抓齐3个" },
              { id: "kh-m-blank", title: "TA-M-04：正方形20mm挖阴影求空白面积", status: "today", cue: "小卷子20三-1原题：400−130=270(mm²)", note: "先圈问空白还是阴影！空白=总面积−阴影" },
              { id: "kh-m-backhw", title: "TA-M-02/06：等积三角形求高与底高扩3倍", status: "today", cue: "小卷子20/22原题：4.2×6÷8.4=3dm；3×3=9倍", note: "两三角形等积求高不×2；底高同×3面积×9" },
              { id: "kh-m-trap", title: "TA-M-09/16：梯形“只有一组”定义与茶园÷2", status: "today", cue: "周练8/12原题：只有一组对边平行；梯形必÷2", note: "梯形：只有一组对边平行；面积切记÷2" },
              { id: "kh-m-combo", title: "TA-M-01/36：钝角外高与残缺6列方格补大框", status: "next", cue: "纸笔直尺复画1题", note: "钝角短边虚线外延作高；残缺格补外框不擦" }
            ]
          },
          {
            id: "u6", label: "U6 数的整除与素因数",
            leaves: [
              { id: "kx-div-prime", title: "TA-M-23/30：12的因数筛3倍数 & 素因数“只”字", status: "today", cue: "一课一练P77原题：3、6、12；只含2,3,3→72", note: "枚举先列全因数；有“只”字禁掺5(18×4=72)" },
              { id: "kx-div-bundle", title: "TA-M-25/28/29：百数表装盒与x59y（12/26已讲）", status: "next", cue: "排12/30四天最佳间隔抽测", note: "100÷6装盒留余数；x59y定0连加3验21" }
            ]
          }
        ]
      },
      chinese: {
        label: "语文",
        branches: [
          {
            id: "u4", label: "学校《期末复习索引》Day 2（唐诗+四字词）",
            leaves: [
              { id: "kc-tang3", title: "索引Day2：山居秋暝·枫桥夜泊·早春全文注释", status: "today", cue: "暝/喧/浣女/歇/王孙/乌/姑苏/酥/绝胜", note: "暝=天将晚，歇=消散，乌无点，绝胜=远胜" },
              { id: "kc-idioms10", title: "索引Day2：前10个四字词偏旁拆解", status: "today", cue: "兄友弟恭(㣺)·家喻户晓·心浮气躁·一张一弛", note: "恭底并排两点；口喻日晓；足躁；弓弛" },
              { id: "kc-day1", title: "索引Day1：古人谈读书一二则与6条常识", status: "done", cue: "12/26下午已完成", note: "识(zhì)=记住；急=要紧；冰心=谢婉莹" }
            ]
          },
          {
            id: "u5", label: "11号卷/12号卷 阅读与书信待过关真题",
            leaves: [
              { id: "kh-c-explain", title: "TA-C-02/04/05/06：《翠鸟》12至45cm与自叹不如", status: "today", cue: "12号卷原题：不超过45cm判✓；拟题扣捕鱼本领", note: "“12至45”含45判不超过打✓；逐字译自叹" },
              { id: "kx-c-letter", title: "TA-C-03：11号卷《给妈妈的一封信》格式与4☆人物", status: "today", cue: "祝空两格好顶格；狸子2特点+事例(报答非报达)", note: "书信祝空2好顶格；人物题答2特点+事例" },
              { id: "kc-day36", title: "索引Day3–6：后3首古诗·说明5法·慢镜头感受", status: "next", cue: "周一至周四逐日推进", note: "列数字具体准确；作比较突出强调" }
            ]
          }
        ]
      },
      english: {
        label: "英语",
        branches: [
          {
            id: "u6", label: "U6–U8 评价卷二次复发语法（头号清零）",
            leaves: [
              { id: "kx-e-ing", title: "TA-E-02/11：afraid of failing（两次同题复发）", status: "today", cue: "12-07与12-15评价卷同题错填fail", note: "见介词 of/in/at/for 紧跟动作必加-ing" },
              { id: "kx-e-did", title: "TA-E-05/13/15：Did吸回原形 & didn't…or共享", status: "today", cue: "They filmed me and gave me tips改否定连错2次", note: "一个didn't管到底，后面全原形且and变or" },
              { id: "kx-e-spell", title: "TA-E-03/04：taught(au) 与 discovered(保er)", status: "today", cue: "原卷错拼 tought / discoved", note: "teach→taught(au)；discover保er加ed" }
            ]
          },
          {
            id: "u8", label: "U6–U9 词性转换、冠词与写作细节",
            leaves: [
              { id: "kx-e-noun", title: "TA-E-09/10/12：practice不可数·inventions·to win", status: "today", cue: "U6-U8评价卷词句III.1/3/8三道真原题", note: "practice不可数禁加s；the first…to win" },
              { id: "kx-e-phon", title: "TA-E-01/14/16：were异音·a useful·In the 1960s", status: "today", cue: "where/were/wear/there；年代必加the", note: "were读/ɜː/异音；a useful；In the 1960s" },
              { id: "kx-e-u9", title: "TA-E-18~22：Unit 9 just now 与 writes…quickly", status: "done", cue: "12/26已练，元旦混排抽测", note: "整词圈just now；动作writes配副词quickly" }
            ]
          }
        ]
      }
    }
  },
  eddey: {
    grade: "四年级上",
    subjects: {
      math: {
        label: "数学",
        branches: [
          {
            id: "u4", label: "U4 大数近似数与吨千克复名数（接课时册P103）",
            leaves: [
              { id: "ex-m-73b", title: "M-29：十位数凑整73亿最大与最小（周练9原题）", status: "today", cue: "原卷少1位且写725555555 → 7349999999 / 7250000000", note: "先锁10位数！最大千万位4后全9，最小5后全0" },
              { id: "ex-m-unit", title: "M-33/34：10t510kg换算与排序还原原数（小练习16）", status: "today", cue: "原卷错写1510/15100；排序未抄回原数", note: "复名数只换前半截(10510)；排序必抄原题数" },
              { id: "ex-m-abacus", title: "M-80：算盘亿｜万｜个分级写数", status: "done", cue: "12/26已练，周一抽问", note: "照横梁画亿｜万｜个竖线，每级满4位" }
            ]
          },
          {
            id: "u6", label: "U6 几何角与圆（直接衔接今日增强版P76）",
            leaves: [
              { id: "ex-m-clockdeg", title: "M-60/73：钟面转角度数 & 相交线遮半边求角", status: "today", cue: "P73原题5:15到6:15转30°/360°；周练10压轴∠1=45°", note: "1h时针30°分针360°；求角标90°遮半边找180°" },
              { id: "ex-m-circlerect", title: "M-61/69：正方形64内切圆半径 & 1圆1半圆求宽", status: "today", cue: "P74原题8×8=64→r=4；周练10五-6总长15=3r→宽10", note: "面积64先反推边长8再÷2；1圆1半圆宽=2r" },
              { id: "ex-m-w11", title: "M-82~88：周练11剪圆直径·和差求角·射线×2", status: "next", cue: "12/26刚讲完，排12/30最佳间隔日复测", note: "剪圆先算直径2r；射线数=点数×2" }
            ]
          },
          {
            id: "u1", label: "U1–U5 巧算递等式与变分母分数",
            leaves: [
              { id: "em-calc", title: "M-01/32：三项提公因数补×1 & 400−400÷25×4", status: "today", cue: "124×(63−1+40)=12648；400÷25=16得336", note: "单数补×1三项一次提尽；400÷25=16非12" },
              { id: "ex-m-frac", title: "M-42/15：剩最少即借最多 & 20匹马来1匹变16/21", status: "today", cue: "P67原题篮球4/9剩最少；新来1匹总马数变21", note: "问借最多挑剩最少；来1匹马分母同步+1变21" }
            ]
          }
        ]
      },
      chinese: {
        label: "语文",
        branches: [
          {
            id: "c1", label: "12号/13号/15号卷 字词病句与路线真原题",
            leaves: [
              { id: "ec-words", title: "TB-C-06/12 & C-04：震/振·掘/崛·理睬·慕底㣺", status: "today", cue: "P90-94与13/15号卷真原题偏旁辨析", note: "雨震手振，手掘山崛，目旁理睬，慕底㣺" },
              { id: "ec-order", title: "TB-C-02/03：12号卷多重定语调序 & 碧空尽", status: "today", cue: "这一幅幅栩栩如生的壁画；孤帆远影碧空尽", note: "数量词排描写词前面；碧空尽(消尽非景)" },
              { id: "ec-route", title: "C-02/03：13号卷《游古猗园》五框环线与缺角亭", status: "today", cue: "竹枝山→缺角亭(禁倒写缺亭角)；侵占东三省", note: "圈移动词填闭合环线；寓意必写历史事件主语" }
            ]
          },
          {
            id: "c2", label: "15号卷《神枪手》转述概括 & 书信小古文",
            leaves: [
              { id: "ec-retell", title: "TB-C-08/09/10：提示语居中逗号·无引号转述·末段结果", status: "today", cue: "称赞，……！脱掉“嘛”换人称；轻松打下乌鸦", note: "话中点逗号；无引号删“嘛”换人称；追末段结果" },
              { id: "ec-letterjw", title: "P100书信五框 & U4《精卫填海》溺·衔·堙", status: "today", cue: "祝空两格好顶格；常衔(钅)西山之木石", note: "祝空2好顶格先名后日；常衔(钅)以堙东海" },
              { id: "ec-dedide", title: "12/26“的地得”动作换位与倒序14-15周", status: "next", cue: "排12/29三天间隔快检", note: "动在后土“地”，动在前双人“得”" }
            ]
          }
        ]
      },
      english: {
        label: "英语",
        branches: [
          {
            id: "e1", label: "12-13读写卷 & U6U7卷 词形句型真原题（接P81）",
            leaves: [
              { id: "ee-forms", title: "TB-E-13：is cooking双齿轮 · invitation · helpful", status: "today", cue: "12-13读写卷V-1/2/3三道连错真原题", note: "见Look/now写is+ing；your+invitation；be+helpful" },
              { id: "ee-trust1", title: "TB-E-11/14：Are there cookies · at singing · to say", status: "today", cue: "第一反应写对却改错的3道题！", note: "cookies复数锁Are there；at+singing；去visit用to say" },
              { id: "ee-by2", title: "TB-E-02/12：by boat & ride by bike by the town", status: "today", cue: "同句完全可以用两个by(骑车+在镇旁)", note: "无冠词交通工具用by；by the town=在镇旁" }
            ]
          },
          {
            id: "e2", label: "连词成句、阅读限定词与双动词（接P81–82）",
            leaves: [
              { id: "ee-trad", title: "TB-E-15：What…doing提问 & It's a tradition…连词", status: "today", cue: "12-13读写卷VI-3 & VI-5原卷留空题", note: "划线含动作用doing替；It's a tradition to clean…" },
              { id: "ee-read", title: "TB-E-01~05/16/20：see/photos/and并列 · 圈only · 三单连写", status: "today", cue: "U6U7阅读填表+Buddy Benches判断#5", note: "take photos无e；阅读必圈only/not；She has…goes" },
              { id: "ee-clock", title: "TB-E-19/22：分针刻度÷5与跨半夜切12点", status: "done", cue: "12/26已练，12/30快检", note: "分针指几=分÷5；跨半夜切12点相加" }
            ]
          }
        ]
      }
    }
  }
};
