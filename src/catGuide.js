/**
 * Interactive Cat Guide (小猫导游) SVG states & natural-language intent interpreter.
 * States: 'sleeping' -> 'waking' -> 'standing' / 'walking'
 */

export function renderCatGuideSVG(pose = 'sleeping') {
  if (pose === 'sleeping') {
    return `
      <svg viewBox="0 0 96 76" class="cat-svg is-sleeping-svg" aria-hidden="true">
        <ellipse cx="48" cy="64" rx="34" ry="8" fill="rgba(45, 28, 16, 0.24)" />
        <!-- Curled plump tabby body -->
        <ellipse cx="50" cy="49" rx="28" ry="17" fill="#eca052" />
        <!-- Tabby stripes on back -->
        <path d="M40 34 Q44 41 40 46" stroke="#c76e28" stroke-width="3" stroke-linecap="round" fill="none" />
        <path d="M51 33 Q55 40 51 46" stroke="#c76e28" stroke-width="3" stroke-linecap="round" fill="none" />
        <path d="M62 35 Q65 41 61 46" stroke="#c76e28" stroke-width="3" stroke-linecap="round" fill="none" />
        <!-- Cream belly patch -->
        <ellipse cx="44" cy="56" rx="14" ry="7" fill="#fff3e0" />
        <!-- Curled tail tucked around front -->
        <path d="M74 52 C84 58 70 67 54 63" stroke="#e48f3d" stroke-width="8" stroke-linecap="round" fill="none" />
        <path d="M72 58 L67 62 M63 62 L59 64" stroke="#c76e28" stroke-width="2.5" stroke-linecap="round" />
        <!-- Sleeping Head resting on paws -->
        <circle cx="31" cy="48" r="14" fill="#f2a65a" />
        <ellipse cx="31" cy="53" rx="9" ry="6" fill="#fff4e3" />
        <!-- Ears -->
        <path d="M20 39 L22 27 L31 35 Z" fill="#eca052" />
        <path d="M22.5 36 L23.5 30 L28.5 34.5 Z" fill="#f7b7b7" />
        <path d="M35 35 L43 28 L43 40 Z" fill="#eca052" />
        <path d="M37 35 L41.5 31 L41.5 37.5 Z" fill="#f7b7b7" />
        <!-- Closed sleepy eyes (u u) -->
        <path d="M23.5 48 Q26.5 51 29.5 48" stroke="#3c2618" stroke-width="1.8" stroke-linecap="round" fill="none" />
        <path d="M33 48 Q36 51 39 48" stroke="#3c2618" stroke-width="1.8" stroke-linecap="round" fill="none" />
        <!-- Tiny pink nose -->
        <circle cx="31.2" cy="52" r="1.7" fill="#e57c88" />
        <!-- Floating Zzz -->
        <text x="20" y="21" class="cat-zzz z1">z</text>
        <text x="11" y="13" class="cat-zzz z2">Z</text>
      </svg>
    `;
  }

  if (pose === 'waking') {
    return `
      <svg viewBox="0 0 96 86" class="cat-svg is-waking-svg" aria-hidden="true">
        <ellipse cx="48" cy="76" rx="30" ry="7" fill="rgba(45, 28, 16, 0.24)" />
        <!-- Perked tail -->
        <path d="M68 54 C82 44 82 24 73 20" stroke="#e48f3d" stroke-width="7.5" stroke-linecap="round" fill="none" />
        <!-- Stretching upright body -->
        <ellipse cx="48" cy="56" rx="22" ry="15" fill="#eca052" />
        <ellipse cx="43" cy="61" rx="12" ry="8" fill="#fff4e3" />
        <!-- Front paws standing up -->
        <rect x="31" y="61" width="7" height="14" rx="3.5" fill="#fff4e3" />
        <rect x="42" y="62" width="7" height="13" rx="3.5" fill="#fff4e3" />
        <rect x="57" y="61" width="7" height="14" rx="3.5" fill="#eca052" />
        <!-- Head lifted -->
        <circle cx="38" cy="36" r="15" fill="#f2a65a" />
        <ellipse cx="38" cy="41" rx="9.5" ry="6.5" fill="#fff4e3" />
        <!-- Perked Ears -->
        <path d="M25 29 L24 14 L35 23 Z" fill="#eca052" />
        <path d="M26.5 26 L26 18 L32.5 23.5 Z" fill="#f7b7b7" />
        <path d="M41 23 L51 14 L51 29 Z" fill="#eca052" />
        <path d="M43.5 23.5 L49 18 L49 26 Z" fill="#f7b7b7" />
        <!-- Big sparkling newly-opened eyes! -->
        <circle cx="32.5" cy="35.5" r="3.4" fill="#2d2017" />
        <circle cx="43.5" cy="35.5" r="3.4" fill="#2d2017" />
        <circle cx="31.5" cy="34.2" r="1.2" fill="#ffffff" />
        <circle cx="42.5" cy="34.2" r="1.2" fill="#ffffff" />
        <!-- Happy open meow mouth -->
        <circle cx="38" cy="39.5" r="1.7" fill="#e57c88" />
        <path d="M35.5 42.5 Q38 45.5 40.5 42.5" stroke="#6b3b2a" stroke-width="1.5" stroke-linecap="round" fill="none" />
        <!-- Wake-up sparkles -->
        <text x="58" y="18" font-size="14">✨</text>
      </svg>
    `;
  }

  // 'standing' or 'walking' (facing right by default; CSS scaleX(-1) flips left!)
  return `
    <svg viewBox="0 0 96 86" class="cat-svg is-active-svg" aria-hidden="true">
      <ellipse cx="48" cy="77" rx="28" ry="6.5" fill="rgba(45, 28, 16, 0.25)" />
      <!-- Swishing upright tabby tail on left (back) -->
      <path class="cat-tail" d="M26 52 C12 42 12 22 22 18" stroke="#e48f3d" stroke-width="7.5" stroke-linecap="round" fill="none" />
      <!-- Four legs (front right, back left) -->
      <rect class="cat-leg leg-a" x="28" y="58" width="7" height="18" rx="3.5" fill="#d98436" />
      <rect class="cat-leg leg-b" x="37" y="59" width="7" height="17" rx="3.5" fill="#fff4e3" />
      <rect class="cat-leg leg-b" x="52" y="59" width="7" height="17" rx="3.5" fill="#d98436" />
      <rect class="cat-leg leg-a" x="60" y="58" width="7" height="18" rx="3.5" fill="#fff4e3" />
      <!-- Cozy horizontal body -->
      <ellipse cx="46" cy="52" rx="22" ry="13.5" fill="#eca052" />
      <path d="M35 40 Q38 46 35 51 M44 39 Q47 45 44 50 M53 40 Q56 46 53 51" stroke="#c76e28" stroke-width="2.8" stroke-linecap="round" fill="none" />
      <ellipse cx="50" cy="58" rx="14" ry="6.5" fill="#fff4e3" />
      <!-- Cute red ribbon / collar with tiny bell -->
      <path d="M55 44 Q62 49 65 44" stroke="#d95d7a" stroke-width="3.5" stroke-linecap="round" fill="none" />
      <circle cx="62" cy="49" r="3" fill="#fcd34d" stroke="#b45309" stroke-width="1" />
      <!-- Head on right (facing forward/right) -->
      <circle cx="64" cy="33" r="14.5" fill="#f2a65a" />
      <ellipse cx="66" cy="38" rx="9" ry="6" fill="#fff4e3" />
      <!-- Ears -->
      <path d="M53 24 L53 11 L63 20 Z" fill="#eca052" />
      <path d="M55 21 L55 15 L60.5 19.5 Z" fill="#f7b7b7" />
      <path d="M67 20 L77 12 L76 25 Z" fill="#eca052" />
      <path d="M69 20 L75 15.5 L74.5 22.5 Z" fill="#f7b7b7" />
      <!-- Bright welcoming eyes -->
      <circle cx="60" cy="32.5" r="2.8" fill="#2d2017" />
      <circle cx="71" cy="32.5" r="2.8" fill="#2d2017" />
      <circle cx="59.2" cy="31.5" r="1" fill="#ffffff" />
      <circle cx="70.2" cy="31.5" r="1" fill="#ffffff" />
      <!-- Cheeks, nose & smile -->
      <ellipse cx="56.5" cy="36.5" rx="2.5" ry="1.3" fill="rgba(244,114,146,0.45)" />
      <ellipse cx="74" cy="36.5" rx="2.5" ry="1.3" fill="rgba(244,114,146,0.45)" />
      <circle cx="66" cy="36.2" r="1.6" fill="#e57c88" />
      <path d="M63.5 39 Q66 41.2 68.5 39" stroke="#6b3b2a" stroke-width="1.4" stroke-linecap="round" fill="none" />
    </svg>
  `;
}

