/**
 * ============================================================================
 * 个人内容配置文件 (Site Configuration)
 * ============================================================================
 * 以后想换成你自己的真实猫咪照片、手绘插画、个人简历或联系邮箱，
 * 只需要修改这一个文件（或把照片放进 assets/ 文件夹并改下面的路径）即可！
 */

export const SITE_CONFIG = {
  owner: {
    nameZh: '艺格 · Yige Zhang',
    nameEn: 'Yige Zhang',
    domain: 'yigezhang.com',
    roleZh: '软件工程师 · 6年科研背景 · 猫妈 · 玫瑰园丁 · 画画与美食爱好者',
    roleEn: 'Software Engineer · 6+ Yrs Research · Cat Mum · Rose Gardener · Painter & Home Cook',
    githubUrl: 'https://github.com/yyggzz',
    githubHandle: '@yyggzz',
    email: 'hello@yigezhang.com', // 可配合 Cloudflare Email Routing 免费转发到你的常用邮箱
    linkedinUrl: 'https://www.linkedin.com/', // 可替换成你的真实 LinkedIn 链接
  },

  about: {
    greetingZh: '欢迎走进我的阳光画室！',
    greetingEn: 'Welcome to my sunlit studio!',
    paragraphsZh: [
      '你好，我是 Yige！平时是一名软件开发工程师，此前积累了 6 年以上的科研经历，擅长数值模拟、数据分析与系统化解决复杂问题，熟悉 Python、Java、C++、TypeScript 与 R。',
      '工作之外，我是幸福的猫妈、热爱种玫瑰的阳台园丁、喜欢水彩插画与下厨的创作者，最近也在一边学吉他和尤克里里，一边用 AI / Vibe Coding 把脑海里好玩的小产品做成现实。',
      '这个小小的互动房间，就是我存放作品、插画、猫咪日常与奇思妙想的秘密基地。欢迎到处走走看看！',
    ],
    paragraphsEn: [
      "Hi, I'm Yige! I'm a Software Development Engineer with 6+ years of research experience in numerical simulation, data analysis, and problem solving across Python, Java, C++, TypeScript, and R.",
      "Outside of code, I'm a cat mum, a rose gardener, a watercolor painter, a home cook, and recently a guitar & ukulele learner exploring creative vibe coding.",
      'This interactive studio is my digital home for projects, artwork, cozy experiments, and everyday joys. Feel free to walk around and explore every corner!',
    ],
    tagsZh: ['软件工程', '数值模拟与数据', 'AI / Vibe Coding', '水彩插画', '玫瑰园艺', '猫咪日常', '吉他 & 尤克里里'],
    tagsEn: ['Software Engineering', 'Simulation & Data', 'AI & Vibe Coding', 'Watercolor', 'Rose Gardening', 'Cat Mum', 'Guitar & Ukulele'],
  },

  projects: [
    {
      id: 'string-studio',
      featured: true,
      titleZh: '弦律工坊 · String Studio',
      titleEn: 'String Studio (弦律工坊)',
      badgeZh: '最新上线 · Vibe Coding',
      badgeEn: 'Featured · Live App',
      descZh: '面向零基础的吉他与尤克里里互动学习工作室：实时物理合成拨弦与滑弦音效、扫弦节拍训练、和弦进行伴奏、听音闯关、实时调音器与 AI 私人教练。',
      descEn: 'Interactive Guitar & Ukulele learning studio featuring Karplus-Strong plucked & slide audio synthesis, strumming drills, backing looper, ear games, live tuner, and an AI Practice Coach.',
      tech: ['Web Audio API', 'SVG', 'AI Coach', 'Cloudflare Pages'],
      liveUrl: 'https://stringstudio.app',
      repoUrl: 'https://github.com/yyggzz/string-studio',
    },
    {
      id: 'library-app',
      featured: false,
      titleZh: 'Full-Stack Library App',
      titleEn: 'Full-Stack Library App',
      badgeZh: '全栈工程',
      badgeEn: 'Full-Stack',
      descZh: '基于 TypeScript 构建的全栈图书管理系统，涵盖检索、借阅管理与响应式前端交互。',
      descEn: 'Full-stack TypeScript library application with catalog search, borrowing workflows, and clean UI.',
      tech: ['TypeScript', 'Full-Stack', 'Web'],
      liveUrl: '',
      repoUrl: 'https://github.com/yyggzz/full_stack_library_app',
    },
    {
      id: 'matrix-cpp',
      featured: false,
      titleZh: 'Generic Template Matrix (C++)',
      titleEn: 'Generic Template Matrix (C++)',
      badgeZh: '数值计算',
      badgeEn: 'C++ / Math',
      descZh: '面向数值模拟场景的 C++ 泛型二维矩阵模板库，注重高性能计算与类型安全设计。',
      descEn: 'A C++ generic template class library for high-performance 2D matrix operations.',
      tech: ['C++', 'Templates', 'Numerical Computing'],
      liveUrl: '',
      repoUrl: 'https://github.com/yyggzz/Generic-Template-Matrix',
    },
  ],

  resume: [
    {
      period: 'Present',
      titleZh: '软件开发工程师 (Software Development Engineer)',
      titleEn: 'Software Development Engineer',
      detailZh: '负责全栈/后端工程开发、数据管线与高质量系统设计，同时持续探索 AI 辅助工程与创意交互产品。',
      detailEn: 'Building reliable software systems, data workflows, and exploring AI-assisted interactive web products.',
    },
    {
      period: '6+ Years',
      titleZh: '科研与数值模拟 / 数据分析经验',
      titleEn: 'Research, Numerical Simulation & Data Analysis',
      detailZh: '深耕科学计算、统计建模（R / Python / C++）、技术写作与复杂工程问题拆解。',
      detailEn: '6+ years conducting numerical simulation, statistical modeling (R/Python/C++), and technical writing.',
    },
    {
      period: 'Side Crafts',
      titleZh: '独立创造者 · 吉他工坊 & 互动个人世界',
      titleEn: 'Indie Builder · String Studio & Creative Web',
      detailZh: '独立上线 stringstudio.app 等互动产品，把工程技术、音乐、插画与园艺灵感融为一体。',
      detailEn: 'Launched stringstudio.app and interactive creative web experiences blending engineering with art and music.',
    },
  ],

  // 以后把真实插画放进 assets/，替换这里的 image 路径即可！
  illustrations: [
    {
      id: 'art-roses',
      image: './assets/gallery-roses.jpg',
      titleZh: '午后玫瑰阳台茶歇',
      titleEn: 'Afternoon Tea on the Rose Balcony',
      mediumZh: '水彩与不透明水彩风格 · 示例作品（可替换为你的真实画作）',
      mediumEn: 'Watercolor & Gouache · Starter Art (Replace with your own paintings)',
      storyZh: '阳光穿过攀援玫瑰落进画本里，一杯刚泡好的红茶和未干的颜料，是最理想的周末午后。',
      storyEn: 'Golden light spilling across climbing roses, hot tea, and an open sketchbook on a quiet afternoon.',
    },
    {
      id: 'art-cat',
      image: './assets/gallery-cat.jpg',
      titleZh: '窗台上的呼噜声与尤克里里',
      titleEn: 'Windowpane Purrs & Ukulele',
      mediumZh: '治愈插画风格 · 示例作品（可替换为你的真实画作）',
      mediumEn: 'Storybook Watercolor · Starter Art',
      storyZh: '画笔还没收好，小橘猫就已经占领了窗台最暖和的那块阳光。',
      storyEn: 'Before the paintbrushes were even put away, the cat claimed the warmest sunbeam on the sill.',
    },
    {
      id: 'art-kitchen',
      image: './assets/gallery-kitchen.jpg',
      titleZh: '烟火气满满的暖心厨房',
      titleEn: 'Warm Sunlit Kitchen Table',
      mediumZh: '美食插画风格 · 示例作品（可替换为你的真实画作）',
      mediumEn: 'Cozy Food Illustration · Starter Art',
      storyZh: '刚出炉的牛角包、热气腾腾的汤面，再加上从阳台剪下的一小瓶新鲜玫瑰。',
      storyEn: 'Freshly baked pastries, steaming homemade soup, and freshly cut balcony roses.',
    },
  ],

  // 以后把你的真实猫咪照片放进 assets/ 并填在这里！
  catProfile: {
    nameZh: '阳光小橘 (可改成你家猫咪的名字)',
    nameEn: 'Sunny Tabby (Rename to your cat!)',
    bioZh: '画室首席监工，日常工作是在圆地毯中央晒太阳、听吉他走音、以及在写代码时精准踩中键盘。',
    bioEn: 'Chief Studio Supervisor. Daily duties include sunbathing on the woven rug, judging chord switches, and stepping on keyboards.',
    photos: [
      {
        image: './assets/gallery-cat.jpg',
        captionZh: '窗台午睡时刻（后续可直接替换成你家主子的真实萌照！）',
        captionEn: 'Sunbeam nap time (swap in your real cat photos anytime!)',
      },
      {
        image: './assets/gallery-roses.jpg',
        captionZh: '最爱盯着阳台玫瑰和路过的小鸟发呆',
        captionEn: 'Favorite balcony view for bird-watching',
      },
    ],
    moodLinesZh: [
      '呼噜呼噜… 摸得不错，赏你今天代码零 Bug！',
      '喵呜～ 刚刚那段尤克里里弹得挺催眠，我再睡 5 分钟。',
      '咕噜咕噜… 再多摸两下，我就告诉你玫瑰阳台的小秘密！',
      '咪～ 欢迎来到艺格的画室，记得去玩旁边的复古街机哦！',
    ],
    moodLinesEn: [
      'Purrrr… Nice pets! I bless your code with zero bugs today.',
      'Meow~ That ukulele strum was so cozy, five more minutes of nap…',
      'Purrr… Give me two more pets and I will show you the rose balcony!',
      'Mrrrow~ Welcome to Yige’s studio! Try the retro arcade on the right!',
    ],
  },

  roseDiary: {
    notesZh: [
      '清晨给阳台玫瑰浇水时，发现最角落那株粉色月季又冒出了 3 个饱满的花苞。',
      '种玫瑰和写代码其实很像：耐心修剪、给足阳光、按时浇水，时间到了就会开出惊喜。',
      '点击下方「浇水催开玫瑰」按钮，可以在右侧阳台上种出更多盛开的玫瑰哦！',
    ],
    notesEn: [
      'Morning watering revealed three fresh pink buds unfurling in the corner of the balcony.',
      'Growing roses is a lot like engineering: patient pruning, steady sunlight, and trusting the bloom.',
      'Click "Water & Bloom Roses" below to grow new animated roses right on the studio balcony!',
    ],
  },

  // 房间场景图路径
  sceneImage: './assets/studio-scene.jpg',
};
