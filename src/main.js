/**
 * Yige's Hand-Painted Pop-Up Studio (艺格的手绘立体书 · yigezhang.com)
 * Opens as a linen-bound hardcover pop-up book -> cover unfolds -> hand-painted paper cutouts
 * hinge upright off the cotton pages -> a paper-cut ginger cat walks across the spread,
 * typing on the laptop at the desk, strumming the guitar, painting with a brush at the easel,
 * and watering roses at the arched balcony!
 */

import { SITE_CONFIG } from './siteConfig.js';
import { StudioSoundFx } from './soundFx.js';
import { POPUP_PROPS, HOTSPOTS, createWorldEngine } from './worldEngine.js';
import { interpretVisitorIntent } from './catGuide.js';
import { mountArcadeGame } from './arcadeGame.js';

const I18N = {
  zh: {
    brand: '艺格的手绘立体书',
    subtitle: '点击书页上立起的纸片物件，纸片小猫会走过去敲电脑、弹吉他、画水彩、浇玫瑰',
    coverTitle: '艺格的画室',
    coverSub: "Yige's Pop-Up Studio",
    coverEdition: 'HAND-PAINTED EDITION · YIGEZHANG.COM',
    sleepWhisper: '呼噜呼噜… 立体书刚展开，点任意物件或叫醒我带你逛吧～',
    catGreeting: '喵呜～ 欢迎翻开艺格的立体书！点书桌、画架、吉他或玫瑰窗，我走过去演给你看 🐾',
    catPlaceholder: '告诉纸片小猫你想看什么，如：“去弹吉他”“画水彩”“看项目”“重放展开”...',
    sendBtn: '告诉小猫',
    replayBtn: '重放展开',
    napBtn: '💤 回地毯打盹',
    day: '☀️ 清晨',
    sunset: '🌇 午后',
    night: '🌙 夜灯',
    discovered: '已探索',
    allDiscovered: '✨ 6 处纸艺角落全部探索完成！书页飘起庆祝花瓣！',
    close: '关闭',
    deskTabs: { about: '关于我', projects: '作品集', resume: '履历与联系' },
    openLive: '立即体验 →',
    viewCode: '查看代码',
    petCatBtn: '🤚 轻轻撸一下',
    petsCount: '今日已被撸',
    petsUnit: '次',
    catAlbumTitle: '猫咪剪贴簿相册',
    galleryTitle: '水彩与插画展廊',
    galleryHint: '点击画作放大欣赏；随时可在 src/siteConfig.js 替换为你的真实水彩作品。',
    musicTitle: '吉他 & 尤克里里角落',
    musicSub: '在立体书里随手拨几个原声和弦，或直接前往我独立开发的在线练习工坊！',
    musicTry: '点击下方和弦纸牌试弹（Web Audio 实时发声）：',
    musicPortalTitle: '前往我的正式上线作品：弦律工坊 (String Studio)',
    musicPortalDesc: '含 6 弦吉他 / 4 弦尤克里里互动指板、滑弦音效、扫弦节拍器、循环伴奏、实时调音器与 AI 私人教练。',
    musicPortalBtn: '打开 stringstudio.app →',
    balconyTitle: '玫瑰拱窗阳台',
    balconyWaterBtn: '🚿 浇水再开一朵玫瑰',
    balconyBloomed: '书页已新开玫瑰',
    balconyUnit: '朵',
    balconyLightLabel: '切换台灯与天色：',
    arcadeTitle: '桌面小街机 · 玫瑰与萤火虫大作战',
    arcadeStart: '开始 30 秒挑战',
    arcadeRestart: '再来一局',
    arcadeScore: '得分',
    arcadeBest: '最高分',
    arcadeTime: '剩余',
    arcadeHelp: '鼠标/手指左右滑动，或按 ← → / A D 键接住飘落的玫瑰与萤火虫！',
    arcadeOver: '时间到！本局得分：',
    contactTitle: '与我联系',
    quickReplies: [
      { id: 'desk-about', label: '💻 书桌敲电脑', query: '看项目' },
      { id: 'easel', label: '🎨 画架画水彩', query: '看插画' },
      { id: 'music', label: '🎸 抱吉他弹奏', query: '弹吉他' },
      { id: 'balcony', label: '🌹 给玫瑰浇水', query: '玫瑰阳台' },
      { id: 'arcade', label: '🕹️ 玩小街机', query: '玩游戏' },
      { id: 'cat', label: '🐱 撸猫看相册', query: '撸猫' },
    ],
  },
  en: {
    brand: "Yige's Pop-Up Studio",
    subtitle: 'Click any paper standee—watch the paper cat trot over to type, strum, paint, or water roses',
    coverTitle: "Yige's Studio",
    coverSub: 'A Hand-Painted Pop-Up Book',
    coverEdition: 'HAND-PAINTED EDITION · YIGEZHANG.COM',
    sleepWhisper: 'Purrr… Book unfolded! Tap any standee or wake me up to explore~',
    catGreeting: "Meow~ Welcome to Yige's pop-up book! Click the desk, easel, guitar, or balcony and watch me act it out 🐾",
    catPlaceholder: 'Ask the paper cat anything, e.g. "play guitar", "paint", "show projects", "replay"...',
    sendBtn: 'Ask Cat',
    replayBtn: 'Unfold',
    napBtn: '💤 Nap on Rug',
    day: '☀️ Morning',
    sunset: '🌇 Golden',
    night: '🌙 Lamp',
    discovered: 'Explored',
    allDiscovered: '✨ All 6 paper corners explored! A celebration of petals!',
    close: 'Close',
    deskTabs: { about: 'About Me', projects: 'Projects', resume: 'Resume & Contact' },
    openLive: 'Open Live App →',
    viewCode: 'Source Code',
    petCatBtn: '🤚 Give Gentle Pets',
    petsCount: 'Pets given',
    petsUnit: 'times',
    catAlbumTitle: 'Cat Scrapbook Album',
    galleryTitle: 'Watercolor & Illustration Gallery',
    galleryHint: 'Click any piece to view up close; swap in your own paintings anytime in src/siteConfig.js.',
    musicTitle: 'Guitar & Ukulele Corner',
    musicSub: 'Strum warm acoustic chords right on the page, or visit my live interactive music app!',
    musicTry: 'Tap any chord card below to strum live:',
    musicPortalTitle: 'Visit my live app: String Studio (stringstudio.app)',
    musicPortalDesc: 'Full 6-string Guitar & 4-string Ukulele fretboard with realistic slides, strumming drills, backing looper, live tuner & AI Coach.',
    musicPortalBtn: 'Launch stringstudio.app →',
    balconyTitle: 'The Rose Arch Balcony',
    balconyWaterBtn: '🚿 Water & Bloom a Rose',
    balconyBloomed: 'Roses bloomed',
    balconyUnit: '',
    balconyLightLabel: 'Switch studio lighting:',
    arcadeTitle: 'Mini Arcade · Rose & Firefly Catcher',
    arcadeStart: 'Start 30s Round',
    arcadeRestart: 'Play Again',
    arcadeScore: 'Score',
    arcadeBest: 'Best',
    arcadeTime: 'Time',
    arcadeHelp: 'Move with mouse, touch, or ← → / A D keys to catch roses & fireflies!',
    arcadeOver: "Time's up! Final score:",
    contactTitle: 'Get in Touch',
    quickReplies: [
      { id: 'desk-about', label: '💻 Type at Desk', query: 'projects' },
      { id: 'easel', label: '🎨 Paint at Easel', query: 'art' },
      { id: 'music', label: '🎸 Strum Guitar', query: 'guitar' },
      { id: 'balcony', label: '🌹 Water Roses', query: 'roses' },
      { id: 'arcade', label: '🕹️ Play Arcade', query: 'play game' },
      { id: 'cat', label: '🐱 Pet & Album', query: 'pet cat' },
    ],
  },
};

