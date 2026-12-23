/*
 * 寻宝小径 · 数据配置
 *
 * 宝箱档位、宝物候选集与随机价值范围；地图生成器的数量规则也集中在这里。
 * 同一档位的宝物文本可重复出现，价值在各自范围内随机取整数。
 * 敌人固定 1 名，初始位置与玩家的曼哈顿距离至少为 enemyStartMinDistance；
 * 敌人攻击后原地停留 enemyAttackRestTurns 个回合，期间不移动也不攻击。
 */
window.TREASURE_DATA = {
  gridSize: 10,
  playerHp: 3,
  winThreshold: 1000,

  enemyCountMin: 1,
  enemyCountMax: 1,
  enemyStartMinDistance: 10,
  enemyAttackRestTurns: 5,
  trapCountMin: 4,
  trapCountMax: 7,

  chestTiers: {
    gold: {
      label: '金宝箱',
      countMin: 1,
      countMax: 2,
      valueMin: 20,
      valueMax: 1000,
      items: [
        '配音专用麦克风',
        '海景房房卡',
        '大厂录取offer',
        '七位数的存折',
        '太灵电动车',
        '主机'
      ]
    },
    silver: {
      label: '银宝箱',
      countMin: 2,
      countMax: 5,
      valueMin: 20,
      valueMax: 200,
      items: [
        '四级考试通过证明',
        '六级考试通过证明',
        '猎人窟钥匙',
        '吾爱·团子',
        '学士学位证书',
        '硕士学位证书'
      ]
    },
    bronze: {
      label: '铜宝箱',
      countMin: 2,
      countMax: 5,
      valueMin: 10,
      valueMax: 100,
      items: [
        '按摩宝典',
        '艾草锤',
        '等一个人咖啡',
        '烛光超市购物袋',
        '千子桐KTV会员卡',
        '卤肉饭',
        '信号枪',
        '星琼*100',
        '猫太钱包'
      ]
    }
  }
};
