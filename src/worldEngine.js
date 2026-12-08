/**
 * 3D Hand-Painted Pop-Up Book Stage Engine (手绘立体书引擎)
 * - Hardcover book opens -> staggered 3D spring hinge pop-up of every paper cutout standee
 * - Paper-cut Cat walks smoothly across cotton pages with waddle tilt & graphite paw prints
 * - Upon reaching each prop, the cat switches into its bespoke acting cutout:
 *     Desk    -> cat-typing   (taps laptop with key-click SFX & floating code sparkles)
 *     Easel   -> cat-painting (holds watercolor brush & palette with pigment sparkles)
 *     Music   -> cat-guitar   (hugs & strums acoustic guitar with live Web Audio chords & notes)
 *     Balcony -> cat-watering (pours watering can & blooms new watercolor roses on the arch)
 *     Arcade  -> cat-typing   (plays tabletop mini arcade with retro chimes & stars)
 *     Rug     -> cat-nap      (curls up peacefully on the center woven rug)
 * - Subtle 3D mouse-tilt parallax + Day / Golden Sunset / Night Reading-Lamp canvas effects
 */

import { CAT_POSE_ASSETS, renderPaperCatMarkup } from './catGuide.js';

export const POPUP_PROPS = [
  {
    id: 'desk',
    img: './assets/paper/prop-desk.webp',
    leftPct: 21,
    bottomPct: 33,
    widthPct: 24,
    zIndex: 14,
    foldDelayMs: 220,
    standX: 24,
    standY: 72,
    catFacing: 1,
    catPose: 'typing',
    icon: '💻',
    labelZh: '书桌 · 关于与项目',
    labelEn: 'Desk · About & Work',
    shortZh: '书桌',
    shortEn: 'Desk',
    actLineZh: '哒哒哒～ 帮你在电脑上打开艺格的资料和项目！',
    actLineEn: "Tap-tap-tap~ Clicking open Yige's laptop for you!",
  },
  {
    id: 'easel',
    img: './assets/paper/prop-easel.webp',
    leftPct: 41.5,
    bottomPct: 36,
    widthPct: 14,
    zIndex: 12,
    foldDelayMs: 360,
    standX: 43,
    standY: 70,
    catFacing: 1,
    catPose: 'painting',
    icon: '🎨',
    labelZh: '画架 · 水彩展廊',
    labelEn: 'Easel · Art Gallery',
    shortZh: '画架',
    shortEn: 'Art',
    actLineZh: '刷刷刷～ 我拿起水彩画笔给你布展啦！',
    actLineEn: 'Swish-swish~ Grabbing my watercolor brush for the gallery!',
  },
  {
    id: 'music',
    img: './assets/paper/prop-guitar.webp',
    leftPct: 60.5,
    bottomPct: 36,
    widthPct: 17,
    zIndex: 12,
    foldDelayMs: 490,
    standX: 60,
    standY: 71,
    catFacing: 1,
    catPose: 'guitar',
    icon: '🎸',
    labelZh: '音乐角 · String Studio',
    labelEn: 'Music · String Studio',
    shortZh: '吉他',
    shortEn: 'Music',
    actLineZh: '叮咚～ 抱起小吉他先为你弹一段和弦！',
    actLineEn: 'Strum~ Let me play a warm chord on my tiny guitar!',
  },
  {
    id: 'balcony',
    img: './assets/paper/prop-balcony.webp',
    leftPct: 81.5,
    bottomPct: 36,
    widthPct: 21.5,
    zIndex: 10,
    foldDelayMs: 620,
    standX: 76,
    standY: 71,
    catFacing: 1,
    catPose: 'watering',
    icon: '🌹',
    labelZh: '玫瑰拱窗 · 浇花种玫瑰',
    labelEn: 'Balcony · Rose Garden',
    shortZh: '玫瑰',
    shortEn: 'Roses',
    actLineZh: '哗啦啦～ 拎起小水壶给阳台玫瑰浇水开花！',
    actLineEn: 'Splash~ Watering the balcony arch to bloom a fresh rose!',
  },
  {
    id: 'arcade',
    img: './assets/paper/prop-arcade.webp',
    leftPct: 88.5,
    bottomPct: 12,
    widthPct: 9.8,
    zIndex: 22,
    foldDelayMs: 740,
    standX: 78.5,
    standY: 85,
    catFacing: 1,
    catPose: 'typing',
    icon: '🕹️',
    labelZh: '小街机 · 复古小游戏',
    labelEn: 'Arcade · Mini-Game',
    shortZh: '街机',
    shortEn: 'Game',
    actLineZh: '滴滴滴～ 投币开机，来玩一局小游戏！',
    actLineEn: 'Beep-boop~ Inserting a coin for the mini arcade!',
  },
];