/**
 * Understands visitor's natural Chinese or English request and tells the Cat Guide
 * where to walk and what to showcase!
 */
export function interpretVisitorIntent(rawInput) {
  const q = (rawInput || '').trim();
  const ql = q.toLowerCase();

  // Sleep / Nap command
  if (/睡|休息|打盹|回地毯|晚安|sleep|nap|rest/.test(ql)) {
    return {
      type: 'sleep',
      replyZh: '好哒～ 那我回地毯晒太阳打个盹，有需要再叫我哦！💤',
      replyEn: 'Okay~ Heading back to the rug for a cozy nap. Tap me anytime! 💤',
    };
  }

  // Lighting / Atmosphere commands
  if (/星空|夜晚|黑夜|晚上|开灯|萤火虫|night|star|dark/.test(ql)) {
    return {
      type: 'lighting',
      timeOfDay: 'night',
      replyZh: '好嘞！帮你切到星空模式啦，台灯和阳台的萤火虫都亮起来咯 ✨',
      replyEn: 'Switching to Starry Night! Look at the desk lamp and balcony fireflies ✨',
    };
  }
  if (/日落|夕阳|黄昏|傍晚|橘子|sunset|evening/.test(ql)) {
    return {
      type: 'lighting',
      timeOfDay: 'sunset',
      replyZh: '橘子味日落已送达！夕阳照在画室地板上最暖和了 🌇',
      replyEn: 'Golden sunset is here! Warmest time of day in the studio 🌇',
    };
  }
  if (/白天|清晨|早晨|阳光|亮一点|day|morning|sun/.test(ql)) {
    return {
      type: 'lighting',
      timeOfDay: 'day',
      replyZh: '清晨阳光回来啦！花瓣都在阳光里飘呢 ☀️',
      replyEn: 'Morning sunshine is back! Watch the petals drift in the sunbeams ☀️',
    };
  }

  // Music / Guitar / Ukulele / String Studio
  if (/吉他|尤克里里|音乐|弹琴|和弦|歌|弦|stringstudio|guitar|uke|music|chord/.test(ql)) {
    return {
      type: 'zone',
      zoneId: 'music',
      walkLineZh: '喵～ 跟我去音乐角，给你弹段和弦，还能看 String Studio！🎸',
      walkLineEn: 'Follow me to the Music Corner! Let’s strum chords & check String Studio 🎸',
    };
  }

  // Art / Painting / Illustration / Kitchen / Cooking
  if (/画|插画|水彩|作品画|美术|美食|做饭|厨房|吃|art|paint|draw|illustrat|cook|food|gallery/.test(ql)) {
    return {
      type: 'zone',
      zoneId: 'easel',
      walkLineZh: '画架那边挂着艺格最喜欢的插画和美食水彩，跟我来～ 🎨',
      walkLineEn: 'Over to the Easel! Let’s browse Yige’s watercolor gallery 🎨',
    };
  }

  // Rose Garden / Balcony / Watering
  if (/玫瑰|花|阳台|园艺|浇水|种花|植物|rose|flower|balcony|garden|water/.test(ql)) {
    return {
      type: 'zone',
      zoneId: 'balcony',
      walkLineZh: '阳台的玫瑰正开着呢！快跟我过去浇浇水催开新花吧 🌹',
      walkLineEn: 'The balcony roses are blooming! Come water them with me 🌹',
    };
  }

  // Game / Arcade / Play / Fun
  if (/游戏|街机|玩|挑战|无聊|好玩|game|play|arcade|fun/.test(ql)) {
    return {
      type: 'zone',
      zoneId: 'arcade',
      walkLineZh: '耶！跟我去复古街机玩一局《玫瑰与萤火虫大作战》吧！🕹️',
      walkLineEn: 'Yay! Let’s trot to the Retro Arcade for Rose & Firefly Catcher! 🕹️',
    };
  }

  // Cat / Pet / Album
  if (/猫|撸|摸|相册|照片|主子|你叫什么|可爱|cat|pet|meow|photo|cute/.test(ql)) {
    return {
      type: 'zone',
      zoneId: 'cat',
      walkLineZh: '呼噜呼噜～ 本喵最喜欢被摸啦，快来看看我的专属相册！🐱',
      walkLineEn: 'Purrrr~ Pets are my favorite! Let me show you my photo album 🐱',
    };
  }

  // Resume / Contact / Email / GitHub
  if (/简历|履历|工作|经历|联系|邮箱|微信|github|linkedin|resume|cv|contact|hire|email/.test(ql)) {
    return {
      type: 'zone',
      zoneId: 'desk',
      deskTab: 'resume',
      walkLineZh: '明白！这就带你去书桌翻开艺格的履历和联系方式～ 💻',
      walkLineEn: 'Right away! Leading you to the Desk for Yige’s resume & contact 💻',
    };
  }

  // Projects / Code / AI / Vibe Coding
  if (/项目|作品|代码|开发|编程|软件|ai|vibe|project|code|app|engineer/.test(ql)) {
    return {
      type: 'zone',
      zoneId: 'desk',
      deskTab: 'projects',
      walkLineZh: '走！去书桌看看艺格做过的酷炫项目和 Vibe Coding 作品集～ 🚀',
      walkLineEn: 'Let’s head to the Desk to see Yige’s projects & vibe-coded apps 🚀',
    };
  }

  // About / Who / Default Desk tour
  if (/关于|介绍|谁|艺格|你好|hello|hi|about|who|yige/.test(ql)) {
    return {
      type: 'zone',
      zoneId: 'desk',
      deskTab: 'about',
      walkLineZh: '好呀！先跟我去书桌认识一下艺格和她的故事吧～ 💻',
      walkLineEn: 'Sure thing! Follow me to the Desk to meet Yige first 💻',
    };
  }

  // Friendly fallback: guide to Desk or suggest corners
  return {
    type: 'chat',
    replyZh: '喵呜～ 听起来很有趣！你可以直接说“看项目 / 看简历 / 弹吉他 / 看插画 / 浇玫瑰 / 玩游戏 / 切星空”，我马上带你走过去看！🐾',
    replyEn: 'Meow~ Tell me things like "projects", "resume", "guitar", "art", "roses", "play game", or "starry night" and I’ll walk you right over! 🐾',
  };
}
