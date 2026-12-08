/**
 * Main Entry: Yige's Interactive Spring Rose Garden Paper World (yigezhang.com)
 * Connects the 3D papercraft garden + walking/180°-flipping/acting Paper-Cut Cat
 * + tactile Web Audio SFX + handmade cotton-paper interactive station sheets.
 */

import { mountSpringGarden } from './springGardenScene.js';
import { StudioSoundFx } from './soundFx.js';
import { createStationModals } from './stationModals.js';

const STATIONS = [
  {
    id: 'studio',
    icon: '🏡',
    shortZh: '画室小楼',
    shortEn: 'Studio',
    tipZh: '法式小楼 & 露台书桌 · 关于艺格与作品',
    tipEn: 'Studio House & Terrace · About & Projects',
    walkZh: '哒哒哒～ 去露台书桌敲代码！',
    walkEn: 'Trotting up to the terrace laptop!',
    arriveZh: '敲敲键盘，欢迎看看艺格的作品和经历 ⌨️',
    arriveEn: 'Typing away! Explore Yige’s bio & projects ⌨️',
  },
  {
    id: 'pond',
    icon: '🎨',
    shortZh: '池塘画架',
    shortEn: 'Gallery',
    tipZh: '睡莲池塘木栈台 · 水彩与插画展廊',
    tipEn: 'Lily Pond Deck · Watercolor Gallery',
    walkZh: '走上木栈台，去睡莲池边画水彩～',
    walkEn: 'Stepping onto the pond deck to paint!',
    arriveZh: '沾一点春天的颜料，来逛水彩小展廊吧 🎨',
    arriveEn: 'Dipping the brush — welcome to the gallery 🎨',
  },
  {
    id: 'guitar',
    icon: '🎸',
    shortZh: '吉他长椅',
    shortEn: 'Guitar',
    tipZh: '跨溪木桥畔长椅 · 和弦试弹 & stringstudio.app',
    tipEn: 'Streamside Bench · Chord Jam & String Studio',
    walkZh: '过木拱桥咯～ 去长椅旁弹吉他！',
    walkEn: 'Crossing the wooden bridge to strum guitar!',
    arriveZh: '叮咚～ 来弹一段 C - G - Am - F 吧 🎸',
    arriveEn: 'Strum along — C, G, Am, F by the stream 🎸',
  },
  {
    id: 'conservatory',
    icon: '🌹',
    shortZh: '玻璃花房',
    shortEn: 'Roses',
    tipZh: '淡鼠尾草绿玻璃花房 · 玫瑰日记 & 浇花开花',
    tipEn: 'Glass Conservatory · Rose Diary & Bloom 3D Roses',
    walkZh: '穿过木桥去玻璃花房给玫瑰浇水～',
    walkEn: 'Heading over the bridge to water the roses!',
    arriveZh: '提好小水壶啦，点一下可以种出 3D 玫瑰哦 🌹',
    arriveEn: 'Watering can ready — bloom a new 3D rose! 🌹',
  },
  {
    id: 'cat',
    icon: '🐾',
    shortZh: '橘猫地毯',
    shortEn: 'Cat',
    tipZh: '中央踏脚石地毯 · 撸猫 & 猫咪相册',
    tipEn: 'Woven Rug Patio · Pet Cat & Photo Album',
    walkZh: '回编织地毯上晒太阳打盹～',
    walkEn: 'Heading back to the woven rug for a sunbeam nap~',
    arriveZh: '呼噜呼噜… 欢迎来摸摸我 🐾',
    arriveEn: 'Purrrr… come say hi and give me pets 🐾',
  },
  {
    id: 'picnic',
    icon: '🧺',
    shortZh: '野餐篮',
    shortEn: 'Picnic',
    tipZh: '风车前大号野餐垫 · 玫瑰与萤火虫小游戏',
    tipEn: 'Windmill Picnic Blanket · Rose Catcher Game',
    walkZh: '去风车前的格纹野餐垫玩接花小游戏！',
    walkEn: 'Off to the gingham picnic blanket to play!',
    arriveZh: '野餐篮准备好了，一起接玫瑰和萤火虫吧 🧺',
    arriveEn: 'Picnic basket ready — let’s catch roses & fireflies 🧺',
  },
  {
    id: 'postbox',
    icon: '📮',
    shortZh: '复古邮筒',
    shortEn: 'Postbox',
    tipZh: '法式复古浅蓝邮筒 · 抽今日好运猫签 & 联系艺格',
    tipEn: 'French Postbox · Lucky Cat Fortune & Contact',
    walkZh: '看看浅蓝邮筒里有没有新来信～',
    walkEn: 'Checking the pastel-blue postbox for mail~',
    arriveZh: '叮～ 抽一张今天的纸艺好运猫签吧 📮',
    arriveEn: 'You’ve got mail — draw today’s lucky cat note 📮',
  },
  {
    id: 'windmill',
    icon: '🌬️',
    shortZh: '风车亭',
    shortEn: 'Windmill',
    tipZh: '坡顶迷你纸艺风车小亭 · 吹起春日微风',
    tipEn: 'Paper Windmill Pavilion · Spin Spring Breeze',
    walkZh: '跑去小坡顶看纸艺风车转呀转～',
    walkEn: 'Trotting up to the paper windmill pavilion~',
    arriveZh: '呼—— 春日微风吹起，纸风车转起来啦 🌬️🌸',
    arriveEn: 'Whoosh~ Fresh spring breeze spinning the sails 🌬️🌸',
  },
];

