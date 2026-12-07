/* Study Portal V2 · 五上第22课《白鹭》（上海统编五四学制 P96-97）课文与四幕背诵教法数据 */
(function (global) {
  'use strict';

  var BAILU_DATA = {
    testAudioText: '声音清楚，我们用四幕画境法一起背熟《白鹭》。',
    fullIntroAudioText: '第二十二课，白鹭，作者郭沫若。',

    meta: {
      lessonNo: 22,
      unit: '第七单元 · 自然之趣',
      title: '白鹭',
      author: '郭沫若',
      textbookNote: '本文作者郭沫若（1892—1978），选作课文时有改动。',
      totalParagraphs: 11,
      introAudioText: '第二十二课，白鹭，作者郭沫若。'
    },

    acts: [
      {
        id: 'opening',
        no: 1,
        title: '第一幕 · 总起定调',
        range: '第1段',
        tag: '总起 · 1段',
        color: '#3F7D84',
        mnemonic: '一句开门见山：白鹭是一首精巧的诗',
        summary: '开篇仅用十个字总领全文，把白鹭比作“一首精巧的诗”，定下全篇赞美基调。',
        classNote: '课本首段：抓准比喻词“精巧的诗”，与第11段结尾遥相呼应。',
        audioText: '第一幕，总起定调：白鹭是一首精巧的诗。',
        paraNos: [1]
      },
      {
        id: 'form',
        no: 2,
        title: '第二幕 · 外形适宜',
        range: '第2—5段',
        tag: '外形 · 4段',
        color: '#2C5D63',
        mnemonic: '黄笔中心句总说 → 三鸟方框对比 → 常见被忘却 → 从背到脚四那配四嫌',
        summary: '先用中心句总写色素与身段一切适宜；再拿白鹤、朱鹭、苍鹭作对比，点出因常见而被忘却；最后从背到脚连用四个“那”与长短黑白四个“嫌”写尽恰到好处。',
        classNote: '课本笔记：第2段黄笔划中心句；第3段方框标三鸟并手写“对比”；第5段按从上到下圈出四部位。',
        audioText: '第二幕，外形适宜：总说色素身段，三鸟对比，常见忘美，四那配四嫌。',
        paraNos: [2, 3, 4, 5]
      },
      {
        id: 'scenes',
        no: 3,
        title: '第三幕 · 三幅水墨画',
        range: '第6—8段',
        tag: '画境 · 3段',
        color: '#2F6268',
        mnemonic: '水田钓鱼图·镜匣（时有）→ 清晨望哨图·小树绝顶（每每）→ 黄昏低飞图·清澄恩惠（偶见）',
        summary: '按“白天水田→晴天清晨→黄昏空中”与“低处→树顶→空中”的顺序，依次展开水田钓鱼图、清晨望哨图、黄昏低飞图三幅水墨意境。',
        classNote: '课本笔记：圈出“时有、每每、偶见”三个频率词，抓住镜匣、小树绝顶、清澄恩惠三个画面焦点。',
        audioText: '第三幕，三幅水墨画：水田钓鱼图、清晨望哨图、黄昏低飞图。',
        paraNos: [6, 7, 8]
      },
      {
        id: 'ending',
        no: 4,
        title: '第四幕 · 尾声升华',
        range: '第9—11段',
        tag: '尾声 · 3段',
        color: '#BF4A30',
        mnemonic: '不会唱歌 → 本身是优美的歌？ → ——不，歌太铿锵 → 韵在骨子里的散文诗',
        summary: '先退一步说不会唱歌似有美中不足，再反问它本身就是优美的歌，随即用破折号转折嫌歌太铿锵，最终升华为“韵在骨子里的散文诗”，首尾呼应。',
        classNote: '课本笔记：标出“或许—但是——不—实在”转折链，首尾双“诗”呼应成环。',
        audioText: '第四幕，尾声升华：欲扬先抑三拐弯，落回一首韵在骨子里的散文诗。',
        paraNos: [9, 10, 11]
      }
    ],

    secrets: [
      {
        id: 'sec-1',
        no: 1,
        badge: '记忆法一 · 防漏句',
        paraRange: '第5段',
        title: '从上到下四部位 + 长短一分 / 黑白一忽对偶锁',
        formula: '蓑毛(雪白) → 流线型结构(全身) → 长喙(铁色) → 脚(青色) ｜ 增减一分(长短) + 素黛一忽(黑白)',
        summary: '视线从背羽扫到脚趾记齐四个“那”，再按“先身段长短（一分）、后色素黑白（一忽）”记准四个“嫌”。',
        detail: '先看鸟背雪白的蓑毛，再看全身的流线型结构，接着往前看铁色的长喙，最后往下看青色的脚；后半句先说增减一分（嫌长嫌短），再说素黛一忽（嫌白嫌黑），正好照应第2段“色素的配合，身段的大小”。',
        audioText: '记忆法一：从上到下看蓑毛、流线型结构、长喙、青脚；再记增减一分说长短，素黛一忽说黑白。'
      },
      {
        id: 'sec-2',
        no: 2,
        badge: '记忆法二 · 防串段',
        paraRange: '第6—8段',
        title: '低→高→飞、白天→清晨→黄昏、时有→每每→偶见三阶梯',
        formula: '低处清水田(时有) → 高处小树绝顶(晴天清晨·每每) → 黄昏空中低飞(偶见)',
        summary: '第6、7、8三段把空间高度、时间推移、出现频率三条阶梯对齐，三幅画顺序丝毫不乱。',
        detail: '第6段在低处清水田（时有钓鱼，嵌在玻璃框里的画、镜匣）；第7段升到小树绝顶（晴天的清晨，每每独立望哨，悠然嗜好）；第8段飞向黄昏空中（偶见低飞，乡居恩惠、清澄形象化）。',
        audioText: '记忆法二：水田低、树顶高、黄昏飞，配好时有、每每、偶见三个频率词，三幅画绝不串段。'
      },
      {
        id: 'sec-3',
        no: 3,
        badge: '记忆法三 · 防卡壳',
        paraRange: '第1段 & 第9—11段',
        title: '欲扬先抑三拐弯 + 首尾双诗呼应',
        formula: '或许(不会唱歌) → 但是(本身是优美的歌？) → ——不(歌未免太铿锵) → 实在(韵在骨子里的散文诗)',
        summary: '结尾三段抓住四个转折路标词层层递进，从开头“精巧的诗”升华到“韵在骨子里的散文诗”。',
        detail: '第9段先抑一步（或许感到美中不足，不会唱歌）；第10段先反问（但是本身不就是很优美的歌吗？）紧接破折号急转（——不，歌未免太铿锵了）；第11段点睛收束（实在是一首诗，一首韵在骨子里的散文诗）。',
        audioText: '记忆法三：抓住或许、但是、破折号不、实在四个路标词，从精巧的诗升华到韵在骨子里的散文诗。'
      }
    ],

    skeletonQuiz: [
      {
        id: 'sq-1',
        q: '全文11个自然段按“1-4-3-3 四幕骨架”切分，每一幕依次写什么？',
        options: [
          '总起“精巧的诗”(1) → 外形适宜(2-5) → 三幅水墨画(6-8) → 尾声升华(9-11)',
          '总起(1-2) → 三幅水墨画(3-5) → 外形适宜(6-8) → 尾声升华(9-11)',
          '生活习性(1-4) → 外形特征(5-7) → 歌声优美(8-10) → 总结(11)',
          '三鸟对比(1-3) → 水田钓鱼(4-7) → 树顶唱歌(8-9) → 散文诗(10-11)'
        ],
        answer: 0,
        hint: '回想四幕长卷：第1段一句总起，第2-5段写色素和身段，第6-8段画三幅水墨画，第9-11段收尾升华。',
        explain: '牢记“1-4-3-3”：第1段总起“精巧的诗”，第2-5段写外形适宜，第6-8段展三幅水墨画，第9-11段欲扬先抑升华主题。'
      },
      {
        id: 'sq-2',
        q: '背第5段四个“那……”和四个“嫌……”时，按什么顺序记最稳妥？',
        options: [
          '想到哪个部位就先背哪个，不用分先后',
          '视线从上到下（蓑毛→流线型结构→长喙→脚），后半句先长短（增减一分）再黑白（素黛一忽）',
          '从脚往上背（脚→长喙→蓑毛→流线型结构），后半句先黑白再长短',
          '只记四个颜色词，省略后面的对偶句'
        ],
        answer: 1,
        hint: '顺着白鹭身体从背羽往脚趾看，再想“增减一分”对应长短还是黑白。',
        explain: '按从上到下顺序：雪白的蓑毛→全身的流线型结构→铁色的长喙→青色的脚；后半句“增减一分”说长短，“素黛一忽”说黑白。'
      },
      {
        id: 'sq-3',
        q: '第6、7、8段三幅水墨画的“空间高度”和“频率词”依次是哪一组？',
        options: [
          '小树绝顶(偶见) → 清水田(时有) → 黄昏空中(每每)',
          '黄昏空中(时有) → 清水田(每每) → 小树绝顶(偶见)',
          '清水田低处(时有) → 小树绝顶高处(每每) → 黄昏空中低飞(偶见)',
          '清水田低处(每每) → 黄昏空中低飞(时有) → 小树绝顶高处(偶见)'
        ],
        answer: 2,
        hint: '视线先低头看水田，再抬头看树顶，最后望向黄昏的天空；越往后越难得见到。',
        explain: '三阶梯严格对齐：第6段清水田钓鱼（时有）→ 第7段小树绝顶望哨（每每）→ 第8段黄昏空中低飞（偶见）。'
      }
    ],

    compareBirds: [
      {
        id: 'baihe',
        name: '白鹤',
        tag: '太大 · 生硬',
        quote: '白鹤太大而嫌生硬',
        audioText: '白鹤太大而嫌生硬',
        verdict: '体型过高过大，线条略显生硬，不如白鹭轻盈匀称。'
      },
      {
        id: 'zhulu',
        name: '朱鹭',
        tag: '粉红 · 偏大少见',
        quote: '即使如粉红的朱鹭或灰色的苍鹭，也觉得大了一些，而且太不寻常了。',
        audioText: '即使如粉红的朱鹭或灰色的苍鹭，也觉得大了一些，而且太不寻常了。',
        verdict: '羽色粉红，但身段仍偏大了一些，且太不寻常。'
      },
      {
        id: 'canglu',
        name: '苍鹭',
        tag: '灰色 · 偏大少见',
        quote: '即使如粉红的朱鹭或灰色的苍鹭，也觉得大了一些，而且太不寻常了。',
        audioText: '即使如粉红的朱鹭或灰色的苍鹭，也觉得大了一些，而且太不寻常了。',
        verdict: '羽色灰暗偏大，同样少见，缺少白鹭日常相伴的亲切美。'
      },
      {
        id: 'bailu',
        name: '白鹭',
        tag: '色素身段 · 一切适宜',
        quote: '色素的配合，身段的大小，一切都很适宜。',
        audioText: '色素的配合，身段的大小，一切都很适宜。',
        verdict: '长短增减一分不可，黑白素黛一忽不可，常见却处处精巧适宜。'
      }
    ],

    paragraphs: [
      {
        no: 1,
        actId: 'opening',
        label: '第1段 · 总起全篇',
        text: '白鹭是一首精巧的诗。',
        classNote: '课本首句总起：十个字把白鹭比作“一首精巧的诗”，定下赞美基调，与第11段首尾呼应。',
        leadCue: '白鹭是……（1句·总起比喻）',
        sceneHint: '开篇第一句：十个字开门见山，把白鹭比作一首怎样的诗？',
        audioText: '白鹭是一首精巧的诗。',
        segments: [
          { id: 'p1-s1', text: '白鹭是', audioText: '白鹭是', cloze: false, role: 'plain' },
          { id: 'p1-s2', text: '一首', audioText: '一首', cloze: true, role: 'core' },
          { id: 'p1-s3', text: '精巧的诗。', audioText: '精巧的诗。', cloze: true, role: 'core' }
        ]
      },
      {
        no: 2,
        actId: 'form',
        label: '第2段 · 外形总括（中心句）',
        text: '色素的配合，身段的大小，一切都很适宜。',
        classNote: '课本黄笔荧光中心句：从“色素的配合”和“身段的大小”两方面总领第3至5段，核心词是“适宜”。',
        leadCue: '色素的……，身段的……，一切……（1句·两方面总说）',
        sceneHint: '先说羽毛颜色搭配，再说体型尺寸，最后六个字总结恰到好处。',
        audioText: '色素的配合，身段的大小，一切都很适宜。',
        segments: [
          { id: 'p2-s1', text: '色素的配合，', audioText: '色素的配合，', cloze: true, role: 'color' },
          { id: 'p2-s2', text: '身段的大小，', audioText: '身段的大小，', cloze: true, role: 'body' },
          { id: 'p2-s3', text: '一切都很', audioText: '一切都很', cloze: false, role: 'plain' },
          { id: 'p2-s4', text: '适宜。', audioText: '适宜。', cloze: true, role: 'core' }
        ]
      },
      {
        no: 3,
        actId: 'form',
        label: '第3段 · 三鸟对比',
        text: '白鹤太大而嫌生硬，即使如粉红的朱鹭或灰色的苍鹭，也觉得大了一些，而且太不寻常了。',
        classNote: '课本方框+手写“对比”：拿白鹤（太大生硬）、粉红朱鹭与灰色苍鹭（大了一些、太不寻常）衬托白鹭的适宜。',
        leadCue: '白鹤……，即使如……或……，也觉得……，而且……（1句·三鸟对比）',
        sceneHint: '先请高大的白鹤出场，再拉出粉红、灰色两种亲戚鸟对比：既偏大，又太少见。',
        audioText: '白鹤太大而嫌生硬，即使如粉红的朱鹭或灰色的苍鹭，也觉得大了一些，而且太不寻常了。',
        segments: [
          { id: 'p3-s1', text: '白鹤', audioText: '白鹤', cloze: false, role: 'plain' },
          { id: 'p3-s2', text: '太大而嫌生硬，', audioText: '太大而嫌生硬，', cloze: true, role: 'body' },
          { id: 'p3-s3', text: '即使如', audioText: '即使如', cloze: false, role: 'turn' },
          { id: 'p3-s4', text: '粉红的朱鹭', audioText: '粉红的朱鹭', cloze: true, role: 'color' },
          { id: 'p3-s5', text: '或灰色的苍鹭，', audioText: '或灰色的苍鹭，', cloze: true, role: 'color' },
          { id: 'p3-s6', text: '也觉得大了一些，', audioText: '也觉得大了一些，', cloze: false, role: 'body' },
          { id: 'p3-s7', text: '而且太不寻常了。', audioText: '而且太不寻常了。', cloze: true, role: 'core' }
        ]
      },
      {
        no: 4,
        actId: 'form',
        label: '第4段 · 常见却被忘美',
        text: '然而白鹭却因为它的常见，而被人忘却了它的美。',
        classNote: '课本圈出转折词“然而”：承接上段“太不寻常”，转入白鹭正因“常见”反而被人们忽略了美。',
        leadCue: '然而白鹭却……，而被人……（1句·转折承上启下）',
        sceneHint: '用“然而”拐弯：前面三种鸟太不寻常，白鹭恰恰因为平日常见，结果怎样？',
        audioText: '然而白鹭却因为它的常见，而被人忘却了它的美。',
        segments: [
          { id: 'p4-s1', text: '然而', audioText: '然而', cloze: true, role: 'turn' },
          { id: 'p4-s2', text: '白鹭却因为', audioText: '白鹭却因为', cloze: false, role: 'plain' },
          { id: 'p4-s3', text: '它的常见，', audioText: '它的常见，', cloze: true, role: 'core' },
          { id: 'p4-s4', text: '而被人', audioText: '而被人', cloze: false, role: 'plain' },
          { id: 'p4-s5', text: '忘却了它的美。', audioText: '忘却了它的美。', cloze: true, role: 'core' }
        ]
      },
      {
        no: 5,
        actId: 'form',
        label: '第5段 · 四那配四嫌',
        text: '那雪白的蓑毛，那全身的流线型结构，那铁色的长喙，那青色的脚，增之一分则嫌长，减之一分则嫌短，素之一忽则嫌白，黛之一忽则嫌黑。',
        classNote: '课本核心背诵段：从背到脚排比四个“那”（蓑毛→流线型结构→长喙→脚），再对偶四个“嫌”（增减一分说长短，素黛一忽说黑白）。',
        leadCue: '那雪白的……，那全身的……，那铁色的……，那青色的……，增之……，减之……，素之……，黛之……（1句·四那+四嫌）',
        sceneHint: '视线从背羽滑到青脚点齐四个“那”，再用“增减一分、素黛一忽”锁紧身段与色素。',
        audioText: '那雪白的蓑毛，那全身的流线型结构，那铁色的长喙，那青色的脚，增之一分则嫌长，减之一分则嫌短，素之一忽则嫌白，黛之一忽则嫌黑。',
        segments: [
          { id: 'p5-s1', text: '那雪白的', audioText: '那雪白的', cloze: false, role: 'color' },
          { id: 'p5-s2', text: '蓑毛，', audioText: '蓑毛，', cloze: true, role: 'body' },
          { id: 'p5-s3', text: '那全身的', audioText: '那全身的', cloze: false, role: 'plain' },
          { id: 'p5-s4', text: '流线型结构，', audioText: '流线型结构，', cloze: true, role: 'body' },
          { id: 'p5-s5', text: '那铁色的', audioText: '那铁色的', cloze: false, role: 'color' },
          { id: 'p5-s6', text: '长喙，', audioText: '长喙，', cloze: true, role: 'body' },
          { id: 'p5-s7', text: '那青色的脚，', audioText: '那青色的脚，', cloze: false, role: 'color' },
          { id: 'p5-s8', text: '增之一分则嫌长，减之一分则嫌短，', audioText: '增之一分则嫌长，减之一分则嫌短，', cloze: true, role: 'body' },
          { id: 'p5-s9', text: '素之一忽则嫌白，黛之一忽则嫌黑。', audioText: '素之一忽则嫌白，黛之一忽则嫌黑。', cloze: true, role: 'color' }
        ]
      },
      {
        no: 6,
        actId: 'scenes',
        label: '第6段 · 水田钓鱼图',
        text: '在清水田里，时有一只两只白鹭站着钓鱼，整个的田便成了一幅嵌在玻璃框里的画。田的大小好像是有心人为白鹭设计的镜匣。',
        classNote: '第一幅画（低处水田·时有）：拟人写“站着钓鱼”，比喻成“嵌在玻璃框里的画”（注意绝不是“画面”！）和“镜匣”。',
        leadCue: '在清水田里，时有……，整个的田便成了……。田的大小好像是……（2句·水田钓鱼图）',
        sceneHint: '低头看明镜般的清水田：一两只白鹭安静站着钓鱼，田埂像玻璃框里的画，又像专门设计的镜匣。',
        audioText: '在清水田里，时有一只两只白鹭站着钓鱼，整个的田便成了一幅嵌在玻璃框里的画。田的大小好像是有心人为白鹭设计的镜匣。',
        segments: [
          { id: 'p6-s1', text: '在清水田里，', audioText: '在清水田里，', cloze: false, role: 'freq' },
          { id: 'p6-s2', text: '时有', audioText: '时有', cloze: true, role: 'freq' },
          { id: 'p6-s3', text: '一只两只白鹭', audioText: '一只两只白鹭', cloze: false, role: 'plain' },
          { id: 'p6-s4', text: '站着钓鱼，', audioText: '站着钓鱼，', cloze: true, role: 'core' },
          { id: 'p6-s5', text: '整个的田便成了一幅', audioText: '整个的田便成了一幅', cloze: false, role: 'plain' },
          { id: 'p6-s6', text: '嵌在玻璃框里的画。', audioText: '嵌在玻璃框里的画。', cloze: true, role: 'core' },
          { id: 'p6-s7', text: '田的大小好像是有心人为白鹭设计的', audioText: '田的大小好像是有心人为白鹭设计的', cloze: false, role: 'plain' },
          { id: 'p6-s8', text: '镜匣。', audioText: '镜匣。', cloze: true, role: 'core' }
        ]
      },
      {
        no: 7,
        actId: 'scenes',
        label: '第7段 · 清晨望哨图',
        text: '晴天的清晨，每每看见它孤独地站立于小树的绝顶，看来像是不安稳，而它却很悠然。这是别的鸟很难表现的一种嗜好。人们说它是在望哨，可它真是在望哨吗？',
        classNote: '第二幅画（高处树顶·晴晨·每每）：抓住“看来像是不安稳，而它却很悠然”的转折、“嗜好”，以及结尾反问“可它真是在望哨吗？”。',
        leadCue: '晴天的清晨，每每……，看来像是……，而它却……。这是别的鸟……。人们说……，可它……？（3句·清晨望哨图）',
        sceneHint: '抬头看晴晨小树最高处：单脚独立看似摇晃却很悠然，这是独特嗜好，最后轻声反问它真是在望哨吗？',
        audioText: '晴天的清晨，每每看见它孤独地站立于小树的绝顶，看来像是不安稳，而它却很悠然。这是别的鸟很难表现的一种嗜好。人们说它是在望哨，可它真是在望哨吗？',
        segments: [
          { id: 'p7-s1', text: '晴天的清晨，', audioText: '晴天的清晨，', cloze: false, role: 'freq' },
          { id: 'p7-s2', text: '每每看见它', audioText: '每每看见它', cloze: true, role: 'freq' },
          { id: 'p7-s3', text: '孤独地站立于小树的绝顶，', audioText: '孤独地站立于小树的绝顶，', cloze: true, role: 'core' },
          { id: 'p7-s4', text: '看来像是不安稳，而它却很悠然。', audioText: '看来像是不安稳，而它却很悠然。', cloze: true, role: 'turn' },
          { id: 'p7-s5', text: '这是别的鸟很难表现的一种', audioText: '这是别的鸟很难表现的一种', cloze: false, role: 'plain' },
          { id: 'p7-s6', text: '嗜好。', audioText: '嗜好。', cloze: true, role: 'core' },
          { id: 'p7-s7', text: '人们说它是在望哨，', audioText: '人们说它是在望哨，', cloze: false, role: 'plain' },
          { id: 'p7-s8', text: '可它真是在望哨吗？', audioText: '可它真是在望哨吗？', cloze: true, role: 'turn' }
        ]
      },
      {
        no: 8,
        actId: 'scenes',
        label: '第8段 · 黄昏低飞图',
        text: '黄昏的空中偶见白鹭的低飞，更是乡居生活中的一种恩惠。那是清澄的形象化，而且具有生命了。',
        classNote: '第三幅画（空中低飞·黄昏·偶见）：白鹭掠过暮色长空，带来乡居“恩惠”，成为“清澄的形象化，而且具有生命了”。',
        leadCue: '黄昏的空中偶见……，更是……。那是……，而且……（2句·黄昏低飞图）',
        sceneHint: '傍晚望向澄澈天空：偶尔飞过白鹭的身影，是乡居生活的恩惠，让清澄拥有了生命。',
        audioText: '黄昏的空中偶见白鹭的低飞，更是乡居生活中的一种恩惠。那是清澄的形象化，而且具有生命了。',
        segments: [
          { id: 'p8-s1', text: '黄昏的空中', audioText: '黄昏的空中', cloze: false, role: 'freq' },
          { id: 'p8-s2', text: '偶见白鹭的低飞，', audioText: '偶见白鹭的低飞，', cloze: true, role: 'freq' },
          { id: 'p8-s3', text: '更是乡居生活中的一种', audioText: '更是乡居生活中的一种', cloze: false, role: 'plain' },
          { id: 'p8-s4', text: '恩惠。', audioText: '恩惠。', cloze: true, role: 'core' },
          { id: 'p8-s5', text: '那是', audioText: '那是', cloze: false, role: 'plain' },
          { id: 'p8-s6', text: '清澄的形象化，', audioText: '清澄的形象化，', cloze: true, role: 'core' },
          { id: 'p8-s7', text: '而且具有生命了。', audioText: '而且具有生命了。', cloze: true, role: 'core' }
        ]
      },
      {
        no: 9,
        actId: 'ending',
        label: '第9段 · 尾声先抑',
        text: '或许有人会感到美中不足，白鹭不会唱歌。',
        classNote: '欲扬先抑第一步：用“或许”退一步说出“美中不足，白鹭不会唱歌”，为下段反问蓄势。',
        leadCue: '或许有人会感到……，白鹭……（1句·先退一步）',
        sceneHint: '尾声第一拐：先替旁人提一点小遗憾——白鹭虽美，却不会做什么？',
        audioText: '或许有人会感到美中不足，白鹭不会唱歌。',
        segments: [
          { id: 'p9-s1', text: '或许', audioText: '或许', cloze: false, role: 'turn' },
          { id: 'p9-s2', text: '有人会感到', audioText: '有人会感到', cloze: false, role: 'plain' },
          { id: 'p9-s3', text: '美中不足，', audioText: '美中不足，', cloze: true, role: 'core' },
          { id: 'p9-s4', text: '白鹭不会唱歌。', audioText: '白鹭不会唱歌。', cloze: true, role: 'core' }
        ]
      },
      {
        no: 10,
        actId: 'ending',
        label: '第10段 · 反问再急转',
        text: '但是白鹭本身不就是一首很优美的歌吗？——不，歌未免太铿锵了。',
        classNote: '连续两道转折：先“但是……吗？”反问肯定它像歌，紧接破折号“——不”否定，嫌歌“未免太铿锵”不够宁静内敛。',
        leadCue: '但是白鹭本身……？——不，歌未免……（2分句·反问+破折号转折）',
        sceneHint: '先用“但是”反问它本身就是优美的歌，随即破折号急转：歌声太响亮激越，配不上白鹭的娴静。',
        audioText: '但是白鹭本身不就是一首很优美的歌吗？——不，歌未免太铿锵了。',
        segments: [
          { id: 'p10-s1', text: '但是', audioText: '但是', cloze: true, role: 'turn' },
          { id: 'p10-s2', text: '白鹭本身不就是', audioText: '白鹭本身不就是', cloze: false, role: 'plain' },
          { id: 'p10-s3', text: '一首很优美的歌吗？', audioText: '一首很优美的歌吗？', cloze: true, role: 'core' },
          { id: 'p10-s4', text: '——不，歌未免', audioText: '——不，歌未免', cloze: false, role: 'turn' },
          { id: 'p10-s5', text: '太铿锵了。', audioText: '太铿锵了。', cloze: true, role: 'core' }
        ]
      },
      {
        no: 11,
        actId: 'ending',
        label: '第11段 · 首尾呼应升华',
        text: '白鹭实在是一首诗，一首韵在骨子里的散文诗。',
        classNote: '全篇点睛句：用“实在是”一锤定音，从开头外在“精巧的诗”升华为内在隽永“韵在骨子里的散文诗”。',
        leadCue: '白鹭实在是……，一首……（1句·首尾呼应）',
        sceneHint: '与第1段圆合呼应：它实在是一首诗，一首怎样的散文诗？',
        audioText: '白鹭实在是一首诗，一首韵在骨子里的散文诗。',
        segments: [
          { id: 'p11-s1', text: '白鹭', audioText: '白鹭', cloze: false, role: 'plain' },
          { id: 'p11-s2', text: '实在是一首诗，', audioText: '实在是一首诗，', cloze: true, role: 'turn' },
          { id: 'p11-s3', text: '一首', audioText: '一首', cloze: false, role: 'plain' },
          { id: 'p11-s4', text: '韵在骨子里的', audioText: '韵在骨子里的', cloze: true, role: 'core' },
          { id: 'p11-s5', text: '散文诗。', audioText: '散文诗。', cloze: true, role: 'core' }
        ]
      }
    ],

    bodyParts: [
      {
        id: 'suomao',
        order: 1,
        name: '蓑毛',
        colorLabel: '雪白',
        colorClass: 'role-color',
        quote: '那雪白的蓑毛',
        audioText: '那雪白的蓑毛',
        tip: '① 先看背部披羽：像披着洁白蓑衣一样温润，“蓑”字草字头下是“衰”，别写成“哀”。'
      },
      {
        id: 'liuxian',
        order: 2,
        name: '流线型结构',
        colorLabel: '全身匀称',
        colorClass: 'role-body',
        quote: '那全身的流线型结构',
        audioText: '那全身的流线型结构',
        tip: '② 再看整体身段：从颈到背腹弧线流畅修长，增一分嫌长、减一分嫌短。'
      },
      {
        id: 'changhui',
        order: 3,
        name: '长喙',
        colorLabel: '铁色',
        colorClass: 'role-color',
        quote: '那铁色的长喙',
        audioText: '那铁色的长喙',
        tip: '③ 往前看鸟嘴：“喙（huì）”指鸟类细长尖嘴，左边口字旁，铁灰色利落有神。'
      },
      {
        id: 'jiao',
        order: 4,
        name: '脚',
        colorLabel: '青色',
        colorClass: 'role-color',
        quote: '那青色的脚',
        audioText: '那青色的脚',
        tip: '④ 往下落到细脚：青色长足立于水田或枝头，视线从上到下四处刚刚好。'
      }
    ],

    scenes: [
      {
        id: 'fishing',
        paraNo: 6,
        title: '水田钓鱼图',
        timeTag: '白天水田',
        spaceTag: '低处 · 清水田',
        freqWord: '时有',
        metaphor: '嵌在玻璃框里的画 · 有心人设计的镜匣',
        audioText: '在清水田里，时有一只两只白鹭站着钓鱼，整个的田便成了一幅嵌在玻璃框里的画。田的大小好像是有心人为白鹭设计的镜匣。',
        hotspots: [
          {
            id: 'egret',
            label: '站着钓鱼的白鹭',
            quote: '时有一只两只白鹭站着钓鱼',
            audioText: '时有一只两只白鹭站着钓鱼',
            note: '作者不说“捕鱼”而说“站着钓鱼”，拟人化写出白鹭恬静从容的神态。'
          },
          {
            id: 'frame',
            label: '玻璃框里的画 · 镜匣',
            quote: '整个的田便成了一幅嵌在玻璃框里的画。田的大小好像是有心人为白鹭设计的镜匣。',
            audioText: '整个的田便成了一幅嵌在玻璃框里的画。田的大小好像是有心人为白鹭设计的镜匣。',
            note: '田埂围起澄澈水田，既像玻璃画框，又像精巧镜匣。切记原文是“画”不是“画面”！'
          },
          {
            id: 'water',
            label: '清水田 · 时有',
            quote: '在清水田里，时有一只两只白鹭站着钓鱼',
            audioText: '在清水田里，时有一只两只白鹭站着钓鱼',
            note: '第一幅画在低处水田，配频率词“时有”，水面如镜映出白鹭清影。'
          }
        ]
      },
      {
        id: 'treetop',
        paraNo: 7,
        title: '清晨望哨图',
        timeTag: '晴天的清晨',
        spaceTag: '高处 · 小树绝顶',
        freqWord: '每每',
        metaphor: '孤独站立却很悠然 · 独特的嗜好',
        audioText: '晴天的清晨，每每看见它孤独地站立于小树的绝顶，看来像是不安稳，而它却很悠然。这是别的鸟很难表现的一种嗜好。人们说它是在望哨，可它真是在望哨吗？',
        hotspots: [
          {
            id: 'crown',
            label: '小树的绝顶',
            quote: '孤独地站立于小树的绝顶',
            audioText: '孤独地站立于小树的绝顶',
            note: '视线从低处水田抬升到“小树的绝顶”（最高枝头），空间升至第二阶。'
          },
          {
            id: 'egret',
            label: '悠然独立 · 望哨吗？',
            quote: '看来像是不安稳，而它却很悠然。这是别的鸟很难表现的一种嗜好。人们说它是在望哨，可它真是在望哨吗？',
            audioText: '看来像是不安稳，而它却很悠然。这是别的鸟很难表现的一种嗜好。人们说它是在望哨，可它真是在望哨吗？',
            note: '“不安稳”与“很悠然”对比鲜明，结尾反问留出登高远眺的诗意想象。'
          },
          {
            id: 'dawn',
            label: '晴天的清晨 · 每每',
            quote: '晴天的清晨，每每看见它孤独地站立于小树的绝顶',
            audioText: '晴天的清晨，每每看见它孤独地站立于小树的绝顶',
            note: '第二幅画锁住时间“晴天的清晨”与频率词“每每”（往往、常常）。'
          }
        ]
      },
      {
        id: 'dusk',
        paraNo: 8,
        title: '黄昏低飞图',
        timeTag: '黄昏的空中',
        spaceTag: '空中 · 低飞掠影',
        freqWord: '偶见',
        metaphor: '乡居生活的恩惠 · 清澄的形象化',
        audioText: '黄昏的空中偶见白鹭的低飞，更是乡居生活中的一种恩惠。那是清澄的形象化，而且具有生命了。',
        hotspots: [
          {
            id: 'flight',
            label: '偶见白鹭的低飞',
            quote: '黄昏的空中偶见白鹭的低飞',
            audioText: '黄昏的空中偶见白鹭的低飞',
            note: '姿态从静立化为动态“低飞”，频率词递进为最难得一见的“偶见”。'
          },
          {
            id: 'sky',
            label: '清澄的形象化',
            quote: '那是清澄的形象化，而且具有生命了。',
            audioText: '那是清澄的形象化，而且具有生命了。',
            note: '暮色澄澈明净，白羽掠空而过，把抽象的“清澄”化作鲜活的生命画面。'
          },
          {
            id: 'village',
            label: '乡居生活的恩惠',
            quote: '更是乡居生活中的一种恩惠。',
            audioText: '更是乡居生活中的一种恩惠。',
            note: '白鹭翩然飞过乡间屋檐，为宁静的乡村生活添上一份惊喜与美好。'
          }
        ]
      }
    ],

    vocabCards: [
      {
        id: 'vc-suomao',
        word: '蓑毛',
        pinyin: 'suō máo',
        audioText: '蓑毛',
        meaning: '白鹭背上披着的像蓑衣一样洁白修长的羽毛。',
        example: '那雪白的蓑毛，那全身的流线型结构，那铁色的长喙，那青色的脚……',
        trapNote: '“蓑”读平舌一声 suō，草字头下面是“衰”（中间有一横穿口），别误写成“哀”。'
      },
      {
        id: 'vc-changhui',
        word: '长喙',
        pinyin: 'cháng huì',
        audioText: '长喙',
        meaning: '鸟类细长而尖的嘴。',
        example: '那铁色的长喙，那青色的脚……',
        trapNote: '“喙”读四声 huì，左边是口字旁，千万别按右半边误读成 yuán（缘）！'
      },
      {
        id: 'vc-dai',
        word: '黛',
        pinyin: 'dài',
        audioText: '黛',
        meaning: '青黑色的颜料，文中“黛之一忽”指羽毛颜色再深暗一点点。',
        example: '素之一忽则嫌白，黛之一忽则嫌黑。',
        trapNote: '“黛”读四声 dài，上下结构：上面是“代”，下面是“黑”（四点底）。'
      },
      {
        id: 'vc-qian',
        word: '嵌',
        pinyin: 'qiàn',
        audioText: '嵌',
        meaning: '把较小的东西卡进较大物体的边框或凹处。',
        example: '整个的田便成了一幅嵌在玻璃框里的画。',
        trapNote: '“嵌”读四声 qiàn（不读 kǎn），上面“山”，左下“甘”，右下“欠”。'
      },
      {
        id: 'vc-jingxia',
        word: '镜匣',
        pinyin: 'jìng xiá',
        audioText: '镜匣',
        meaning: '盛放梳妆镜的精巧小木盒，文中比喻大小恰合白鹭身影的清水田。',
        example: '田的大小好像是有心人为白鹭设计的镜匣。',
        trapNote: '“匣”读二声 xiá，外框笔顺：先写上横，再写里面“甲”，最后写竖折封口。'
      },
      {
        id: 'vc-shihao',
        word: '嗜好',
        pinyin: 'shì hào',
        audioText: '嗜好',
        meaning: '特殊的爱好（文中指白鹭喜欢孤独站立于小树绝顶的独特习惯）。',
        example: '这是别的鸟很难表现的一种嗜好。',
        trapNote: '多音字必考：“好”在此处指喜爱，必须读四声 hào（shì hào），不读三声 hǎo！'
      },
      {
        id: 'vc-qingcheng',
        word: '清澄',
        pinyin: 'qīng chéng',
        audioText: '清澄',
        meaning: '清明澄澈，纯净透明。',
        example: '那是清澄的形象化，而且具有生命了。',
        trapNote: '多音字必考：“澄”在“清澄、澄澈”中读后鼻音二声 chéng，不读四声 dèng！'
      },
      {
        id: 'vc-kengqiang',
        word: '铿锵',
        pinyin: 'kēng qiāng',
        audioText: '铿锵',
        meaning: '形容乐器或歌声响亮激越、节奏分明。',
        example: '——不，歌未免太铿锵了。',
        trapNote: '两字均为金字旁（钅）：铿 kēng（后鼻音，右为“坚”），锵 qiāng（右为“将”）。'
      }
    ],

    mustWriteWords: [
      {
        id: 'mw-jingqiao',
        word: '精巧',
        pinyin: 'jīng qiǎo',
        audioText: '精巧',
        tip: '“精”左米右青；“巧”左工右丂（一横加竖折折钩），右半边别多加一撇。'
      },
      {
        id: 'mw-shenduan',
        word: '身段',
        pinyin: 'shēn duàn',
        audioText: '身段',
        tip: '“身”横画间距匀称、长撇出头；“段”左半先写短撇再写竖、两短横、提，不可连笔。'
      },
      {
        id: 'mw-shiyi',
        word: '适宜',
        pinyin: 'shì yí',
        audioText: '适宜',
        tip: '“宜”宝盖头下是“且”（框内只有两短横加底下一长横），千万别多写一横！'
      },
      {
        id: 'mw-xunchang',
        word: '寻常',
        pinyin: 'xún cháng',
        audioText: '寻常',
        tip: '“寻”上“彐”下“寸”；“常”顶部是小字头（竖、点、撇）加秃宝盖，下接“口”与“巾”。'
      },
      {
        id: 'mw-wangque',
        word: '忘却',
        pinyin: 'wàng què',
        audioText: '忘却',
        tip: '“忘”上面是“亡”（无额外点）下面是“心”；“却”右边是单耳旁“卩”，别写成“阝”。'
      },
      {
        id: 'mw-anwen',
        word: '安稳',
        pinyin: 'ān wěn',
        audioText: '安稳',
        tip: '“稳”左禾右急：右上爪字头，中间“彐”右侧不出头，底下托稳心字底。'
      },
      {
        id: 'mw-youran',
        word: '悠然',
        pinyin: 'yōu rán',
        audioText: '悠然',
        tip: '“悠”上半单人旁右侧有一根短竖，再接反文旁，底下是心字底，别漏中间短竖！'
      },
      {
        id: 'mw-wangshao',
        word: '望哨',
        pinyin: 'wàng shào',
        audioText: '望哨',
        tip: '“望”左上“亡”末笔改为竖提，右上“月”，下为“王”；“哨”口字旁加“肖”（上小下月）。'
      },
      {
        id: 'mw-enhui',
        word: '恩惠',
        pinyin: 'ēn huì',
        audioText: '恩惠',
        tip: '两字同为心字底：“恩”上因下心；“惠”上半中间一竖贯穿扁“日”，心字底上方右上角有一点。'
      }
    ],

    quizItems: [
      {
        id: 'qz-fill-1',
        type: 'fill',
        prompt: '【原文易错字填空】补全第6段《水田钓鱼图》中的课本原词（一字不差）：',
        blankBefore: '在清水田里，时有一只两只白鹭站着钓鱼，整个的田便成了一幅嵌在玻璃框里的',
        blankAfter: '。',
        answer: '画',
        aliases: [],
        options: [],
        hint1: '警报：这里只填 1 个字！课本原文不是两个字的“画面”，想想嵌在画框里的是什么？',
        explain: '课本原文严格为“一幅嵌在玻璃框里的画。”——只填单字“画”，多写“面”字在默写中会判错！'
      },
      {
        id: 'qz-fill-2',
        type: 'fill',
        prompt: '【原文易错字填空】补全第5段白鹭背部披羽的名称：',
        blankBefore: '那雪白的',
        blankAfter: '，那全身的流线型结构，那铁色的长喙，那青色的脚……',
        answer: '蓑毛',
        aliases: [],
        options: [],
        hint1: '像披着洁白蓑衣一样的羽毛（2个字），第一个字上面是草字头、下面是“衰”。',
        explain: '正确答案是“蓑毛”（suō máo）。注意“蓑”字草字头下是“衰”，中间有一横穿口，不要写成“哀”。'
      },
      {
        id: 'qz-fill-3',
        type: 'fill',
        prompt: '【原文易错字填空】补全第10段破折号转折后的形容词（2个金字旁的字）：',
        blankBefore: '但是白鹭本身不就是一首很优美的歌吗？——不，歌未免太',
        blankAfter: '了。',
        answer: '铿锵',
        aliases: [],
        options: [],
        hint1: '形容歌声过于响亮激越的两个字，左边都是“钅”，右边分别是“坚”和“将”。',
        explain: '正确答案是“铿锵”（kēng qiāng）。作者觉得歌的声调未免太响亮激越，不如散文诗更能贴合白鹭沉静内敛的韵味。'
      },
      {
        id: 'qz-fill-4',
        type: 'fill',
        prompt: '【原文易错字填空】补全第11段与开头首尾呼应的结尾点睛词（3个字）：',
        blankBefore: '白鹭实在是一首诗，一首韵在骨子里的',
        blankAfter: '。',
        answer: '散文诗',
        aliases: [],
        options: [],
        hint1: '开头第1段说它是“精巧的诗”，结尾第11段升华为哪三个字的诗？',
        explain: '正确答案是“散文诗”。从开头“精巧的诗”到结尾“韵在骨子里的散文诗”，首尾呼应、层层深化。'
      },
      {
        id: 'qz-choice-5',
        type: 'choice',
        prompt: '【课文理解】第3段写白鹤“太大而嫌生硬”，写朱鹭、苍鹭“大了一些，而且太不寻常了”，作者这样写的用意是什么？',
        blankBefore: '',
        blankAfter: '',
        answer: 1,
        aliases: ['通过对比，衬托白鹭身段大小与色素配合恰到好处，而且常见亲切'],
        options: [
          '批评白鹤、朱鹭和苍鹭外形不好看',
          '通过对比，衬托白鹭身段大小与色素配合恰到好处，而且常见亲切',
          '说明只有白鹭最容易在乡村饲养',
          '证明白鹭飞得比另外三种鸟更高更快'
        ],
        hint1: '回想课本第3段方框旁手写的“对比”二字：拿体型偏大、少见的三种鸟同框，是为了突出白鹭什么特点？',
        explain: '正确理解：运用对比手法，拿白鹤的生硬与朱鹭、苍鹭的偏大少见，反衬出白鹭色素与身段一切适宜、平凡常见之美。'
      },
      {
        id: 'qz-choice-6',
        type: 'choice',
        prompt: '【课文理解】对第5段“增之一分则嫌长，减之一分则嫌短，素之一忽则嫌白，黛之一忽则嫌黑”理解最准确的一项是？',
        blankBefore: '',
        blankAfter: '',
        answer: 2,
        aliases: ['突出白鹭的身段长短与色素明暗都恰到好处，多一点少一点都不够完美'],
        options: [
          '白鹭每天羽毛的颜色和身高都会发生细微变化',
          '作者用尺子和色卡精确测量过白鹭的尺寸',
          '突出白鹭的身段长短与色素明暗都恰到好处，多一点少一点都不够完美',
          '遗憾白鹭的羽毛不够洁白、双脚不够修长'
        ],
        hint1: '回想外形实验室的两个滑杆：往左或往右偏一点都不协调，正好照应第2段中心句里的哪两个字？',
        explain: '正确理解：这组对偶句具体照应第2段“色素的配合，身段的大小，一切都很适宜”，极致赞美白鹭外形的恰到好处。'
      },
      {
        id: 'qz-choice-7',
        type: 'choice',
        prompt: '【课文理解】第7段《清晨望哨图》结尾问“人们说它是在望哨，可它真是在望哨吗？”，这句话的表达效果是什么？',
        blankBefore: '',
        blankAfter: '',
        answer: 0,
        aliases: ['留给读者想象空间，表现白鹭独立树顶并非紧张戒备，而是悠然澄澈的生命情趣'],
        options: [
          '留给读者想象空间，表现白鹭独立树顶并非紧张戒备，而是悠然澄澈的生命情趣',
          '作者不知道白鹭站在树顶做什么，向读者请教答案',
          '说明白鹭其实正在树顶打瞌睡，根本没有睁眼',
          '批评人们观察不仔细，把苍鹭认成了白鹭'
        ],
        hint1: '前文刚写它“看来像是不安稳，而它却很悠然”——既然这么悠然自在，会是紧张戒备地放哨吗？',
        explain: '正确理解：以轻盈的反问收束，照应前文“而它却很悠然”，引导读者体会白鹭登高远眺时的闲适与诗意。'
      },
      {
        id: 'qz-choice-8',
        type: 'choice',
        prompt: '【课文理解】开头说“白鹭是一首精巧的诗”，结尾说“白鹭实在是一首诗，一首韵在骨子里的散文诗”，这样首尾呼应有什么作用？',
        blankBefore: '',
        blankAfter: '',
        answer: 2,
        aliases: ['不仅结构上首尾圆合，更从赞美白鹭外形的“精巧”，深化到赞美它平凡生活中内在含蓄的意韵之美'],
        options: [
          '作者写到结尾忘记了开头的内容，不小心重复了一遍',
          '说明白鹭虽然外形精巧，但不会唱歌终究是缺点',
          '不仅结构上首尾圆合，更从赞美白鹭外形的“精巧”，深化到赞美它平凡生活中内在含蓄的意韵之美',
          '告诉读者散文诗比古诗更容易背诵'
        ],
        hint1: '开头刚看到外形夸它“精巧”；走过水田、树顶、黄昏三幅画境后，结尾多了“韵在骨子里”五个字！',
        explain: '正确理解：首尾双“诗”呼应——开头侧重外在形态精巧匀称，经三幅生活画境铺展后，结尾升华到内在悠然隽永的神韵。'
      }
    ]
  };

  global.BAILU_DATA = BAILU_DATA;
})(typeof window !== 'undefined' ? window : globalThis);
