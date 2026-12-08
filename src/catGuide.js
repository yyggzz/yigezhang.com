/**
 * Hand-Painted Paper-Cut Cat Guide (纸片小猫导游)
 * Pose asset map + natural-language Chinese/English intent router.
 */

export const CAT_POSE_ASSETS = {
  nap: './assets/paper/cat-nap.webp',
  walk: './assets/paper/cat-walk.webp',
  typing: './assets/paper/cat-typing.webp',
  guitar: './assets/paper/cat-guitar.webp',
  painting: './assets/paper/cat-painting.webp',
  watering: './assets/paper/cat-watering.webp',
};

export function renderPaperCatMarkup(pose = 'nap') {
  const src = CAT_POSE_ASSETS[pose] || CAT_POSE_ASSETS.walk;
  return `
    <span class="cat-paper-shadow" aria-hidden="true"></span>
    <span class="cat-paper-body">
      <img src="${src}" alt="Paper Cat Guide" class="cat-paper-img" draggable="false" />
      <span class="cat-zzz-wrap" aria-hidden="true">
        <span class="cat-zzz z1">z</span>
        <span class="cat-zzz z2">Z</span>
      </span>
      <span class="cat-fx-layer" aria-hidden="true"></span>
    </span>
  `;
}

/**
 * Understands visitor's natural Chinese or English request and guides the paper cat
 * to walk to the matching pop-up standee and perform its custom action!
 */
