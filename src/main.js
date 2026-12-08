/**
 * Entry: Yige's Spring Rose Garden Paper World (yigezhang.com)
 * Built from Yige's approved Japanese Watercolor Master Blueprint on Three.js r187 + MIT papercraft engine.
 */

import { mountSpringGarden } from './springGardenScene.js';

const I18N = {
  zh: {
    brand: '艺格的春日玫瑰花园',
    subtitle: '点击空白处或按空格键折叠 / 展开纸艺花园 · 拖拽轻转视角',
    day: '☀️ 春日晨光',
    golden: '🌇 暖橘日落',
    night: '🌙 暖灯夜色',
    stageBadge: '8 大景点纸艺蓝图版',
    hint: '下一步将接入会漫步、翻面、敲电脑 / 画水彩 / 弹吉他 / 浇花的纸片小猫与完整页面内容',
  },
  en: {
    brand: "Yige's Spring Rose Garden",
    subtitle: 'Click open ground or press Space to fold / pop up · Drag gently to look around',
    day: '☀️ Spring Day',
    golden: '🌇 Golden',
    night: '🌙 Night Lamp',
    stageBadge: '8-Landmark Blueprint Edition',
    hint: 'Next up: walking & acting paper-cut cat across all 8 spots + interactive content sheets',
  },
};

async function init() {
  const hudRoot = document.getElementById('hud-root');
  const garden = await mountSpringGarden();

  const urlMood = new URLSearchParams(location.search).get('mood');
  const state = {
    lang: 'zh',
    mood: ['day', 'golden', 'night'].includes(urlMood) ? urlMood : 'day',
  };

  const t = () => I18N[state.lang];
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
          <button type="button" class="paper-icon-btn" id="btn-lang">EN</button>
        </div>
      </header>

      <footer class="diorama-hud-bottom">
        <span class="stage-tag" id="lbl-stage">${t().stageBadge}</span>
        <span class="stage-hint" id="lbl-hint">${t().hint}</span>
      </footer>
    </div>
  `;

  hudRoot.querySelectorAll('.diorama-brand, .diorama-controls, .diorama-hud-bottom').forEach((el) => {
    el.addEventListener('pointerdown', (e) => e.stopPropagation());
    el.addEventListener('click', (e) => e.stopPropagation());
  });

  function setMood(mode) {
    state.mood = mode;
    document.body.dataset.time = mode;
    garden.setMood(mode);
    hudRoot.querySelectorAll('[data-mood-btn]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.moodBtn === mode);
    });
  }

  function updateLanguage() {
    const txt = t();
    document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
    document.getElementById('hdr-brand').textContent = txt.brand;
    document.getElementById('hdr-sub').textContent = txt.subtitle;
    document.querySelector('[data-mood-btn="day"]').textContent = txt.day;
    document.querySelector('[data-mood-btn="golden"]').textContent = txt.golden;
    document.querySelector('[data-mood-btn="night"]').textContent = txt.night;
    document.getElementById('lbl-stage').textContent = txt.stageBadge;
    document.getElementById('lbl-hint').textContent = txt.hint;
    document.getElementById('btn-lang').textContent = state.lang === 'zh' ? 'EN' : '中文';
  }

  hudRoot.querySelectorAll('[data-mood-btn]').forEach((b) => {
    b.addEventListener('click', () => setMood(b.dataset.moodBtn));
  });

  document.getElementById('btn-lang').addEventListener('click', () => {
    state.lang = state.lang === 'zh' ? 'en' : 'zh';
    updateLanguage();
  });

  // Spacebar toggles pop-up garden fold / unfold cleanly (in sync with clicking open ground)
  window.addEventListener('keydown', (e) => {
    if (e.code !== 'Space' || e.repeat) return;
    const tag = (e.target && e.target.tagName) || '';
    if (['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(tag)) return;
    e.preventDefault();
    garden.toggleFold();
  });

  // Optional deterministic QA hook (?snapshot=3.5) for static frame capture
  const snapSec = Number(new URLSearchParams(location.search).get('snapshot'));
  if (snapSec > 0 && window.__papercraft?.step) {
    window.__papercraft.step(snapSec);
  }
}

init();
