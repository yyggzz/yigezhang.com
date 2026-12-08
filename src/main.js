/**
 * Step 1 Entry: Yige's 3D Spring Rose Garden Paper Diorama (yigezhang.com)
 * Full-bleed Three.js paper-craft island with real soft shadows, spring pop-up unfolding,
 * tilt-shift miniature framing, and Morning / Golden Sunset / Warm Lamp Night switching.
 */

import { StudioSoundFx } from './soundFx.js';
import { createDioramaWorld } from './dioramaWorld.js';

const I18N = {
  zh: {
    brand: '艺格的春日纸艺花园',
    subtitle: '拖拽旋转庭院 · 滚轮缩放 · 试试右上角「重放弹起」与「暖灯夜色」',
    replay: '重放弹起',
    reset: '复位视角',
    day: '☀️ 春日晨光',
    sunset: '🌇 暖橘日落',
    night: '🌙 暖灯夜色',
    stageBadge: 'Step 1 · 3D 纸艺庭院底座',
    hint: '已预留 4 处互动广场：左侧折纸画室小屋 · 中央猫咪圆坪 · 溪畔吉他拱桥 · 右侧玫瑰花架',
  },
  en: {
    brand: "Yige's Spring Paper Garden",
    subtitle: 'Drag to orbit · Scroll to zoom · Try Replay Pop-Up & Warm Night Lamp',
    replay: 'Replay Pop-Up',
    reset: 'Reset View',
    day: '☀️ Spring Day',
    sunset: '🌇 Golden',
    night: '🌙 Night Lamp',
    stageBadge: 'Step 1 · 3D Paper Diorama Base',
    hint: '4 courtyard zones ready: Studio Cottage · Central Cat Plaza · Stream Bridge · Rose Arbor',
  },
};

function init() {
  const root = document.getElementById('app');
  const soundFx = new StudioSoundFx();

  const state = {
    lang: 'zh',
    timeOfDay: 'day',
    muted: false,
  };

  const t = () => I18N[state.lang];

  document.body.dataset.time = state.timeOfDay;
  root.innerHTML = `
    <div class="diorama-viewport">
      <!-- Full-bleed Three.js 3D Paper Diorama Canvas -->
      <div class="diorama-canvas-wrap" id="diorama-canvas-wrap"></div>

      <!-- Subtle Tilt-Shift Miniature Lens Blur & Warm Vignette Overlay -->
      <div class="tiltshift-blur-top" aria-hidden="true"></div>
      <div class="tiltshift-blur-bottom" aria-hidden="true"></div>
      <div class="diorama-vignette" aria-hidden="true"></div>

      <!-- Floating Minimal Editorial Top Bar -->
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
          <button type="button" class="paper-pill" id="btn-replay">
            <span>📖</span><span id="lbl-replay">${t().replay}</span>
          </button>
          <button type="button" class="paper-pill" id="btn-reset">
            <span>🧭</span><span id="lbl-reset">${t().reset}</span>
          </button>
          <div class="time-pill-group" role="group" aria-label="Lighting">
            <button type="button" class="paper-pill is-active" data-time-btn="day">${t().day}</button>
            <button type="button" class="paper-pill" data-time-btn="sunset">${t().sunset}</button>
            <button type="button" class="paper-pill" data-time-btn="night">${t().night}</button>
          </div>
          <button type="button" class="paper-icon-btn" id="btn-sound" aria-label="Sound">🔊</button>
          <button type="button" class="paper-icon-btn" id="btn-lang">EN</button>
        </div>
      </header>

      <!-- Subtle Floating Bottom Status Ribbon -->
      <footer class="diorama-hud-bottom">
        <span class="stage-tag" id="lbl-stage">${t().stageBadge}</span>
        <span class="stage-hint" id="lbl-hint">${t().hint}</span>
      </footer>
    </div>
  `;

  const wrapEl = document.getElementById('diorama-canvas-wrap');
  const world = createDioramaWorld({ containerEl: wrapEl, soundFx });

  function setTimeOfDay(mode) {
    state.timeOfDay = mode;
    document.body.dataset.time = mode;
    world.setTimeOfDay(mode);
    document.querySelectorAll('[data-time-btn]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.timeBtn === mode);
    });
  }

  function updateLanguage() {
    const txt = t();
    document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
    document.getElementById('hdr-brand').textContent = txt.brand;
    document.getElementById('hdr-sub').textContent = txt.subtitle;
    document.getElementById('lbl-replay').textContent = txt.replay;
    document.getElementById('lbl-reset').textContent = txt.reset;
    document.querySelector('[data-time-btn="day"]').textContent = txt.day;
    document.querySelector('[data-time-btn="sunset"]').textContent = txt.sunset;
    document.querySelector('[data-time-btn="night"]').textContent = txt.night;
    document.getElementById('lbl-stage').textContent = txt.stageBadge;
    document.getElementById('lbl-hint').textContent = txt.hint;
    document.getElementById('btn-lang').textContent = state.lang === 'zh' ? 'EN' : '中文';
  }

  document.getElementById('btn-replay').addEventListener('click', () => world.replayPopUp(true));
  document.getElementById('btn-reset').addEventListener('click', () => world.resetCamera());
  document.querySelectorAll('[data-time-btn]').forEach((b) => {
    b.addEventListener('click', () => setTimeOfDay(b.dataset.timeBtn));
  });
  document.getElementById('btn-sound').addEventListener('click', (e) => {
    state.muted = !state.muted;
    soundFx.setMuted(state.muted);
    e.currentTarget.textContent = state.muted ? '🔇' : '🔊';
  });
  document.getElementById('btn-lang').addEventListener('click', () => {
    state.lang = state.lang === 'zh' ? 'en' : 'zh';
    updateLanguage();
  });
}

init();
