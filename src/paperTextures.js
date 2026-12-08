/**
 * Procedural Matte Paper, Cardstock Fiber & Watercolor Stream Textures
 * Gives every 3D mesh authentic handmade cotton-paper tooth and zero CGI plastic sheen.
 */

import * as THREE from '../vendor/three.module.min.js';

/**
 * Generates a tileable grayscale bump texture mimicking cold-press cotton paper fibers.
 */
export function createPaperBumpTexture(size = 256) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  const img = ctx.getImageData(0, 0, size, size);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const grain = (Math.random() - 0.5) * 34;
    const v = Math.max(0, Math.min(255, 128 + grain));
    d[i] = d[i + 1] = d[i + 2] = v;
    d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);

  // Add subtle cross-hatched cotton fibers
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 120; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const len = 6 + Math.random() * 14;
    const a = Math.random() * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

/**
 * Generates a delicate watercolor-washed cardstock albedo texture for terrain & walls.
 */
export function createWatercolorPaperTexture(baseHex, accentHex, size = 256) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  // Soft translucent watercolor blotches
  for (let i = 0; i < 28; i++) {
    const cx = Math.random() * size;
    const cy = Math.random() * size;
    const r = 24 + Math.random() * 58;
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
    g.addColorStop(0, accentHex);
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.globalAlpha = 0.14 + Math.random() * 0.12;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine warm paper speckle
  ctx.globalAlpha = 1;
  for (let i = 0; i < 900; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,253,248,0.14)' : 'rgba(92,78,60,0.06)';
    ctx.fillRect(x, y, 1.5, 1.5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * Generates a gentle animated watercolor stream texture with soft white ripple strokes.
 */
export function createStreamTexture(size = 256) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, size, 0);
  bg.addColorStop(0, '#96c4cc');
  bg.addColorStop(0.5, '#a9d3da');
  bg.addColorStop(1, '#8fbcc5');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Soft painterly current strokes
  for (let i = 0; i < 42; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const len = 20 + Math.random() * 44;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(255, 253, 248, 0.42)' : 'rgba(116, 166, 178, 0.35)';
    ctx.lineWidth = 1.5 + Math.random() * 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len * 0.5, y + (Math.random() - 0.5) * 8, x + len, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  return tex;
}

/**
 * Creates a matte cardstock material with realistic paper tooth and zero glossy plastic look.
 */
export function makePaperMaterial(color, bumpMap, extra = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.91,
    metalness: 0.0,
    bumpMap,
    bumpScale: 0.032,
    flatShading: false,
    ...extra,
  });
}
