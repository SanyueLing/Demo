/*
 * 镜面光路 · 关卡数据
 *
 * 坐标约定：x 向右、y 向上，(0,0) 为左下角格子。
 * dir 取值：E 向右 / N 向上 / W 向左 / S 向下（y 向上坐标系）。
 *
 * 规则：
 * - 光源位于 source 格的外侧，初始方向 source.dir 射入该格；出口位于 exit 格的外侧，
 *   光束必须从 exit 格沿 exit.dir 射出网格。
 * - 除 checkpoints 与 obstacles 以外，空格可点击循环：空 -> '\'（左上到右下）-> '/'（左下到右上）-> 空。
 * - 光线遇镜子折转 90°；检查点与空格不改变方向；障碍物不可放置镜子、不可作为检查点，光线无法通过。
 * - 同一面镜子可被光束多次经过（每次以不同方向入射即可，镜子只计一面）。
 * - 每关 limit 均为经求解器验证的最小通关镜子数；放满后再点空格只提示已达上限，不改变已有镜子。
 */
window.LIGHT_LEVELS = [
  {
    id: 'p1',
    name: '初光',
    blurb: '从左侧射入的光束先沿底边直行，拐过三道弯后从上方离开。',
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
    name: '回廊',
    blurb: '光束从下方进入，绕过中央的障碍，绕着右侧回廊转一圈，最终从另一列回到上方。',
    width: 6,
    height: 9,
    limit: 4,
    source: { x: 0, y: 0, dir: 'N' },
    exit: { x: 1, y: 8, dir: 'N' },
    checkpoints: [[0, 2], [2, 6], [5, 2], [3, 0]],
    obstacles: [[3, 2], [3, 3], [3, 4]]
  },
  {
    id: 'p3',
    name: '折返',
    blurb: '五次转向、五个检查点，光束在障碍之间来回折返后从左侧射出。',
    width: 6,
    height: 9,
    limit: 5,
    source: { x: 5, y: 0, dir: 'N' },
    exit: { x: 0, y: 7, dir: 'W' },
    checkpoints: [[5, 4], [3, 8], [0, 5], [3, 3], [4, 6]],
    obstacles: [[2, 2], [3, 2], [2, 5], [3, 5]]
  },
  {
    id: 'p4',
    name: '重影',
    blurb: '光束要先绕回原处，其中一面镜子会被穿过两次，再折向出口。',
    width: 6,
    height: 9,
    limit: 5,
    source: { x: 0, y: 4, dir: 'E' },
    exit: { x: 5, y: 4, dir: 'E' },
    checkpoints: [[2, 2], [3, 1], [4, 3], [4, 5], [3, 6], [2, 5], [4, 4]],
    obstacles: [[3, 2], [3, 3], [3, 5]]
  }
];
