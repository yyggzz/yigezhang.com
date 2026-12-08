/**
 * Handmade Cotton-Paper Stationery Sheets for all Interactive Garden Landmarks (yigezhang.com)
 * Harmonized with the Japanese Translucent Watercolor palette (Day, Golden, and Night Lamp modes).
 */

import { SITE_CONFIG } from './siteConfig.js';
import { mountArcadeGame } from './arcadeGame.js';

const FORTUNES = [
  {
    zh: '今日宜在阳光下慢慢喝一杯热茶，所有棘手的 Bug 都会悄悄自己溜走。',
    en: 'Today favors slow sunlit tea — every stubborn bug will quietly tiptoe away.',
    tagZh: '大吉 · 零 Bug 猫签',
    tagEn: 'Lucky · Zero-Bug Charm',
  },
  {
    zh: '花园里的粉色玫瑰正在悄悄打苞，你用心打磨的小作品也快开出花啦。',
    en: 'Pink roses are quietly budding — the craft you are tending is about to bloom.',
    tagZh: '上吉 · 灵感开花',
    tagEn: 'Blooming Inspiration',
  },
  {
    zh: '今天适合弹一段轻松的 C - G - Am - F，把烦恼统统揉进晚风里。',
    en: 'Strum a gentle C – G – Am – F progression today and let the breeze carry the rest.',
    tagZh: '中吉 · 弦律微风',
    tagEn: 'Melodic Breeze',
  },
  {
    zh: '小橘猫在踏脚石地毯上伸了个大懒腰：提醒你记得抬头歇一会儿眼睛。',
    en: 'The ginger cat stretched across the woven rug — a gentle reminder to rest your eyes.',
    tagZh: '暖吉 · 呼噜小憩',
    tagEn: 'Cozy Cat Nap',
  },
  {
    zh: '烤一只刚出炉的牛角包，或者去睡莲池边涂两笔水彩，好运就在慢节奏里。',
    en: 'A warm pastry or two watercolor strokes by the lily pond — good luck hides in slow moments.',
    tagZh: '大吉 · 慢调日常',
    tagEn: 'Slow Everyday Joy',
  },
  {
    zh: '风车转起温柔的春风，今天会收到一封让你嘴角上扬的好消息。',
    en: 'The paper windmill catches a fresh breeze — a smiling piece of news is on its way.',
    tagZh: '上吉 · 春风来信',
    tagEn: 'Spring Postcard',
  },
];

const CHORD_INFO = [
  { name: 'C', labelZh: '清澈明亮', labelEn: 'Bright & Warm', key: '1' },
  { name: 'G', labelZh: '开阔阳光', labelEn: 'Open & Sunny', key: '2' },
  { name: 'Am', labelZh: '温柔抒情', labelEn: 'Soft & Dreamy', key: '3' },
  { name: 'F', labelZh: '治愈微风', labelEn: 'Cozy Breeze', key: '4' },
];

