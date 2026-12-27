# 家庭学习室 · 功能地图（FEATURE_MAP）

这份说明对照当前 `StudyPortal-V2` 仓库里的真实页面、真实路由和数据文件整理，方便家长和孩子一眼找到对应功能，也方便后续维护时不漏入口、不改坏已有学习记录。

---

## 一、每天最常用的 4 个主入口

| 页面 | 真实路径 | 做什么用 | 数据与路由来源 |
| --- | --- | --- | --- |
| 家庭学习室首页 | `index.html` | 展示随时间变化的天空横幅、哥哥与弟弟各自最近更新的学习卡片、五大学科入口与历史归档 | `assets/portal.js`、`assets/v2-course-routes.js`、`data/portal-navigation.json`、`data/apps.json` |
| 每日课程与接送日程 | `school_day.html` | 按日期查看两个人的校内课表、外教课、接送安排、当日主线任务与预留的校内补漏空位 | `data/v2-daily-plan.js`、`data/fall-2026-learning-anchors.js`、`data/schedule-bookings.json` |
| 孩子个人学习室 | `today.html?who=kenton` / `today.html?who=eddey` | 按单个孩子视角直接打开近期课程、学科书架和个人错题入口 | `assets/portal.js` |
| 学科页与全部内容书架 | `subject.html?subject=math` / `apps.html` | 按孩子、学科（语文/数学/英语/编程/探索与实践）、时段和关键词筛选全部学习内容 | `assets/portal.js`、`assets/portal-model.js`、`assets/portal-snapshot.js`（离线兜底） |

---

## 二、正在使用的 15 个 V2 核心学习软件

门户里通过 `assets/v2-course-routes.js` 自动把入口指向下列 V2 页面（旧版单页仍保留在 `apps/` 中，不会丢失）：

