/* 秦水小说网 · 书目数据。
   增改小说：向 books 追加对象；增改章节：改对应书的 chapters。
   readable:true 才能点入阅读；vip:true 的章节需花豆解锁。
   正文为纯文本，空行分段。 */
window.QS_DATA = window.QS_DATA || {};

window.QS_DATA.books = [
  {
    id: 'wu-gang-lai-xin',
    title: '雾港来信',
    author: '沈砚',
    category: '悬疑',
    categoryId: 'mystery',
    status: '连载中',
    words: '0.9 万字',
    clicks: 45210,
    recommend: 12800,
    collect: 3210,
    coverHue: 212,
    readable: true,
    intro: '雾港终年不散雾。林沉收到一封没有寄件人的信，信里只有一句话：「别相信灯塔上的人。」他回到这座十年前的旧城，才发现死去的人，一直在等一个回答。',
    chapters: [
      {
        id: 'c1',
        title: '第一章 无名来信',
        content: '信是在一个起雾的清晨送到的。\n\n信封上没有寄件人，没有邮戳，只在正中写着一个褪了色的名字——林沉。他住进雾港的第七天，才第一次收到信。\n\n拆开时，里面只有一张薄薄的纸片，字迹被水汽泡得发皱：\n\n「别相信灯塔上的人。」\n\n他盯着那行字看了很久，然后把信折好，放进了外套内袋。窗外，雾正一点点漫上街角的那盏旧路灯。'
      },
      {
        id: 'c2',
        title: '第二章 灯塔守夜人',
        content: '灯塔在港口最东边，要走完一整条长堤才到。守塔的人姓周，佝偻着背，笑起来牙是黄的。\n\n「十年了，」他给林沉倒了杯热茶，「你是头一个回来问当年的事的。」\n\n林沉没有喝茶。他记得十年前的那个夜里，也是这样的雾，九岁的自己站在岸边，看着那束光在水面上一转、再转，然后熄灭了整整十分钟。\n\n那十分钟里，有人沉进了海里。'
      },
      {
        id: 'c3',
        title: '第三章 雾里的名字',
        vip: true,
        price: 30,
        content: '守夜人说，那天晚上灯塔的灯不该灭。\n\n「除非有人，」他压低声音，目光越过林沉的肩膀，落向雾深处，「想让海上的人看不见岸。」\n\n林沉顺着他的视线回头。雾里站着一个模糊的人影，穿着一件早已过时的旧外套。他认得那件外套——那是他父亲失踪那天穿的。\n\n人影朝他抬了抬手，像是在说：\n\n你终于回来了。'
      }
    ]
  },
  {
    id: 'di-qi-ge-xia-tian',
    title: '第七个夏天',
    author: '叶迟',
    category: '校园',
    categoryId: 'campus',
    status: '已完结',
    words: '0.6 万字',
    clicks: 28760,
    recommend: 9420,
    collect: 2880,
    coverHue: 162,
    readable: true,
    intro: '那年夏天，七中的旧泳池被填平了。可每到午夜，仍有人听见水声。陈屿决定在毕业前，弄清七年前那场溺水的真相。',
    chapters: [
      {
        id: 's1',
        title: '第一章 填平的泳池',
        content: '旧泳池在操场西边，如今是一片荒草。\n\n校长说这里要盖新的实验楼，可工期一拖再拖。陈屿路过时，总会停一会儿——他说不清为什么，只要靠近，耳朵里就会响起一种很轻的水声，像有人在池底慢慢地划。\n\n七年前，这里淹死过一个女生。名字被人从班牌上抹去了，连毕业册里都找不到她。'
      },
      {
        id: 's2',
        title: '第二章 水声',
        content: '午夜十二点，陈屿翻过围墙，又站到了那片荒草前。\n\n水声比白天清楚了。他蹲下身，把手掌贴在地面上，冰凉的湿意顺着指缝往上爬。\n\n「你也听见了？」\n\n身后有人说话。他猛地回头，看见一个穿旧校服的女生坐在双杠上，脚一晃一晃，脚下却没有影子。\n\n她笑了笑：「帮我找回我的名字，好不好？」'
      }
    ]
  },
  {
    id: 'shen-lan-hui-xiang',
    title: '深蓝回响',
    author: '沧溟',
    category: '科幻',
    categoryId: 'scifi',
    status: '连载中',
    words: '32 万字',
    clicks: 61300,
    recommend: 21000,
    collect: 8800,
    coverHue: 200,
    readable: false,
    intro: '深海探测队收到一段来自一万米以下的信号，那声音，和他们自己一模一样。'
  },
  {
    id: 'jiu-cheng-zhong-sheng',
    title: '旧城钟声',
    author: '陆观澜',
    category: '历史',
    categoryId: 'history',
    status: '已完结',
    words: '58 万字',
    clicks: 52400,
    recommend: 17600,
    collect: 6100,
    coverHue: 32,
    readable: false,
    intro: '一座即将拆除的旧城，一口从不敲响的钟，和一个守了六十年秘密的更夫。'
  },
  {
    id: 'yu-ye-shu-dian',
    title: '雨夜书店',
    author: '南栀',
    category: '都市',
    categoryId: 'urban',
    status: '连载中',
    words: '18 万字',
    clicks: 39100,
    recommend: 11200,
    collect: 4300,
    coverHue: 174,
    readable: false,
    intro: '只在雨夜营业的书店，卖的书，都是还没有被写出来的故事。'
  },
  {
    id: 'ta-zhu-zai-san-lou',
    title: '她住在三楼',
    author: '葵衣',
    category: '言情',
    categoryId: 'romance',
    status: '连载中',
    words: '21 万字',
    clicks: 47600,
    recommend: 15400,
    collect: 7200,
    coverHue: 330,
    readable: false,
    intro: '搬进这栋老楼的第七天，他才发现，三楼的灯每晚同一时刻亮起，又同一时刻熄灭。'
  },
  {
    id: 'he-di-de-zhao-pian',
    title: '河底的照片',
    author: '鬼灯',
    category: '恐怖',
    categoryId: 'horror',
    status: '连载中',
    words: '13 万字',
    clicks: 55800,
    recommend: 19800,
    collect: 5400,
    coverHue: 350,
    readable: false,
    intro: '照片里的人都还在笑，可拍照的那天，他们明明已经死了三十年。'
  },
  {
    id: 'wu-ming-zhi-hai',
    title: '无名之海',
    author: '观澜生',
    category: '玄幻',
    categoryId: 'fantasy',
    status: '连载中',
    words: '41 万字',
    clicks: 42900,
    recommend: 13700,
    collect: 3900,
    coverHue: 250,
    readable: false,
    intro: '海没有名字，正如这片大陆上，没有人记得自己的来处。'
  }
];
