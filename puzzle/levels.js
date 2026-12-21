// 关卡数据：rows 为 6 行 6 列的网格字符串。
// '.' 为空格，相同的字母组成同一辆车；'A' 为目标车（红色），从右侧出口驶出。
// 车辆只能沿自身朝向滑动，不可越过其他车辆；滑动任意格数均计 1 步。
// par 为该关经过 BFS 求出的最少步数。
window.RUSH_PACKS = [
  { id: 'starter', label: '题库一', name: '入门', desc: '熟悉规则，车流还不算太挤。' },
  { id: 'steady', label: '题库二', name: '进阶', desc: '车辆开始互相牵制。' },
  { id: 'challenge', label: '题库三', name: '挑战', desc: '晚高峰，需要多想几步。' }
];

window.RUSH_LEVELS = [
  {
    id: 'l1',
    pack: 'starter',
    name: '放学路上',
    blurb: '校门口堵成一团，先把红色小车送出去。',
    par: 8,
    rows: [
      '.....Y',
      '..LL.Y',
      'AA...Y',
      '...KHH',
      '..VKII',
      '..VJJJ'
    ]
  },
  {
    id: 'l2',
    pack: 'starter',
    name: '校门早高峰',
    blurb: '上课铃快响了，校门口的车却谁也不让谁。',
    par: 8,
    rows: [
      '....GB',
      '.C..GB',
      '.CAAGB',
      '.F....',
      'DFHHEE',
      'D.....'
    ]
  },
  {
    id: 'l3',
    pack: 'starter',
    name: '十字路口',
    blurb: '四个方向都有车，先给红色小车让出一条路。',
    par: 9,
    rows: [
      '..H.DD',
      '.BH.E.',
      '.BAAE.',
      '.B....',
      'GG..C.',
      'FF..C.'
    ]
  },
  {
    id: 'l4',
    pack: 'starter',
    name: '公交进站',
    blurb: '公交车靠边停稳，后面的车才敢往前挪。',
    par: 9,
    rows: [
      '.G....',
      '.G...F',
      '.EAA.F',
      '.ECC.F',
      'BE.DHH',
      'B..D..'
    ]
  },
  {
    id: 'l5',
    pack: 'starter',
    name: '单行道',
    blurb: '只能顺着走，可别把退路也堵上了。',
    par: 10,
    rows: [
      'D...BB',
      'D.....',
      '.AA.EF',
      '.GGGEF',
      '.C..E.',
      '.C.HHH'
    ]
  },
  {
    id: 'l6',
    pack: 'starter',
    name: '红灯等待',
    blurb: '红灯还没跳绿，先想想哪辆车该先动。',
    par: 10,
    rows: [
      'H.FFF.',
      'H....B',
      'HDAA.B',
      '.D...B',
      '.D.GCC',
      'EEEG..'
    ]
  },
  {
    id: 'l7',
    pack: 'starter',
    name: '小巷会车',
    blurb: '巷子不宽，两辆车总得有一辆先让一让。',
    par: 11,
    rows: [
      'F...B.',
      'F.DDB.',
      'AAE...',
      '..E..H',
      '.CCCGH',
      '.II.GH'
    ]
  },
  {
    id: 'l8',
    pack: 'starter',
    name: '停车场出口',
    blurb: '出口就在前面，偏偏被几辆车挡得严严实实。',
    par: 11,
    rows: [
      '.FF.D.',
      '....DI',
      '.AA.DI',
      '.GBBB.',
      '.G.HEE',
      'CC.H..'
    ]
  },
  {
    id: 'l9',
    pack: 'starter',
    name: '雨天慢行',
    blurb: '路面湿滑，看不清楚的时候就多想一步。',
    par: 12,
    rows: [
      '.C...I',
      'HC..GI',
      'HCAAGI',
      '..DDG.',
      '..FEE.',
      '..F.BB'
    ]
  },
  {
    id: 'l10',
    pack: 'starter',
    name: '早市街口',
    blurb: '摊车、货车挤作一团，慢慢把路理顺。',
    par: 12,
    rows: [
      'CC..D.',
      '....D.',
      'AA..D.',
      'HGG.BB',
      'H.EFFF',
      'IIE...'
    ]
  },
  {
    id: 'l11',
    pack: 'steady',
    name: '环岛绕行',
    blurb: '一圈又一圈，出口前的车流开始打结。',
    par: 13,
    rows: [
      'H.C.BB',
      'H.CGGG',
      'HAAFID',
      '.E.FID',
      '.E.KI.',
      '.JJKLL'
    ]
  },
  {
    id: 'l12',
    pack: 'steady',
    name: '桥头汇流',
    blurb: '两股车流在桥头相遇，谁先过都要算好。',
    par: 13,
    rows: [
      'KECCFF',
      'KE..DB',
      'KEAADB',
      'L.JJ.B',
      'L.IHHH',
      '..IGGG'
    ]
  },
  {
    id: 'l13',
    pack: 'steady',
    name: '地铁口前',
    blurb: '下班的人潮还没散，车已经堵在地铁口。',
    par: 14,
    rows: [
      'C..D..',
      'CB.DEE',
      '.BAA.H',
      'GB..IH',
      'GJJ.IF',
      'GKKKIF'
    ]
  },
  {
    id: 'l14',
    pack: 'steady',
    name: '右转专用道',
    blurb: '看似留好的通道，其实还差好几步才能用。',
    par: 15,
    rows: [
      '.EBBB.',
      '.EIDF.',
      'AAIDF.',
      '...D..',
      'CHHJJ.',
      'C.GGKK'
    ]
  },
  {
    id: 'l15',
    pack: 'steady',
    name: '临时封路',
    blurb: '原来的近路走不通了，换条思路绕出去。',
    par: 15,
    rows: [
      '.G.E..',
      'CG.EDF',
      'CGAADF',
      'BBB.DF',
      '..HJJ.',
      '..HIII'
    ]
  },
  {
    id: 'l16',
    pack: 'steady',
    name: '施工绕行',
    blurb: '围挡把路口切成几段，一辆一辆解开来。',
    par: 16,
    rows: [
      '.FJJBG',
      '.F.HBG',
      'AA.HI.',
      '.EEDI.',
      '...D..',
      '.CCC..'
    ]
  },
  {
    id: 'l17',
    pack: 'steady',
    name: '高架匝道',
    blurb: '上桥容易下桥难，每辆车都有它的顺序。',
    par: 17,
    rows: [
      '..IEE.',
      '..I.CG',
      '..AACG',
      'FFDDC.',
      '.H.KK.',
      '.HBBJJ'
    ]
  },
  {
    id: 'l18',
    pack: 'steady',
    name: '晚班公交',
    blurb: '末班车停靠在即，整条街都在等它先动。',
    par: 18,
    rows: [
      'III.G.',
      'JJJ.GK',
      'AAH.GK',
      'F.HBBC',
      'FDDE.C',
      '...E..'
    ]
  },
  {
    id: 'l19',
    pack: 'steady',
    name: '物流园口',
    blurb: '大车小车来回穿插，耐心找出那条通路。',
    par: 18,
    rows: [
      '.JJB..',
      'K..BFE',
      'KGAAFE',
      '.GIIF.',
      '.GD...',
      'CCDHH.'
    ]
  },
  {
    id: 'l20',
    pack: 'steady',
    name: '夜市收摊',
    blurb: '摊子收了一半，街口还留着最后几道关卡。',
    par: 19,
    rows: [
      '.C.GG.',
      '.CHDD.',
      'AAHB.J',
      'FFHB.J',
      'IKKB.J',
      'IEE...'
    ]
  },
  {
    id: 'l21',
    pack: 'challenge',
    name: '老城胡同',
    blurb: '胡同深处车挨着车，一步走错就要倒回去重来。',
    par: 20,
    rows: [
      'HE....',
      'HE...D',
      '.EAAJD',
      'BBKGJD',
      '..KGCC',
      'II.FF.'
    ]
  },
  {
    id: 'l22',
    pack: 'challenge',
    name: '中心广场',
    blurb: '广场四周全被占满，红色小车被困在最里头。',
    par: 21,
    rows: [
      'GHHHCE',
      'G...CE',
      'AAJ.CM',
      'K.JFFM',
      'K.DDBB',
      '.LL.II'
    ]
  },
  {
    id: 'l23',
    pack: 'challenge',
    name: '跨江大桥',
    blurb: '桥面只剩一条缝，得让整排车依次挪开。',
    par: 22,
    rows: [
      'KDJJLL',
      'KD..G.',
      'BDAAGC',
      'BEE.GC',
      'B..HFF',
      'II.H..'
    ]
  },
  {
    id: 'l24',
    pack: 'challenge',
    name: '立交桥下',
    blurb: '上下两层车流交错，理顺它们要花点功夫。',
    par: 23,
    rows: [
      'DDDHHE',
      'KKK..E',
      'AAF..E',
      'G.F.CC',
      'G.IIB.',
      'JJ..B.'
    ]
  },
  {
    id: 'l25',
    pack: 'challenge',
    name: '货运码头',
    blurb: '集装箱卡车横在出口前，先把退路想好。',
    par: 24,
    rows: [
      'KJJ.BL',
      'K...BL',
      '.IAA.L',
      'EI..FF',
      'EGGCDD',
      'E..CHH'
    ]
  },
  {
    id: 'l26',
    pack: 'challenge',
    name: '火车站前',
    blurb: '车站广场水泄不通，红色小车等着发车。',
    par: 25,
    rows: [
      'J..KDD',
      'JE.K.G',
      'JEAAHG',
      'CCI.HL',
      '..IMML',
      'FFBBBL'
    ]
  },
  {
    id: 'l27',
    pack: 'challenge',
    name: '体育场散场',
    blurb: '人潮刚散，车潮又起，出口前一片灯海。',
    par: 26,
    rows: [
      'LDCCEE',
      'LDBBBN',
      '.DAA.N',
      'FKK..N',
      'F.HJII',
      'GGHJMM'
    ]
  },
  {
    id: 'l28',
    pack: 'challenge',
    name: '音乐节出口',
    blurb: '散场的车队排成长龙，急需一条脱身路线。',
    par: 27,
    rows: [
      'MMC..B',
      'IIC.JB',
      '.DAAJB',
      'FD.LEE',
      'FKKL..',
      '.HHGGG'
    ]
  },
  {
    id: 'l29',
    pack: 'challenge',
    name: '跨年倒数',
    blurb: '零点前的最后十分钟，整座城都在堵车。',
    par: 28,
    rows: [
      '.KJJHH',
      'GKBB.I',
      'GKAA.I',
      'CLLF.I',
      'C.MFDD',
      '..MEEE'
    ]
  },
  {
    id: 'l30',
    pack: 'challenge',
    name: '全城大堵车',
    blurb: '每一辆车都卡在别人后面，耐心是唯一的钥匙。',
    par: 29,
    rows: [
      'LLEF.K',
      'D.EF.K',
      'DAAF..',
      'DBIIHH',
      '.BJJC.',
      'GG..C.'
    ]
  },
  {
    id: 'l31',
    pack: 'challenge',
    name: '末班车',
    blurb: '最后一班车即将发车，把整条街的车流全部解开。',
    par: 30,
    rows: [
      'HHH.JJ',
      '..LDEE',
      'AALDG.',
      'FCCCGB',
      'F.KK.B',
      '..II..'
    ]
  }
];