| 学科 | 软件名称 | 真实入口路径 | 核心功能与练法 | 本机存储键前缀（不可改名） |
| --- | --- | --- | --- | --- |
| 英语 | 五上英语 · 逐单元全自动连报默写台 | `apps/v2/english-dictation/index.html?who=kenton` | 沪教五四新教材五上 10 单元 165 词（课本 132 词 + 5 份真卷 16 项高频易错词），20 轨真人双语录音，支持挖半空预热、保底 3–5 遍全自动连报、纸笔零泄题/屏幕敲字母、错词一键重默与 A4 默写纸打印 | `sp2.english-dictation:<who>:<formal\|test>` |
| 英语 | 四上英语 · 逐单元必默单词报写台 | `apps/v2/english-dictation-4a/index.html?who=eddey` | 沪教五四新教材四上 U1–U10 共 148 项必默词与词组（附 6 个教辅对照词），308 轨真人中英双语录音，支持 60 秒遮词速览、保底 3–5 遍全自动连报、纸笔零泄题/屏幕敲字母、错词一键重默、10 单元语法脑图与 A4 默写纸打印 | `sp2.english-dictation-4a:<who>:<formal\|test>` |
| 语文 | 五上语文 · 期末复习索引与听报默写 | `apps/v2/chinese-index/index.html?who=kenton&day=1` | 按学校期末复习索引拆 6 天标准复习 + 家长 3 分钟抽查台，19 段独立语音原位嵌进每块内容与每道默写题（含古诗文三阶遮字背诵注释与错词重默池） | `sp2.chinese-index:<who>:<formal\|test>` |
| 语 / 数 / 英 | 期末真原题复习台 v4.1 | `apps/v2/final-sprint/index.html?who=kenton` / `?who=eddey` | 原卷日期·卷名·题号·原卷错写四要素精准定位 + 顶栏「按卷抽查单」+ 12 段声文同步原位音频与手动拖拽/英语拼默实验台 + 全册脑图 | `sp2.final-sprint:<who>:<formal\|test>` |
| 语文 | 22 白鹭 · 四步有声背诵课 | `apps/v2/bailu/index.html?who=kenton` | 四部分画面结构导读 + 11 段真人朗读跟读（25 轨独立 MP3）+ 三阶遮字默背 + 易混句辨析与 8 组生字默写 | `sp2.bailu-reciter:<track_a\|track_b>:<formal\|test>` |
| 编程 | GESP C++ 一级 · 核心考点与八段练习 | `apps/v2/gesp-lab/index.html?who=kenton` / `?who=eddey` | 哥哥/弟弟各 4 站概念图解与互动演示 + 22 轨真人讲解语音 + 6 类 24 张考点背记卡 + 8 段 80 题分类练习与选项打乱重做 + 12 月复习日历 | `sp2.gesp-lab:<who>:<formal\|test>` |
| 编程 | GESP C++ 一级 · 真题模拟考 | `apps/v2/gesp-mock/index.html?who=kenton` / `?who=eddey` | 3 套 CCF 官方真题原卷（2026-03 / 2025-12 / 2026-09，共 81 题）+ 浏览器内 C++11 即时运行与 10 组测试点自动判分 + 错题重练与历次答卷/代码档案 | `sp2.gesp-mock:<who>:<formal\|test>` |
| 数学 / 英语 | 英数错题每日复习课 | `apps/v2/core-clinic/index.html?who=kenton` / `?who=eddey` | 按 7 天拆解近期英数错题（哥哥 7 个重点 / 弟弟 8 个重点），每天 15–18 分钟学懂 1 数 + 1 英，含 15 组交互 SVG 图解、31 轨真人语音与 8 分钟轻量模式 | `sp2.core-clinic:<who>:<formal\|test>` |
| 数学 | 图形思考课 · 多边形的面积 | `apps/v2/geometry/index.html?who=kenton` | 8 站互动图形课（找高、平行四边形、三角形、梯形、等底等高、逆向求底或高、组合图形与 10 题综合练习），每站先看动态图解再分步思考 | `sp2.geometry:<who>:<formal\|test>` |
| 数学 | 大数王国 · 第 4 单元预习 | `apps/v2/big-numbers/index.html?who=eddey` | 8 站四上大数预习（满十进一、数位顺序表、读数写数、比大小、改写、近似数与 12 题随机综合练习） | `sp2.big-numbers:<who>:<formal\|test>` |
| 数学 | 数学错题本 | `apps/v2/math-mistakes/index.html?who=kenton` / `?who=eddey` | 每天 10 道本学期真实错题；首次答错给关键关系提示，再错看步骤并回原题重做，跨天独立答对才算掌握 | `sp2.math-mistakes:<who>:<formal\|test>` |
| 语文 / 英语 | 期中听写台 | `apps/v2/dictation/index.html?who=kenton&subject=chinese`（可切 `eddey` / `english`） | 选课后先浏览一遍，再逐词真人音频报读、纸笔默写、勾出错词后当场重默；无录音词明示家长口报 | `sp2.dictation:<who>:<subject>:<formal\|test>` |
| 语 / 数 / 英 | 考前脑图 | `apps/v2/exam-map/index.html?who=kenton&subject=math`（可切 `eddey` / `chinese` / `english`） | 一屏展示单科单元主线、知识重点（★）与错题高频点（红圈），点节点看关系并做 5 题，支持 10 题快速过一遍 | `sp2.exam-map:<who>:<subject>:<formal\|test>` |
| 探索与实践 | 无人机二级 · 三天循环复习课 | `apps/drone/index.html?who=kenton` / `?who=eddey` | 三天 12 站实验与遮挡复述 + 5 轮跨天复习与要点闪卡 + 150 题真题模拟机考 + 双摇杆实操练习 | `sp2.drone_l2_v2:<who>:<formal\|test>` |
| 探索与实践 | 两枚徽章诞生记 | `apps/v2/badge-story/index.html` | 8 站图文与实拍短片，讲清两枚电子徽章的设计、焊接、电路板改版与 USB 烧录原理（约 15 分钟） | `sp2.badge-story:<who>:<formal\|test>` |

