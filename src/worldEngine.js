/**
 * Interactive 2D World Engine for Yige's Sunlit Studio (Cat Guide Edition):
 * - Sleeping Cat on center woven rug -> Wakes up, opens eyes, stands up -> Trots to guide visitors!
 * - Atmospheric Day / Golden Sunset / Starry Night canvas effects + paw-print trails
 * - Floating dust motes, drifting rose petals, balcony fireflies, twinkling stars, glowing lamps
 * - Click/tap-to-walk & WASD/Arrow movement + proximity detection + blooming balcony roses
 */

import { renderCatGuideSVG } from './catGuide.js';

export const HOTSPOTS = [
  { id: 'desk', xPct: 17, yPct: 55, standX: 26, standY: 82, icon: '💻', labelZh: '书桌 · 关于我 & 简历', labelEn: 'Desk · About & Resume', shortZh: '书桌', shortEn: 'Desk' },
  { id: 'easel', xPct: 38, yPct: 47, standX: 40, standY: 79, icon: '🎨', labelZh: '画架 · 插画展廊', labelEn: 'Easel · Illustrations', shortZh: '插画', shortEn: 'Art' },
  { id: 'cat', xPct: 57, yPct: 81, standX: 57, standY: 82, icon: '🐱', labelZh: '猫咪地毯 · 撸猫相册', labelEn: 'Cat Rug · Pet & Album', shortZh: '猫咪', shortEn: 'Cat' },
  { id: 'music', xPct: 63, yPct: 56, standX: 64, standY: 79, icon: '🎸', labelZh: '音乐角 · String Studio', labelEn: 'Music · String Studio', shortZh: '音乐', shortEn: 'Music' },
  { id: 'balcony', xPct: 85, yPct: 51, standX: 79, standY: 80, icon: '🌹', labelZh: '玫瑰阳台 · 浇花种玫瑰', labelEn: 'Balcony · Rose Garden', shortZh: '玫瑰', shortEn: 'Roses' },
  { id: 'arcade', xPct: 94, yPct: 66, standX: 83, standY: 86, icon: '🕹️', labelZh: '复古街机 · 玩小游戏', labelEn: 'Arcade · Play Game', shortZh: '游戏', shortEn: 'Game' },
];

export const RUG_HOME = { x: 57, y: 81 };