export function createStationModals({ container, soundFx, garden, getLang, getMood, setMood, onCatSpeak }) {
  let currentId = null;
  let activeArcade = null;
  let petCount = 0;
  let roseBlooms = 0;
  let fortuneIdx = Math.floor(Math.random() * FORTUNES.length);
  let studioTab = 'about';
  let lightboxArt = null;

  const isZh = () => getLang() === 'zh';

  function destroyArcade() {
    if (activeArcade) {
      activeArcade.destroy();
      activeArcade = null;
    }
  }

  function close() {
    if (!currentId && !lightboxArt) return;
    destroyArcade();
    currentId = null;
    lightboxArt = null;
    container.innerHTML = '';
    container.classList.remove('is-open');
    garden.setModalOpen(false);
  }

  function open(stationId) {
    destroyArcade();
    currentId = stationId;
    lightboxArt = null;
    garden.setModalOpen(true);
    container.classList.add('is-open');
    render();
  }

  function renderLightbox() {
    if (!lightboxArt) return '';
    const zh = isZh();
    return `
      <div class="lightbox-backdrop" id="art-lightbox" role="dialog" aria-modal="true">
        <div class="lightbox-card">
          <button type="button" class="sheet-close lightbox-close" id="btn-close-lightbox" aria-label="Close">✕</button>
          <img src="${lightboxArt.image}" alt="${zh ? lightboxArt.titleZh : lightboxArt.titleEn}" />
          <div class="lightbox-meta">
            <h3>${zh ? lightboxArt.titleZh : lightboxArt.titleEn}</h3>
            <p class="muted">${zh ? lightboxArt.mediumZh : lightboxArt.mediumEn}</p>
            <p>${zh ? lightboxArt.storyZh : lightboxArt.storyEn}</p>
          </div>
        </div>
      </div>
    `;
  }

  function renderStudioBody() {
    const zh = isZh();
    const { owner, about, projects, resume } = SITE_CONFIG;
    return `
      <div class="sheet-header">
        <span class="sheet-kicker">🏡 ${zh ? '法式奶油画室小楼 · 露台书桌' : 'French Studio House · Terrace Desk'}</span>
        <h2>${zh ? owner.nameZh : owner.nameEn}</h2>
        <p class="sheet-subtitle">${zh ? owner.roleZh : owner.roleEn}</p>
      </div>

      <div class="sheet-tabs" role="tablist">
        <button type="button" class="sheet-tab ${studioTab === 'about' ? 'is-active' : ''}" data-studio-tab="about">
          ${zh ? '✨ 关于我' : '✨ About'}
        </button>
        <button type="button" class="sheet-tab ${studioTab === 'projects' ? 'is-active' : ''}" data-studio-tab="projects">
          ${zh ? '🛠️ 项目作品' : '🛠️ Projects'}
        </button>
        <button type="button" class="sheet-tab ${studioTab === 'resume' ? 'is-active' : ''}" data-studio-tab="resume">
          ${zh ? '📜 经历概览' : '📜 Experience'}
        </button>
      </div>

      ${
        studioTab === 'about'
          ? `
        <div class="sheet-section">
          <p class="lead-greeting">${zh ? about.greetingZh : about.greetingEn}</p>
          ${(zh ? about.paragraphsZh : about.paragraphsEn).map((p) => `<p class="body-para">${p}</p>`).join('')}
          <div class="tag-cloud">
            ${(zh ? about.tagsZh : about.tagsEn).map((tag) => `<span class="paper-tag">${tag}</span>`).join('')}
          </div>
        </div>
      `
          : studioTab === 'projects'
            ? `
        <div class="project-list">
          ${projects
            .map(
              (pr) => `
            <article class="project-card ${pr.featured ? 'is-featured' : ''}">
              <div class="project-top">
                <h3>${zh ? pr.titleZh : pr.titleEn}</h3>
                <span class="paper-badge">${zh ? pr.badgeZh : pr.badgeEn}</span>
              </div>
              <p>${zh ? pr.descZh : pr.descEn}</p>
              <div class="tag-cloud">
                ${pr.tech.map((t) => `<span class="paper-tag small">${t}</span>`).join('')}
              </div>
              <div class="card-actions">
                ${
                  pr.liveUrl
                    ? `<a class="paper-btn primary" href="${pr.liveUrl}" target="_blank" rel="noopener noreferrer">✨ ${zh ? '打开体验' : 'Launch App'} ↗</a>`
                    : ''
                }
                ${
                  pr.repoUrl
                    ? `<a class="paper-btn" href="${pr.repoUrl}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>`
                    : ''
                }
              </div>
            </article>
          `
            )
            .join('')}
        </div>
      `
            : `
        <div class="timeline-list">
          ${resume
            .map(
              (item) => `
            <div class="timeline-item">
              <span class="timeline-period">${item.period}</span>
              <div>
                <h3>${zh ? item.titleZh : item.titleEn}</h3>
                <p>${zh ? item.detailZh : item.detailEn}</p>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      `
      }
    `;
  }

  function renderPondBody() {
    const zh = isZh();
    return `
      <div class="sheet-header">
        <span class="sheet-kicker">🎨 ${zh ? '睡莲池塘木栈台 · 户外水彩画架' : 'Lily Pond Wooden Deck · Watercolor Easel'}</span>
        <h2>${zh ? '水彩与插画小展廊' : 'Watercolor & Illustration Gallery'}</h2>
        <p class="sheet-subtitle">${zh ? '点击画作可放大细看笔触与创作小记（随时可在 siteConfig.js 替换成你的新画作）' : 'Click any artwork to inspect full-screen with its studio note'}</p>
      </div>
      <div class="gallery-grid">
        ${SITE_CONFIG.illustrations
          .map(
            (art) => `
          <button type="button" class="gallery-card" data-art-id="${art.id}">
            <div class="gallery-thumb">
              <img src="${art.image}" alt="${zh ? art.titleZh : art.titleEn}" loading="lazy" />
            </div>
            <div class="gallery-caption">
              <strong>${zh ? art.titleZh : art.titleEn}</strong>
              <span>${zh ? art.storyZh : art.storyEn}</span>
            </div>
          </button>
        `
          )
          .join('')}
      </div>
    `;
  }

  function renderGuitarBody() {
    const zh = isZh();
    const stringStudio = SITE_CONFIG.projects.find((p) => p.id === 'string-studio');
    return `
      <div class="sheet-header">
        <span class="sheet-kicker">🎸 ${zh ? '跨溪木桥畔 · 阳光长椅与木吉他' : 'Streamside Bench · Acoustic Guitar Nook'}</span>
        <h2>${zh ? '花园和弦即兴试弹' : 'Garden Acoustic Chord Jam'}</h2>
        <p class="sheet-subtitle">${zh ? '点击下方和弦卡片（或按键盘 1–4），小橘猫会跟着和弦一起摇摆伴奏！' : 'Click a chord pad (or press keys 1–4) and the paper cat grooves along!'}</p>
      </div>

      <div class="chord-grid">
        ${CHORD_INFO.map(
          (ch) => `
          <button type="button" class="chord-pad" data-chord="${ch.name}">
            <span class="chord-key">${ch.key}</span>
            <strong class="chord-name">${ch.name}</strong>
            <span class="chord-desc">${zh ? ch.labelZh : ch.labelEn}</span>
          </button>
        `
        ).join('')}
      </div>

      <div class="chord-toolbar">
        <button type="button" class="paper-btn" id="btn-strum-prog">
          🎵 ${zh ? '自动连弹 C → G → Am → F' : 'Auto-Strum C → G → Am → F'}
        </button>
      </div>

      ${
        stringStudio
          ? `
        <div class="portal-banner">
          <div>
            <span class="paper-badge">${zh ? stringStudio.badgeZh : stringStudio.badgeEn}</span>
            <h3>${zh ? stringStudio.titleZh : stringStudio.titleEn}</h3>
            <p>${zh ? stringStudio.descZh : stringStudio.descEn}</p>
          </div>
          <a class="paper-btn primary" href="${stringStudio.liveUrl}" target="_blank" rel="noopener noreferrer">
            🎸 ${zh ? '前往 stringstudio.app' : 'Visit stringstudio.app'} ↗
          </a>
        </div>
      `
          : ''
      }
    `;
  }

  function renderConservatoryBody() {
    const zh = isZh();
    const mood = getMood();
    return `
      <div class="sheet-header">
        <span class="sheet-kicker">🌹 ${zh ? '淡鼠尾草绿玻璃花房 · 玫瑰拱门' : 'Pale-Sage Glass Conservatory · Rose Arch'}</span>
        <h2>${zh ? '春日玫瑰园艺日记' : 'Spring Rose Gardening Diary'}</h2>
        <p class="sheet-subtitle">${zh ? '给花房浇水，亲眼在 3D 纸艺花园里种出新的立体纸雕玫瑰丛！' : 'Water the conservatory to pop up brand-new 3D cardstock roses right inside the live garden!'}</p>
      </div>

      <div class="rose-action-bar">
        <button type="button" class="paper-btn primary" id="btn-bloom-rose">
          💧 ${zh ? `浇水催开 3D 纸艺玫瑰（已种下 ${roseBlooms} 丛）` : `Water & Bloom 3D Rose (${roseBlooms} planted)`}
        </button>
        <div class="mood-mini-group">
          <button type="button" class="paper-btn ${mood === 'day' ? 'is-selected' : ''}" data-sheet-mood="day">☀️ ${zh ? '晨光' : 'Day'}</button>
          <button type="button" class="paper-btn ${mood === 'golden' ? 'is-selected' : ''}" data-sheet-mood="golden">🌇 ${zh ? '日落' : 'Golden'}</button>
          <button type="button" class="paper-btn ${mood === 'night' ? 'is-selected' : ''}" data-sheet-mood="night">🌙 ${zh ? '夜灯' : 'Night'}</button>
        </div>
      </div>

      <ul class="diary-list">
        ${(zh ? SITE_CONFIG.roseDiary.notesZh : SITE_CONFIG.roseDiary.notesEn)
          .map((line) => `<li>🌸 ${line}</li>`)
          .join('')}
      </ul>
    `;
  }

  function renderCatBody() {
    const zh = isZh();
    const { catProfile } = SITE_CONFIG;
    const moodLines = zh ? catProfile.moodLinesZh : catProfile.moodLinesEn;
    const quote = moodLines[petCount % moodLines.length];
    return `
      <div class="sheet-header">
        <span class="sheet-kicker">🐾 ${zh ? '踏脚石小广场 · 编织地毯' : 'Stepping-Stone Patio · Woven Rug'}</span>
        <h2>${zh ? catProfile.nameZh : catProfile.nameEn}</h2>
        <p class="sheet-subtitle">${zh ? catProfile.bioZh : catProfile.bioEn}</p>
      </div>

      <div class="cat-pet-box">
        <img class="cat-avatar" src="./assets/paper/cat-nap.webp" alt="Ginger tabby cat" />
        <div class="cat-pet-info">
          <p class="cat-quote" id="cat-pet-quote">“${quote}”</p>
          <button type="button" class="paper-btn primary" id="btn-pet-cat">
            🧡 ${zh ? `撸一下小橘猫（已摸 ${petCount} 次）` : `Pet the Cat (${petCount} pets)`}
          </button>
        </div>
      </div>

      <div class="gallery-grid two-col">
        ${catProfile.photos
          .map(
            (ph, idx) => `
          <div class="photo-Polaroid">
            <img src="${ph.image}" alt="Cat photo ${idx + 1}" loading="lazy" />
            <p>${zh ? ph.captionZh : ph.captionEn}</p>
          </div>
        `
          )
          .join('')}
      </div>
    `;
  }

  function renderPicnicBody() {
    const zh = isZh();
    return `
      <div class="sheet-header">
        <span class="sheet-kicker">🧺 ${zh ? '风车前大号格纹野餐垫 · 编织野餐篮' : 'Windmill Meadow · Gingham Picnic Blanket'}</span>
        <h2>${zh ? '玫瑰与萤火虫大作战' : 'Rose & Firefly Picnic Catcher'}</h2>
        <p class="sheet-subtitle">${zh ? '滑动鼠标 / 触屏或按左右方向键，用小猫野餐篮接住飘落的玫瑰 🌹、音符 🎵 和萤火虫 ✨，躲开乌云 🌧️！' : 'Move mouse, touch, or Arrow keys to catch 🌹 🎵 ✨ in the cat picnic basket and dodge 🌧️!'}</p>
      </div>

      <div class="arcade-wrap">
        <div class="arcade-hud">
          <span>${zh ? '得分' : 'Score'}: <strong id="gm-score">0</strong></span>
          <span>${zh ? '连击' : 'Combo'}: <strong id="gm-combo">0</strong></span>
          <span>${zh ? '时间' : 'Time'}: <strong id="gm-time">30</strong>s</span>
          <span>${zh ? '最高' : 'Best'}: <strong id="gm-best">0</strong></span>
        </div>
        <canvas id="picnic-game-canvas" class="arcade-canvas"></canvas>
        <div class="arcade-controls">
          <button type="button" class="paper-btn primary" id="btn-start-game">
            🧺 ${zh ? '开始 30 秒野餐接花' : 'Start 30s Catch Game'}
          </button>
        </div>
      </div>
    `;
  }

  function renderPostboxBody() {
    const zh = isZh();
    const { owner } = SITE_CONFIG;
    const f = FORTUNES[fortuneIdx];
    return `
      <div class="sheet-header">
        <span class="sheet-kicker">📮 ${zh ? '小径转角 · 法式复古浅蓝邮筒' : 'Footpath Bend · Vintage French Postbox'}</span>
        <h2>${zh ? '花园来信 & 今日好运猫签' : 'Garden Postbox & Lucky Cat Note'}</h2>
        <p class="sheet-subtitle">${zh ? '抽一张今天的纸艺好运猫签，或者随时给我写信交流！' : 'Draw a daily lucky cat fortune card, or drop me a note anytime!'}</p>
      </div>

      <div class="fortune-card" id="fortune-card">
        <span class="paper-badge">${zh ? f.tagZh : f.tagEn}</span>
        <p class="fortune-text">${zh ? f.zh : f.en}</p>
        <button type="button" class="paper-btn" id="btn-draw-fortune">
          🎴 ${zh ? '再抽一张今日猫签' : 'Draw Another Cat Fortune'}
        </button>
      </div>

      <div class="contact-card">
        <h3>${zh ? '联系艺格 · Say Hello' : 'Get in Touch'}</h3>
        <div class="contact-links">
          <button type="button" class="paper-btn primary" id="btn-copy-email" data-email="${owner.email}">
            ✉️ ${owner.email} · ${zh ? '点击复制' : 'Copy Email'}
          </button>
          <a class="paper-btn" href="${owner.githubUrl}" target="_blank" rel="noopener noreferrer">
            🐙 GitHub (${owner.githubHandle}) ↗
          </a>
          <a class="paper-btn" href="https://stringstudio.app" target="_blank" rel="noopener noreferrer">
            🎸 stringstudio.app ↗
          </a>
        </div>
      </div>
    `;
  }

  function render() {
    if (!currentId) return;
    let body = '';
    if (currentId === 'studio') body = renderStudioBody();
    else if (currentId === 'pond') body = renderPondBody();
    else if (currentId === 'guitar') body = renderGuitarBody();
    else if (currentId === 'conservatory') body = renderConservatoryBody();
    else if (currentId === 'cat') body = renderCatBody();
    else if (currentId === 'picnic') body = renderPicnicBody();
    else if (currentId === 'postbox') body = renderPostboxBody();

    container.innerHTML = `
      <div class="sheet-backdrop" id="sheet-backdrop">
        <section class="station-sheet" role="dialog" aria-modal="true">
          <button type="button" class="sheet-close" id="btn-sheet-close" aria-label="Close">✕</button>
          <div class="sheet-scroll">${body}</div>
        </section>
      </div>
      ${renderLightbox()}
    `;

    bindEvents();
  }

  function bindEvents() {
    const backdrop = container.querySelector('#sheet-backdrop');
    const closeBtn = container.querySelector('#btn-sheet-close');
    backdrop?.addEventListener('click', (e) => {
      if (e.target === backdrop) close();
    });
    closeBtn?.addEventListener('click', close);

    // Studio tabs
    container.querySelectorAll('[data-studio-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        studioTab = btn.dataset.studioTab;
        soundFx.playPaperPop(1);
        render();
      });
    });

    // Pond gallery lightbox
    container.querySelectorAll('[data-art-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        lightboxArt = SITE_CONFIG.illustrations.find((a) => a.id === btn.dataset.artId) || null;
        soundFx.playBrushSwish();
        render();
      });
    });
    container.querySelector('#btn-close-lightbox')?.addEventListener('click', () => {
      lightboxArt = null;
      render();
    });
    container.querySelector('#art-lightbox')?.addEventListener('click', (e) => {
      if (e.target.id === 'art-lightbox') {
        lightboxArt = null;
        render();
      }
    });

    // Guitar chord pads
    container.querySelectorAll('[data-chord]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ch = btn.dataset.chord;
        soundFx.strumChord(ch);
        garden.pulseCat();
        btn.classList.add('is-strummed');
        setTimeout(() => btn.classList.remove('is-strummed'), 260);
      });
    });
    container.querySelector('#btn-strum-prog')?.addEventListener('click', () => {
      ['C', 'G', 'Am', 'F'].forEach((ch, idx) => {
        setTimeout(() => {
          soundFx.strumChord(ch);
          garden.pulseCat();
          const pad = container.querySelector(`[data-chord="${ch}"]`);
          pad?.classList.add('is-strummed');
          setTimeout(() => pad?.classList.remove('is-strummed'), 320);
        }, idx * 520);
      });
    });

    // Conservatory live 3D rose blooming & lighting switch
    container.querySelector('#btn-bloom-rose')?.addEventListener('click', () => {
      roseBlooms = garden.bloomRose();
      soundFx.playWaterSparkle();
      onCatSpeak?.(
        isZh()
          ? `🌹 第 ${roseBlooms} 丛立体玫瑰在花园里盛开啦！`
          : `🌹 Blooming 3D rose bush #${roseBlooms} popped up in the garden!`
      );
      render();
    });
    container.querySelectorAll('[data-sheet-mood]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setMood(btn.dataset.sheetMood);
        render();
      });
    });

    // Cat petting
    container.querySelector('#btn-pet-cat')?.addEventListener('click', () => {
      petCount++;
      soundFx.playCatMeow();
      garden.pulseCat();
      const lines = isZh() ? SITE_CONFIG.catProfile.moodLinesZh : SITE_CONFIG.catProfile.moodLinesEn;
      onCatSpeak?.(lines[petCount % lines.length]);
      render();
    });

    // Picnic Rose & Firefly Catcher mini-game
    const canvas = container.querySelector('#picnic-game-canvas');
    if (canvas) {
      const scoreEl = container.querySelector('#gm-score');
      const comboEl = container.querySelector('#gm-combo');
      const timeEl = container.querySelector('#gm-time');
      const bestEl = container.querySelector('#gm-best');
      const startBtn = container.querySelector('#btn-start-game');

      activeArcade = mountArcadeGame(canvas, {
        soundFx,
        lang: getLang(),
        onStatsUpdate({ score, timeLeft, combo, best }) {
          if (scoreEl) scoreEl.textContent = String(score);
          if (comboEl) comboEl.textContent = String(combo);
          if (timeEl) timeEl.textContent = String(timeLeft);
          if (bestEl) bestEl.textContent = String(best);
        },
        onGameOver({ score, best }) {
          if (startBtn) {
            startBtn.textContent = isZh()
              ? `🎉 得分 ${score}（最高 ${best}）· 再玩一次`
              : `🎉 Score ${score} (Best ${best}) · Play Again`;
          }
          garden.pulseCat();
        },
      });
      startBtn?.addEventListener('click', () => {
        soundFx.playChime(659);
        activeArcade?.start();
      });
    }

    // Postbox fortune draw & email copy
    container.querySelector('#btn-draw-fortune')?.addEventListener('click', () => {
      fortuneIdx = (fortuneIdx + 1 + Math.floor(Math.random() * (FORTUNES.length - 1))) % FORTUNES.length;
      soundFx.playPaperFlip();
      garden.pulseCat();
      render();
    });
    container.querySelector('#btn-copy-email')?.addEventListener('click', (e) => {
      const btn = e.currentTarget;
      const email = btn.dataset.email;
      navigator.clipboard?.writeText(email).catch(() => {});
      soundFx.playChime(880);
      btn.textContent = isZh() ? `✅ 已复制 ${email}` : `✅ Copied ${email}`;
    });
  }

  // Global keyboard shortcuts while modal is open (Escape closes, 1-4 strums guitar chords!)
  window.addEventListener('keydown', (e) => {
    if (!currentId) return;
    if (e.code === 'Escape') {
      e.preventDefault();
      if (lightboxArt) {
        lightboxArt = null;
        render();
      } else {
        close();
      }
      return;
    }
    if (currentId === 'guitar' && ['1', '2', '3', '4'].includes(e.key)) {
      const idx = Number(e.key) - 1;
      const ch = CHORD_INFO[idx]?.name;
      if (ch) {
        soundFx.strumChord(ch);
        garden.pulseCat();
        const pad = container.querySelector(`[data-chord="${ch}"]`);
        pad?.classList.add('is-strummed');
        setTimeout(() => pad?.classList.remove('is-strummed'), 260);
      }
    }
  });

  return {
    open,
    close,
    refresh() {
      if (currentId) render();
    },
    isOpen: () => Boolean(currentId),
  };
}