function init() {
  const root = document.getElementById('app');
  const soundFx = new StudioSoundFx();

  const state = {
    lang: 'zh',
    timeOfDay: 'day',
    muted: false,
    discovered: new Set(),
    celebrated: false,
    catPets: 0,
    activeModal: null,
    deskTab: 'about',
    catDialogue: I18N.zh.sleepWhisper,
  };

  let world = null;
  let activeArcade = null;
  const t = () => I18N[state.lang];

  function setCatDialogue(text, opts = {}) {
    state.catDialogue = text;
    const el = document.getElementById('concierge-reply');
    if (el) el.textContent = text;
    world?.say(text, opts);
  }

  function handleVisitorQuery(rawText) {
    const q = (rawText || '').trim();
    if (!q) return;
    const intent = interpretVisitorIntent(q);
    const lang = state.lang;

    if (intent.type === 'replay') {
      const line = lang === 'zh' ? intent.replyZh : intent.replyEn;
      setCatDialogue(line);
      triggerBookReplay();
      return;
    }

    if (intent.type === 'sleep') {
      const line = lang === 'zh' ? intent.replyZh : intent.replyEn;
      setCatDialogue(line);
      world.goNap(line);
      return;
    }

    if (intent.type === 'lighting') {
      setTimeOfDay(intent.timeOfDay);
      const line = lang === 'zh' ? intent.replyZh : intent.replyEn;
      world.wakeUp(line, true);
      setCatDialogue(line);
      return;
    }

    if (intent.type === 'zone') {
      if (intent.deskTab) state.deskTab = intent.deskTab;
      const line = lang === 'zh' ? intent.walkLineZh : intent.walkLineEn;
      setCatDialogue(line);
      world.guideToZone(intent.zoneId, line, { autoOpen: true });
      return;
    }

    const reply = lang === 'zh' ? intent.replyZh : intent.replyEn;
    world.wakeUp(reply, true);
    setCatDialogue(reply);
  }

  function markDiscovered(zoneId) {
    state.discovered.add(zoneId);
    const countEl = document.getElementById('disc-count');
    if (countEl) countEl.textContent = `${state.discovered.size}/${HOTSPOTS.length}`;
    document.querySelector(`[data-popup-prop="${zoneId}"]`)?.classList.add('is-visited');
    if (state.discovered.size === HOTSPOTS.length && !state.celebrated) {
      state.celebrated = true;
      world?.celebrate();
      soundFx.playWaterSparkle();
      showToast(t().allDiscovered);
    }
  }

  function showToast(msg) {
    const toast = document.getElementById('studio-toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(toast._tid);
    toast._tid = setTimeout(() => toast.classList.remove('is-visible'), 3600);
  }

  function closeModal() {
    if (activeArcade) {
      activeArcade.destroy();
      activeArcade = null;
    }
    const lastZone = state.activeModal;
    state.activeModal = null;
    world?.setPaused(false);
    const backdrop = document.getElementById('modal-backdrop');
    if (backdrop) {
      backdrop.classList.remove('is-open');
      backdrop.innerHTML = '';
    }
    // Keep the paper cat visibly performing at its station with a quick re-open link!
    const zone = HOTSPOTS.find((h) => h.id === lastZone);
    if (zone && lastZone !== 'cat') {
      const msg =
        state.lang === 'zh'
          ? `我还在这里陪你玩 ${zone.shortZh} 呢！点我再来一次，或点其他纸片去下一站 🐾`
          : `Still here at the ${zone.shortEn}! Click me for an encore, or pick another piece 🐾`;
      setCatDialogue(msg, { actionZone: lastZone });
    } else {
      const msg =
        state.lang === 'zh'
          ? '接下来想去书页的哪个角落呢？点任意立起的纸片，我走过去给你表演！🐾'
          : 'Where shall we trot next? Click any pop-up piece on the book! 🐾';
      setCatDialogue(msg);
    }
  }

  function openLightbox(item) {
    const lb = document.getElementById('lightbox-backdrop');
    if (!lb) return;
    const lang = state.lang;
    lb.innerHTML = `
      <div class="lightbox-card" role="dialog" aria-modal="true">
        <button type="button" class="modal-close" id="lb-close" aria-label="${t().close}">✕</button>
        <div class="lightbox-frame">
          <img src="${item.image}" alt="${lang === 'zh' ? item.titleZh : item.titleEn}" class="lightbox-img" />
        </div>
        <div class="lightbox-meta">
          <h3>${lang === 'zh' ? item.titleZh : item.titleEn}</h3>
          <p class="muted-line">${lang === 'zh' ? item.mediumZh : item.mediumEn}</p>
          <p class="story-p">${lang === 'zh' ? item.storyZh : item.storyEn}</p>
        </div>
      </div>
    `;
    lb.classList.add('is-open');
    lb.querySelector('#lb-close').onclick = () => lb.classList.remove('is-open');
    lb.onclick = (e) => { if (e.target === lb) lb.classList.remove('is-open'); };
  }

  function openZoneModal(zoneId) {
    if (activeArcade) {
      activeArcade.destroy();
      activeArcade = null;
    }
    state.activeModal = zoneId;
    world?.setPaused(true);
    markDiscovered(zoneId);
    renderModalContent();
  }

  function renderModalContent() {
    const backdrop = document.getElementById('modal-backdrop');
    if (!backdrop || !state.activeModal) return;
    const lang = state.lang, txt = t(), cfg = SITE_CONFIG;
    let bodyHtml = '';

    if (state.activeModal === 'desk') {
      bodyHtml = `
        <div class="modal-head">
          <div>
            <span class="modal-kicker">Chapter I · ${cfg.owner.domain}</span>
            <h2 class="modal-title">${lang === 'zh' ? cfg.owner.nameZh : cfg.owner.nameEn}</h2>
            <p class="muted-line">${lang === 'zh' ? cfg.owner.roleZh : cfg.owner.roleEn}</p>
          </div>
          <div class="pill-tabs">
            ${['about', 'projects', 'resume']
              .map((k) => `<button type="button" class="pill-btn ${state.deskTab === k ? 'is-active' : ''}" data-dtab="${k}">${txt.deskTabs[k]}</button>`)
              .join('')}
          </div>
        </div>
        <div class="modal-body">
          ${
            state.deskTab === 'about'
              ? `<h3 class="sub-heading">${lang === 'zh' ? cfg.about.greetingZh : cfg.about.greetingEn}</h3>
                 ${(lang === 'zh' ? cfg.about.paragraphsZh : cfg.about.paragraphsEn).map((p) => `<p class="story-p">${p}</p>`).join('')}
                 <div class="tag-cloud">${(lang === 'zh' ? cfg.about.tagsZh : cfg.about.tagsEn).map((tag) => `<span class="tag-chip">${tag}</span>`).join('')}</div>`
              : state.deskTab === 'projects'
                ? `<div class="project-list">${cfg.projects
                    .map(
                      (pr) => `<div class="project-card ${pr.featured ? 'is-featured' : ''}">
                    <div class="project-top"><strong>${lang === 'zh' ? pr.titleZh : pr.titleEn}</strong><span class="badge-chip">${lang === 'zh' ? pr.badgeZh : pr.badgeEn}</span></div>
                    <p class="story-p">${lang === 'zh' ? pr.descZh : pr.descEn}</p>
                    <div class="project-foot">
                      <div class="tag-cloud">${pr.tech.map((tk) => `<span class="tag-chip">${tk}</span>`).join('')}</div>
                      <div class="action-links">
                        ${pr.liveUrl ? `<a href="${pr.liveUrl}" target="_blank" rel="noopener" class="btn-primary">${txt.openLive}</a>` : ''}
                        ${pr.repoUrl ? `<a href="${pr.repoUrl}" target="_blank" rel="noopener" class="btn-ghost">${txt.viewCode}</a>` : ''}
                      </div>
                    </div>
                  </div>`
                    )
                    .join('')}</div>`
                : `<div class="timeline">${cfg.resume
                    .map(
                      (r) => `<div class="timeline-item"><span class="tl-period">${r.period}</span><div><strong>${lang === 'zh' ? r.titleZh : r.titleEn}</strong><p class="story-p">${lang === 'zh' ? r.detailZh : r.detailEn}</p></div></div>`
                    )
                    .join('')}</div>
                   <div class="contact-box"><div class="sub-heading">${txt.contactTitle}</div><div class="action-links">
                     <a href="${cfg.owner.githubUrl}" target="_blank" rel="noopener" class="btn-primary">GitHub (${cfg.owner.githubHandle})</a>
                     <a href="https://stringstudio.app" target="_blank" rel="noopener" class="btn-ghost">stringstudio.app</a>
                     <a href="mailto:${cfg.owner.email}" class="btn-ghost">Email</a>
                   </div></div>`
          }
        </div>
      `;
    } else if (state.activeModal === 'easel') {
      bodyHtml = `
        <div class="modal-head"><div><span class="modal-kicker">Chapter II · Studio Gallery</span><h2 class="modal-title">${txt.galleryTitle}</h2><p class="muted-line">${txt.galleryHint}</p></div></div>
        <div class="modal-body"><div class="gallery-grid">
          ${cfg.illustrations
            .map(
              (art, idx) => `<button type="button" class="gallery-card" data-art-idx="${idx}">
            <span class="washi-strip" aria-hidden="true"></span>
            <div class="gallery-thumb-wrap"><img src="${art.image}" alt="${lang === 'zh' ? art.titleZh : art.titleEn}" /></div>
            <div class="gallery-caption"><strong>${lang === 'zh' ? art.titleZh : art.titleEn}</strong><span>${lang === 'zh' ? art.mediumZh : art.mediumEn}</span></div>
          </button>`
            )
            .join('')}
        </div></div>
      `;
    } else if (state.activeModal === 'cat') {
      const cat = cfg.catProfile;
      const moods = lang === 'zh' ? cat.moodLinesZh : cat.moodLinesEn;
      bodyHtml = `
        <div class="modal-head">
          <div class="cat-modal-header-row">
            <img src="./assets/paper/cat-walk.webp" alt="" class="modal-cat-sticker" />
            <div>
              <span class="modal-kicker">Paper Guide · Companion</span>
              <h2 class="modal-title">${lang === 'zh' ? cat.nameZh : cat.nameEn}</h2>
              <p class="muted-line">${lang === 'zh' ? cat.bioZh : cat.bioEn}</p>
            </div>
          </div>
        </div>
        <div class="modal-body">
          <div class="cat-pet-banner">
            <div class="cat-speech" id="cat-speech-box">“${moods[state.catPets % moods.length]}”</div>
            <div class="cat-pet-actions">
              <button type="button" class="btn-primary" id="btn-pet-cat">${txt.petCatBtn}</button>
              <span class="muted-line">${txt.petsCount} <strong id="cat-pet-num">${state.catPets}</strong> ${txt.petsUnit}</span>
            </div>
          </div>
          <h3 class="sub-heading">${txt.catAlbumTitle}</h3>
          <div class="cat-album-grid">${cat.photos
            .map((ph) => `<figure class="cat-photo-card"><span class="washi-strip" aria-hidden="true"></span><img src="${ph.image}" alt="" loading="lazy" /><figcaption>${lang === 'zh' ? ph.captionZh : ph.captionEn}</figcaption></figure>`)
            .join('')}</div>
        </div>
      `;
    } else if (state.activeModal === 'music') {
      bodyHtml = `
        <div class="modal-head"><div><span class="modal-kicker">Chapter III · Acoustic Corner</span><h2 class="modal-title">${txt.musicTitle}</h2><p class="muted-line">${txt.musicSub}</p></div></div>
        <div class="modal-body">
          <p class="muted-line">${txt.musicTry}</p>
          <div class="chord-jam-row">${['C', 'G', 'Am', 'F'].map((ch) => `<button type="button" class="chord-pad" data-strum-ch="${ch}"><strong>${ch}</strong><span>♪</span></button>`).join('')}</div>
          <div class="portal-card">
            <div><span class="badge-chip">Live Vibe Coding App</span><h3>${txt.musicPortalTitle}</h3><p class="story-p">${txt.musicPortalDesc}</p></div>
            <a href="https://stringstudio.app" target="_blank" rel="noopener" class="btn-primary btn-lg">${txt.musicPortalBtn}</a>
          </div>
        </div>
      `;
    } else if (state.activeModal === 'balcony') {
      const notes = lang === 'zh' ? cfg.roseDiary.notesZh : cfg.roseDiary.notesEn;
      bodyHtml = `
        <div class="modal-head"><div><span class="modal-kicker">Chapter IV · Rose Balcony</span><h2 class="modal-title">${txt.balconyTitle}</h2></div></div>
        <div class="modal-body">
          <div class="balcony-hero">
            <img src="${cfg.illustrations[0].image}" alt="Rose Balcony" class="balcony-img" />
            <div class="balcony-diary">
              ${notes.map((n) => `<p class="story-p">${n}</p>`).join('')}
              <div class="balcony-actions">
                <button type="button" class="btn-primary" id="btn-water-rose">${txt.balconyWaterBtn}</button>
                <span class="muted-line">${txt.balconyBloomed}: <strong id="rose-count-val">${world ? world.getBloomedCount() : 0}</strong> ${txt.balconyUnit}</span>
              </div>
              <div class="light-row">
                <span class="muted-line">${txt.balconyLightLabel}</span>
                <div class="pill-tabs">
                  <button type="button" class="pill-btn ${state.timeOfDay === 'day' ? 'is-active' : ''}" data-set-time="day">${txt.day}</button>
                  <button type="button" class="pill-btn ${state.timeOfDay === 'sunset' ? 'is-active' : ''}" data-set-time="sunset">${txt.sunset}</button>
                  <button type="button" class="pill-btn ${state.timeOfDay === 'night' ? 'is-active' : ''}" data-set-time="night">${txt.night}</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (state.activeModal === 'arcade') {
      bodyHtml = `
        <div class="modal-head"><div><span class="modal-kicker">Chapter V · Paper Arcade</span><h2 class="modal-title">${txt.arcadeTitle}</h2><p class="muted-line">${txt.arcadeHelp}</p></div></div>
        <div class="modal-body arcade-body">
          <div class="arcade-hud"><span>${txt.arcadeScore}: <strong id="arc-score">0</strong></span><span>${txt.arcadeTime}: <strong id="arc-time">30s</strong></span><span>${txt.arcadeBest}: <strong id="arc-best">0</strong></span></div>
          <canvas id="arcade-canvas" class="arcade-canvas"></canvas>
          <div class="arcade-controls"><button type="button" class="btn-primary" id="btn-arcade-start">${txt.arcadeStart}</button><span id="arc-status" class="muted-line"></span></div>
        </div>
      `;
    }

    backdrop.innerHTML = `<div class="studio-modal" role="dialog" aria-modal="true"><span class="modal-washi-top" aria-hidden="true"></span><button type="button" class="modal-close" id="modal-close-btn" aria-label="${txt.close}">✕</button>${bodyHtml}</div>`;
    backdrop.classList.add('is-open');
    backdrop.querySelector('#modal-close-btn').onclick = closeModal;
    backdrop.onclick = (e) => { if (e.target === backdrop) closeModal(); };

    backdrop.querySelectorAll('[data-dtab]').forEach((b) => {
      b.onclick = () => { state.deskTab = b.dataset.dtab; renderModalContent(); };
    });
    backdrop.querySelectorAll('[data-art-idx]').forEach((b) => {
      b.onclick = () => openLightbox(cfg.illustrations[Number(b.dataset.artIdx)]);
    });
    backdrop.querySelector('#btn-pet-cat')?.addEventListener('click', () => {
      state.catPets += 1;
      soundFx.playCatMeow();
      const moods = lang === 'zh' ? cfg.catProfile.moodLinesZh : cfg.catProfile.moodLinesEn;
      backdrop.querySelector('#cat-speech-box').textContent = `“${moods[state.catPets % moods.length]}”`;
      backdrop.querySelector('#cat-pet-num').textContent = String(state.catPets);
    });
    backdrop.querySelectorAll('[data-strum-ch]').forEach((b) => {
      b.onclick = () => {
        soundFx.strumChord(b.dataset.strumCh);
        b.classList.remove('is-ringing');
        void b.getBoundingClientRect();
        b.classList.add('is-ringing');
      };
    });
    backdrop.querySelector('#btn-water-rose')?.addEventListener('click', () => {
      world?.addBloomedRose();
      soundFx.playWaterSparkle();
      backdrop.querySelector('#rose-count-val').textContent = String(world.getBloomedCount());
    });
    backdrop.querySelectorAll('[data-set-time]').forEach((b) => {
      b.onclick = () => { setTimeOfDay(b.dataset.setTime); renderModalContent(); };
    });

    if (state.activeModal === 'arcade') {
      const canvas = backdrop.querySelector('#arcade-canvas');
      const startBtn = backdrop.querySelector('#btn-arcade-start');
      const statusEl = backdrop.querySelector('#arc-status');
      activeArcade = mountArcadeGame(canvas, {
        soundFx,
        lang,
        onStatsUpdate({ score, timeLeft, best }) {
          backdrop.querySelector('#arc-score').textContent = String(score);
          backdrop.querySelector('#arc-time').textContent = `${timeLeft}s`;
          backdrop.querySelector('#arc-best').textContent = String(best);
        },
        onGameOver({ score, best }) {
          backdrop.querySelector('#arc-best').textContent = String(best);
          statusEl.textContent = `${txt.arcadeOver} ${score}`;
          startBtn.textContent = txt.arcadeRestart;
        },
      });
      startBtn.onclick = () => { statusEl.textContent = ''; activeArcade.start(); };
    }
  }

  function setTimeOfDay(mode) {
    state.timeOfDay = mode;
    document.body.dataset.time = mode;
    world?.setTimeOfDay(mode);
    document.querySelectorAll('[data-hdr-time]').forEach((b) => b.classList.toggle('is-active', b.dataset.hdrTime === mode));
  }

  function renderQuickReplies() {
    const row = document.getElementById('cat-quick-row');
    if (!row) return;
    const txt = t();
    row.innerHTML =
      txt.quickReplies
        .map((r) => `<button type="button" class="quick-reply-chip" data-qreply="${r.query}">${r.label}</button>`)
        .join('') +
      `<button type="button" class="quick-reply-chip is-nap" id="btn-cat-nap">${txt.napBtn}</button>`;

    row.querySelectorAll('[data-qreply]').forEach((b) => {
      b.onclick = () => handleVisitorQuery(b.dataset.qreply);
    });
    row.querySelector('#btn-cat-nap').onclick = () => handleVisitorQuery('sleep');
  }

  function triggerBookReplay() {
    if (state.activeModal) closeModal();
    world?.playBookOpen({
      playSounds: true,
      onReady: () => {
        setCatDialogue(t().sleepWhisper);
        setTimeout(() => {
          if (world?.getPose() === 'nap') {
            world.wakeUp(t().catGreeting, true);
          }
        }, 1200);
      },
    });
  }

  function updateLanguageUI() {
    const txt = t(), lang = state.lang;
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.getElementById('hdr-brand').textContent = txt.brand;
    document.getElementById('hdr-sub').textContent = txt.subtitle;
    document.getElementById('btn-replay-label').textContent = txt.replayBtn;
    document.getElementById('btn-lang').textContent = lang === 'zh' ? 'EN' : '中文';
    document.getElementById('disc-lbl').textContent = txt.discovered;
    document.querySelector('[data-hdr-time="day"]').textContent = txt.day;
    document.querySelector('[data-hdr-time="sunset"]').textContent = txt.sunset;
    document.querySelector('[data-hdr-time="night"]').textContent = txt.night;
    document.getElementById('cat-chat-input').placeholder = txt.catPlaceholder;
    document.getElementById('cat-chat-send').textContent = txt.sendBtn;
    POPUP_PROPS.forEach((p) => {
      const tag = document.querySelector(`[data-popup-prop="${p.id}"] .prop-tag-text`);
      if (tag) tag.textContent = lang === 'zh' ? p.labelZh : p.labelEn;
    });
    const rugTag = document.querySelector('[data-popup-prop="cat"] .prop-tag-text');
    if (rugTag) rugTag.textContent = lang === 'zh' ? '编织地毯 · 撸猫相册' : 'Woven Rug · Cat Album';
    renderQuickReplies();
    if (world?.getPose() === 'nap') setCatDialogue(txt.sleepWhisper);
    else setCatDialogue(txt.catGreeting);
    if (state.activeModal) renderModalContent();
  }

  // Render Pop-Up Book Editorial Shell
  const txt = t();
  document.body.dataset.time = state.timeOfDay;
  root.innerHTML = `
    <div class="studio-shell">
      <header class="top-hud">
        <div class="hud-brand">
          <div class="brand-seal" aria-hidden="true">
            <img src="./assets/paper/cat-walk.webp" alt="" />
          </div>
          <div>
            <h1 id="hdr-brand">${txt.brand}</h1>
            <p id="hdr-sub">${txt.subtitle}</p>
          </div>
        </div>
        <div class="hud-controls">
          <button type="button" class="hud-pill hud-replay-btn" id="btn-replay" title="Replay Pop-Up Unfold">
            <span>📖</span> <span id="btn-replay-label">${txt.replayBtn}</span>
          </button>
          <div class="time-switch" role="group" aria-label="Lighting">
            <button type="button" class="hud-pill is-active" data-hdr-time="day">${txt.day}</button>
            <button type="button" class="hud-pill" data-hdr-time="sunset">${txt.sunset}</button>
            <button type="button" class="hud-pill" data-hdr-time="night">${txt.night}</button>
          </div>
          <div class="discovery-pill"><span id="disc-lbl">${txt.discovered}</span><strong id="disc-count">0/${HOTSPOTS.length}</strong></div>
          <button type="button" class="hud-icon-btn" id="btn-sound" aria-label="Sound">🔊</button>
          <button type="button" class="hud-icon-btn" id="btn-lang">EN</button>
        </div>
      </header>

      <main class="book-table">
        <div class="book-stage is-closed" id="book-stage">
          <!-- Soft book drop shadow on linen table -->
          <div class="book-table-shadow" aria-hidden="true"></div>

          <div class="book-assembly">
            <!-- Layered hardcover back & deckled cotton page edges -->
            <div class="book-hardcover-base" aria-hidden="true">
              <div class="book-page-stack-left"></div>
              <div class="book-page-stack-right"></div>
              <div class="book-ribbon-tail"></div>
            </div>

            <!-- Interactive Open Cotton-Paper Spread -->
            <div class="book-spread" id="book-spread">
              <div class="page-sheet page-left" aria-hidden="true">
                <span class="page-folio-num">01</span>
              </div>
              <div class="page-sheet page-right" aria-hidden="true">
                <span class="page-folio-num">02</span>
              </div>
              <div class="book-spine-crease" aria-hidden="true"></div>

              <!-- Flat Watercolor Woven Rug Printed on Center Spread -->
              <button type="button" class="book-rug-zone" data-popup-prop="cat" aria-label="Cat Woven Rug">
                <img src="./assets/paper/prop-rug.webp" alt="Woven Rug" class="book-rug-img" draggable="false" />
                <span class="prop-paper-tag is-rug-tag"><span class="prop-tag-text">编织地毯 · 撸猫相册</span></span>
              </button>

              <!-- 3D-Hinged Hand-Painted Paper Cutout Standees -->
              <div class="popup-props-layer">
                ${POPUP_PROPS.map(
                  (p) => `
                  <button
                    type="button"
                    class="popup-prop prop-${p.id}"
                    data-popup-prop="${p.id}"
                    style="left:${p.leftPct}%;bottom:${p.bottomPct}%;width:${p.widthPct}%;z-index:${p.zIndex};--pop-delay:${p.foldDelayMs}ms;"
                    aria-label="${p.labelZh}"
                  >
                    <span class="prop-ground-shadow" aria-hidden="true"></span>
                    <span class="prop-fold-hinge">
                      <img src="${p.img}" alt="${p.labelEn}" class="prop-cutout-img" draggable="false" />
                    </span>
                    <span class="prop-paper-tag"><span class="prop-tag-text">${p.labelZh}</span></span>
                  </button>`
                ).join('')}
              </div>

              <!-- Canvas layer for graphite paw prints, drifting petals, bloomed roses & action symbols -->
              <canvas id="world-canvas" class="world-canvas"></canvas>

              <!-- Walking & Acting Hand-Painted Paper Cat + Speech Note -->
              <div class="cat-bubble" id="cat-bubble"></div>
              <div class="cat-actor" id="cat-actor" role="button" tabindex="0" aria-label="Paper Cat Guide"></div>

              <div class="studio-toast" id="studio-toast"></div>
            </div>

            <!-- Hardcover Front Flap that Swings Open on Arrival -->
            <div class="book-front-cover" aria-hidden="true">
              <div class="cover-front-face">
                <div class="cover-emboss-frame">
                  <span class="cover-ornament">✿</span>
                  <span class="cover-title-zh">${txt.coverTitle}</span>
                  <span class="cover-title-en">${txt.coverSub}</span>
                  <span class="cover-edition">${txt.coverEdition}</span>
                </div>
              </div>
              <div class="cover-inner-face"></div>
            </div>
          </div>
        </div>
      </main>

      <!-- Cotton-Paper Bookmark Concierge Bar -->
      <section class="cat-concierge-panel" aria-label="Paper Cat Concierge">
        <div class="concierge-head">
          <img src="./assets/paper/cat-nap.webp" alt="" class="concierge-cat-mini" />
          <p class="concierge-reply" id="concierge-reply">${txt.sleepWhisper}</p>
        </div>
        <div class="quick-reply-row" id="cat-quick-row"></div>
        <form class="concierge-form" id="cat-chat-form">
          <input type="text" id="cat-chat-input" class="concierge-input" placeholder="${txt.catPlaceholder}" />
          <button type="submit" id="cat-chat-send" class="btn-primary">${txt.sendBtn}</button>
        </form>
      </section>
    </div>

    <div class="modal-backdrop" id="modal-backdrop"></div>
    <div class="lightbox-backdrop" id="lightbox-backdrop"></div>
  `;

  renderQuickReplies();

  const bookStageEl = document.getElementById('book-stage');
  const bookSpreadEl = document.getElementById('book-spread');
  const canvasEl = document.getElementById('world-canvas');
  const catEl = document.getElementById('cat-actor');
  const bubbleEl = document.getElementById('cat-bubble');

  world = createWorldEngine({
    bookStageEl,
    bookSpreadEl,
    canvasEl,
    catEl,
    bubbleEl,
    soundFx,
    getLang: () => state.lang,
    onOpenZone: openZoneModal,
    onWakeUp: () => setCatDialogue(t().catGreeting),
    onZoneAct: (_zoneId, actLine) => {
      const el = document.getElementById('concierge-reply');
      if (el) el.textContent = actLine;
    },
  });

  // Unfold the pop-up book automatically on first load, then gently wake the paper cat!
  world.playBookOpen({
    playSounds: false,
    onReady: () => {
      setCatDialogue(t().sleepWhisper);
      setTimeout(() => {
        if (world.getPose() === 'nap') {
          world.wakeUp(t().catGreeting, false);
        }
      }, 1500);
    },
  });

  // Speech bubble "Open →" button delegation
  bubbleEl.addEventListener('click', (e) => {
    const openBtn = e.target.closest('[data-bubble-open]');
    if (!openBtn) return;
    e.stopPropagation();
    openZoneModal(openBtn.dataset.bubbleOpen);
  });

  // Clicking the paper cat: wake up, encore its current station performance, or pet it!
  catEl.addEventListener('click', (e) => {
    e.stopPropagation();
    if (world.getPose() === 'nap') {
      world.wakeUp(t().catGreeting, true);
    } else if (world.encoreAction()) {
      // Cat performed an encore right beside the current standee!
    } else {
      state.catPets += 1;
      soundFx.playCatMeow();
      const moods = state.lang === 'zh' ? SITE_CONFIG.catProfile.moodLinesZh : SITE_CONFIG.catProfile.moodLinesEn;
      setCatDialogue(moods[state.catPets % moods.length]);
    }
  });

  // Click anywhere on open cotton pages -> paper cat walks there freely!
  bookSpreadEl.addEventListener('click', (e) => {
    if (e.target.closest('[data-popup-prop]') || e.target.closest('.cat-actor') || e.target.closest('.cat-bubble')) return;
    const rect = bookSpreadEl.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    world.walkTo(xPct, yPct, {});
  });

  // Click any 3D pop-up paper standee (or center woven rug) -> cat walks over & acts it out!
  bookSpreadEl.querySelectorAll('[data-popup-prop]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.dataset.popupProp;
      const h = HOTSPOTS.find((x) => x.id === id);
      if (!h) return;
      const line = state.lang === 'zh' ? `我这就走去 ${h.shortZh}～ ${h.icon}` : `Trotting to the ${h.shortEn}! ${h.icon}`;
      setCatDialogue(line);
      world.guideToZone(h.id, line, { autoOpen: true });
    });
  });

  // Free-text submit to Paper Cat Concierge
  document.getElementById('cat-chat-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = document.getElementById('cat-chat-input');
    const val = inp.value;
    inp.value = '';
    handleVisitorQuery(val);
  });

  document.getElementById('btn-replay').addEventListener('click', triggerBookReplay);

  document.querySelectorAll('[data-hdr-time]').forEach((b) => {
    b.addEventListener('click', () => setTimeOfDay(b.dataset.hdrTime));
  });

  document.getElementById('btn-sound').addEventListener('click', (e) => {
    state.muted = !state.muted;
    soundFx.setMuted(state.muted);
    e.currentTarget.textContent = state.muted ? '🔇' : '🔊';
  });

  document.getElementById('btn-lang').addEventListener('click', () => {
    state.lang = state.lang === 'zh' ? 'en' : 'zh';
    updateLanguageUI();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const lb = document.getElementById('lightbox-backdrop');
      if (lb?.classList.contains('is-open')) lb.classList.remove('is-open');
      else if (state.activeModal) closeModal();
    }
  });
}

init();
