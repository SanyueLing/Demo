/* 河东传媒大学 · 站点基础数据。
   维护内容时只需改这个文件（导航、首页焦点图、快速入口、专题、学校概况、院系列表）。 */
window.HD_SITE = {
  name: '河东传媒大学',
  en: 'HEDONG UNIVERSITY OF MEDIA',
  motto: '厚德博学 · 笃行致远',
  founded: 1958,

  nav: [
    { key: 'home', label: '首页', href: 'index.html' },
    { key: 'about', label: '学校概况', href: 'about.html' },
    { key: 'news', label: '新闻中心', href: 'news.html' },
    { key: 'notice', label: '通知公告', href: 'notice.html' },
    { key: 'departments', label: '院系设置', href: 'departments.html' }
  ],

  utility: [
    { label: '学生' },
    { label: '教职工' },
    { label: '校友' },
    { label: 'English' },
    { label: '信息公开' },
    { label: '网上办事' }
  ],

  banners: [
    {
      theme: 'b1', mark: '传', kicker: '河东传媒大学',
      title: '以影像记录时代，以声音传递真实',
      sub: '学校举办 2026「传媒与时代」高峰论坛，百余名学界业界代表齐聚河东，共话智能时代的传播变革。',
      linkLabel: '查看报道', href: 'article.html?id=n1'
    },
    {
      theme: 'b2', mark: '融', kicker: '校地合作',
      title: '携手河东广播电视台，共建融媒人才培养高地',
      sub: '双方将在人才培养、内容创作、技术研发等方面开展深度合作，共同服务区域传媒事业发展。',
      linkLabel: '查看报道', href: 'article.html?id=n2'
    },
    {
      theme: 'b3', mark: '创', kicker: '学子风采',
      title: '在全国大学生广告艺术大赛中斩获多项金奖',
      sub: '来自广告学院、新媒体学院的 12 件作品获奖，创学校参加该项赛事以来的最好成绩。',
      linkLabel: '查看报道', href: 'article.html?id=n3'
    }
  ],

  quick: [
    { label: '本科招生', desc: '简章 · 录取查询', href: 'notice.html?cat=招生', icon: 'cap' },
    { label: '研究生招生', desc: '硕士 · 博士', href: 'notice.html?cat=招生', icon: 'book' },
    { label: '就业创业', desc: '双选会 · 招聘信息', href: 'notice.html?cat=就业', icon: 'briefcase' },
    { label: '教务系统', desc: '选课 · 成绩查询', icon: 'monitor', soon: true },
    { label: '图书馆', desc: '馆藏 · 借阅服务', icon: 'library', soon: true },
    { label: '校园一卡通', desc: '充值 · 挂失', icon: 'card', soon: true },
    { label: '校园邮箱', desc: '师生邮箱登录', icon: 'mail', soon: true },
    { label: '信息公开', desc: '校务公开专栏', icon: 'info', soon: true }
  ],

  stats: [
    { num: '1958', unit: '年', label: '建校年份' },
    { num: '16', unit: '个', label: '二级学院' },
    { num: '48', unit: '个', label: '本科专业' },
    { num: '1.8', unit: '万', label: '全日制在校生' }
  ],

  topics: [
    { title: '学习贯彻党的二十届四中全会精神', desc: '凝心聚力，推动学校事业高质量发展', theme: 't1', href: 'news.html?cat=学校要闻', actionLabel: '进入专题' },
    { title: '建校 68 周年 · 河东映像', desc: '六十八载传声立言，桃李芬芳满天下', theme: 't2', href: 'about.html', actionLabel: '进入专题' },
    { title: '师德师风建设专题', desc: '立德树人，争做新时代「四有」好老师', theme: 't3', soon: true, actionLabel: '进入专题' },
    { title: '平安校园 · 你我共建', desc: '安全知识、应急演练与校园服务指南', theme: 't4', soon: true, actionLabel: '进入专题' }
  ],

  noticeCats: ['教务', '招生', '科研', '学生', '后勤', '就业', '校务'],

  about: {
    intro: [
      '河东传媒大学创建于 1958 年，是一所以传媒为特色、多学科协调发展的公办本科高校。学校坐落于河东省河东市，现有 16 个二级学院、48 个本科专业，全日制在校生 1.8 万余人。',
      '建校六十余年来，学校始终坚持「厚德博学、笃行致远」的校训，扎根地方、面向全国，在新闻传播、广播电视、播音主持、影视艺术等领域形成了鲜明的办学特色，为国家培养了大批优秀的传媒人才。',
      '面向智能传播的新时代，学校持续推进学科交叉融合与产学研协同，建有融媒体实验教学中心、视听内容创作基地等实践平台，努力建设特色鲜明、国内知名的高水平传媒大学。'
    ],
    facts: [
      { k: '创办时间', v: '1958 年' },
      { k: '办学层次', v: '本科 · 硕士' },
      { k: '学校类型', v: '公办 · 传媒类' },
      { k: '校训', v: '厚德博学 笃行致远' }
    ],
    timeline: [
      { year: '1958', text: '河东广播专科学校创建，开启学校传媒教育办学之路。' },
      { year: '1978', text: '恢复招生办学，更名为河东广播电视学校。' },
      { year: '1998', text: '升格为本科院校，定名河东传媒学院。' },
      { year: '2010', text: '经教育部批准，正式更名为河东传媒大学。' },
      { year: '2022', text: '入选河东省高水平大学建设序列，学科建设迈上新台阶。' },
      { year: '2026', text: '迎来建校 68 周年，多项学科专业进入全国同类院校前列。' }
    ]
  },

  departments: [
    { name: '新闻传播学院', desc: '新闻学、传播学与数据新闻，培养有温度、有担当的新闻人。', tags: ['本科', '硕士'] },
    { name: '广播电视学院', desc: '广播电视编导、录音艺术，聚焦视听内容的生产与创新。', tags: ['本科', '硕士'] },
    { name: '播音主持艺术学院', desc: '播音与主持艺术，用声音传递信息与情感。', tags: ['本科', '硕士'] },
    { name: '影视艺术学院', desc: '表演、导演、摄影，用镜头讲述中国故事。', tags: ['本科', '硕士'] },
    { name: '动画与数字艺术学院', desc: '动画、数字媒体艺术，连接想象与技术。', tags: ['本科'] },
    { name: '广告学院', desc: '广告学、视觉传达设计，让好创意被更多人看见。', tags: ['本科', '硕士'] },
    { name: '新媒体学院', desc: '网络与新媒体、数字出版，面向智能传播前沿。', tags: ['本科', '硕士'] },
    { name: '文化管理学院', desc: '文化产业管理、公共事业管理，服务文化繁荣发展。', tags: ['本科'] },
    { name: '人文学院', desc: '汉语言文学、历史学，夯实传媒学子的人文底色。', tags: ['本科'] },
    { name: '外国语学院', desc: '英语、日语与国际传播，拓展跨文化交流视野。', tags: ['本科'] },
    { name: '马克思主义学院', desc: '承担全校思想政治理论课教学与研究工作。', tags: ['硕士'] },
    { name: '音乐学院', desc: '音乐表演、音乐学，让艺术滋养校园生活。', tags: ['本科'] },
    { name: '美术学院', desc: '绘画、雕塑、书法学，传承与创新视觉艺术。', tags: ['本科'] },
    { name: '体育教学部', desc: '公共体育教学与运动训练，促进学生身心健康。', tags: ['教学'] },
    { name: '继续教育学院', desc: '成人学历教育与行业培训，服务终身学习。', tags: ['培训'] },
    { name: '国际教育学院', desc: '留学生教育与中外合作办学，推动教育对外开放。', tags: ['国际'] }
  ],

  contact: {
    address: '河东省河东市云杉区学府大道 66 号',
    zip: '030000',
    phone: '0351-8600 6688',
    email: 'office@hedong.edu.cn'
  }
};