export function interpretVisitorIntent(rawInput) {
  const q = (rawInput || '').trim();
  const ql = q.toLowerCase();

  // Replay pop-up unfold animation
  if (/重放|合上|再展开|翻开|立体书|replay|fold|unfold|pop-up|popup/.test(ql)) {
    return {
      type: 'replay',
      replyZh: '好呀！把立体书合上再重新展开一次给你看～ 📖',
      replyEn: 'Closing and unfolding the pop-up book again just for you! 📖',
    };
  }

  // Sleep / Nap command
  if (/睡|休息|打盹|回地毯|晚安|sleep|nap|rest/.test(ql)) {
    return {
      type: 'sleep',
      replyZh: '好哒～ 我回书页中央的编织地毯蜷起来打个盹，随时点我叫醒哦！💤',
      replyEn: 'Trotting back to the woven rug for a cozy paper nap. Tap me anytime! 💤',
    };
  }

  // Lighting / Atmosphere commands
  if (/星空|夜晚|黑夜|晚上|开灯|夜灯|萤火虫|night|star|dark|lamp/.test(ql)) {
    return {
      type: 'lighting',
      timeOfDay: 'night',
      replyZh: '书桌暖灯已打开！夜晚的立体书页飘起萤火虫咯 ✨',
      replyEn: 'Reading lamp is on! Paper fireflies are drifting across the pages ✨',
    };
  }
  if (/日落|夕阳|黄昏|傍晚|橘子|午后|sunset|evening|golden/.test(ql)) {
    return {
      type: 'lighting',
      timeOfDay: 'sunset',
      replyZh: '午后橘色斜阳照到纸页上啦，影子拉得好长好温柔 🌇',
      replyEn: 'Golden afternoon light is spilling across the cotton pages 🌇',
    };
  }
  if (/白天|清晨|早晨|阳光|亮一点|day|morning|sun/.test(ql)) {
    return {
      type: 'lighting',
      timeOfDay: 'day',
      replyZh: '清晨的阳光洒回亚麻桌布啦！☀️',
      replyEn: 'Bright morning daylight is back on the linen table! ☀️',
    };
  }

  // Music / Guitar / Ukulele / String Studio
  if (/吉他|尤克里里|音乐|弹|和弦|弦律|唱歌|guitar|ukulele|music|strum|chord|string/.test(ql)) {
    return {
      type: 'zone',
      zoneId: 'music',
      walkLineZh: '我这就走到吉他架前，抱起小吉他给你弹一首！🎸',
      walkLineEn: "Trotting over to the guitar corner—I'll strum a chord for you! 🎸",
    };
  }

  // Art / Watercolor / Gallery / Painting
  if (/画|插画|水彩|画架|画笔|艺术|美|作品展|art|paint|gallery|watercolor|draw|easel|illustration/.test(ql)) {
    return {
      type: 'zone',
      zoneId: 'easel',
      walkLineZh: '走咯～ 我去画架前拿起水彩画笔，带你逛艺格的插画展！🎨',
      walkLineEn: "Heading to the easel! I'll grab my watercolor brush and show you the gallery! 🎨",
    };
  }

  // Roses / Balcony / Garden / Watering
  if (/玫瑰|花|阳台|园艺|浇水|植物|花园|rose|flower|balcony|garden|water|plant/.test(ql)) {
    return {
      type: 'zone',
      zoneId: 'balcony',
      walkLineZh: '我拎着小绿水壶去玫瑰拱窗那边浇花啦，看新玫瑰绽放！🌹',
      walkLineEn: "Grabbing my little watering can for the rose balcony—let's bloom a rose! 🌹",
    };
  }

  // Mini-game / Arcade
  if (/游戏|街机|玩|无聊|挑战|开心|game|arcade|play|fun/.test(ql)) {
    return {
      type: 'zone',
      zoneId: 'arcade',
      walkLineZh: '冲向桌面小街机！一起玩一局玫瑰与萤火虫大作战吧！🕹️',
      walkLineEn: "Racing to the mini arcade cabinet! Let's play a round! 🕹️",
    };
  }

  // Projects / Code / Vibe Coding / GitHub
  if (/项目|作品|代码|开发|编程|github|vibe|project|code|app|build|portfolio/.test(ql)) {
    return {
      type: 'zone',
      zoneId: 'desk',
      deskTab: 'projects',
      walkLineZh: '我这就跑到书桌前敲电脑，把艺格的作品集翻给你看！💻',
      walkLineEn: "Trotting to the desk to click open Yige's laptop and show her projects! 💻",
    };
  }

  // Resume / Experience / Research / Contact
  if (/简历|履历|工作|科研|经历|联系|邮箱|招聘|hire|resume|cv|experience|research|contact|email|linkedin/.test(ql)) {
    return {
      type: 'zone',
      zoneId: 'desk',
      deskTab: 'resume',
      walkLineZh: '我去书桌敲开电脑，帮你调出艺格的履历和联系方式！📄',
      walkLineEn: "Walking to the desk to tap open Yige's resume and contact notes! 📄",
    };
  }

  // About / Who is Yige
  if (/谁|关于|介绍|艺格|你好|hello|hi|about|who|yige|intro/.test(ql)) {
    return {
      type: 'zone',
      zoneId: 'desk',
      deskTab: 'about',
      walkLineZh: '欢迎翻开这本立体书！跟我走到书桌前认识艺格吧～ 💻',
      walkLineEn: "Welcome to the pop-up book! Follow me to the desk to meet Yige! 💻",
    };
  }

  // Cat / Pet / Album
  if (/猫|撸|摸|相册|照片|可爱|主子|cat|pet|kitty|album|photo|cute/.test(ql)) {
    return {
      type: 'zone',
      zoneId: 'cat',
      walkLineZh: '喵呜～ 想撸我吗？回地毯上翻开我的专属相册给你看！🐱',
      walkLineEn: 'Meow~ Time for pets! Opening my scrapbook photo album on the rug! 🐱',
    };
  }

  return {
    type: 'chat',
    replyZh: '喵呜～ 你可以点书页上立起来的书桌、画架、吉他、玫瑰窗或小街机，我会走过去敲电脑、拿画笔、弹吉他给你看哦！🐾',
    replyEn: 'Meow~ Click any pop-up piece on the pages—the desk, easel, guitar, rose balcony, or arcade—and watch me trot over and act it out! 🐾',
  };
}
