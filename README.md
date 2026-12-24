# 贴心 · WIG 项目

一个网页互动解谜游戏（WIG）项目。当前已搭建的世界内站点与小游戏：

- **「贴心」官网**（根目录）—— 线上心理诊疗平台宣传官网（起点场景），含登录与个人中心（前端模拟）。
- **秦山小说网**（`/qinshui/`）—— 故事中出现的传统中文小说网站，含小说阅读、论坛与前端模拟登录。
- **河东传媒大学官网**（`/hedong/`）—— 故事中出现的虚构高校官网，含新闻、通知公告、学校概况与院系设置。
- **Rush Hour 小游戏**（`/puzzle/`）—— 独立的滑块解谜页面，31 关分 3 个题库（入门 / 进阶 / 挑战），含选关弹层与已通关标记，最少 8–30 步。
- **镜面光路 · Mirror Path**（`/puzzle2/`）—— 独立的光线反射路径解谜页面：在 6 × 9 网格中点击放置 / 旋转反光镜，避开障碍物，让光束穿过全部检查点并从指定出口射出；4 个关卡（镜子上限即最少通关数量，第 4 关需同一面镜子被光束经过两次）、实时提示、进度与最佳存档。
- **寻宝小径 · Treasure Run**（`/puzzle3/`）—— 回合制寻宝交互小游戏：随机生成 10 × 10 地图，玩家 3 点生命、每回合移动一格，开启铜 / 银 / 金宝箱累积宝物价值，躲避敌人与陷阱，带着超过 1000 价值的宝物抵达出口过关；场上仅有 1 名远距离出生的敌人，每回合 2 个行动点，攻击后原地停留 5 回合；移动与攻击按回合时间线播放动画；含开箱提示、战利品与事件记录、财富进度条、新地图与结算弹层。
- **神庙挑战**（`/temple/`）—— 四个谜题依次进行的合集页面（无玩法说明，玩家自行发现规则）：Rush Hour 固定低 / 中 / 高 3 张 6×6 棋盘 → 解文说字（六行歌词填字，再左滑各行得到藏头「揽余生与君和」；滑行时第一列上方有红色小车提示，通路达成后小车向下驶离再播放藏头强调动画）→ 引光阵固定 3 组 6×9 光路关卡（点击格块放置反光镜）→ 加也笔记（复用寻宝小径引擎，5 条生命，财富显示 `0/1000` 并提示需超过 1000，敌人每回合 50% 概率原地不动）；每通过一个谜题左下角「祝福之光」+1（0/4 → 4/4），前三个部分通关后先展示过渡页「愿祝福之光赐予你所追寻的力量」，左下角祝福之光徽章高亮并显示 `+1`，点击「继续」进入下一部分；全部完成后显示「恭喜你通过了所有挑战！ -- 一周年快乐♪٩(´ω`)و♪」。

## 技术方案（基于 GitHub 能力）

- **纯静态站点**：`index.html` + `assets/`，无构建、无依赖、无后端。
- **托管**：GitHub Pages —— `Settings → Pages → Deploy from a branch → main → / (root)`。
- **自包含资源**：图标为内联 SVG，头像为 CSS + 文字，不依赖任何外部图床/CDN。
- **后续扩展**：互动状态用 `localStorage`；确有跨设备/服务端需求时再评估 GitHub API 等方案。

## 目录结构

```
.
├── index.html                      # 「贴心」官网入口（GitHub Pages 根目录发布）
├── user.html                       # 「贴心」个人中心（登录态守卫）
├── assets/
│   ├── css/styles.css             # 「贴心」样式
│   └── js/
│       ├── main.js                # 交互（菜单、FAQ、滚动揭示）
│       ├── auth.js                # 登录状态 / 登录弹窗 / 页头用户态
│       └── user.js                # 个人中心渲染
├── qinshui/                       # 秦山小说网（独立站点）
│   ├── *.html                     # 10 个页面壳（data-page 驱动）
│   ├── data/                      # 内容数据（site / novels / forum）
│   └── assets/                    # qinshui.css + app.js
├── hedong/                        # 河东传媒大学官网（独立站点）
│   ├── *.html                     # 7 个页面壳（data-page 驱动）
│   ├── data/                      # 内容数据（site / news / notices）
│   └── assets/                    # school.css + app.js
├── puzzle/                        # Rush Hour 滑块解谜小游戏（独立页面）
│   ├── index.html
│   ├── levels.js                  # 关卡数据（3 个题库 / 31 关棋盘布局与最少步数）
│   ├── app.js                     # 规则、拖动 / 键盘交互、选关、进度与最佳成绩存档
│   └── style.css
├── puzzle2/                       # 镜面光路 · 光线反射路径解谜（独立页面）
│   ├── index.html
│   ├── levels.js                  # 关卡数据（4 关 6×9 网格、光源 / 出口 / 检查点 / 障碍物 / 镜子上限）
│   ├── app.js                     # 光路模拟、镜子点击循环、障碍阻挡、提示、进度与最佳存档
│   └── style.css
├── puzzle3/                       # 寻宝小径 · 回合制寻宝交互小游戏（独立页面）
│   ├── index.html
│   ├── data.js                    # 数据配置（网格 / 生命 / 阈值 / 数量区间 / 宝箱价值与候选文本）
│   ├── engine.js                  # 纯逻辑引擎（随机地图、开箱、陷阱、敌人寻路、停留与回合推进）
│   ├── app.js                     # 渲染、逐帧回合动画、点击交互、提示 / Toast / 结算弹层与焦点管理
│   └── style.css
├── temple/                        # 神庙挑战 · 四谜题合集（独立页面）
│   ├── index.html                 # 页面壳（内联 SVG 神庙背景、中央关卡卡片、祝福之光徽章）
│   ├── data.js                    # 歌词 / 固定 Rush 与引光阵关卡 / 5 命寻宝数据副本
│   ├── rush.js                    # 第一关 Rush Hour（拖动 / 键盘 / 重置 / 下一关）
│   ├── words.js                   # 第二关 解文说字（填字 → 左滑藏头）
│   ├── mirror.js                  # 第三关 引光阵（点击反光镜与实时光束）
│   ├── treasure.js                # 第四关 加也笔记（复用 TreasureEngine，5 命）
│   ├── app.js                     # 顺序阶段编排、祝福之光计数、前三部分过渡页与终章
│   ├── 640px-TotK_Light_of_Blessing_Model.png  # 左下角祝福之光徽章图标
│   └── style.css
├── requirements/                  # 需求档案（每个需求一个子目录）
│   ├── README.md                  # 需求索引
│   ├── 001-tiexin-homepage/
│   ├── 002-qinshui-novel/
│   ├── 003-tiexin-login/
│   ├── 004-hedong-media-university/
│   ├── 005-rush-hour-puzzle/
│   ├── 006-rush-hour-level-bank/
│   ├── 007-puzzle2-light-path/
│   ├── 008-puzzle2-obstacles-mirror-reuse/
│   ├── 009-treasure-run-game/
│   ├── 010-treasure-run-motion-rest-enemy/
│   ├── 011-temple-challenge/
│   ├── 012-temple-challenge-adjustments/
│   ├── 013-temple-blessing-light/
│   └── 014-temple-interlude/
├── .nojekyll                      # 关闭 Jekyll，确保静态资源原样发布
└── README.md
```

## 本地预览

```bash
# 在仓库根目录
python3 -m http.server 8000
# 「贴心」：http://localhost:8000/    （登录开发账号 user / 000000，登录后 → 个人中心）
# 秦山小说网：http://localhost:8000/qinshui/
# 河东传媒大学：http://localhost:8000/hedong/
# Rush Hour 小游戏：http://localhost:8000/puzzle/
# 镜面光路：http://localhost:8000/puzzle2/
# 寻宝小径：http://localhost:8000/puzzle3/
# 神庙挑战：http://localhost:8000/temple/
```

## 工程约定

- 每个需求的**内容与要点**记录在 `requirements/<编号-名称>/README.md`，并附模块拆分。
- 需求设计按模块拆分：**展示 / 互动 / 谜题** 为核心，配合状态存档、导航路由、叙事内容、线索笔记、媒体音效等支撑模块。
