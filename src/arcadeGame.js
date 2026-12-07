/**
 * Built-in Playable Mini-Game inside the Retro Arcade Cabinet:
 * 「玫瑰与萤火虫大作战」 (Rose & Firefly Catcher)
 * Move the cat basket with mouse, touch, or Arrow/A-D keys to catch falling roses & fireflies!
 */

const BEST_SCORE_KEY = 'yige_arcade_best_v1';

export function mountArcadeGame(canvas, { soundFx, lang, onStatsUpdate, onGameOver }) {
  const ctx = canvas.getContext('2d');
  const W = 440;
  const H = 300;
  canvas.width = W;
  canvas.height = H;

  let running = false;
  let rafId = null;
  let score = 0;
  let combo = 0;
  let timeLeft = 30;
  let lastTs = 0;
  let spawnAcc = 0;
  let basketX = W / 2;
  const basketW = 72;
  const basketY = H - 36;
  const keys = { left: false, right: false };

  let items = [];
  let pops = [];

  function getBest() {
    try {
      return Number(localStorage.getItem(BEST_SCORE_KEY) || 0);
    } catch {
      return 0;
    }
  }

  function saveBest(val) {
    try {
      if (val > getBest()) localStorage.setItem(BEST_SCORE_KEY, String(val));
    } catch {
      // ignore
    }
  }

  function spawnItem() {
    const r = Math.random();
    let type = 'rose';
    let pts = 10;
    let speed = 95 + Math.random() * 55;
    if (r > 0.8) {
      type = 'firefly';
      pts = 25;
      speed = 135 + Math.random() * 55;
    } else if (r > 0.62) {
      type = 'cloud';
      pts = -15;
      speed = 110 + Math.random() * 50;
    } else if (r > 0.45) {
      type = 'note';
      pts = 15;
      speed = 115 + Math.random() * 45;
    }
    items.push({
      x: 26 + Math.random() * (W - 52),
      y: -18,
      type,
      pts,
      speed,
      swayPhase: Math.random() * Math.PI * 2,
    });
  }

  function drawBackground() {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#2a223b');
    grad.addColorStop(0.65, '#46385c');
    grad.addColorStop(1, '#26382b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle stars
    ctx.fillStyle = 'rgba(255, 245, 200, 0.55)';
    for (let i = 0; i < 18; i++) {
      const sx = (i * 73 + 19) % W;
      const sy = (i * 41 + 13) % (H * 0.6);
      ctx.fillRect(sx, sy, 2, 2);
    }

    // Garden ground line
    ctx.fillStyle = '#36513c';
    ctx.fillRect(0, H - 22, W, 22);
  }

  function drawBasket() {
    // Cozy woven basket with cute ginger cat peeking out!
    const x = basketX;
    const y = basketY;
    // Cat ears + head
    ctx.fillStyle = '#f2a154';
    ctx.beginPath();
    ctx.arc(x, y - 8, 15, 0, Math.PI * 2);
    ctx.fill();
    // Ears
    ctx.beginPath();
    ctx.moveTo(x - 13, y - 16);
    ctx.lineTo(x - 8, y - 28);
    ctx.lineTo(x - 2, y - 19);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 13, y - 16);
    ctx.lineTo(x + 8, y - 28);
    ctx.lineTo(x + 2, y - 19);
    ctx.fill();
    // Eyes
    ctx.fillStyle = '#2d1e14';
    ctx.beginPath();
    ctx.arc(x - 5, y - 10, 2, 0, Math.PI * 2);
    ctx.arc(x + 5, y - 10, 2, 0, Math.PI * 2);
    ctx.fill();
    // Basket rim
    ctx.fillStyle = '#d9a066';
    ctx.beginPath();
    ctx.roundRect(x - basketW / 2, y - 2, basketW, 22, [4, 4, 14, 14]);
    ctx.fill();
    ctx.strokeStyle = '#8b5a2b';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function drawItem(it) {
    ctx.save();
    ctx.translate(it.x, it.y);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (it.type === 'firefly') {
      ctx.fillStyle = 'rgba(255, 232, 122, 0.32)';
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe87a';
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
    } else if (it.type === 'rose') {
      ctx.font = '22px sans-serif';
      ctx.fillText('🌹', 0, 1);
    } else if (it.type === 'note') {
      ctx.font = '20px sans-serif';
      ctx.fillText('🎵', 0, 1);
    } else {
      ctx.font = '22px sans-serif';
      ctx.fillText('🌧️', 0, 1);
    }
    ctx.restore();
  }

  function renderIdle() {
    drawBackground();
    drawBasket();
    ctx.fillStyle = 'rgba(20, 16, 28, 0.52)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff8ec';
    ctx.textAlign = 'center';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(lang === 'zh' ? '🌹 玫瑰与萤火虫大作战' : '🌹 Rose & Firefly Catcher', W / 2, H / 2 - 22);
    ctx.font = '13px sans-serif';
    ctx.fillStyle = '#f5dec2';
    ctx.fillText(
      lang === 'zh' ? '移动小猫篮子接住 🌹 🎵 ✨，躲开 🌧️！' : 'Catch 🌹 🎵 ✨ with the cat basket, dodge 🌧️!',
      W / 2,
      H / 2 + 8
    );
  }

  function tick(ts) {
    if (!running) return;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    timeLeft = Math.max(0, timeLeft - dt);
    if (keys.left) basketX -= 320 * dt;
    if (keys.right) basketX += 320 * dt;
    basketX = Math.max(basketW / 2 + 6, Math.min(W - basketW / 2 - 6, basketX));

    spawnAcc += dt;
    if (spawnAcc >= 0.44) {
      spawnAcc = 0;
      spawnItem();
    }

    drawBackground();

    const nextItems = [];
    for (const it of items) {
      it.y += it.speed * dt;
      it.x += Math.sin(ts / 320 + it.swayPhase) * 28 * dt;

      // Catch collision
      const caught =
        it.y >= basketY - 16 &&
        it.y <= basketY + 18 &&
        Math.abs(it.x - basketX) <= basketW / 2 + 10;

      if (caught) {
        if (it.type === 'cloud') {
          score = Math.max(0, score + it.pts);
          combo = 0;
          soundFx.playArcadeBonk();
          pops.push({ x: it.x, y: basketY - 22, text: '-15', color: '#ff8a8a', life: 0.7 });
        } else {
          combo += 1;
          const bonus = combo >= 4 ? Math.round(it.pts * 1.5) : it.pts;
          score += bonus;
          soundFx.playArcadeCatch(it.type === 'firefly' || combo >= 4);
          pops.push({
            x: it.x,
            y: basketY - 22,
            text: combo >= 4 ? `+${bonus} 🔥` : `+${bonus}`,
            color: '#ffe87a',
            life: 0.7,
          });
        }
        continue;
      }

      if (it.y < H + 20) {
        drawItem(it);
        nextItems.push(it);
      }
    }
    items = nextItems;

    drawBasket();

    // Floating score pops
    const nextPops = [];
    for (const p of pops) {
      p.life -= dt;
      p.y -= 36 * dt;
      if (p.life > 0) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life / 0.7);
        ctx.fillStyle = p.color;
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(p.text, p.x, p.y);
        ctx.restore();
        nextPops.push(p);
      }
    }
    pops = nextPops;

    if (onStatsUpdate) {
      onStatsUpdate({ score, timeLeft: Math.ceil(timeLeft), combo, best: Math.max(score, getBest()) });
    }

    if (timeLeft <= 0) {
      running = false;
      saveBest(score);
      if (onGameOver) onGameOver({ score, best: getBest() });
      return;
    }

    rafId = requestAnimationFrame(tick);
  }

  function handlePointerMove(e) {
    if (!running) return;
    const rect = canvas.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * W;
    basketX = Math.max(basketW / 2 + 6, Math.min(W - basketW / 2 - 6, relX));
  }

  function handleKeyDown(e) {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = true;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true;
  }

  function handleKeyUp(e) {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
  }

  canvas.addEventListener('pointermove', handlePointerMove);
  canvas.addEventListener('pointerdown', handlePointerMove);
  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);

  renderIdle();

  return {
    start() {
      running = true;
      score = 0;
      combo = 0;
      timeLeft = 30;
      items = [];
      pops = [];
      basketX = W / 2;
      spawnAcc = 0;
      lastTs = performance.now();
      if (onStatsUpdate) onStatsUpdate({ score: 0, timeLeft: 30, combo: 0, best: getBest() });
      rafId = requestAnimationFrame(tick);
    },
    destroy() {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerdown', handlePointerMove);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    },
  };
}
