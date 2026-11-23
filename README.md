# 贴心 · WIG 项目

一个网页互动解谜游戏（WIG）项目。当前阶段：搭建游戏中的「贴心」线上心理诊疗平台宣传官网（起点场景）。

## 技术方案（基于 GitHub 能力）

- **纯静态站点**：`index.html` + `assets/`，无构建、无依赖、无后端。
- **托管**：GitHub Pages —— `Settings → Pages → Deploy from a branch → main → / (root)`。
- **自包含资源**：图标为内联 SVG，头像为 CSS + 文字，不依赖任何外部图床/CDN。
- **后续扩展**：互动状态用 `localStorage`；确有跨设备/服务端需求时再评估 GitHub API 等方案。

## 目录结构

```
.
├── index.html                      # 站点入口（GitHub Pages 根目录发布）
├── assets/
│   ├── css/styles.css             # 全站样式
│   └── js/main.js                 # 交互脚本（菜单、FAQ、滚动揭示）
├── requirements/                  # 需求档案（每个需求一个子目录）
│   ├── README.md                  # 需求索引
│   └── 001-tiexin-homepage/
│       └── README.md              # 需求内容 + 要点 + 模块拆分
├── .nojekyll                      # 关闭 Jekyll，确保静态资源原样发布
└── README.md
```

## 本地预览

```bash
# 任选其一
python3 -m http.server 8000
# 然后打开 http://localhost:8000
```

## 工程约定

- 每个需求的**内容与要点**记录在 `requirements/<编号-名称>/README.md`，并附模块拆分。
- 需求设计按模块拆分：**展示 / 互动 / 谜题** 为核心，配合状态存档、导航路由、叙事内容、线索笔记、媒体音效等支撑模块。