---

## 三、备考看板、错题与家长工具页

| 页面 | 真实路径 | 作用说明 | 读取的主要数据 |
| --- | --- | --- | --- |
| 编程赛考备考看板 | `exam-prep.html` | 查看 GESP 认证倒计时、12 月多日规划与预留补漏空位、三阶段进度、核桃编程课进度、能力评估图、考纲与题库速查 | `data/exam-prep/plan.json`、`data/exam-prep/calendar.json`、`data/exam-prep/readiness.json`、`data/exam-prep/course-progress.json`、`data/exam-prep/question-bank.json`、`data/exam-prep/training-log.json`、`data/exam-prep/error-db.json`、`data/exam-prep/weekly-review.json` |
| 错题与复习清单 | `mistakes.html?who=kenton` / `?who=eddey` | 汇总两孩历史错题与复习入口，支持按学科筛选、查看复习步骤并导出清单 | `data/mistake-archives.json`、`assets/mistake-history.js` |
| 家长页 | `parent.html` | 家长集中查看两孩学习记录汇总、快捷工具入口与说明 | `assets/learning-sync.js`、`assets/v2-records.js` |
| 全学科学习脑图 | `knowledge-map.html` | 查看语文、数学、英语多单元知识结构与练习状态 | 内置知识结构 + 本机浏览器存档 |
| 试卷拍照录入与讲解 | `paper-intake.html` / `paper-lesson.html` | 浏览器端识别上传的试卷文字并生成逐题订正讲解页 | `assets/paper-ocr/`、`assets/paper-intake.js`、`assets/paper-lesson.js`、`data/papers.json` |
| 暑假计划归档 | `summer.html` / `summer_day.html` | 保留 2026 暑假整体计划与按日期回看记录 | 静态页面 + 本机浏览器存档 |

---

## 四、双孩隔离、学习记录与同步规则

1. **两孩数据物理分开**：哥哥（`kenton`，青蓝色系）与弟弟（`eddey`，珊瑚橙色系）在所有 V2 应用中均按各自路径参数和独立存储键读写，互不串号。
2. **正式记录与家长测试分开**：网址带 `?test=1` 或在页头打开「家长测试」时，软件自动切换到 `:test` 存档键并标记 `mode: "test"`，不污染孩子正式进度。
3. **统一上报与离线补发**：
   - `assets/v2-records.js` 负责将 V2 应用完成的轮次排入本机队列 `sp2.records.queue:v1`，按 `data/v2-records-config.json` 配置的接收地址异步发送，断网自动保留并在下次打开页面时补发。
   - `assets/v2-page-sync.js` 负责兼容从正式站同步来的历史页面，确保在页面离开或点击完成时也能统一上报。
   - **本地预览说明**：直接用本地静态服务器（如 `python -m http.server`）预览时，页面交互和本机浏览器存档完全可用，但不会向线上正式站写入正式记录。

---

## 五、配套打印材料与历史目录位置

- **课程配套 PDF（`materials/`）**：
  - `materials/bailu-four-drawer-card.pdf`、`materials/kenton-bailu-memory-card.pdf`（《白鹭》背诵辅助材料）
  - `materials/gesp-cpp-level1-cheat-card.pdf`、`materials/gesp-cpp-level1-memory-guide.pdf`（GESP C++ 一级考前重点图解）
  - `materials/programming/xiaomawang/kenton/cpp-4.5/lessons/`（5 份 C++ 基础讲义 PDF）
- **历史单页与媒体（`apps/`、`papers/`）**：保留此前同步的 160+ 单页互动练习、音频（`apps/audio/`）与插图（`apps/media/`、`apps/assets/`、`assets/art/`），可继续通过学科页「以前学过的」或直接链接打开。
- **只读历史快照与缺失说明**：`archive/2026-07-local-snapshot/` 仅作历史参考；已知线上原本缺失的页面与音频登记在 `MISSING.md`；上游单向内容同步脚本位于 `tools/upstream-sync/`。
