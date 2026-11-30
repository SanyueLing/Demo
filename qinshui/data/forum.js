/* 秦水小说网 · 论坛数据。
   增改板块：改 boards；增改帖子：改 threads；增改回复：改对应帖 posts。
   essence:true 的帖子需登录才能查看。 */
window.QS_DATA = window.QS_DATA || {};

window.QS_DATA.boards = [
  { id: 'general', name: '综合灌水', desc: '天南海北，随便聊聊', today: 128, topics: 2048 },
  { id: 'books', name: '读书交流', desc: '聊聊你看过的好书', today: 56, topics: 920 },
  { id: 'mystery', name: '悬疑推理', desc: '诡计、线索与解谜爱好者聚集地', today: 41, topics: 613 },
  { id: 'help', name: '求助专区', desc: '有问题？这里有人帮你', today: 12, topics: 314 },
  { id: 'station', name: '站务公告', desc: '站点公告与社区规则', today: 3, topics: 88 }
];

window.QS_DATA.threads = [
  {
    id: 't1',
    boardId: 'general',
    title: '深夜失眠，大家都是怎么熬过来的？',
    author: '夜航船',
    time: '2026-11-28 23:14',
    pinned: false,
    essence: false,
    views: 1240,
    posts: [
      { author: '夜航船', time: '2026-11-28 23:14', content: '最近总是两三点还睡不着，白天又困得不行。有没有什么不太伤身体的办法？' },
      { author: '青柚', time: '2026-11-28 23:22', content: '试试把手机放远一点，我最近在听雨声的白噪音，还挺有用的。' },
      { author: '冷杉', time: '2026-11-28 23:40', content: '别在床上刷手机，床只用来睡觉。这个是真的有用，坚持一周会好很多。' }
    ]
  },
  {
    id: 't2',
    boardId: 'books',
    title: '最近在读《雾港来信》，有点上头',
    author: '青柚',
    time: '2026-11-27 20:05',
    pinned: false,
    essence: false,
    views: 860,
    posts: [
      { author: '青柚', time: '2026-11-27 20:05', content: '开篇那封无名信就很抓人，雾港的描写太有画面感了。有没有人一起追的？' },
      { author: '夜航船', time: '2026-11-27 20:31', content: '刚看完第二章，灯塔守夜人那段我起了一身鸡皮疙瘩。' }
    ]
  },
  {
    id: 't3',
    boardId: 'mystery',
    title: '【精华】整理了一份悬疑小说的「叙述性诡计」书单',
    author: '墨迟',
    time: '2026-11-26 19:48',
    pinned: false,
    essence: true,
    views: 3320,
    posts: [
      { author: '墨迟', time: '2026-11-26 19:48', content: '入坑悬疑这些年，最上头的还是叙述性诡计。这里按「身份误导 / 视角错位 / 时间折叠」三类，各挑了几本，附上不剧透的入坑提示。' },
      { author: '江雪', time: '2026-11-26 20:12', content: '身份误导那一类真的封神，看完回头重读全是伏笔。' }
    ]
  },
  {
    id: 't4',
    boardId: 'help',
    title: '新人求助：怎么找回以前的阅读记录？',
    author: '小满',
    time: '2026-11-26 15:03',
    pinned: false,
    essence: false,
    views: 412,
    posts: [
      { author: '小满', time: '2026-11-26 15:03', content: '换了设备以后阅读记录全没了……有办法同步吗？' },
      { author: '管理员', time: '2026-11-26 15:20', content: '登录后阅读进度会记在账号里。可以到「个人中心」查看已解锁章节与阅读记录。' }
    ]
  },
  {
    id: 't5',
    boardId: 'station',
    title: '【公告】社区发言规范（试行）',
    author: '管理员',
    time: '2026-11-20 10:00',
    pinned: true,
    essence: false,
    views: 2100,
    posts: [
      { author: '管理员', time: '2026-11-20 10:00', content: '为维护良好的交流氛围，请勿发布人身攻击、剧透未标注、广告引流等内容。精华帖将定期评选，感谢大家的支持。' }
    ]
  },
  {
    id: 't6',
    boardId: 'general',
    title: '【精华】秦水老用户才知道的几个隐藏彩蛋',
    author: '老K',
    time: '2026-11-24 22:17',
    pinned: false,
    essence: true,
    views: 2980,
    posts: [
      { author: '老K', time: '2026-11-24 22:17', content: '秦水改版这么多次，有些角落里的小东西一直没删。比如老版首页的深夜模式、某些书的隐藏章节，还有论坛里那个永远置顶却打不开的旧帖。' },
      { author: '青柚', time: '2026-11-24 22:35', content: '隐藏章节是真的，我好像在《雾港来信》里碰到过。' }
    ]
  },
  {
    id: 't7',
    boardId: 'books',
    title: '大家有没有那种「看完久久缓不过来」的书？',
    author: '江雪',
    time: '2026-11-23 21:09',
    pinned: false,
    essence: false,
    views: 1560,
    posts: [
      { author: '江雪', time: '2026-11-23 21:09', content: '求推荐那种结局后劲很大的书，最好是短一点的。' },
      { author: '冷杉', time: '2026-11-23 21:44', content: '《第七个夏天》，篇幅不长，但最后那句台词会一直跟着你。' }
    ]
  }
];
