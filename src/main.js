/**
 * Yige's Sunlit Studio (艺格的阳光画室 · yigezhang.com) — Cat Guide Interactive Edition
 * Opens with the ginger tabby cat peacefully napping on the sunlit rug ->
 * wakes up, opens its eyes, stands up to greet the visitor, asks what they want to explore,
 * and trots over to that exact corner in the studio to showcase it!
 */

import { SITE_CONFIG } from './siteConfig.js';
import { StudioSoundFx } from './soundFx.js';
import { HOTSPOTS, createWorldEngine } from './worldEngine.js';
import { interpretVisitorIntent } from './catGuide.js';
import { mountArcadeGame } from './arcadeGame.js';

const I18N = {
  zh: {
    brand: '艺格的阳光画室',
    subtitle: '小猫导游醒来啦！告诉它你想看什么，它会带你走过去展示',
    sleepWhisper: '呼噜呼噜…（马上醒来接待你，或点我叫醒～）',
    catGreeting: '喵呜～ 欢迎来到艺格的阳光画室！我是首席猫咪导游，今天你想了解点什么，或者想玩点什么呢？',
    catPlaceholder: '告诉小猫你想看什么，如：“看看她的项目”“弹吉他”“切星空”“玩游戏”...',
    sendBtn: '告诉小猫',
    napBtn: '💤 回地毯打盹',
    day: '☀️ 清晨',
    sunset: '🌇 日落',
    night: '🌙 星空',
    discovered: '探索',
    allDiscovered: '✨ 全部 6 个角落已探索完成！小猫给你撒玫瑰花瓣庆祝！',
    nearbyPrompt: '按 E / 打开',
    close: '关闭',
    deskTabs: { about: '关于我', projects: '作品集', resume: '履历与联系' },
    openLive: '立即体验 →',
    viewCode: '查看代码',
    petCatBtn: '🤚 轻轻撸一下',
    petsCount: '今日已被撸',
    petsUnit: '次',
    catAlbumTitle: '猫咪相册',
    galleryTitle: '水彩与插画展廊',
    galleryHint: '点击任意画作放大欣赏；未来只需替换 src/siteConfig.js 即可展示你的真实画作。',
    musicTitle: '吉他 & 尤克里里角落',
    musicSub: '在画室里随手拨几个和弦，或者直接传送到我独立开发的在线学习工坊！',
    musicTry: '点击下方和弦立即试弹（Web Audio 实时发声）',
    musicPortalTitle: '前往我的正式上线作品：弦律工坊 (String Studio)',
    musicPortalDesc: '含 6弦吉他 / 4弦尤克里里互动指板、滑弦音效、扫弦节拍器、循环伴奏、实时调音器与 AI 私人教练。',
    musicPortalBtn: '打开 stringstudio.app →',
    balconyTitle: '玫瑰花园阳台',
    balconyWaterBtn: '🚿 浇水催开新玫瑰',
    balconyBloomed: '阳台已新开玫瑰',
    balconyUnit: '朵',
    balconyLightLabel: '切换窗外天色：',
    arcadeTitle: '复古街机 · 玫瑰与萤火虫大作战',
    arcadeStart: '开始 30 秒挑战',
    arcadeRestart: '再来一局',
    arcadeScore: '得分',
    arcadeBest: '最高分',
    arcadeTime: '剩余',
    arcadeHelp: '鼠标/手指左右滑动，或按 ← → / A D 键移动小猫篮子！',
    arcadeOver: '时间到！本局得分：',
    contactTitle: '与我联系',
    quickReplies: [
      { id: 'desk-about', label: '💻 认识艺格', query: '介绍艺格' },
      { id: 'desk-proj', label: '🚀 看她的项目', query: '看项目' },
      { id: 'music', label: '🎸 听吉他 / String Studio', query: '弹吉他' },
      { id: 'easel', label: '🎨 逛插画展', query: '看插画' },
      { id: 'balcony', label: '🌹 浇玫瑰花', query: '玫瑰阳台' },
      { id: 'arcade', label: '🕹️ 玩小游戏', query: '玩游戏' },
      { id: 'cat', label: '🐱 撸猫看相册', query: '撸猫' },
    ],
  },
  en: {
    brand: "Yige's Sunlit Studio",
    subtitle: 'Tell the Cat Guide what you want to explore and follow it around!',
    sleepWhisper: 'Purrr… (waking up in a moment, or tap me!)',
    catGreeting: "Meow~ Welcome to Yige's studio! I'm your Cat Guide. What would you like to learn about or do today?",
    catPlaceholder: 'Ask the cat anything, e.g. "show projects", "play guitar", "starry night", "play game"...',
    sendBtn: 'Ask Cat',
    napBtn: '💤 Nap on Rug',
    day: '☀️ Morning',
    sunset: '🌇 Sunset',
    night: '🌙 Starry',
    discovered: 'Explored',
    allDiscovered: '✨ All 6 corners explored! Here comes a rose-petal celebration!',
    nearbyPrompt: 'Press E / Open',
    close: 'Close',
    deskTabs: { about: 'About Me', projects: 'Projects', resume: 'Resume & Contact' },
    openLive: 'Open Live App →',
    viewCode: 'Source Code',
    petCatBtn: '🤚 Pet the Cat',
    petsCount: 'Pets given',
    petsUnit: 'times',
    catAlbumTitle: 'Cat Photo Album',
    galleryTitle: 'Watercolor & Illustration Gallery',
    galleryHint: 'Click any artwork to zoom in; swap in your own paintings anytime in src/siteConfig.js.',
    musicTitle: 'Guitar & Ukulele Corner',
    musicSub: 'Strum a few warm chords right here, or jump straight into my live interactive music studio!',
    musicTry: 'Tap any chord below to strum live:',
    musicPortalTitle: 'Visit my live app: String Studio (stringstudio.app)',
    musicPortalDesc: 'Full 6-string Guitar & 4-string Ukulele fretboard with realistic slides, strumming drills, backing looper, live tuner & AI Coach.',
    musicPortalBtn: 'Launch stringstudio.app →',
    balconyTitle: 'The Rose Garden Balcony',
    balconyWaterBtn: '🚿 Water & Bloom a Rose',
    balconyBloomed: 'Roses bloomed today',
    balconyUnit: '',
    balconyLightLabel: 'Switch studio lighting:',
    arcadeTitle: 'Retro Arcade · Rose & Firefly Catcher',
    arcadeStart: 'Start 30s Round',
    arcadeRestart: 'Play Again',
    arcadeScore: 'Score',
    arcadeBest: 'Best',
    arcadeTime: 'Time',
    arcadeHelp: 'Move with mouse, touch, or ← → / A D keys to catch roses & fireflies!',
    arcadeOver: "Time's up! Final score:",
    contactTitle: 'Get in Touch',
    quickReplies: [
      { id: 'desk-about', label: '💻 Meet Yige', query: 'about yige' },
      { id: 'desk-proj', label: '🚀 See Projects', query: 'projects' },
      { id: 'music', label: '🎸 Guitar / String Studio', query: 'guitar' },
      { id: 'easel', label: '🎨 Art Gallery', query: 'art' },
      { id: 'balcony', label: '🌹 Rose Balcony', query: 'roses' },
      { id: 'arcade', label: '🕹️ Play Mini-Game', query: 'play game' },
      { id: 'cat', label: '🐱 Pet & Cat Album', query: 'pet cat' },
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
    nearbyZone: null,
    catDialogue: I18N.zh.sleepWhisper,
  };

  let world = null;
  let activeArcade = null;
  const t = () => I18N[state.lang];

  function setCatDialogue(text) {
    state.catDialogue = text;
    const el = document.getElementById('concierge-reply');
    if (el) el.textContent = text;
    world?.say(text);
  }

  function handleVisitorQuery(rawText) {
    const q = (rawText || '').trim();
    if (!q) return;
    const intent = interpretVisitorIntent(q);
    const lang = state.lang;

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
      world.guideToZone(intent.zoneId, line);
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
    document.querySelector(`[data-hotspot-pin="${zoneId}"]`)?.classList.add('is-visited');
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
    if (activeArcade) { activeArcade.destroy(); activeArcade = null; }
    state.activeModal = null;
    world?.setPaused(false);
    const backdrop = document.getElementById('modal-backdrop');
    if (backdrop) {
      backdrop.classList.remove('is-open');
      backdrop.innerHTML = '';
    }
    const afterMsg =
      state.lang === 'zh'
        ? '还想去画室的哪个角落逛逛呢？告诉我，我继续带你去！🐾'
        : 'Where shall we trot next? Tell me or click any corner! 🐾';
    setCatDialogue(afterMsg);
  }

  function openLightbox(item) {
    const lb = document.getElementById('lightbox-backdrop');
    if (!lb) return;
    const lang = state.lang;
    lb.innerHTML = `
      <div class="lightbox-card" role="dialog" aria-modal="true">
        <button type="button" class="modal-close" id="lb-close">✕</button>
        <img src="${item.image}" alt="${lang === 'zh' ? item.titleZh : item.titleEn}" class="lightbox-img" />
        <div class="lightbox-meta">
          <h3>${lang === 'zh' ? item.titleZh : item.titleEn}</h3>
          <p class="muted-line">${lang === 'zh' ? item.mediumZh : item.mediumEn}</p>
          <p>${lang === 'zh' ? item.storyZh : item.storyEn}</p>
        </div>
      </div>
    `;
    lb.classList.add('is-open');
    lb.querySelector('#lb-close').onclick = () => lb.classList.remove('is-open');
    lb.onclick = (e) => { if (e.target === lb) lb.classList.remove('is-open'); };
  }

  function openZoneModal(zoneId) {
    if (activeArcade) { activeArcade.destroy(); activeArcade = null; }
    state.activeModal = zoneId;
    world?.setPaused(true);
    markDiscovered(zoneId);

    if (zoneId === 'cat') soundFx.playCatMeow();
    else if (zoneId === 'balcony') soundFx.playWaterSparkle();
    else if (zoneId === 'music') soundFx.strumChord('C');
    else soundFx.playChime(620);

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
            <span class="modal-kicker">💻 ${cfg.owner.domain}</span>
            <h2 class="modal-title">${lang === 'zh' ? cfg.owner.nameZh : cfg.owner.nameEn}</h2>
            <p class="muted-line">${lang === 'zh' ? cfg.owner.roleZh : cfg.owner.roleEn}</p>
          </div>
          <div class="pill-tabs">
            ${['about', 'projects', 'resume'].map((k) => `<button type="button" class="pill-btn ${state.deskTab === k ? 'is-active' : ''}" data-dtab="${k}">${txt.deskTabs[k]}</button>`).join('')}
          </div>
        </div>
        <div class="modal-body">
          ${
            state.deskTab === 'about'
              ? `<h3 class="sub-heading">${lang === 'zh' ? cfg.about.greetingZh : cfg.about.greetingEn}</h3>
                 ${(lang === 'zh' ? cfg.about.paragraphsZh : cfg.about.paragraphsEn).map((p) => `<p class="story-p">${p}</p>`).join('')}
                 <div class="tag-cloud">${(lang === 'zh' ? cfg.about.tagsZh : cfg.about.tagsEn).map((tag) => `<span class="tag-chip">${tag}</span>`).join('')}</div>`
              : state.deskTab === 'projects'
                ? `<div class="project-list">${cfg.projects.map((pr) => `<div class="project-card ${pr.featured ? 'is-featured' : ''}">
                    <div class="project-top"><strong>${lang === 'zh' ? pr.titleZh : pr.titleEn}</strong><span class="badge-chip">${lang === 'zh' ? pr.badgeZh : pr.badgeEn}</span></div>
                    <p class="story-p">${lang === 'zh' ? pr.descZh : pr.descEn}</p>
                    <div class="project-foot">
                      <div class="tag-cloud">${pr.tech.map((tk) => `<span class="tag-chip">${tk}</span>`).join('')}</div>
                      <div class="action-links">
                        ${pr.liveUrl ? `<a href="${pr.liveUrl}" target="_blank" rel="noopener" class="btn-primary">${txt.openLive}</a>` : ''}
                        ${pr.repoUrl ? `<a href="${pr.repoUrl}" target="_blank" rel="noopener" class="btn-ghost">${txt.viewCode}</a>` : ''}
                      </div>
                    </div>
                  </div>`).join('')}</div>`
                : `<div class="timeline">${cfg.resume.map((r) => `<div class="timeline-item"><span class="tl-period">${r.period}</span><div><strong>${lang === 'zh' ? r.titleZh : r.titleEn}</strong><p class="story-p">${lang === 'zh' ? r.detailZh : r.detailEn}</p></div></div>`).join('')}</div>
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
        <div class="modal-head"><div><span class="modal-kicker">🎨 Studio Gallery</span><h2 class="modal-title">${txt.galleryTitle}</h2><p class="muted-line">${txt.galleryHint}</p></div></div>
        <div class="modal-body"><div class="gallery-grid">
          ${cfg.illustrations.map((art, idx) => `<button type="button" class="gallery-card" data-art-idx="${idx}">
            <div class="gallery-thumb-wrap"><img src="${art.image}" alt="${lang === 'zh' ? art.titleZh : art.titleEn}" loading="lazy" /></div>
            <div class="gallery-caption"><strong>${lang === 'zh' ? art.titleZh : art.titleEn}</strong><span>${lang === 'zh' ? art.mediumZh : art.mediumEn}</span></div>
          </button>`).join('')}
        </div></div>
      `;
    } else if (state.activeModal === 'cat') {
      const cat = cfg.catProfile;
      const moods = lang === 'zh' ? cat.moodLinesZh : cat.moodLinesEn;
      bodyHtml = `
        <div class="modal-head"><div><span class="modal-kicker">🐱 Cat Guide</span><h2 class="modal-title">${lang === 'zh' ? cat.nameZh : cat.nameEn}</h2><p class="muted-line">${lang === 'zh' ? cat.bioZh : cat.bioEn}</p></div></div>
        <div class="modal-body">
          <div class="cat-pet-banner">
            <div class="cat-speech" id="cat-speech-box">“${moods[state.catPets % moods.length]}”</div>
            <div class="cat-pet-actions">
              <button type="button" class="btn-primary" id="btn-pet-cat">${txt.petCatBtn}</button>
              <span class="muted-line">${txt.petsCount} <strong id="cat-pet-num">${state.catPets}</strong> ${txt.petsUnit}</span>
            </div>
          </div>
          <h3 class="sub-heading">${txt.catAlbumTitle}</h3>
          <div class="cat-album-grid">${cat.photos.map((ph) => `<figure class="cat-photo-card"><img src="${ph.image}" alt="" loading="lazy" /><figcaption>${lang === 'zh' ? ph.captionZh : ph.captionEn}</figcaption></figure>`).join('')}</div>
        </div>
      `;
    } else if (state.activeModal === 'music') {
      bodyHtml = `
        <div class="modal-head"><div><span class="modal-kicker">🎸 Acoustic Corner</span><h2 class="modal-title">${txt.musicTitle}</h2><p class="muted-line">${txt.musicSub}</p></div></div>
        <div class="modal-body">
          <p class="muted-line">${txt.musicTry}</p>
          <div class="chord-jam-row">${['C', 'G', 'Am', 'F'].map((ch) => `<button type="button" class="chord-pad" data-strum-ch="${ch}"><strong>${ch}</strong><span>♪</span></button>`).join('')}</div>
          <div class="portal-card">
            <div><span class="badge-chip">Live Vibe Coding Project</span><h3>${txt.musicPortalTitle}</h3><p class="story-p">${txt.musicPortalDesc}</p></div>
            <a href="https://stringstudio.app" target="_blank" rel="noopener" class="btn-primary btn-lg">${txt.musicPortalBtn}</a>
          </div>
        </div>
      `;
    } else if (state.activeModal === 'balcony') {
      const notes = lang === 'zh' ? cfg.roseDiary.notesZh : cfg.roseDiary.notesEn;
      bodyHtml = `
        <div class="modal-head"><div><span class="modal-kicker">🌹 Rose Garden</span><h2 class="modal-title">${txt.balconyTitle}</h2></div></div>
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
        <div class="modal-head"><div><span class="modal-kicker">🕹️ Mini-Game</span><h2 class="modal-title">${txt.arcadeTitle}</h2><p class="muted-line">${txt.arcadeHelp}</p></div></div>
        <div class="modal-body arcade-body">
          <div class="arcade-hud"><span>${txt.arcadeScore}: <strong id="arc-score">0</strong></span><span>${txt.arcadeTime}: <strong id="arc-time">30s</strong></span><span>${txt.arcadeBest}: <strong id="arc-best">0</strong></span></div>
          <canvas id="arcade-canvas" class="arcade-canvas"></canvas>
          <div class="arcade-controls"><button type="button" class="btn-primary" id="btn-arcade-start">${txt.arcadeStart}</button><span id="arc-status" class="muted-line"></span></div>
        </div>
      `;
    }

    backdrop.innerHTML = `<div class="studio-modal" role="dialog" aria-modal="true"><button type="button" class="modal-close" id="modal-close-btn" aria-label="${txt.close}">✕</button>${bodyHtml}</div>`;
    backdrop.classList.add('is-open');
    backdrop.querySelector('#modal-close-btn').onclick = closeModal;
    backdrop.onclick = (e) => { if (e.target === backdrop) closeModal(); };

    backdrop.querySelectorAll('[data-dtab]').forEach((b) => { b.onclick = () => { state.deskTab = b.dataset.dtab; renderModalContent(); }; });
    backdrop.querySelectorAll('[data-art-idx]').forEach((b) => { b.onclick = () => openLightbox(cfg.illustrations[Number(b.dataset.artIdx)]); });
    backdrop.querySelector('#btn-pet-cat')?.addEventListener('click', () => {
      state.catPets += 1; soundFx.playCatMeow();
      const moods = lang === 'zh' ? cfg.catProfile.moodLinesZh : cfg.catProfile.moodLinesEn;
      backdrop.querySelector('#cat-speech-box').textContent = `“${moods[state.catPets % moods.length]}”`;
      backdrop.querySelector('#cat-pet-num').textContent = String(state.catPets);
    });
    backdrop.querySelectorAll('[data-strum-ch]').forEach((b) => {
      b.onclick = () => { soundFx.strumChord(b.dataset.strumCh); b.classList.remove('is-ringing'); void b.getBoundingClientRect(); b.classList.add('is-ringing'); };
    });
    backdrop.querySelector('#btn-water-rose')?.addEventListener('click', () => {
      world?.addBloomedRose(); soundFx.playWaterSparkle();
      backdrop.querySelector('#rose-count-val').textContent = String(world.getBloomedCount());
    });
    backdrop.querySelectorAll('[data-set-time]').forEach((b) => { b.onclick = () => { setTimeOfDay(b.dataset.setTime); renderModalContent(); }; });

    if (state.activeModal === 'arcade') {
      const canvas = backdrop.querySelector('#arcade-canvas'), startBtn = backdrop.querySelector('#btn-arcade-start'), statusEl = backdrop.querySelector('#arc-status');
      activeArcade = mountArcadeGame(canvas, {
        soundFx, lang,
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

  function updateLanguageUI() {
    const txt = t(), lang = state.lang;
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.getElementById('hdr-brand').textContent = txt.brand;
    document.getElementById('hdr-sub').textContent = txt.subtitle;
    document.getElementById('btn-lang').textContent = lang === 'zh' ? 'EN' : '中文';
    document.getElementById('disc-lbl').textContent = txt.discovered;
    document.querySelector('[data-hdr-time="day"]').textContent = txt.day;
    document.querySelector('[data-hdr-time="sunset"]').textContent = txt.sunset;
    document.querySelector('[data-hdr-time="night"]').textContent = txt.night;
    document.getElementById('cat-chat-input').placeholder = txt.catPlaceholder;
    document.getElementById('cat-chat-send').textContent = txt.sendBtn;
    HOTSPOTS.forEach((h) => {
      const pinLbl = document.querySelector(`[data-hotspot-pin="${h.id}"] .pin-label`);
      if (pinLbl) pinLbl.textContent = lang === 'zh' ? h.labelZh : h.labelEn;
    });
    renderQuickReplies();
    if (world?.getPose() === 'sleeping') setCatDialogue(txt.sleepWhisper);
    else setCatDialogue(txt.catGreeting);
    if (state.activeModal) renderModalContent();
  }

  // Render Shell
  const txt = t();
  document.body.dataset.time = state.timeOfDay;
  root.innerHTML = `
    <div class="studio-shell">
      <header class="top-hud">
        <div class="hud-brand">
          <div class="brand-emblem">🐱</div>
          <div>
            <h1 id="hdr-brand">${txt.brand}</h1>
            <p id="hdr-sub">${txt.subtitle}</p>
          </div>
        </div>
        <div class="hud-controls">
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

      <main class="world-frame">
        <div class="world-stage" id="world-stage">
          <img src="${SITE_CONFIG.sceneImage}" alt="Yige's Sunlit Studio" class="world-bg-img" draggable="false" />
          <canvas id="world-canvas" class="world-canvas"></canvas>

          <div class="hotspots-layer">
            ${HOTSPOTS.map((h) => `<button type="button" class="hotspot-pin" data-hotspot-pin="${h.id}" style="left:${h.xPct}%;top:${h.yPct}%;">
              <span class="pin-dot">${h.icon}</span>
              <span class="pin-label">${h.labelZh}</span>
            </button>`).join('')}
          </div>

          <!-- Animated Cat Guide Actor & Live Speech Bubble -->
          <div class="cat-bubble" id="cat-bubble"></div>
          <div class="cat-actor" id="cat-actor" role="button" tabindex="0" aria-label="Cat Guide"></div>

          <div class="studio-toast" id="studio-toast"></div>
        </div>
      </main>

      <!-- Cat Guide Interactive Dialogue Concierge Bar -->
      <section class="cat-concierge-panel" aria-label="Cat Guide Dialogue">
        <div class="concierge-head">
          <span class="concierge-avatar">🐱</span>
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

  const stageEl = document.getElementById('world-stage');
  const canvasEl = document.getElementById('world-canvas');
  const catEl = document.getElementById('cat-actor');
  const bubbleEl = document.getElementById('cat-bubble');

  world = createWorldEngine({
    stageEl,
    canvasEl,
    catEl,
    bubbleEl,
    soundFx,
    onOpenZone: openZoneModal,
    onWakeUp: () => setCatDialogue(t().catGreeting),
  });

  // Show sleepy whisper initially, then gently wake up the cat after 1.6s to greet the visitor!
  world.say(txt.sleepWhisper);
  setTimeout(() => {
    if (world.getPose() === 'sleeping') {
      world.wakeUp(t().catGreeting, false);
    }
  }, 1600);

  // Clicking the cat wakes it up or pets it!
  catEl.addEventListener('click', (e) => {
    e.stopPropagation();
    if (world.getPose() === 'sleeping') {
      world.wakeUp(t().catGreeting, true);
    } else {
      state.catPets += 1;
      soundFx.playCatMeow();
      const moods = state.lang === 'zh' ? SITE_CONFIG.catProfile.moodLinesZh : SITE_CONFIG.catProfile.moodLinesEn;
      setCatDialogue(moods[state.catPets % moods.length]);
    }
  });

  // Click anywhere on floor -> cat trots there!
  stageEl.addEventListener('click', (e) => {
    if (e.target.closest('.hotspot-pin') || e.target.closest('.cat-actor')) return;
    const rect = stageEl.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    world.walkTo(xPct, yPct, {});
  });

  // Click a hotspot pin -> cat trots over & presents it!
  document.querySelectorAll('[data-hotspot-pin]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const h = HOTSPOTS.find((x) => x.id === btn.dataset.hotspotPin);
      if (!h) return;
      const line = state.lang === 'zh' ? `跟我来 ${h.labelZh}～ ${h.icon}` : `Follow me to ${h.labelEn}! ${h.icon}`;
      setCatDialogue(line);
      world.guideToZone(h.id, line);
    });
  });

  // Free-text submit to Cat Guide
  document.getElementById('cat-chat-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = document.getElementById('cat-chat-input');
    const val = inp.value;
    inp.value = '';
    handleVisitorQuery(val);
  });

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