export const HOTSPOTS = [
  ...POPUP_PROPS,
  {
    id: 'cat',
    leftPct: 50,
    bottomPct: 11,
    standX: 50,
    standY: 80,
    catFacing: 1,
    catPose: 'nap',
    icon: '🐱',
    labelZh: '编织地毯 · 撸猫相册',
    labelEn: 'Woven Rug · Cat Album',
    shortZh: '猫咪',
    shortEn: 'Cat',
    actLineZh: '喵呜～ 回到温暖的编织地毯上啦，快来撸我！',
    actLineEn: 'Meow~ Back on my cozy woven rug, ready for pets!',
  },
];

export const RUG_HOME = { x: 50, y: 80 };

// Gently stagger-preload all paper cat poses for zero-flicker transitions
Object.values(CAT_POSE_ASSETS).forEach((src, i) => {
  setTimeout(() => {
    const img = new Image();
    img.src = src;
  }, 150 + i * 90);
});

export function createWorldEngine({
  bookStageEl,
  bookSpreadEl,
  canvasEl,
  catEl,
  bubbleEl,
  soundFx,
  getLang,
  onOpenZone,
  onWakeUp,
  onZoneAct,
}) {
  const ctx = canvasEl.getContext('2d');
  let timeOfDay = 'day';
  let bloomedRoses = [];
  let burstPetals = [];
  let pawPrints = [];
  let floatingSymbols = [];

  const cat = {
    x: RUG_HOME.x,
    y: RUG_HOME.y,
    targetX: RUG_HOME.x,
    targetY: RUG_HOME.y,
    facing: 1,
    pose: 'nap', // 'nap' | 'walk' | 'typing' | 'guitar' | 'painting' | 'watering'
    isWalking: false,
    activeZone: null,
    pendingZone: null,
    pendingAutoOpen: true,
    pendingSleep: false,
    stepTimer: 0,
    actTimer: null,
  };

  const keys = { up: false, down: false, left: false, right: false };
  let paused = false;
  let bookOpenTimers = [];
  let targetTiltX = 0;
  let targetTiltY = 0;
  let curTiltX = 0;
  let curTiltY = 0;
  let guitarChordIdx = 0;
  const CHORD_SEQ = ['C', 'G', 'Am', 'F'];

  const motes = Array.from({ length: 24 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 1.4 + Math.random() * 2.1,
    vx: (Math.random() - 0.5) * 0.006,
    vy: -0.003 - Math.random() * 0.006,
    phase: Math.random() * Math.PI * 2,
  }));

  const petals = Array.from({ length: 10 }, () => ({
    x: 0.68 + Math.random() * 0.3,
    y: Math.random() * 0.78,
    vx: -0.012 - Math.random() * 0.016,
    vy: 0.011 + Math.random() * 0.014,
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 2.1,
    size: 4 + Math.random() * 3.5,
  }));

  const fireflies = Array.from({ length: 16 }, () => ({
    x: 0.1 + Math.random() * 0.82,
    y: 0.12 + Math.random() * 0.74,
    phase: Math.random() * Math.PI * 2,
    speed: 0.8 + Math.random() * 1.1,
    r: 1.6 + Math.random() * 1.8,
  }));

  function resizeCanvas() {
    const rect = bookSpreadEl.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvasEl.width = Math.max(1, Math.round(rect.width * dpr));
    canvasEl.height = Math.max(1, Math.round(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function clearActivePropHighlights() {
    bookSpreadEl.querySelectorAll('.popup-prop.is-interacting').forEach((el) => {
      el.classList.remove('is-interacting');
    });
  }

  function setCatPose(nextPose, { walking = false, zoneId = null } = {}) {
    const poseChanged = cat.pose !== nextPose;
    cat.pose = nextPose;
    cat.isWalking = walking;
    cat.activeZone = zoneId;

    const imgEl = catEl.querySelector('.cat-paper-img');
    if (poseChanged && imgEl) {
      imgEl.src = CAT_POSE_ASSETS[nextPose] || CAT_POSE_ASSETS.walk;
      catEl.classList.remove('is-pose-pop');
      void catEl.offsetWidth;
      catEl.classList.add('is-pose-pop');
    }

    catEl.dataset.pose = nextPose;
    catEl.classList.toggle('is-walking', walking);
    catEl.classList.toggle('is-sleeping', nextPose === 'nap');
    catEl.classList.toggle('is-acting', !walking && nextPose !== 'nap' && nextPose !== 'walk');
    catEl.classList.toggle('is-flipped', cat.facing < 0);
  }

  function say(text, { actionZone = null } = {}) {
    if (!bubbleEl) return;
    if (!text) {
      bubbleEl.classList.remove('is-show');
      return;
    }
    const lang = getLang ? getLang() : 'zh';
    const openBtnHtml = actionZone
      ? `<button type="button" class="bubble-open-btn" data-bubble-open="${actionZone}">${lang === 'zh' ? '打开卡片 →' : 'Open →'}</button>`
      : '';
    bubbleEl.innerHTML = `<span class="bubble-text">${text}</span>${openBtnHtml}`;
    bubbleEl.classList.add('is-show');
    syncBubblePosition();
  }

  function syncBubblePosition() {
    if (!bubbleEl) return;
    const clampedX = Math.max(24, Math.min(76, cat.x));
    bubbleEl.style.left = `${clampedX}%`;
    bubbleEl.style.top = `4.5%`;
  }

  function spawnActionSymbols(zoneId) {
    const sets = {
      desk: ['</>', '✦', '{ }', '★'],
      music: ['♪', '♫', '♩', '♬'],
      easel: ['✿', '✦', '●', '❀'],
      balcony: ['💧', '✿', '❀', '✦'],
      arcade: ['★', '♥', '✦', '♪'],
      cat: ['♥', '✦', '♡'],
    };
    const colors = {
      desk: ['#5c768d', '#b87a56', '#6c8570'],
      music: ['#b97654', '#c57c82', '#6c8570'],
      easel: ['#d28a90', '#84a58a', '#d8ae68', '#7fa1b8'],
      balcony: ['#78a6c8', '#d78d95', '#87a889'],
      arcade: ['#c77d84', '#799c83', '#d4a65a'],
      cat: ['#d4858d', '#d9a468'],
    };
    const syms = sets[zoneId] || sets.cat;
    const cols = colors[zoneId] || colors.cat;

    for (let i = 0; i < 6; i++) {
      floatingSymbols.push({
        text: syms[i % syms.length],
        color: cols[i % cols.length],
        x: cat.x / 100 + (Math.random() - 0.5) * 0.08,
        y: (cat.y - 12) / 100 + (Math.random() - 0.5) * 0.03,
        vx: (Math.random() - 0.5) * 0.035,
        vy: -0.055 - Math.random() * 0.04,
        life: 1.0,
        size: 13 + Math.random() * 5,
        delay: i * 0.09,
      });
    }
  }

  function triggerStationEffects(zoneId) {
    spawnActionSymbols(zoneId);
    const propEl = bookSpreadEl.querySelector(`[data-popup-prop="${zoneId}"]`);
    if (propEl) {
      propEl.classList.remove('is-interacting');
      void propEl.offsetWidth;
      propEl.classList.add('is-interacting');
    }

    if (zoneId === 'desk') {
      soundFx.playKeyTapBurst();
    } else if (zoneId === 'music') {
      const ch = CHORD_SEQ[guitarChordIdx % CHORD_SEQ.length];
      guitarChordIdx += 1;
      soundFx.strumChord(ch);
      setTimeout(() => {
        if (cat.activeZone === 'music' && !paused) {
          soundFx.strumChord(CHORD_SEQ[guitarChordIdx % CHORD_SEQ.length]);
        }
      }, 620);
    } else if (zoneId === 'easel') {
      soundFx.playBrushSwish();
    } else if (zoneId === 'balcony') {
      soundFx.playWaterSparkle();
      addBloomedRose();
    } else if (zoneId === 'arcade') {
      soundFx.playArcadeCatch(true);
    } else if (zoneId === 'cat') {
      soundFx.playCatMeow();
    }
  }

  function performAtZone(zoneId, { autoOpen = true } = {}) {
    clearTimeout(cat.actTimer);
    clearActivePropHighlights();
    const zone = HOTSPOTS.find((h) => h.id === zoneId);
    if (!zone) return;

    cat.facing = zone.catFacing || 1;
    setCatPose(zone.catPose || 'walk', { walking: false, zoneId });
    const lang = getLang ? getLang() : 'zh';
    const actLine = lang === 'zh' ? zone.actLineZh : zone.actLineEn;
    say(actLine, { actionZone: zoneId });
    triggerStationEffects(zoneId);
    if (onZoneAct) onZoneAct(zoneId, actLine);

    if (autoOpen) {
      cat.actTimer = setTimeout(() => {
        if (cat.activeZone === zoneId && !paused) {
          onOpenZone && onOpenZone(zoneId);
        }
      }, 1180);
    }
  }

  function encoreAction() {
    if (cat.pose === 'nap') {
      wakeUp();
      return false;
    }
    if (cat.activeZone) {
      triggerStationEffects(cat.activeZone);
      const zone = HOTSPOTS.find((h) => h.id === cat.activeZone);
      if (zone) {
        const lang = getLang ? getLang() : 'zh';
        say(lang === 'zh' ? zone.actLineZh : zone.actLineEn, { actionZone: zone.id });
      }
      return true;
    }
    return false;
  }

  function wakeUp(greetText = null, playAudio = true) {
    if (cat.pose !== 'nap') {
      if (greetText) say(greetText);
      return;
    }
    if (playAudio) soundFx.playCatMeow();
    setCatPose('walk', { walking: false, zoneId: null });
    spawnActionSymbols('cat');
    if (greetText) say(greetText);
    if (onWakeUp) onWakeUp();
  }

  function clampWalkArea(x, y) {
    return {
      x: Math.max(14, Math.min(86, x)),
      y: Math.max(66, Math.min(89, y)),
    };
  }

  function walkTo(xPct, yPct, { pendingZone = null, autoOpen = true, pendingSleep = false, line = null } = {}) {
    clearTimeout(cat.actTimer);
    clearActivePropHighlights();
    const pos = clampWalkArea(xPct, yPct);
    cat.targetX = pos.x;
    cat.targetY = pos.y;
    cat.pendingZone = pendingZone;
    cat.pendingAutoOpen = autoOpen;
    cat.pendingSleep = pendingSleep;
    if (line) say(line);

    spawnClickRipple(pos.x, pos.y);

    // Already right beside destination? Perform immediately!
    if (Math.hypot(cat.targetX - cat.x, cat.targetY - cat.y) <= 2.0) {
      if (pendingSleep) {
        cat.pendingSleep = false;
        setCatPose('nap', { walking: false, zoneId: 'cat' });
      } else if (pendingZone) {
        const z = pendingZone;
        cat.pendingZone = null;
        performAtZone(z, { autoOpen });
      } else if (cat.pose === 'nap') {
        setCatPose('walk', { walking: false, zoneId: null });
      }
    } else {
      if (cat.targetX < cat.x - 0.5) cat.facing = -1;
      else if (cat.targetX > cat.x + 0.5) cat.facing = 1;
      setCatPose('walk', { walking: true, zoneId: null });
    }
  }

  function guideToZone(zoneId, line = null, { autoOpen = true } = {}) {
    const h = HOTSPOTS.find((item) => item.id === zoneId);
    if (!h) return;
    walkTo(h.standX, h.standY, { pendingZone: zoneId, autoOpen, line });
  }

  function goNap(line = null) {
    walkTo(RUG_HOME.x, RUG_HOME.y, { pendingSleep: true, line });
  }

  function spawnClickRipple(xPct, yPct) {
    const rip = document.createElement('span');
    rip.className = 'paper-tap-ripple';
    rip.style.left = `${xPct}%`;
    rip.style.top = `${yPct}%`;
    bookSpreadEl.appendChild(rip);
    setTimeout(() => rip.remove(), 650);
  }

  function addBloomedRose() {
    const spots = [
      { x: 0.74, y: 0.28 }, { x: 0.89, y: 0.25 }, { x: 0.72, y: 0.44 },
      { x: 0.90, y: 0.43 }, { x: 0.77, y: 0.16 }, { x: 0.86, y: 0.16 },
      { x: 0.73, y: 0.55 }, { x: 0.89, y: 0.55 }, { x: 0.815, y: 0.12 },
    ];
    const spot = spots[bloomedRoses.length % spots.length];
    bloomedRoses.push({
      x: spot.x + (Math.random() - 0.5) * 0.025,
      y: spot.y + (Math.random() - 0.5) * 0.025,
      scale: 0.05,
      targetScale: 0.85 + Math.random() * 0.35,
      hue: ['#d88b94', '#e6a8a1', '#e8c49a', '#cf7b87'][bloomedRoses.length % 4],
    });
    for (let i = 0; i < 12; i++) {
      burstPetals.push({
        x: spot.x,
        y: spot.y,
        vx: (Math.random() - 0.5) * 0.14,
        vy: -0.05 - Math.random() * 0.11,
        rot: Math.random() * Math.PI * 2,
        life: 1.0,
        color: i % 2 === 0 ? '#df99a1' : '#f1d4be',
      });
    }
    return bloomedRoses.length;
  }

  function celebrate() {
    for (let i = 0; i < 36; i++) {
      burstPetals.push({
        x: 0.18 + Math.random() * 0.64,
        y: 0.16 + Math.random() * 0.28,
        vx: (Math.random() - 0.5) * 0.16,
        vy: -0.04 - Math.random() * 0.14,
        rot: Math.random() * Math.PI * 2,
        life: 1.25,
        color: ['#df959d', '#e8c59e', '#93b096', '#f2d9c2'][i % 4],
      });
    }
  }

  /** Plays the hardcover unfold + staggered 3D pop-up standee lift animation */
  function playBookOpen({ playSounds = false, onReady = null } = {}) {
    bookOpenTimers.forEach((id) => clearTimeout(id));
    bookOpenTimers = [];
    clearTimeout(cat.actTimer);
    clearActivePropHighlights();

    // Reset to closed hardcover state
    bookStageEl.classList.remove('is-open', 'is-opening');
    bookStageEl.classList.add('is-closed');
    cat.x = RUG_HOME.x;
    cat.y = RUG_HOME.y;
    cat.targetX = RUG_HOME.x;
    cat.targetY = RUG_HOME.y;
    cat.facing = 1;
    cat.pendingZone = null;
    setCatPose('nap', { walking: false, zoneId: null });
    syncCatDOM();
    say('');

    bookOpenTimers.push(
      setTimeout(() => {
        bookStageEl.classList.remove('is-closed');
        bookStageEl.classList.add('is-opening');
        if (playSounds) soundFx.playPaperFlip();
      }, 240)
    );

    bookOpenTimers.push(
      setTimeout(() => {
        bookStageEl.classList.add('is-open');
        if (playSounds) {
          POPUP_PROPS.forEach((p, idx) => {
            bookOpenTimers.push(setTimeout(() => soundFx.playPaperPop(idx), p.foldDelayMs));
          });
        }
      }, 620)
    );

    bookOpenTimers.push(
      setTimeout(() => {
        if (onReady) onReady();
      }, 1550)
    );
  }

  function syncCatDOM() {
    catEl.style.left = `${cat.x}%`;
    catEl.style.top = `${cat.y}%`;
    catEl.classList.toggle('is-flipped', cat.facing < 0);
    syncBubblePosition();
  }

  // Mount initial paper cat DOM
  catEl.innerHTML = renderPaperCatMarkup('nap');
  syncCatDOM();

  // Subtle 3D mouse-tilt parallax for the open pop-up book
  bookStageEl.addEventListener('pointermove', (e) => {
    if (paused) return;
    const rect = bookStageEl.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    targetTiltY = nx * 4.5;
    targetTiltX = -ny * 3.2;
  });
  bookStageEl.addEventListener('pointerleave', () => {
    targetTiltX = 0;
    targetTiltY = 0;
  });

  // Keyboard navigation (WASD / Arrows)
  const onKeyDown = (e) => {
    if (paused) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    const k = e.key.toLowerCase();
    if (k === 'w' || k === 'arrowup') { keys.up = true; cat.pendingZone = null; }
    if (k === 's' || k === 'arrowdown') { keys.down = true; cat.pendingZone = null; }
    if (k === 'a' || k === 'arrowleft') { keys.left = true; cat.pendingZone = null; }
    if (k === 'd' || k === 'arrowright') { keys.right = true; cat.pendingZone = null; }
  };
  const onKeyUp = (e) => {
    const k = e.key.toLowerCase();
    if (k === 'w' || k === 'arrowup') keys.up = false;
    if (k === 's' || k === 'arrowdown') keys.down = false;
    if (k === 'a' || k === 'arrowleft') keys.left = false;
    if (k === 'd' || k === 'arrowright') keys.right = false;
  };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  // Main Animation Loop
  let lastTs = performance.now();
  let rafId = 0;

  function drawWatercolorRose(cx, cy, radius, color) {
    ctx.save();
    ctx.translate(cx, cy);
    // Soft sage leaves
    ctx.fillStyle = '#8fa98d';
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 3 + 0.4);
      ctx.beginPath();
      ctx.ellipse(radius * 0.95, 0, radius * 0.52, radius * 0.26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Outer translucent petals
    ctx.fillStyle = color;
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * radius * 0.42, Math.sin(a) * radius * 0.42, radius * 0.44, 0, Math.PI * 2);
      ctx.fill();
    }
    // Inner swirl highlight
    ctx.fillStyle = '#fcf6ee';
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(130, 82, 86, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.24, 0, Math.PI * 1.5);
    ctx.stroke();
    ctx.restore();
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;

    // Smooth 3D book parallax interpolation
    curTiltX += (targetTiltX - curTiltX) * Math.min(1, dt * 6);
    curTiltY += (targetTiltY - curTiltY) * Math.min(1, dt * 6);
    bookStageEl.style.setProperty('--tilt-x', `${curTiltX.toFixed(2)}deg`);
    bookStageEl.style.setProperty('--tilt-y', `${curTiltY.toFixed(2)}deg`);

    // Update paper cat movement
    if (!paused) {
      let vx = 0, vy = 0;
      if (keys.left) vx -= 1;
      if (keys.right) vx += 1;
      if (keys.up) vy -= 1;
      if (keys.down) vy += 1;

      const speed = 26; // % per second
      let moving = false;

      if (vx !== 0 || vy !== 0) {
        if (cat.pose !== 'walk') {
          clearTimeout(cat.actTimer);
          clearActivePropHighlights();
        }
        const len = Math.hypot(vx, vy);
        const pos = clampWalkArea(cat.x + (vx / len) * speed * dt, cat.y + (vy / len) * (speed * 0.65) * dt);
        cat.x = pos.x;
        cat.y = pos.y;
        cat.targetX = cat.x;
        cat.targetY = cat.y;
        if (vx < -0.05) cat.facing = -1;
        else if (vx > 0.05) cat.facing = 1;
        moving = true;
      } else {
        const dx = cat.targetX - cat.x;
        const dy = cat.targetY - cat.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 0.7) {
          const step = Math.min(dist, speed * dt);
          cat.x += (dx / dist) * step;
          cat.y += (dy / dist) * step;
          if (dx < -0.25) cat.facing = -1;
          else if (dx > 0.25) cat.facing = 1;
          moving = true;
        } else if (cat.isWalking) {
          cat.x = cat.targetX;
          cat.y = cat.targetY;
          if (cat.pendingSleep) {
            cat.pendingSleep = false;
            setCatPose('nap', { walking: false, zoneId: 'cat' });
          } else if (cat.pendingZone) {
            const z = cat.pendingZone;
            const auto = cat.pendingAutoOpen;
            cat.pendingZone = null;
            performAtZone(z, { autoOpen: auto });
          } else {
            setCatPose('walk', { walking: false, zoneId: null });
          }
        }
      }

      if (moving) {
        if (cat.pose !== 'walk' || !cat.isWalking) {
          setCatPose('walk', { walking: true, zoneId: null });
        }
        cat.stepTimer += dt;
        if (cat.stepTimer > 0.26) {
          cat.stepTimer = 0;
          soundFx.playFootstep();
          pawPrints.push({ x: cat.x / 100, y: (cat.y + 1.2) / 100, life: 1.0 });
        }
      }

      syncCatDOM();
    }

    // Draw cotton-page canvas atmosphere (paw prints, petals, bloomed roses, action symbols, fireflies)
    const rect = bookSpreadEl.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    ctx.clearRect(0, 0, w, h);

    // Faint graphite paw prints on cotton paper
    for (let i = pawPrints.length - 1; i >= 0; i--) {
      const p = pawPrints[i];
      p.life -= dt * 0.42;
      if (p.life <= 0) { pawPrints.splice(i, 1); continue; }
      ctx.save();
      ctx.fillStyle = `rgba(118, 96, 78, ${p.life * 0.24})`;
      const px = p.x * w;
      const py = p.y * h;
      ctx.beginPath();
      ctx.ellipse(px, py, 3.2, 2.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(px - 3, py - 2.6, 1.15, 0, Math.PI * 2);
      ctx.arc(px, py - 3.6, 1.15, 0, Math.PI * 2);
      ctx.arc(px + 3, py - 2.6, 1.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Morning / Sunset diagonal window light shafts across the cotton pages
    if (timeOfDay === 'day' || timeOfDay === 'sunset') {
      ctx.save();
      const grad = ctx.createLinearGradient(w * 0.92, 0, w * 0.3, h * 0.85);
      if (timeOfDay === 'day') {
        grad.addColorStop(0, 'rgba(255, 250, 236, 0.32)');
        grad.addColorStop(1, 'rgba(255, 250, 236, 0)');
      } else {
        grad.addColorStop(0, 'rgba(244, 179, 128, 0.28)');
        grad.addColorStop(1, 'rgba(244, 179, 128, 0)');
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(w * 0.65, 0);
      ctx.lineTo(w, 0);
      ctx.lineTo(w * 0.72, h);
      ctx.lineTo(w * 0.22, h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Night warm reading lamp glow & drifting paper fireflies
    if (timeOfDay === 'night') {
      ctx.save();
      const lamp = ctx.createRadialGradient(w * 0.5, h * 0.52, 20, w * 0.5, h * 0.52, w * 0.48);
      lamp.addColorStop(0, 'rgba(255, 224, 166, 0.16)');
      lamp.addColorStop(1, 'rgba(26, 35, 58, 0.18)');
      ctx.fillStyle = lamp;
      ctx.fillRect(0, 0, w, h);

      fireflies.forEach((f) => {
        f.phase += dt * f.speed;
        const fx = (f.x + Math.sin(f.phase * 0.9) * 0.025) * w;
        const fy = (f.y + Math.cos(f.phase * 1.1) * 0.025) * h;
        const alpha = 0.25 + 0.65 * Math.abs(Math.sin(f.phase));
        const g = ctx.createRadialGradient(fx, fy, 0, fx, fy, f.r * 4.5);
        g.addColorStop(0, `rgba(255, 234, 160, ${alpha})`);
        g.addColorStop(1, 'rgba(255, 234, 160, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(fx, fy, f.r * 4.5, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    // Soft floating dust motes
    motes.forEach((m) => {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.phase += dt * 1.4;
      if (m.y < -0.02) { m.y = 1.02; m.x = Math.random(); }
      if (m.x < -0.02) m.x = 1.02;
      if (m.x > 1.02) m.x = -0.02;
      const alpha = (0.14 + 0.22 * Math.sin(m.phase)) * (timeOfDay === 'night' ? 0.45 : 1);
      ctx.fillStyle = timeOfDay === 'sunset' ? `rgba(230, 166, 118, ${alpha})` : `rgba(205, 185, 154, ${alpha})`;
      ctx.beginPath();
      ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Gentle drifting watercolor rose petals from the balcony arch
    petals.forEach((p) => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
      if (p.y > 0.96 || p.x < 0.08) {
        p.x = 0.72 + Math.random() * 0.22;
        p.y = 0.1 + Math.random() * 0.35;
      }
      ctx.save();
      ctx.translate(p.x * w, p.y * h);
      ctx.rotate(p.rot);
      ctx.fillStyle = timeOfDay === 'night' ? 'rgba(222, 164, 174, 0.5)' : 'rgba(222, 149, 159, 0.62)';
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Bloomed watercolor roses on the balcony arch
    bloomedRoses.forEach((r) => {
      r.scale += (r.targetScale - r.scale) * Math.min(1, dt * 6);
      drawWatercolorRose(r.x * w, r.y * h, 10 * r.scale, r.hue);
    });

    // Burst celebration petals
    for (let i = burstPetals.length - 1; i >= 0; i--) {
      const bp = burstPetals[i];
      bp.x += bp.vx * dt;
      bp.y += bp.vy * dt;
      bp.vy += 0.14 * dt;
      bp.rot += 3.2 * dt;
      bp.life -= dt * 0.55;
      if (bp.life <= 0) { burstPetals.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, bp.life));
      ctx.translate(bp.x * w, bp.y * h);
      ctx.rotate(bp.rot);
      ctx.fillStyle = bp.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, 5.5, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Floating hand-drawn action symbols (♪, </>, ✿, 💧) above the acting paper cat
    for (let i = floatingSymbols.length - 1; i >= 0; i--) {
      const s = floatingSymbols[i];
      if (s.delay > 0) { s.delay -= dt; continue; }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt * 0.65;
      if (s.life <= 0) { floatingSymbols.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, s.life));
      ctx.font = `600 ${s.size}px "Cormorant Garamond", "Noto Serif SC", serif`;
      ctx.fillStyle = s.color;
      ctx.textAlign = 'center';
      ctx.fillText(s.text, s.x * w, s.y * h);
      ctx.restore();
    }

    rafId = requestAnimationFrame(frame);
  }

  rafId = requestAnimationFrame(frame);

  return {
    playBookOpen,
    walkTo,
    guideToZone,
    goNap,
    wakeUp,
    encoreAction,
    say,
    getPose: () => cat.pose,
    getActiveZone: () => cat.activeZone,
    setTimeOfDay(mode) { timeOfDay = mode; },
    addBloomedRose,
    getBloomedCount: () => bloomedRoses.length,
    celebrate,
    setPaused(val) { paused = val; },
    destroy() {
      cancelAnimationFrame(rafId);
      bookOpenTimers.forEach((id) => clearTimeout(id));
      clearTimeout(cat.actTimer);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', resizeCanvas);
    },
  };
}