const STATION_MAP = Object.fromEntries(STATIONS.map((s) => [s.id, s]));

const I18N = {
  zh: {
    brand: '艺格的春日玫瑰花园',
    subtitle: '点击景点让小猫漫步 · WASD 自由散步 · 点空白处或按空格键折叠纸艺',
    day: '☀️ 春日晨光',
    golden: '🌇 暖橘日落',
    night: '🌙 暖灯夜色',
    welcome: '喵～ 点任意景点，我就走过去表演给你看！(也可按方向键散步)',
  },
  en: {
    brand: "Yige's Spring Rose Garden",
    subtitle: 'Click landmarks to guide the cat · WASD to stroll · Click ground or Space to fold',
    day: '☀️ Spring Day',
    golden: '🌇 Golden',
    night: '🌙 Night Lamp',
    welcome: 'Meow~ Click any landmark and I’ll trot over & perform! (Or use WASD)',
  },
};

async function init() {
  const hudRoot = document.getElementById('hud-root');
  const soundFx = new StudioSoundFx();
  const garden = await mountSpringGarden({ soundFx });

  const urlMood = new URLSearchParams(location.search).get('mood');
  const state = {
    lang: 'zh',
    mood: ['day', 'golden', 'night'].includes(urlMood) ? urlMood : 'day',
    muted: false,
    activeStation: 'cat',
  };

  const t = () => I18N[state.lang];
  const isZh = () => state.lang === 'zh';
  document.body.dataset.time = state.mood;

  hudRoot.innerHTML = `
    <div class="hud-overlay">
      <header class="diorama-hud-top">
        <div class="diorama-brand">
          <div class="brand-seal" aria-hidden="true">
            <img src="./assets/paper/cat-walk.webp" alt="" />
          </div>
          <div>
            <h1 id="hdr-brand">${t().brand}</h1>
            <p id="hdr-sub">${t().subtitle}</p>
          </div>
        </div>

        <div class="diorama-controls">
          <div class="time-pill-group" role="group" aria-label="Lighting">
            <button type="button" class="paper-pill ${state.mood === 'day' ? 'is-active' : ''}" data-mood-btn="day">${t().day}</button>
            <button type="button" class="paper-pill ${state.mood === 'golden' ? 'is-active' : ''}" data-mood-btn="golden">${t().golden}</button>
            <button type="button" class="paper-pill ${state.mood === 'night' ? 'is-active' : ''}" data-mood-btn="night">${t().night}</button>
          </div>
          <button type="button" class="paper-icon-btn" id="btn-mute" title="Toggle Sound" aria-label="Toggle Sound">🔊</button>
          <button type="button" class="paper-icon-btn" id="btn-lang">EN</button>
        </div>
      </header>

      <div class="hover-tooltip" id="hover-tooltip" aria-hidden="true"></div>
      <div class="cat-bubble" id="cat-bubble" aria-live="polite"></div>

      <nav class="station-dock" id="station-dock" aria-label="Garden Landmarks">
        ${STATIONS.map(
          (st) => `
          <button type="button" class="dock-btn ${st.id === state.activeStation ? 'is-active' : ''}" data-dock-station="${st.id}" title="${st.tipZh}">
            <span class="dock-icon">${st.icon}</span>
            <span class="dock-label">${st.shortZh}</span>
          </button>
        `
        ).join('')}
      </nav>

      <div class="modal-host" id="modal-host"></div>
    </div>
  `;

  const hoverTooltip = document.getElementById('hover-tooltip');
  const catBubble = document.getElementById('cat-bubble');
  const modalHost = document.getElementById('modal-host');

  // Stop pointer propagation on HUD chrome so clicking buttons doesn't trigger canvas fold
  hudRoot.querySelectorAll('.diorama-brand, .diorama-controls, .station-dock, .modal-host').forEach((el) => {
    el.addEventListener('pointerdown', (e) => e.stopPropagation());
    el.addEventListener('click', (e) => e.stopPropagation());
  });

  const snapSec = Number(new URLSearchParams(location.search).get('snapshot'));
  const isSnapshotMode = snapSec > 0;

  function stepSnapshot(deltaSec) {
    if (!isSnapshotMode || !window.__papercraft?.step) return;
    window.__papercraft.step(deltaSec);
  }

  // 3D-tracked Cat Speech Bubble
  let bubbleTimer = null;
  let bubbleVisible = false;

  function updateBubblePosition() {
    if (bubbleVisible && !modals.isOpen()) {
      const pos = garden.getCatScreenPos();
      if (pos.visible) {
        const clampedX = Math.max(120, Math.min(window.innerWidth - 120, pos.x));
        const clampedY = Math.max(88, Math.min(window.innerHeight - 108, pos.y - 14));
        catBubble.style.transform = `translate3d(${clampedX}px, ${clampedY}px, 0) translate(-50%, -100%)`;
        catBubble.style.opacity = '';
      } else {
        catBubble.style.opacity = '0';
      }
    }
  }

  function showCatBubble(text, duration = 3600) {
    if (!text) return;
    catBubble.textContent = text;
    bubbleVisible = true;
    updateBubblePosition();
    catBubble.classList.add('is-visible');
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => {
      catBubble.classList.remove('is-visible');
      bubbleVisible = false;
    }, duration);
  }

  garden.onFrame(updateBubblePosition);

  function setMood(mode) {
    state.mood = mode;
    document.body.dataset.time = mode;
    garden.setMood(mode);
    hudRoot.querySelectorAll('[data-mood-btn]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.moodBtn === mode);
    });
    stepSnapshot(0.05);
  }

  function setActiveDock(id) {
    state.activeStation = id;
    hudRoot.querySelectorAll('[data-dock-station]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.dockStation === id);
    });
  }

  const modals = createStationModals({
    container: modalHost,
    soundFx,
    garden: {
      ...garden,
      bloomRose() {
        const count = garden.bloomRose();
        stepSnapshot(1.2);
        return count;
      },
    },
    getLang: () => state.lang,
    getMood: () => state.mood,
    setMood,
    onCatSpeak: (line) => showCatBubble(line, 3600),
  });

  function updateLanguage() {
    const txt = t();
    const zh = isZh();
    document.documentElement.lang = zh ? 'zh-CN' : 'en';
    document.getElementById('hdr-brand').textContent = txt.brand;
    document.getElementById('hdr-sub').textContent = txt.subtitle;
    document.querySelector('[data-mood-btn="day"]').textContent = txt.day;
    document.querySelector('[data-mood-btn="golden"]').textContent = txt.golden;
    document.querySelector('[data-mood-btn="night"]').textContent = txt.night;
    document.getElementById('btn-lang').textContent = zh ? 'EN' : '中文';

    STATIONS.forEach((st) => {
      const btn = hudRoot.querySelector(`[data-dock-station="${st.id}"]`);
      if (!btn) return;
      btn.title = zh ? st.tipZh : st.tipEn;
      const lbl = btn.querySelector('.dock-label');
      if (lbl) lbl.textContent = zh ? st.shortZh : st.shortEn;
    });
    modals.refresh();
  }

  // Wire HUD lighting, mute, language & 8-station dock
  hudRoot.querySelectorAll('[data-mood-btn]').forEach((b) => {
    b.addEventListener('click', () => {
      soundFx.playChime(587);
      setMood(b.dataset.moodBtn);
    });
  });

  document.getElementById('btn-mute').addEventListener('click', (e) => {
    state.muted = !state.muted;
    soundFx.setMuted(state.muted);
    e.currentTarget.textContent = state.muted ? '🔇' : '🔊';
  });

  document.getElementById('btn-lang').addEventListener('click', () => {
    state.lang = state.lang === 'zh' ? 'en' : 'zh';
    updateLanguage();
  });

  hudRoot.querySelectorAll('[data-dock-station]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.dockStation;
      const st = STATION_MAP[id];
      modals.close();
      setActiveDock(id);
      if (st) showCatBubble(isZh() ? st.walkZh : st.walkEn, 2600);
      garden.goToStation(id, { openSheet: true });
      stepSnapshot(4.8);
    });
  });

  // Wire 3D landmark hover tooltip & click / arrival choreography
  garden.onStationHover((stationId, clientX, clientY) => {
    if (!stationId || modals.isOpen()) {
      hoverTooltip.classList.remove('is-visible');
      return;
    }
    const st = STATION_MAP[stationId];
    if (!st) return;
    hoverTooltip.textContent = `${st.icon} ${isZh() ? st.tipZh : st.tipEn}`;
    const tx = Math.max(120, Math.min(window.innerWidth - 120, clientX));
    const ty = Math.max(76, clientY - 18);
    hoverTooltip.style.transform = `translate3d(${tx}px, ${ty}px, 0) translate(-50%, -100%)`;
    hoverTooltip.classList.add('is-visible');
  });

  garden.onStationClick((stationId) => {
    const st = STATION_MAP[stationId];
    setActiveDock(stationId);
    hoverTooltip.classList.remove('is-visible');
    if (st) showCatBubble(isZh() ? st.walkZh : st.walkEn, 2600);
  });

  garden.onStationArrive((stationId, { openSheet }) => {
    const st = STATION_MAP[stationId];
    setActiveDock(stationId);

    // Station-specific live Web Audio SFX & 3D delight
    if (stationId === 'studio') soundFx.playKeyTapBurst();
    else if (stationId === 'pond') soundFx.playBrushSwish();
    else if (stationId === 'guitar') soundFx.strumChord('C');
    else if (stationId === 'conservatory') soundFx.playWaterSparkle();
    else if (stationId === 'cat') soundFx.playCatMeow();
    else if (stationId === 'picnic') soundFx.playChime(659.25);
    else if (stationId === 'postbox') soundFx.playChime(783.99);
    else if (stationId === 'windmill') {
      soundFx.playWaterSparkle();
      garden.boostWindmill();
    }

    if (st) showCatBubble(isZh() ? st.arriveZh : st.arriveEn, 3600);

    // Pause briefly so visitors enjoy the cat's cute acting cutout before the stationery sheet glides in!
    if (openSheet && stationId !== 'windmill') {
      setTimeout(() => {
        if (!modals.isOpen() && garden.getActiveStation() === stationId) {
          modals.open(stationId);
        }
      }, isSnapshotMode ? 80 : 420);
    }
  });

  // Spacebar toggles pop-up garden fold / unfold cleanly (disabled while modal sheet is open)
  window.addEventListener('keydown', (e) => {
    if (e.code !== 'Space' || e.repeat || modals.isOpen()) return;
    const tag = (e.target && e.target.tagName) || '';
    if (['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(tag)) return;
    e.preventDefault();
    garden.toggleFold();
    stepSnapshot(2.0);
  });

  // Expose clean debug/QA hook for deterministic frame verification
  window.__garden = {
    goToStation: (id, opts) => garden.goToStation(id, opts),
    bloomRose: () => garden.bloomRose(),
    openSheet: (id) => modals.open(id),
    closeSheet: () => modals.close(),
    setMood,
  };

  // Optional deterministic QA hook (?snapshot=3.5) for static frame capture
  if (isSnapshotMode && window.__papercraft?.step) {
    window.__papercraft.step(snapSec);
  } else {
    // Greet visitors gently once the garden finishes popping up
    setTimeout(() => showCatBubble(t().welcome, 4600), 1800);
  }
}

init();