export function createWorldEngine({
  stageEl,
  canvasEl,
  catEl,
  bubbleEl,
  soundFx,
  onNearbyChange,
  onOpenZone,
  onWakeUp,
}) {
  const ctx = canvasEl.getContext('2d');
  let timeOfDay = 'day';
  let bloomedRoses = [];
  let burstPetals = [];
  let pawPrints = [];

  // Cat Guide Actor
  const cat = {
    x: RUG_HOME.x,
    y: RUG_HOME.y,
    targetX: RUG_HOME.x,
    targetY: RUG_HOME.y,
    facing: -1, // -1 left, 1 right
    pose: 'sleeping', // 'sleeping' | 'waking' | 'standing' | 'walking'
    pendingZone: null,
    pendingSleep: false,
    stepTimer: 0,
  };

  const keys = { up: false, down: false, left: false, right: false };
  let lastNearbyId = null;
  let paused = false;
  let wakeTimer = null;

  const motes = Array.from({ length: 34 }, () => ({
    x: Math.random(), y: Math.random(), r: 1.5 + Math.random() * 2.4,
    vx: (Math.random() - 0.5) * 0.008, vy: -0.004 - Math.random() * 0.008, phase: Math.random() * Math.PI * 2,
  }));
  const petals = Array.from({ length: 12 }, () => ({
    x: 0.76 + Math.random() * 0.24, y: Math.random() * 0.8,
    vx: -0.015 - Math.random() * 0.02, vy: 0.014 + Math.random() * 0.015,
    rot: Math.random() * Math.PI * 2, vrot: (Math.random() - 0.5) * 2.5, size: 4 + Math.random() * 4,
  }));
  const stars = Array.from({ length: 24 }, () => ({
    x: 0.81 + Math.random() * 0.16, y: 0.04 + Math.random() * 0.34,
    r: 1 + Math.random() * 1.5, phase: Math.random() * Math.PI * 2,
  }));

  function resizeCanvas() {
    const rect = stageEl.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvasEl.width = Math.max(1, Math.round(rect.width * dpr));
    canvasEl.height = Math.max(1, Math.round(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function setPose(nextPose) {
    if (cat.pose === nextPose) return;
    const prevSvgType = cat.pose === 'walking' ? 'standing' : cat.pose;
    const nextSvgType = nextPose === 'walking' ? 'standing' : nextPose;
    cat.pose = nextPose;
    if (prevSvgType !== nextSvgType) {
      catEl.innerHTML = renderCatGuideSVG(nextSvgType);
    }
    catEl.classList.toggle('is-walking', nextPose === 'walking');
    catEl.classList.toggle('is-sleeping', nextPose === 'sleeping');
    catEl.classList.toggle('is-waking', nextPose === 'waking');
  }

  function say(text) {
    if (!bubbleEl) return;
    if (!text) {
      bubbleEl.classList.remove('is-show');
      return;
    }
    bubbleEl.textContent = text;
    bubbleEl.classList.add('is-show');
    syncBubblePosition();
  }

  function syncBubblePosition() {
    if (!bubbleEl) return;
    const clampedX = Math.max(18, Math.min(82, cat.x));
    bubbleEl.style.left = `${clampedX}%`;
    bubbleEl.style.top = `${Math.max(14, cat.y - 16)}%`;
  }

  function wakeUp(greetText, playAudio = true, onDone = null) {
    if (cat.pose !== 'sleeping') {
      if (greetText) say(greetText);
      if (onDone) onDone();
      return;
    }
    clearTimeout(wakeTimer);
    setPose('waking');
    if (playAudio) soundFx.playCatMeow();
    if (greetText) say(greetText);
    wakeTimer = setTimeout(() => {
      setPose('standing');
      if (onWakeUp) onWakeUp();
      if (onDone) onDone();
    }, 620);
  }

  function clampFloor(x, y) {
    return { x: Math.max(16, Math.min(86, x)), y: Math.max(76, Math.min(93, y)) };
  }

  function walkTo(xPct, yPct, { pendingZone = null, pendingSleep = false, line = null } = {}) {
    const startWalk = () => {
      const pos = clampFloor(xPct, yPct);
      cat.targetX = pos.x;
      cat.targetY = pos.y;
      cat.pendingZone = pendingZone;
      cat.pendingSleep = pendingSleep;
      if (line) say(line);
      spawnClickRipple(pos.x, pos.y);

      // If already right next to target, trigger immediately!
      if (Math.hypot(cat.targetX - cat.x, cat.targetY - cat.y) <= 1.2) {
        if (pendingSleep) {
          cat.pendingSleep = false;
          setPose('sleeping');
        } else if (pendingZone) {
          const z = pendingZone;
          cat.pendingZone = null;
          setTimeout(() => onOpenZone && onOpenZone(z), 260);
        }
      }
    };

    if (cat.pose === 'sleeping') {
      wakeUp(line, true, startWalk);
    } else if (cat.pose === 'waking') {
      setTimeout(startWalk, 350);
    } else {
      startWalk();
    }
  }

  function spawnClickRipple(xPct, yPct) {
    const ring = document.createElement('span');
    ring.className = 'walk-ripple';
    ring.style.left = `${xPct}%`;
    ring.style.top = `${yPct}%`;
    stageEl.appendChild(ring);
    setTimeout(() => ring.remove(), 550);
  }

  function addBloomedRose() {
    const palette = ['#f47292', '#fb7185', '#f59e0b', '#e11d48', '#fda4af'];
    bloomedRoses.push({
      x: 0.805 + Math.random() * 0.125, y: 0.36 + Math.random() * 0.28,
      scale: 0.01, targetScale: 0.85 + Math.random() * 0.45,
      color: palette[bloomedRoses.length % palette.length], phase: Math.random() * Math.PI * 2,
    });
    spawnPetalCelebration(0.86, 0.5, 18);
  }

  function spawnPetalCelebration(originX = 0.5, originY = 0.4, count = 42) {
    const colors = ['#f47292', '#fda4af', '#fcd34d', '#fb923c', '#ffffff'];
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.08 + Math.random() * 0.22;
      burstPetals.push({
        x: originX, y: originY, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 0.12,
        rot: Math.random() * Math.PI * 2, vrot: (Math.random() - 0.5) * 6,
        color: colors[i % colors.length], size: 4 + Math.random() * 4, life: 1.8 + Math.random() * 1.1,
      });
    }
  }

  function updateCatDOM() {
    catEl.style.left = `${cat.x}%`;
    catEl.style.top = `${cat.y}%`;
    catEl.classList.toggle('is-left', cat.pose !== 'sleeping' && cat.pose !== 'waking' && cat.facing < 0);
    syncBubblePosition();
  }

  function checkProximity() {
    if (cat.pose === 'sleeping' || cat.pose === 'waking') return;
    let closest = null;
    let bestDist = Infinity;
    for (const h of HOTSPOTS) {
      const dist = Math.hypot(cat.x - h.standX, (cat.y - h.standY) * 1.6);
      if (dist < 11 && dist < bestDist) {
        bestDist = dist;
        closest = h;
      }
    }
    const nextId = closest ? closest.id : null;
    if (nextId !== lastNearbyId) {
      lastNearbyId = nextId;
      if (onNearbyChange) onNearbyChange(closest);
    }
  }

  function drawAtmosphere(w, h, ts, dt) {
    ctx.clearRect(0, 0, w, h);

    if (timeOfDay === 'day') {
      const beam = ctx.createLinearGradient(w * 0.92, h * 0.12, w * 0.35, h * 0.85);
      beam.addColorStop(0, 'rgba(255, 248, 214, 0.24)');
      beam.addColorStop(0.55, 'rgba(255, 236, 179, 0.08)');
      beam.addColorStop(1, 'rgba(255, 236, 179, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(w * 0.8, 0); ctx.lineTo(w, 0); ctx.lineTo(w * 0.65, h); ctx.lineTo(w * 0.25, h);
      ctx.closePath(); ctx.fill();
    } else if (timeOfDay === 'sunset') {
      ctx.fillStyle = 'rgba(217, 98, 42, 0.22)';
      ctx.fillRect(0, 0, w, h);
      const lamp = ctx.createRadialGradient(w * 0.11, h * 0.42, 6, w * 0.11, h * 0.42, w * 0.22);
      lamp.addColorStop(0, 'rgba(255, 224, 130, 0.42)');
      lamp.addColorStop(1, 'rgba(255, 190, 90, 0)');
      ctx.fillStyle = lamp; ctx.fillRect(0, 0, w, h);
    } else {
      ctx.fillStyle = 'rgba(18, 24, 58, 0.56)';
      ctx.fillRect(0, 0, w, h);
      for (const st of stars) {
        const a = 0.4 + 0.55 * Math.sin(ts / 550 + st.phase);
        ctx.fillStyle = `rgba(255, 250, 215, ${a.toFixed(2)})`;
        ctx.beginPath(); ctx.arc(st.x * w, st.y * h, st.r, 0, Math.PI * 2); ctx.fill();
      }
      const lamp = ctx.createRadialGradient(w * 0.11, h * 0.43, 8, w * 0.11, h * 0.43, w * 0.28);
      lamp.addColorStop(0, 'rgba(255, 218, 120, 0.55)');
      lamp.addColorStop(0.5, 'rgba(255, 175, 75, 0.22)');
      lamp.addColorStop(1, 'rgba(255, 160, 60, 0)');
      ctx.fillStyle = lamp; ctx.fillRect(0, 0, w, h);
    }

    // Soft fading cat paw prints along the wooden floor
    pawPrints = pawPrints.filter((pp) => {
      pp.life -= dt;
      if (pp.life <= 0) return false;
      ctx.save();
      ctx.globalAlpha = Math.min(0.45, pp.life * 0.28);
      ctx.fillStyle = '#5c3b24';
      ctx.beginPath();
      ctx.arc(pp.x * w, pp.y * h, 2.6, 0, Math.PI * 2);
      ctx.arc(pp.x * w - 2.4, pp.y * h - 2.6, 1.3, 0, Math.PI * 2);
      ctx.arc(pp.x * w + 2.4, pp.y * h - 2.6, 1.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return true;
    });

    for (const m of motes) {
      m.x += (m.vx + Math.sin(ts / 1400 + m.phase) * 0.004) * dt;
      m.y += m.vy * dt;
      if (m.y < -0.05) { m.y = 1.04; m.x = Math.random(); }
      const pulse = 0.45 + 0.55 * Math.sin(ts / 600 + m.phase);
      ctx.fillStyle = timeOfDay === 'night'
        ? `rgba(255, 238, 130, ${(pulse * 0.85).toFixed(2)})`
        : `rgba(255, 249, 220, ${(pulse * 0.48).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(m.x * w, m.y * h, timeOfDay === 'night' ? m.r * 1.4 : m.r, 0, Math.PI * 2); ctx.fill();
    }

    for (const p of petals) {
      p.x += (p.vx + Math.sin(ts / 700 + p.rot) * 0.01) * dt;
      p.y += p.vy * dt; p.rot += p.vrot * dt;
      if (p.y > 0.96 || p.x < 0.55) { p.x = 0.82 + Math.random() * 0.17; p.y = 0.12 + Math.random() * 0.25; }
      ctx.save(); ctx.translate(p.x * w, p.y * h); ctx.rotate(p.rot);
      ctx.fillStyle = timeOfDay === 'night' ? 'rgba(253, 164, 175, 0.72)' : 'rgba(244, 114, 146, 0.82)';
      ctx.beginPath(); ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }

    for (const r of bloomedRoses) {
      r.scale += (r.targetScale - r.scale) * Math.min(1, dt * 6);
      ctx.save(); ctx.translate(r.x * w + Math.sin(ts / 900 + r.phase) * 2.5, r.y * h); ctx.scale(r.scale, r.scale);
      ctx.fillStyle = '#3f8f4e'; ctx.beginPath(); ctx.ellipse(-6, 6, 6, 3.5, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = r.color; ctx.beginPath(); ctx.arc(0, 0, 7.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(0, 0, 3.5, 0, Math.PI * 1.5); ctx.stroke();
      ctx.restore();
    }

    burstPetals = burstPetals.filter((b) => {
      b.life -= dt; b.vy += 0.26 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.vrot * dt;
      if (b.life <= 0) return false;
      ctx.save(); ctx.globalAlpha = Math.min(1, b.life); ctx.translate(b.x * w, b.y * h); ctx.rotate(b.rot);
      ctx.fillStyle = b.color; ctx.beginPath(); ctx.ellipse(0, 0, b.size, b.size * 0.55, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      return true;
    });
  }

  let lastFrame = performance.now();
  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastFrame) / 1000);
    lastFrame = ts;

    if (!paused && cat.pose !== 'sleeping' && cat.pose !== 'waking') {
      const kx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      const ky = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);

      if (kx !== 0 || ky !== 0) {
        cat.pendingZone = null;
        cat.pendingSleep = false;
        const next = clampFloor(cat.x + kx * 27 * dt, cat.y + ky * 18 * dt);
        if (kx !== 0) cat.facing = kx > 0 ? 1 : -1;
        cat.x = cat.targetX = next.x;
        cat.y = cat.targetY = next.y;
        setPose('walking');
      } else {
        const dx = cat.targetX - cat.x;
        const dy = cat.targetY - cat.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 0.7) {
          const step = Math.min(dist, 30 * dt);
          cat.x += (dx / dist) * step;
          cat.y += (dy / dist) * step;
          if (Math.abs(dx) > 0.3) cat.facing = dx > 0 ? 1 : -1;
          setPose('walking');
        } else {
          cat.x = cat.targetX;
          cat.y = cat.targetY;
          if (cat.pendingSleep) {
            cat.pendingSleep = false;
            setPose('sleeping');
          } else {
            setPose('standing');
            if (cat.pendingZone) {
              const zId = cat.pendingZone;
              cat.pendingZone = null;
              setTimeout(() => onOpenZone && onOpenZone(zId), 240);
            }
          }
        }
      }

      if (cat.pose === 'walking') {
        cat.stepTimer += dt;
        if (cat.stepTimer > 0.25) {
          cat.stepTimer = 0;
          soundFx.playFootstep();
          pawPrints.push({ x: cat.x / 100, y: cat.y / 100, life: 1.8 });
        }
      }

      updateCatDOM();
      checkProximity();
    }

    const rect = stageEl.getBoundingClientRect();
    drawAtmosphere(rect.width, rect.height, ts, dt);
    requestAnimationFrame(loop);
  }

  function handleKeyDown(e) {
    if (paused || document.activeElement?.tagName === 'INPUT') return;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { if (cat.pose === 'sleeping') wakeUp(null, true); keys.left = true; }
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { if (cat.pose === 'sleeping') wakeUp(null, true); keys.right = true; }
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') { if (cat.pose === 'sleeping') wakeUp(null, true); keys.up = true; }
    if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') { if (cat.pose === 'sleeping') wakeUp(null, true); keys.down = true; }
    if ((e.key === 'e' || e.key === 'E') && lastNearbyId) {
      if (onOpenZone) onOpenZone(lastNearbyId);
    }
  }

  function handleKeyUp(e) {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keys.up = false;
    if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keys.down = false;
  }

  // Initialize sleeping cat on the sunlit rug
  catEl.innerHTML = renderCatGuideSVG('sleeping');
  catEl.classList.add('is-sleeping');
  window.addEventListener('resize', resizeCanvas);
  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);
  resizeCanvas();
  updateCatDOM();
  requestAnimationFrame(loop);

  return {
    wakeUp,
    say,
    walkTo,
    guideToZone(zoneId, line) {
      const h = HOTSPOTS.find((x) => x.id === zoneId);
      if (!h) return;
      walkTo(h.standX, h.standY, { pendingZone: zoneId, line });
    },
    goNap(line) {
      walkTo(RUG_HOME.x, RUG_HOME.y, { pendingSleep: true, line });
    },
    getPose: () => cat.pose,
    setTimeOfDay(mode) { timeOfDay = mode; },
    setPaused(p) {
      paused = p;
      if (p) keys.up = keys.down = keys.left = keys.right = false;
    },
    addBloomedRose,
    getBloomedCount: () => bloomedRoses.length,
    celebrate: () => spawnPetalCelebration(0.5, 0.35, 56),
  };
}
