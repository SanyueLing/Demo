/*
 * 神庙挑战 · 数据
 *
 * 四个连续谜题：
 * 1. Rush Hour：低 / 中 / 高各固定一张 6×6 棋盘。
 * 2. 解文说字：六行歌词，* 标记初始给出的字；第二阶段部分行可左滑。
 * 3. 引光阵：p1 / p2 / p4 三个 6×9 光路关卡。
 * 4. 加也笔记：沿用寻宝小径数据，玩家生命改为 5。
 *
 * 本页为独立静态页，数据全部内联，不读取其他页面的存档。
 */
(function () {
  'use strict';

  function parseLyric(raw) {
    var chars = [];
    var given = [];
    var markNext = false;
    Array.from(raw).forEach(function (ch) {
      if (ch === '*') {
        markNext = true;
        return;
      }
      chars.push(ch);
      given.push(markNext);
      markNext = false;
    });
    return {
      raw: raw,
      text: chars.join(''),
      chars: chars,
      given: given
    };
  }

  var rawLyrics = [
    '揽一缕仙风拂去*当*年*狂',
    '*深*爱*的人你会如何度余生',
    '*弹*指一挥人生苦短',
    '与你若只如*初*见',
    '只愿能与君*偕*行',
    '在和你灵魂*谋*面之前'
  ];

  var targetTexts = [
    '揽一缕仙风拂去当年狂',
    '余生',
    '生苦短',
    '与你若只如初见',
    '君偕行',
    '和你灵魂谋面之前'
  ];

  var lyricLines = rawLyrics.map(function (raw, i) {
    var line = parseLyric(raw);
    var target = targetTexts[i];
    var maxSlide = line.text.length - target.length;
    if (maxSlide < 0 || line.text.slice(maxSlide) !== target) {
      throw new Error('歌词目标与原文不匹配：第 ' + (i + 1) + ' 行');
    }
    line.slideMax = maxSlide;
    line.slideTarget = target;
    return line;
  });

  var rushLevels = [
    {
      id: 'l1',
      pack: 'starter',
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
      id: 'l11',
      pack: 'steady',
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
      id: 'l21',
      pack: 'challenge',
      par: 20,
      rows: [
        'HE....',
        'HE...D',
        '.EAAJD',
        'BBKGJD',
        '..KGCC',
        'II.FF.'
      ]
    }
  ];

  var lightLevels = [
    {
      id: 'p1',
      width: 6,
      height: 9,
      limit: 3,
      source: { x: 0, y: 0, dir: 'E' },
      exit: { x: 0, y: 8, dir: 'N' },
      checkpoints: [[2, 0], [4, 4], [2, 8]],
      obstacles: []
    },
    {
      id: 'p2',
      width: 6,
      height: 9,
      limit: 4,
      source: { x: 0, y: 0, dir: 'N' },
      exit: { x: 1, y: 8, dir: 'N' },
      checkpoints: [[0, 2], [2, 6], [5, 2], [3, 0]],
      obstacles: [[3, 2], [3, 3], [3, 4]]
    },
    {
      id: 'p4',
      width: 6,
      height: 9,
      limit: 5,
      source: { x: 0, y: 4, dir: 'E' },
      exit: { x: 5, y: 4, dir: 'E' },
      checkpoints: [[2, 2], [3, 1], [4, 3], [4, 5], [3, 6], [2, 5], [4, 4]],
      obstacles: [[3, 2], [3, 3], [3, 5]]
    }
  ];

  window.TEMPLE_DATA = {
    rushLevels: rushLevels,
    words: {
      lines: lyricLines,
      targetTexts: targetTexts,
      acrostic: lyricLines.map(function (line) { return line.slideTarget.charAt(0); }).join('')
    },
    lightLevels: lightLevels,
    treasureHp: 5
  };

  if (window.TREASURE_DATA) {
    var treasureCopy = JSON.parse(JSON.stringify(window.TREASURE_DATA));
    treasureCopy.playerHp = window.TEMPLE_DATA.treasureHp;
    treasureCopy.enemyIdleChance = 0.5;
    window.TEMPLE_TREASURE_DATA = treasureCopy;
  }
})();
