/**
 * Yige's Spring Rose Garden Paper World (艺格的春日玫瑰花园 · yigezhang.com)
 * Faithfully translated from Yige's approved Japanese Translucent Watercolor Master Blueprint
 * onto the MIT-licensed papercraft engine (credit: xikhar/papercraft):
 *
 * 8 Hero Interactive Landmarks (uncluttered, zero cropped structures, 100% dry clearance):
 *  1. Two-story French cream studio house + fenced wooden terrace with desk, laptop & chair (upper-left)
 *  2. Oval lily pond + wooden plank deck + watercolor painter's easel ON TOP of the deck (lower-left)
 *  3. Arched wooden footbridge + wooden garden bench & leaning acoustic guitar (mid-right)
 *  4. Pale-sage glass botanical rose conservatory + single open-bottom climbing-rose arch (upper-right)
 *  5. Central stepping-stone patio + printed woven rug + paper-cut ginger cat (lower-center)
 *  6. Large gingham picnic blanket + woven picnic basket & tea set in front of windmill (upper-center)
 *  7. Petite vintage French pastel-blue garden postbox at footpath bend (mid-center)
 *  8. Miniature wooden paper windmill pavilion with rotating paper sails (upper-center rise)
 */

import * as P2 from 'papercraft/lib/paperkit-2d.js';
import {
  makeCard,
  layeredCard,
  boxFold,
  prismFold,
  platform,
  imageCard,
} from 'papercraft/lib/paperkit-3d.js';
import * as EX from 'papercraft/examples/countryside.js';
import { bridge } from 'papercraft/examples/built-ground.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from 'papercraft/harness.js';

// ---- 1. Japanese Translucent Watercolor Palette (from approved Plan 1 × Plan 3 Master Blueprint) ----
const C = {
  ground: '#c7d8b6',
  washCool: '#b6cba3',
  washWarm: '#dae5c7',
  washHill: '#c0d2ad',
  path: '#faf5e8',
  pathEdge: '#d8ceb9',

  stream: '#9bc8cc',
  streamDeep: '#7cb1b8',
  streamBank: '#f4eedd',
  foam: '#fbf8f0',

  wall: '#faf3e3',
  wallShade: '#ece2cc',
  roofTerracotta: '#ce867a',
  roofDeep: '#b56d62',
  glassLight: '#e3efe8',
  glassMint: '#c5dacd',
  glassFrame: '#748f79',
  windowGlow: '#ffd478',

  woodLight: '#e3c79e',
  wood: '#cfa87d',
  woodDark: '#a97e56',
  bark: '#83644e',

  sakuraBase: '#f3bec7',
  sakuraMid: '#e99aa9',
  rosePink: '#df8396',
  roseDeep: '#c8667c',
  magnoliaCream: '#fbf5e6',
  magnoliaShade: '#efe3ca',

  cypressLight: '#91b086',
  cypressMid: '#77986f',
  cypressDark: '#5e7e59',
  shrubSage: '#9bb68d',
  shrubDeep: '#7a986e',
  lavender: '#a997c7',
  lavenderDeep: '#8874ad',

  postboxBlue: '#a3c7d4',
  postboxDark: '#7ca4b3',
  ginghamRose: '#d89b8e',
  rugBase: '#dec3a5',
  rugBorder: '#b98b70',

  ink: '#5a4d42',
};

const GARDEN_MOODS = {
  golden: {
    key: '#ffcf98',
    ki: 3.05,
    dir: [-0.84, 0.48, 0.52],
    fill: '#d6cee4',
    fi: 0.95,
    sky: '#ffecd4',
    skyG: '#998977',
    si: 0.5,
    leak: '#9c6848',
    glow: 0.95,
    lamp: 3.4,
    post: {
      exposure: 0.92,
      tint: [1.03, 0.99, 0.96],
      saturation: 1.03,
      haze: '#ecd1a8',
    },
  },
  night: {
    key: '#c8d8ff',
    ki: 1.5,
    fill: '#7d95d4',
    fi: 0.76,
    sky: '#3c58b0',
    skyG: '#252942',
    si: 0.85,
    leak: '#2a3c8c',
    wrap: 0.42,
    glow: 1.65,
    lamp: 5.4,
    post: {
      exposure: 0.97,
      tint: [0.98, 0.98, 1.03],
      saturation: 1.08,
      haze: '#162452',
      hazeStart: 24,
      hazeEnd: 82,
      hazeAmount: 0.72,
      vignette: 0.1,
      vignetteColor: '#0e132f',
      shadowTint: '#1a2554',
      shadowLift: 0.04,
    },
  },
};

// ---- 2. Smooth Spline Geometry Matching the Approved Blueprint ----
function catmullRom1D(pts, z) {
  if (z <= pts[0][0]) return pts[0][1];
  const last = pts.length - 1;
  if (z >= pts[last][0]) return pts[last][1];
  let i = 0;
  while (i < last - 1 && z > pts[i + 1][0]) i++;
  const p0 = pts[Math.max(0, i - 1)];
  const p1 = pts[i];
  const p2 = pts[i + 1];
  const p3 = pts[Math.min(last, i + 2)];
  const t = (z - p1[0]) / Math.max(1e-5, p2[0] - p1[0]);
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    0.5 *
    (2 * p1[1] +
      (-p0[1] + p2[1]) * t +
      (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
      (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
  );
}

function samplePolyline2D(ctrl, stepsPerSeg = 14) {
  const out = [];
  const n = ctrl.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = ctrl[Math.max(0, i - 1)];
    const p1 = ctrl[i];
    const p2 = ctrl[i + 1];
    const p3 = ctrl[Math.min(n - 1, i + 2)];
    for (let s = 0; s < stepsPerSeg; s++) {
      const t = s / stepsPerSeg;
      const t2 = t * t;
      const t3 = t2 * t;
      const x =
        0.5 *
        (2 * p1[0] +
          (-p0[0] + p2[0]) * t +
          (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
          (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
      const z =
        0.5 *
        (2 * p1[1] +
          (-p0[1] + p2[1]) * t +
          (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
          (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
      out.push([x, z]);
    }
  }
  out.push(ctrl[n - 1]);
  return out;
}

// Misty cerulean S-stream curving from top-right-of-center down under the wooden footbridge to lower-right
const STREAM_CTRL = [
  [-52, 18.0],
  [-36, 12.2],
  [-25, 6.2],
  [-16, 10.6],
  [-7.5, 6.8],
  [0.5, 10.4],
  [7.8, 14.0],
  [14.8, 10.6],
  [24.0, 15.6],
  [42.0, 21.5],
];
const streamX = (z) => catmullRom1D(STREAM_CTRL, z);

// Main cream footpath: Studio House terrace -> past picnic & blue postbox -> over arched bridge -> Conservatory rose arch
const FOOTPATH_CTRL = [
  [-13.0, -7.2],
  [-8.2, -4.4],
  [-2.6, -3.2],
  [1.8, -1.2],
  [4.8, 1.8],
  [7.6, 1.6],
  [10.5, 0.4],
  [14.2, -1.8],
  [16.6, -5.8],
  [18.8, -10.5],
];
const FOOTPATH_PTS = samplePolyline2D(FOOTPATH_CTRL, 16);

// Landmark world anchors
const POND = { x: -12.6, z: 3.8, rx: 6.7, rz: 4.2 };
const RUG = { x: 2.6, z: 8.2, w: 3.9, h: 2.9, rot: -0.14 };
const PICNIC = { x: -1.4, z: -7.2, w: 5.5, h: 4.1, rot: -0.18 };
const BRIDGE_Z = 0.4;

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function mountSpringGarden({ soundFx = null } = {}) {
  const [catWalkImg, catNapImg, catTypingImg, catGuitarImg, catPaintingImg, catWateringImg] =
    await Promise.all([
      loadImage('./assets/paper/cat-walk.webp'),
      loadImage('./assets/paper/cat-nap.webp'),
      loadImage('./assets/paper/cat-typing.webp'),
      loadImage('./assets/paper/cat-guitar.webp'),
      loadImage('./assets/paper/cat-painting.webp'),
      loadImage('./assets/paper/cat-watering.webp'),
    ]);
  const CAT_IMGS = {
    walk: catWalkImg,
    nap: catNapImg,
    typing: catTypingImg,
    guitar: catGuitarImg,
    painting: catPaintingImg,
    watering: catWateringImg,
  };

  const H = createHarness({
    ground: C.ground,
    stock: '#fbf8f0',
    // Wide, balanced framing so house roof, glasshouse, and surrounding botanical groves sit comfortably inside view
    view: { pitch: 45, dist: 76, target: [1.0, 1.4, -2.5], fov: 28 },
    bounds: { x0: -78, x1: 78, z0: -68, z1: 48 },
    moods: GARDEN_MOODS,
    light: {
      key: '#fff6e2',
      keyIntensity: 2.85,
      keyDir: [-0.74, 0.98, 0.56],
      fill: '#eef4f8',
      fillIntensity: 1.15,
      sky: '#fcfaf2',
      ground: '#b3c49d',
      skyIntensity: 0.52,
      leak: '#7c9472',
    },
    // Wide crisp focus band with gentle subtle tilt-shift edge softening
    lens: {
      focusBand: 0.58,
      ramp: 0.46,
      maxBlur: 4.2,
      nearGain: 0.9,
      farGain: 0.65,
      depthWeight: 0.45,
      exposure: 0.98,
      contrast: 1.08,
      tint: [1.0, 1.01, 0.99],
      saturation: 1.02,
      greenDesat: 0.12,
      haze: '#e6efda',
      hazeStart: 46,
      hazeEnd: 122,
      hazeAmount: 0.16,
      shadowTint: '#5e7652',
    },
    play: false,
    autoOpen: false, // Controlled cleanly in one place so clicking open ground & Spacebar stay 100% synced
    crossTurn: 24,
  });

  const { walk } = H;
  const D = P2.draw2;
  let RES = 1;
  const popup = (pts, paint, o = {}) => H.popup(pts, paint, { res: RES, ...o });

  // ---- 3. Printed Japanese Watercolor Cotton Ground ----
  const inPond = (x, z, k = 1) =>
    ((x - POND.x) / (POND.rx * k)) ** 2 + ((z - POND.z) / (POND.rz * k)) ** 2 < 1;

  const pondPts = (k) =>
    Array.from({ length: 44 }, (_, i) => {
      const a = (i / 44) * Math.PI * 2;
      const w = 1 + 0.045 * Math.sin(a * 3 + 0.7) + 0.025 * Math.sin(a * 5);
      return [POND.x + Math.cos(a) * POND.rx * k * w, POND.z + Math.sin(a) * POND.rz * k * w];
    });

  // Curated stepping stones around the woven cat rug, to the pond deck, to the main path, and toward foreground
  const STEPPING_STONES = [
    // Ring around the woven rug
    [2.5, 5.5, 0.85, 0.56, 0.08],
    [4.6, 6.1, 0.82, 0.54, 0.48],
    [5.8, 7.6, 0.78, 0.55, 1.1],
    [5.6, 9.4, 0.84, 0.56, -0.55],
    [4.1, 10.6, 0.86, 0.55, -0.15],
    [2.0, 10.9, 0.82, 0.54, 0.12],
    [0.1, 10.2, 0.84, 0.56, 0.52],
    [-0.6, 8.6, 0.8, 0.55, 1.25],
    [0.0, 6.9, 0.82, 0.54, -0.65],
    [1.1, 5.8, 0.78, 0.52, -0.25],
    // Connector north-east up to main path before bridge
    [4.4, 4.3, 0.76, 0.5, 0.35],
    [5.6, 3.3, 0.78, 0.52, 0.25],
    // Connector west to wooden pond deck
    [-2.0, 8.4, 0.78, 0.52, -0.12],
    [-3.7, 7.9, 0.8, 0.52, 0.14],
    [-5.3, 7.2, 0.76, 0.5, 0.28],
    // Playful foreground stepping-stone trail meandering south
    [1.1, 12.2, 0.82, 0.54, 0.18],
    [-0.4, 13.5, 0.86, 0.56, -0.24],
    [0.7, 14.9, 0.78, 0.52, 0.22],
    [-1.1, 16.0, 0.84, 0.55, -0.18],
    [-0.2, 17.6, 0.82, 0.52, 0.15],
    [-1.8, 19.0, 0.8, 0.52, -0.2],
  ];

  H.printGround(({ g, ppu, X, Z, rnd, washes, torn, band, ribbon }) => {
    // Airy celadon watercolor meadow washes
    washes([C.washCool, C.washWarm, C.washWarm, C.washHill, '#cee0bd']);

    // Gentle sunlit background hillside ribbons at the far upper meadow (no hard crop!)
    torn(
      [
        [-76, -66],
        [76, -66],
        [76, -24],
        [34, -27],
        [4, -22],
        [-28, -28],
        [-76, -22],
      ],
      P2.rgba('#d5e3c1', 0.58)
    );
    torn(
      [
        [-76, -66],
        [76, -66],
        [76, -34],
        [20, -32],
        [-14, -36],
        [-76, -31],
      ],
      P2.rgba('#b7cca5', 0.45)
    );

    // Misty cerulean S-stream with torn sand-cream bank & gentle watercolor ripples
    torn(band(streamX, (z) => 2.65 + Math.sin(z * 0.35) * 0.16), C.streamBank);
    torn(band(streamX, (z) => 2.15 + Math.sin(z * 0.28 + 0.9) * 0.16), C.stream, 'rgba(90, 77, 66, 0.22)');
    ribbon(streamX, 1.55, P2.rgba(C.streamDeep, 0.36), undefined, undefined, 0.35);

    for (let k = 0, n = Math.round(2.0 * (H.bounds.z1 - H.bounds.z0)); k < n; k++) {
      const z = H.bounds.z0 + rnd() * (H.bounds.z1 - H.bounds.z0);
      const x = streamX(z) + (rnd() - 0.5) * 2.8;
      const l = (0.55 + rnd() * 0.95) * ppu;
      const pale = k % 3 !== 0;
      g.strokeStyle = pale ? P2.rgba(C.foam, 0.82) : P2.rgba(C.streamDeep, 0.48);
      g.lineWidth = (pale ? 0.095 : 0.07) * ppu;
      g.beginPath();
      g.moveTo(X(x) - l / 2, Z(z));
      g.quadraticCurveTo(X(x), Z(z) - 0.09 * ppu, X(x) + l / 2, Z(z));
      g.stroke();
    }

    // Oval lily pond with floating sage lily pads & blush/cream lotus blooms
    torn(pondPts(1.09), C.streamBank);
    torn(pondPts(1.0), C.stream, 'rgba(90, 77, 66, 0.24)');
    torn(pondPts(0.62), P2.rgba(C.streamDeep, 0.32), 'rgba(0,0,0,0)');

    for (let k = 0; k < 44; k++) {
      const a = rnd() * 6.283;
      const r = Math.sqrt(rnd()) * 0.82;
      const x = POND.x + Math.cos(a) * POND.rx * r;
      const z = POND.z + Math.sin(a) * POND.rz * r;
      const l = (0.4 + rnd() * 0.6) * ppu;
      g.strokeStyle = P2.rgba(C.foam, 0.78);
      g.lineWidth = 0.08 * ppu;
      g.beginPath();
      g.moveTo(X(x) - l / 2, Z(z));
      g.quadraticCurveTo(X(x), Z(z) - 0.08 * ppu, X(x) + l / 2, Z(z));
      g.stroke();
    }

    // Curated lily pads (clear of the southeast wooden deck!)
    const lilySpots = [
      [-0.56, -0.22, 0.58, true, '#f5c2cc'],
      [-0.32, 0.24, 0.64, true, '#fbf4e2'],
      [-0.12, -0.42, 0.5, false, null],
      [-0.68, 0.16, 0.48, false, null],
      [0.12, -0.34, 0.54, true, '#f7d5dc'],
      [-0.45, 0.48, 0.5, false, null],
      [-0.08, 0.54, 0.58, true, '#fbf4e2'],
      [0.26, -0.52, 0.44, false, null],
      [-0.22, -0.02, 0.52, true, '#f5c2cc'],
    ];
    for (const [ux, uz, rU, hasBloom, bloomCol] of lilySpots) {
      const lx = POND.x + ux * POND.rx;
      const lz = POND.z + uz * POND.rz;
      const rr = rU * ppu;
      const notch = rnd() * 6.28;
      g.fillStyle = '#89ad7d';
      g.strokeStyle = P2.rgba(C.ink, 0.35);
      g.lineWidth = 0.045 * ppu;
      g.beginPath();
      g.moveTo(X(lx), Z(lz));
      g.arc(X(lx), Z(lz), rr, notch, notch + 5.65);
      g.closePath();
      g.fill();
      g.stroke();
      if (hasBloom) {
        g.fillStyle = bloomCol;
        for (let p = 0; p < 6; p++) {
          const pa = (p / 6) * 6.283;
          g.beginPath();
          g.ellipse(
            X(lx) + Math.cos(pa) * rr * 0.28,
            Z(lz) + Math.sin(pa) * rr * 0.22,
            rr * 0.24,
            rr * 0.12,
            pa,
            0,
            7
          );
          g.fill();
        }
        g.fillStyle = '#f2ce7c';
        g.beginPath();
        g.arc(X(lx), Z(lz), rr * 0.14, 0, 7);
        g.fill();
      }
    }

    // Winding cream garden footpath (Studio House Terrace -> Bridge -> Glass Conservatory)
    g.save();
    g.lineCap = 'round';
    g.lineJoin = 'round';
    // Soft graphite-tan outline
    g.strokeStyle = P2.rgba(C.pathEdge, 0.65);
    g.lineWidth = 2.65 * ppu;
    g.beginPath();
    FOOTPATH_PTS.forEach(([px, pz], idx) => (idx ? g.lineTo(X(px), Z(pz)) : g.moveTo(X(px), Z(pz))));
    g.stroke();
    // Main cream footpath fill
    g.strokeStyle = C.path;
    g.lineWidth = 2.32 * ppu;
    g.stroke();
    // Bright sunlit cream inner centerline
    g.strokeStyle = P2.rgba('#fffdf6', 0.55);
    g.lineWidth = 1.25 * ppu;
    g.stroke();
    g.restore();

    // Cream oval stepping stones around the cat rug, to the pond deck, and foreground
    for (const [sx, sz, rx, rz, rot] of STEPPING_STONES) {
      g.save();
      g.translate(X(sx), Z(sz));
      g.rotate(rot);
      // Soft drop tint under stone
      g.fillStyle = P2.rgba('#879d77', 0.42);
      g.beginPath();
      g.ellipse(0.06 * ppu, 0.08 * ppu, rx * ppu, rz * ppu, 0, 0, 7);
      g.fill();
      // Cream stone body
      g.fillStyle = C.path;
      g.strokeStyle = P2.rgba(C.ink, 0.32);
      g.lineWidth = 0.055 * ppu;
      g.beginPath();
      g.ellipse(0, 0, rx * ppu, rz * ppu, 0, 0, 7);
      g.fill();
      g.stroke();
      g.restore();
    }

    // Printed Woven Tapestry Rug in the central stepping-stone patio (Landmark 5)
    {
      g.save();
      g.translate(X(RUG.x), Z(RUG.z));
      g.rotate(RUG.rot);
      const rw = RUG.w * ppu;
      const rh = RUG.h * ppu;
      // Soft ground contact shadow
      g.fillStyle = P2.rgba('#6c7f5f', 0.35);
      g.fillRect(-rw / 2 + 0.1 * ppu, -rh / 2 + 0.12 * ppu, rw, rh);
      // Cream tassels on left & right ends
      g.strokeStyle = '#f6eedc';
      g.lineWidth = 0.06 * ppu;
      for (let i = -8; i <= 8; i++) {
        const ty = (i / 8) * (rh * 0.44);
        g.beginPath();
        g.moveTo(-rw / 2 - 0.18 * ppu, ty);
        g.lineTo(-rw / 2, ty);
        g.moveTo(rw / 2, ty);
        g.lineTo(rw / 2 + 0.18 * ppu, ty);
        g.stroke();
      }
      // Woven rug outer border & inner cream-oatmeal diamond tapestry
      g.fillStyle = C.rugBase;
      g.fillRect(-rw / 2, -rh / 2, rw, rh);
      g.strokeStyle = C.rugBorder;
      g.lineWidth = 0.16 * ppu;
      g.strokeRect(-rw / 2 + 0.16 * ppu, -rh / 2 + 0.16 * ppu, rw - 0.32 * ppu, rh - 0.32 * ppu);
      g.fillStyle = '#efe5d3';
      g.fillRect(-rw * 0.34, -rh * 0.32, rw * 0.68, rh * 0.64);
      // Delicate woven geometric diamond motif
      g.strokeStyle = P2.rgba(C.rugBorder, 0.72);
      g.lineWidth = 0.07 * ppu;
      g.beginPath();
      g.moveTo(0, -rh * 0.24);
      g.lineTo(rw * 0.22, 0);
      g.lineTo(0, rh * 0.24);
      g.lineTo(-rw * 0.22, 0);
      g.closePath();
      g.stroke();
      g.strokeStyle = P2.rgba(C.ink, 0.38);
      g.lineWidth = 0.05 * ppu;
      g.strokeRect(-rw / 2, -rh / 2, rw, rh);
      g.restore();
    }

    // Large Pastel Rose-Terracotta Gingham Picnic Blanket in front of the Windmill (Landmark 6)
    {
      g.save();
      g.translate(X(PICNIC.x), Z(PICNIC.z));
      g.rotate(PICNIC.rot);
      const pw = PICNIC.w * ppu;
      const ph = PICNIC.h * ppu;
      // Subtle grounded shadow
      g.fillStyle = P2.rgba('#6c7f5f', 0.32);
      g.fillRect(-pw / 2 + 0.1 * ppu, -ph / 2 + 0.12 * ppu, pw, ph);
      // Cream linen cloth base
      g.fillStyle = '#fcf8ee';
      g.fillRect(-pw / 2, -ph / 2, pw, ph);
      // Clip gingham stripes cleanly inside blanket
      g.save();
      g.beginPath();
      g.rect(-pw / 2, -ph / 2, pw, ph);
      g.clip();
      const cols = 10;
      const rows = 8;
      const cw = pw / cols;
      const ch = ph / rows;
      g.fillStyle = P2.rgba(C.ginghamRose, 0.34);
      for (let i = 0; i < cols; i += 2) g.fillRect(-pw / 2 + i * cw, -ph / 2, cw, ph);
      for (let j = 0; j < rows; j += 2) g.fillRect(-pw / 2, -ph / 2 + j * ch, pw, ch);
      g.restore();
      // Fine warm pencil hem border
      g.strokeStyle = P2.rgba(C.ink, 0.36);
      g.lineWidth = 0.055 * ppu;
      g.strokeRect(-pw / 2, -ph / 2, pw, ph);
      g.restore();
    }

    // Subtle hand-painted spring grass tufts & rare tiny meadow flowers (light, uncluttered!)
    for (let k = 0; k < 420; k++) {
      const gx = H.bounds.x0 + rnd() * (H.bounds.x1 - H.bounds.x0);
      const gz = H.bounds.z0 + rnd() * (H.bounds.z1 - H.bounds.z0);
      if (Math.abs(gx - streamX(gz)) < 3.4 || inPond(gx, gz, 1.15)) continue;
      const px = X(gx);
      const py = Z(gz);
      if (rnd() < 0.78) {
        g.strokeStyle = P2.rgba('#7b986a', 0.45);
        g.lineWidth = 1.25;
        g.beginPath();
        g.moveTo(px, py);
        g.lineTo(px + (rnd() - 0.5) * 3, py - 4 - rnd() * 3.5);
        g.stroke();
      } else {
        g.fillStyle = rnd() < 0.55 ? '#fbf4e2' : '#f1b3bf';
        g.beginPath();
        g.arc(px, py, 2.2, 0, 7);
        g.fill();
      }
    }
  });

  // ---- 4. Water & Path Clearance Helpers ----
  const streamDist = (x, z) => {
    let d = 1e9;
    for (let s = -6; s <= 6; s += 0.3) d = Math.min(d, Math.hypot(x - streamX(z + s), s));
    return d;
  };
  const isDry = (x, z, margin = 3.6) => streamDist(x, z) > margin && !inPond(x, z, 1.18);

  // ---- 5. Bespoke Japanese-Watercolor Cardstock Piece Printers ----
  const rnd = P2.rng(202608);
  const between = (a, b) => a + rnd() * (b - a);
  const mound = (w, h, lobes = 7, depth = 0.16) => P2.shape.mound(rnd, { w, h, lobes, depth });
  const tuft = (w, h, n = 7) => P2.shape.mound(rnd, { w, h, lobes: n, depth: 0.44 });

  const paintPlanks = (col, n = 4, vertical = false) => (P) => {
    const { box, g } = P;
    P.gradient(P2.shade(col, 0.1), P2.shade(col, -0.08), 0.5);
    P.felt(0.55);
    P.layer(
      (gg) => {
        for (let i = 0; i < n; i++) {
          gg.fillStyle = i % 2 ? P2.shade(col, -0.05) : P2.shade(col, 0.04);
          const f0 = i / n;
          const f1 = (i + 1) / n;
          if (vertical) {
            gg.fillRect(box.x0 + box.w * f0 + box.w * 0.01, box.y0 - 0.1, box.w * (f1 - f0) - box.w * 0.02, box.h + 0.2);
          } else {
            gg.fillRect(box.x0 - 0.1, box.y0 + box.h * f0 + box.h * 0.01, box.w + 0.2, box.h * (f1 - f0) - box.h * 0.02);
          }
        }
      },
      col,
      { lip: 0.55, depth: 0.55 }
    );
    P.draw(() => {
      g.strokeStyle = P2.rgba(C.ink, 0.28);
      g.lineWidth = Math.max(0.025, box.w * 0.008);
      for (let i = 1; i < n; i++) {
        const f = i / n;
        g.beginPath();
        if (vertical) {
          g.moveTo(box.x0 + box.w * f, box.y0);
          g.lineTo(box.x0 + box.w * f, box.y1);
        } else {
          g.moveTo(box.x0, box.y0 + box.h * f);
          g.lineTo(box.x1, box.y0 + box.h * f);
        }
        g.stroke();
      }
    });
    P.innerShade(C.ink, { alpha: 0.18, blurPx: 5 });
  };

  /** Soft Japanese Watercolor Rounded Blossom Tree (Sakura / Magnolia) */
  function paintWatercolorBlossomTree(baseCol, bloomCols, trunkCol = C.bark) {
    return (P) => {
      const { box, r, pts } = P;
      const cy0 = box.y0 + box.h * 0.26;
      const cx = (box.x0 + box.x1) / 2;
      const rx = box.w / 2;
      const ry = (box.y1 - cy0) / 2;
      const cy = cy0 + ry;
      const st = P2.spanAt(pts, box.y0 + box.h * 0.03);
      const T = Math.min(st ? (st[1] - st[0]) * 0.96 : box.w * 0.14, box.w * 0.15);

      P.gradient(P2.shade(baseCol, 0.08), P2.shade(baseCol, -0.07), 0.55);
      P.felt(0.75);

      const tips = [];
      const sx = cx + (r() - 0.5) * T * 0.22;
      const sy = cy0 + ry * 0.28;
      P.layer(
        (g) => {
          P2.fillLimb(g, cx, box.y0 - box.h * 0.03, cx, (box.y0 + sy) / 2, sx, sy, T, T * 0.44);
          for (let i = 0; i < 5; i++) {
            const t = i / 4 - 0.5;
            const a = t * 2.0 + (r() - 0.5) * 0.2;
            const len = 0.68 + r() * 0.12;
            const ex = sx + Math.sin(a) * rx * len;
            const ey = sy + Math.cos(a) * (cy + ry * 0.58 - sy) * len;
            const mx = sx + (ex - sx) * 0.32;
            const my = sy + (ey - sy) * 0.68;
            P2.fillLimb(g, sx, sy, mx, my, ex, ey, T * 0.3, T * 0.09);
            tips.push([ex, ey]);
          }
        },
        trunkCol,
        { lip: 0.65 }
      );

      const placements = [...tips];
      for (let guard = 0; placements.length < 20 && guard < 500; guard++) {
        const px = cx + (r() - 0.5) * box.w * 0.84;
        const py = cy0 + r() * (box.y1 - cy0) * 0.9;
        if (((px - cx) / (rx * 0.86)) ** 2 + ((py - cy) / (ry * 0.86)) ** 2 > 1) continue;
        if (placements.some(([ox, oy]) => Math.hypot(px - ox, py - oy) < box.w * 0.16)) continue;
        placements.push([px, py]);
      }

      const flR = box.w * 0.092;
      bloomCols.forEach((col, ci) => {
        P.layer(
          (g) => {
            g.fillStyle = col;
            placements.forEach(([px, py], idx) => {
              if (idx % bloomCols.length !== ci) return;
              const rr = flR * (0.85 + (idx % 3) * 0.12);
              for (let p = 0; p < 5; p++) {
                const a = (p / 5) * 6.283 + idx * 0.4;
                g.beginPath();
                g.arc(px + Math.cos(a) * rr * 0.52, py + Math.sin(a) * rr * 0.52, rr * 0.52, 0, 7);
                g.fill();
              }
            });
          },
          col,
          { lip: 0.55, depth: 0.65 }
        );
      });

      P.innerShade(C.ink, { alpha: 0.18, blurPx: 6 });
    };
  }

  /** Slender Tall Watercolor Cypress / Pine Tree (matching the elongated conifers in the blueprint!) */
  function cypressTreePiece(h = 9.2) {
    const w = h * between(0.24, 0.3);
    const pts = [];
    const tw = w * 0.16;
    const baseY = h * 0.12;
    pts.push([-tw, 0], [tw, 0], [tw, baseY]);
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const y = baseY + t * (h - baseY);
      const profile = Math.sin(Math.pow(t, 0.72) * Math.PI) * (1 - 0.16 * t);
      const wave = 1 + 0.06 * Math.sin(t * 22);
      pts.push([(w * 0.5) * Math.max(0.05, profile) * wave, y]);
    }
    pts.push([0, h * 1.01]);
    for (let i = 14; i >= 0; i--) {
      const t = i / 14;
      const y = baseY + t * (h - baseY);
      const profile = Math.sin(Math.pow(t, 0.72) * Math.PI) * (1 - 0.16 * t);
      const wave = 1 + 0.06 * Math.sin(t * 22 + 1.4);
      pts.push([-(w * 0.5) * Math.max(0.05, profile) * wave, y]);
    }
    pts.push([-tw, baseY]);

    const paint = (P) => {
      const { box, g, r } = P;
      P.gradient(C.cypressLight, C.cypressDark, 0.55);
      P.felt(0.8);
      // Trunk base
      P.layer(
        (gg) => {
          gg.fillStyle = C.bark;
          gg.fillRect(box.x0 + box.w * 0.34, box.y0 - 0.05, box.w * 0.32, box.h * 0.14);
        },
        C.bark,
        { lip: 0.5 }
      );
      // Soft vertical watercolor foliage brushstrokes
      P.draw(() => {
        for (let i = 0; i < 24; i++) {
          const sx = box.x0 + box.w * (0.22 + r() * 0.56);
          const sy = box.y0 + box.h * (0.16 + r() * 0.74);
          g.strokeStyle = i % 2 === 0 ? P2.rgba('#b5cea8', 0.48) : P2.rgba('#4d6b48', 0.35);
          g.lineWidth = Math.max(0.04, box.w * 0.05);
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(sx, sy);
          g.lineTo(sx + (r() - 0.5) * box.w * 0.12, sy + box.h * 0.08);
          g.stroke();
        }
      });
      P.innerShade(C.ink, { alpha: 0.2, blurPx: 5 });
    };
    return [pts, paint];
  }

  /** Rounded Flowering Rose Shrub (low & airy, matching foreground & corner bushes in blueprint) */
  function roseShrubPiece(w = 3.8, h = 2.1, denseRoses = true) {
    const pts = P2.roughen(mound(w, h, 7, 0.14), rnd);
    const paint = (P) => {
      const { box, r } = P;
      P.gradient(P2.shade(C.shrubSage, 0.1), C.shrubDeep, 0.55);
      P.felt(0.75);
      if (denseRoses) {
        [C.sakuraBase, C.rosePink, C.magnoliaCream].forEach((col, ci) => {
          P.layer(
            (g) => {
              g.fillStyle = col;
              const n = 7;
              for (let i = 0; i < n; i++) {
                if (i % 3 !== ci) continue;
                const px = box.x0 + box.w * (0.18 + (i / (n - 1)) * 0.64) + (r() - 0.5) * 0.25;
                const py = box.y0 + box.h * (0.34 + (i % 2) * 0.26) + (r() - 0.5) * 0.14;
                const rr = box.w * 0.055;
                for (let p = 0; p < 5; p++) {
                  const a = (p / 5) * 6.283;
                  g.beginPath();
                  g.arc(px + Math.cos(a) * rr * 0.55, py + Math.sin(a) * rr * 0.55, rr * 0.55, 0, 7);
                  g.fill();
                }
              }
            },
            col,
            { lip: 0.55 }
          );
        });
      }
      P.innerShade(C.ink, { alpha: 0.2, blurPx: 5 });
    };
    return [pts, paint];
  }

  /** Delicate Lavender Tuft Card (tucked beside the stream bridge & stepping stones) */
  function lavenderTuftPiece(w = 2.4, h = 1.9) {
    const pts = tuft(w, h, 8);
    const paint = (P) => {
      const { box, g, r } = P;
      P.gradient(C.shrubSage, C.shrubDeep, 0.6);
      P.felt(0.7);
      P.layer(
        (gg) => {
          for (let i = 0; i < 9; i++) {
            const tx = box.x0 + box.w * (0.14 + (i / 8) * 0.72) + (r() - 0.5) * 0.12;
            const ty = box.y0 + box.h * (0.58 + (i % 3) * 0.11);
            gg.fillStyle = i % 2 === 0 ? C.lavender : C.lavenderDeep;
            gg.beginPath();
            gg.ellipse(tx, ty, box.w * 0.048, box.h * 0.18, (r() - 0.5) * 0.25, 0, 7);
            gg.fill();
          }
        },
        C.lavender,
        { lip: 0.55 }
      );
      P.draw(() => {
        g.strokeStyle = P2.rgba(C.cypressDark, 0.45);
        g.lineWidth = Math.max(0.03, box.w * 0.018);
        for (let i = 0; i < 7; i++) {
          const sx = box.x0 + box.w * (0.18 + (i / 6) * 0.64);
          g.beginPath();
          g.moveTo(sx, box.y0);
          g.lineTo(sx + (r() - 0.5) * 0.2, box.y0 + box.h * 0.55);
          g.stroke();
        }
      });
      P.innerShade(C.ink, { alpha: 0.18, blurPx: 4 });
    };
    return [pts, paint];
  }

  // ---- 6. BUILD THE 8 HERO INTERACTIVE LANDMARKS ----
  const LIFE = { chimneys: [], flowers: [], floaters: [] };
  const rotatingWindmills = [];
  const landmarks = {};

  // === LANDMARK 1: Two-Story French Cream Studio House + Fenced Wooden Terrace with Desk, Laptop & Chair ===
  function buildStudioHouse(x, z, yaw = 0.36) {
    const W = 7.2,
      D_HOUSE = 4.8,
      WALL_H = 4.6,
      ROOF_H = 3.1;

    const drawFrenchWindow = (g, wx, wy, ww, wh) => {
      g.fillStyle = '#e7dfd0';
      g.fillRect(wx - 0.06, wy - 0.06, ww + 0.12, wh + 0.12);
      g.fillStyle = '#d9ebe8';
      g.fillRect(wx, wy, ww, wh);
      g.strokeStyle = C.ink;
      g.lineWidth = Math.max(0.035, ww * 0.045);
      g.strokeRect(wx, wy, ww, wh);
      g.beginPath();
      g.moveTo(wx + ww / 2, wy);
      g.lineTo(wx + ww / 2, wy + wh);
      g.moveTo(wx, wy + wh * 0.5);
      g.lineTo(wx + ww, wy + wh * 0.5);
      g.stroke();
      // Window sill
      g.fillStyle = '#d8cbb7';
      g.fillRect(wx - 0.1, wy - 0.08, ww + 0.2, 0.11);
    };

    const paintFrontWall = (P) => {
      const { box, g } = P;
      P.gradient(C.wall, C.wallShade, 0.55);
      P.felt(0.55);
      // Warm evening window glow
      P.glow((gg) => {
        gg.fillStyle = '#ffe29c';
        gg.fillRect(box.x0 + box.w * 0.11, box.y0 + box.h * 0.24, box.w * 0.18, box.h * 0.34);
        gg.fillRect(box.x0 + box.w * 0.71, box.y0 + box.h * 0.24, box.w * 0.18, box.h * 0.34);
      });
      // Center wooden entrance door + flanking French casement windows
      P.draw(() => {
        const dw = box.w * 0.18;
        const dh = box.h * 0.54;
        const dx = box.x0 + (box.w - dw) / 2;
        const dy = box.y0 + box.h * 0.04;
        g.fillStyle = C.wood;
        g.fillRect(dx, dy, dw, dh);
        g.strokeStyle = C.ink;
        g.lineWidth = Math.max(0.04, box.w * 0.01);
        g.strokeRect(dx, dy, dw, dh);
        g.strokeStyle = P2.rgba(C.ink, 0.45);
        g.strokeRect(dx + dw * 0.16, dy + dh * 0.14, dw * 0.68, dh * 0.34);
        g.strokeRect(dx + dw * 0.16, dy + dh * 0.56, dw * 0.68, dh * 0.32);
        // Brass door handle
        g.fillStyle = '#e5be72';
        g.beginPath();
        g.arc(dx + dw * 0.8, dy + dh * 0.46, dw * 0.06, 0, 7);
        g.fill();

        drawFrenchWindow(g, box.x0 + box.w * 0.11, box.y0 + box.h * 0.24, box.w * 0.18, box.h * 0.34);
        drawFrenchWindow(g, box.x0 + box.w * 0.71, box.y0 + box.h * 0.24, box.w * 0.18, box.h * 0.34);
      });
      P.innerShade(C.ink, { alpha: 0.16, blurPx: 5 });
    };

    const paintGableWall = (P) => {
      const { box, g } = P;
      P.gradient(C.wall, C.wallShade, 0.55);
      P.felt(0.55);
      const wyLow = box.y0 + box.h * 0.16;
      const wyHigh = box.y0 + box.h * 0.52;
      P.glow((gg) => {
        gg.fillStyle = '#ffe29c';
        gg.fillRect(box.x0 + box.w * 0.26, wyLow, box.w * 0.2, box.h * 0.2);
        gg.fillRect(box.x0 + box.w * 0.54, wyLow, box.w * 0.2, box.h * 0.2);
        gg.fillRect(box.x0 + box.w * 0.38, wyHigh, box.w * 0.24, box.h * 0.18);
      });
      P.draw(() => {
        drawFrenchWindow(g, box.x0 + box.w * 0.26, wyLow, box.w * 0.2, box.h * 0.2);
        drawFrenchWindow(g, box.x0 + box.w * 0.54, wyLow, box.w * 0.2, box.h * 0.2);
        drawFrenchWindow(g, box.x0 + box.w * 0.38, wyHigh, box.w * 0.24, box.h * 0.18);
      });
      P.innerShade(C.ink, { alpha: 0.18, blurPx: 5 });
    };

    const paintFrenchRoof = (P) => {
      const { box, g } = P;
      P.gradient(C.roofTerracotta, C.roofDeep, 0.55);
      P.felt(0.65);
      // Soft watercolor roof courses
      P.marks('scallop', { color: P2.shade(C.roofDeep, -0.25), alpha: 0.24, size: 0.16 });
      // Two charming cream French dormer windows on the roof slope
      const dormers = [0.27, 0.73];
      P.layer(
        (gg) => {
          for (const fx of dormers) {
            const dx = box.x0 + box.w * fx;
            const dw = box.w * 0.15;
            const dh = box.h * 0.34;
            const dy = box.y0 + box.h * 0.24;
            gg.fillStyle = C.wall;
            gg.fillRect(dx - dw / 2, dy, dw, dh);
            gg.beginPath();
            gg.moveTo(dx - dw * 0.62, dy + dh * 0.92);
            gg.lineTo(dx, dy + dh * 1.38);
            gg.lineTo(dx + dw * 0.62, dy + dh * 0.92);
            gg.closePath();
            gg.fillStyle = C.roofDeep;
            gg.fill();
          }
        },
        C.wall,
        { lip: 0.7 }
      );
      P.glow((gg) => {
        gg.fillStyle = '#ffe29c';
        for (const fx of dormers) {
          const dx = box.x0 + box.w * fx;
          gg.fillRect(dx - box.w * 0.045, box.y0 + box.h * 0.29, box.w * 0.09, box.h * 0.21);
        }
      });
      P.draw(() => {
        for (const fx of dormers) {
          const dx = box.x0 + box.w * fx;
          drawFrenchWindow(g, dx - box.w * 0.045, box.y0 + box.h * 0.29, box.w * 0.09, box.h * 0.21);
        }
      });
      P.innerShade(C.ink, { alpha: 0.2, blurPx: 5 });
    };

    const houseNode = boxFold({
      w: W,
      d: D_HOUSE,
      wallH: WALL_H,
      roofH: ROOF_H,
      paper: H.paper,
      seed: 108,
      print: H.cardOpts(x, z),
      paints: { front: paintFrontWall, gable: paintGableWall, roof: paintFrenchRoof },
    });

    // Cream brick chimney riding on the house ridge
    const ch = makeCard(P2.shape.rect(0.86, 1.85), {
      paper: H.paper,
      thickness: 0.08,
      edgeWidth: 0.05,
      back: 'kraft',
      seed: 119,
      folds: ['bottom'],
      pxPerUnit: 56,
      paint: (P) => {
        P.gradient(C.wall, '#dfd3be', 0.5);
        P.marks('brick', { color: P2.rgba(C.ink, 0.35), alpha: 0.4, size: 0.14 });
        P.draw((gg) => {
          gg.fillStyle = C.roofTerracotta;
          gg.fillRect(P.box.x0 - 0.1, P.box.y1 - P.box.h * 0.16, P.box.w + 0.2, P.box.h * 0.18);
        });
      },
    });
    ch.position.set(W * 0.26, -ROOF_H * 0.14, 0);
    houseNode.userData.ridge.add(ch);
    LIFE.chimneys.push({ object: ch, offset: [0, 1.9, 0] });

    const houseH = popup(null, null, {
      node: houseNode,
      height: WALL_H + ROOF_H,
      x,
      z,
      yaw,
      solid: 3.0,
      wx: x - Math.sin(yaw) * 2.4,
      wz: z - Math.cos(yaw) * 2.4,
    });
    H.glowing(houseH.group);
    H.lamp(x + Math.sin(yaw) * 3.8, 2.5, z + Math.cos(yaw) * 3.8, 1.0, 13);

    // Attached Fenced Wooden Terrace Deck flush against the house's front wall (z = 0 in boxFold!)
    const TW = 6.2,
      TD = 3.2,
      TH = 0.56;
    const frontDist = TD - 0.08;
    const tx = x + Math.sin(yaw) * frontDist;
    const tz = z + Math.cos(yaw) * frontDist;
    const postsPts = (w, h) =>
      P2.fromDrawing(
        (gg) => {
          D.rect(gg, -w / 2, h - 0.16, w, 0.16);
          const n = Math.round(w / 0.85);
          for (let i = 0; i <= n; i++) D.rect(gg, -w / 2 + (i * (w - 0.15)) / n, 0, 0.15, h);
        },
        { w: w + 0.1, h: h + 0.05, name: 'terracePosts' }
      );
    const terraceNode = platform({
      w: TW,
      d: TD,
      h: TH,
      paper: H.paper,
      seed: 132,
      facePts: postsPts(TW, TH),
      supportPts: postsPts(TW * 0.92, TH).map(([px, py]) => [px, py - TH]),
      paints: {
        face: paintPlanks(C.woodDark, 2, false),
        deck: paintPlanks(C.woodLight, 10, true),
        support: paintPlanks(C.woodDark, 2, false),
      },
      print: H.cardOpts(tx, tz),
    });
    popup(null, null, { node: terraceNode, height: TH, x: tx, z: tz, yaw, level: true });
    walk.add(terraceNode);

    const deck = terraceNode.userData.deck;
    const railingPts = (w, h = 1.05) =>
      P2.fromDrawing(
        (gg) => {
          D.rect(gg, -w / 2, h - 0.14, w, 0.14);
          D.rect(gg, -w / 2, 0.16, w, 0.11);
          const n = Math.max(3, Math.round(w / 0.42));
          for (let i = 0; i <= n; i++) D.rect(gg, -w / 2 + (i * (w - 0.11)) / n, 0, 0.11, h);
        },
        { w: w + 0.1, h: h + 0.06, name: 'balustrade' }
      );
    const paintRail = paintPlanks(C.wood, 2, false);

    // Left, right, and split front wooden terrace balustrades (leaving entry opening onto cream footpath!)
    popup(railingPts(TD - 0.15, 1.02), paintRail, { parent: deck, x: -TW / 2 + 0.1, z: -TD / 2, yaw: Math.PI / 2, level: true });
    popup(railingPts(TD - 0.15, 1.02), paintRail, { parent: deck, x: TW / 2 - 0.1, z: -TD / 2, yaw: -Math.PI / 2, level: true });
    popup(railingPts(2.2, 1.02), paintRail, { parent: deck, x: -TW / 2 + 1.15, z: -0.1, yaw: 0, level: true });
    popup(railingPts(2.0, 1.02), paintRail, { parent: deck, x: TW / 2 - 1.05, z: -0.1, yaw: 0, level: true });

    // Wooden Studio Desk + Open Laptop + Chair mounted right on the terrace deck!
    const deskPts = P2.fromDrawing(
      (gg) => {
        D.rect(gg, -0.95, 0.92, 1.9, 0.16, 0.04); // Tabletop
        D.rect(gg, -0.86, 0, 0.14, 0.95); // Left leg
        D.rect(gg, 0.72, 0, 0.14, 0.95); // Right leg
        D.rect(gg, -0.36, 1.08, 0.72, 0.52, 0.05); // Open laptop screen
        D.rect(gg, -0.44, 1.04, 0.88, 0.08); // Laptop base
        D.rect(gg, 0.45, 1.06, 0.24, 0.34, 0.05); // Coffee mug / plant pot
      },
      { w: 2.1, h: 1.7, name: 'studioDesk' }
    );
    const paintDesk = (P) => {
      const { box, g } = P;
      P.gradient(C.woodLight, C.wood, 0.5);
      P.felt(0.5);
      P.glow((gg) => {
        gg.fillStyle = '#fff1c9';
        gg.fillRect(box.x0 + box.w * 0.34, box.y0 + box.h * 0.67, box.w * 0.3, box.h * 0.24);
      });
      P.draw(() => {
        // Laptop slate bezel & glowing screen
        g.fillStyle = '#6c7a82';
        g.fillRect(box.x0 + box.w * 0.32, box.y0 + box.h * 0.64, box.w * 0.35, box.h * 0.31);
        g.fillStyle = '#eef5f7';
        g.fillRect(box.x0 + box.w * 0.35, box.y0 + box.h * 0.67, box.w * 0.29, box.h * 0.24);
        // Cute terracotta tea cup
        g.fillStyle = C.roofTerracotta;
        g.fillRect(box.x0 + box.w * 0.71, box.y0 + box.h * 0.63, box.w * 0.13, box.h * 0.19);
      });
      P.innerShade(C.ink, { alpha: 0.22, blurPx: 4 });
    };
    const deskH = popup(deskPts, paintDesk, { parent: deck, x: 1.45, z: -1.6, yaw: -0.3, level: true });
    H.glowing(deskH.group);

    // Small Wooden Terrace Chair beside desk
    const chairPts = P2.fromDrawing(
      (gg) => {
        D.rect(gg, -0.42, 0, 0.12, 0.65);
        D.rect(gg, 0.3, 0, 0.12, 0.65);
        D.rect(gg, -0.45, 0.58, 0.9, 0.13);
        D.rect(gg, -0.42, 0.68, 0.13, 0.72);
        D.rect(gg, -0.42, 1.15, 0.84, 0.22);
      },
      { w: 1.0, h: 1.5, name: 'terraceChair' }
    );
    popup(chairPts, paintPlanks(C.wood, 2, false), { parent: deck, x: 0.35, z: -1.35, yaw: 0.4, level: true });

    // Flower planter box on front-left of terrace
    popup(...roseShrubPiece(2.1, 1.15, true), { parent: deck, x: -1.75, z: -0.35, yaw: 0.05, level: true });
    LIFE.flowers.push([tx, tz]);

    landmarks.studio = { x, z, tx, tz, yaw, deckNode: terraceNode };
  }

  // === LANDMARK 2: Oval Lily Pond + Wooden Plank Deck + Watercolor Easel ON TOP of Deck ===
  function buildPondDeckAndEasel() {
    const DW = 5.4,
      DD = 2.35,
      DH = 0.52;
    const deckYaw = -0.46;
    const dx = POND.x + 4.35;
    const dz = POND.z + 1.55;

    const posts = (w, h) =>
      P2.fromDrawing(
        (gg) => {
          D.rect(gg, -w / 2, h - 0.15, w, 0.15);
          const n = Math.round(w / 0.85);
          for (let i = 0; i <= n; i++) D.rect(gg, -w / 2 + (i * (w - 0.14)) / n, 0, 0.14, h);
        },
        { w: w + 0.1, h: h + 0.05, name: 'deckPosts' }
      );

    const deckNode = platform({
      w: DW,
      d: DD,
      h: DH,
      paper: H.paper,
      seed: 145,
      facePts: posts(DW, DH),
      supportPts: posts(DW * 0.9, DH).map(([px, py]) => [px, py - DH]),
      paints: {
        face: paintPlanks(C.woodDark, 2, false),
        deck: paintPlanks(C.woodLight, 11, true),
        support: paintPlanks(C.woodDark, 2, false),
      },
      print: H.cardOpts(dx, dz),
    });
    popup(null, null, { node: deckNode, height: DH, x: dx, z: dz, yaw: deckYaw, level: true });
    walk.add(deckNode);

    // Watercolor Painter's Easel mounted cleanly ON TOP of the Wooden Deck!
    const easelPts = P2.fromDrawing(
      (gg) => {
        D.rect(gg, -0.66, 0, 0.14, 1.85);
        D.rect(gg, 0.52, 0, 0.14, 1.85);
        D.rect(gg, -0.09, 0.55, 0.18, 2.25);
        D.rect(gg, -0.84, 0.88, 1.68, 1.4, 0.05);
        D.rect(gg, -0.94, 0.78, 1.88, 0.15, 0.03);
      },
      { w: 2.0, h: 2.9, name: 'deckEasel' }
    );
    const paintEasel = (P) => {
      const { box, g } = P;
      P.gradient(C.wood, C.woodDark, 0.5);
      P.felt(0.5);
      P.layer(
        (gg) => {
          gg.fillStyle = '#fcf8ee';
          gg.fillRect(box.x0 + box.w * 0.12, box.y0 + box.h * 0.34, box.w * 0.76, box.h * 0.45);
        },
        '#fcf8ee',
        { lip: 0.65 }
      );
      P.draw(() => {
        const cx = box.x0 + box.w * 0.5;
        const cy = box.y0 + box.h * 0.56;
        // Soft rose & lily-pond watercolor sketch on the canvas
        g.fillStyle = P2.rgba(C.stream, 0.65);
        g.beginPath();
        g.ellipse(cx, cy - 0.16, box.w * 0.26, box.h * 0.08, 0, 0, 7);
        g.fill();
        g.fillStyle = C.shrubSage;
        g.beginPath();
        g.ellipse(cx, cy + 0.04, box.w * 0.22, box.h * 0.07, 0, 0, 7);
        g.fill();
        g.fillStyle = C.rosePink;
        g.beginPath();
        g.arc(cx - 0.14, cy + 0.1, box.w * 0.075, 0, 7);
        g.fill();
        g.fillStyle = C.sakuraBase;
        g.beginPath();
        g.arc(cx + 0.14, cy + 0.13, box.w * 0.07, 0, 7);
        g.fill();
      });
      P.innerShade(C.ink, { alpha: 0.22, blurPx: 4 });
    };
    popup(easelPts, paintEasel, {
      parent: deckNode.userData.deck,
      x: -1.45,
      z: -1.18,
      yaw: 0.48,
      scale: 0.94,
      level: true,
    });

    // Slender pond reeds tucked along the back shore + calm floating paper duck
    const paintReeds = (P) => {
      P.gradient(C.cypressLight, C.cypressDark, 0.5);
      P.felt(0.75);
      P.innerShade(C.ink, { alpha: 0.18, blurPx: 4 });
    };
    for (const [ang, radScale] of [
      [2.45, 1.02],
      [3.05, 1.03],
      [3.95, 1.02],
      [4.55, 1.02],
    ]) {
      popup(tuft(2.1, 2.5, 7), paintReeds, {
        x: POND.x + Math.cos(ang) * POND.rx * radScale,
        z: POND.z + Math.sin(ang) * POND.rz * radScale,
        yaw: (rnd() - 0.5) * 0.4,
        sway: 0.65,
      });
    }
    LIFE.floaters.push([
      popup(...EX.critter.duck(1.35), { x: POND.x - 2.4, z: POND.z - 0.8, yaw: 0.55, scale: 0.95 }),
      0.38,
    ]);

    walk.block((x, z) => inPond(x, z, 0.98));
    landmarks.pond = { x: dx, z: dz, yaw: deckYaw, deckNode };
  }

  // === LANDMARK 3: Arched Wooden Footbridge + Wooden Garden Bench & Acoustic Guitar ===
  function buildBridgeBenchAndGuitar() {
    const bx = streamX(BRIDGE_Z);
    const bz = BRIDGE_Z;
    // Bridge spans from west-southwest (7.6, 1.6) to east-northeast (13.6, -1.4)
    const yawB = Math.atan2(13.6 - 7.6, -1.4 - 1.6);

    const paintWoodBridgeSide = (deckH) => (P) => {
      const { box, g } = P;
      P.gradient(C.wood, C.woodDark, 0.5);
      P.felt(0.55);
      // Warm honey-wood arched handrail band above the deck line
      P.layer(
        (gg) => {
          gg.fillStyle = C.woodLight;
          gg.beginPath();
          for (let i = 0; i <= 36; i++) {
            const u = box.x0 + (box.w * i) / 36;
            const y = deckH(u) + 0.08;
            if (i === 0) gg.moveTo(u, y);
            else gg.lineTo(u, y);
          }
          gg.lineTo(box.x1 + 0.1, box.y1 + 0.1);
          gg.lineTo(box.x0 - 0.1, box.y1 + 0.1);
          gg.closePath();
          gg.fill();
        },
        C.wood,
        { lip: 0.65 }
      );
      // Delicate vertical timber balusters along the handrail
      P.draw(() => {
        g.strokeStyle = P2.rgba(C.woodDark, 0.72);
        g.lineWidth = 0.055;
        for (let i = 1; i < 14; i++) {
          const u = box.x0 + (box.w * i) / 14;
          g.beginPath();
          g.moveTo(u, deckH(u) + 0.06);
          g.lineTo(u, box.y1);
          g.stroke();
        }
        // Top arched wooden cap rail
        g.strokeStyle = C.woodDark;
        g.lineWidth = 0.09;
        g.beginPath();
        for (let i = 0; i <= 32; i++) {
          const u = box.x0 + (box.w * i) / 32;
          const y = deckH(u) + 0.88;
          if (i === 0) g.moveTo(u, y);
          else g.lineTo(u, y);
        }
        g.stroke();
      });
      P.innerShade(C.ink, { alpha: 0.2, blurPx: 5 });
    };

    const br = popup(null, null, {
      node: bridge({
        span: 8.6,
        width: 2.55,
        rampAngle: 22,
        crownAngle: 6,
        railH: 0.95,
        style: 'wood',
        paper: H.paper,
        colors: { wood: C.wood, stone: C.woodDark },
        seed: 94,
        paints: {
          deck: paintPlanks(C.woodLight, 6, false),
          side: paintWoodBridgeSide,
        },
        print: H.cardOpts(bx, bz),
      }),
      height: 3.4,
      x: bx,
      z: bz,
      yaw: yawB,
      self: true,
    });
    walk.add(br.pivot.children[0]);
    walk.block((x, z) => streamDist(x, z) < 2.25);

    // Wooden Garden Bench on the sunny eastern meadow right beside the bridge
    const benchX = 17.8,
      benchZ = 0.5,
      benchYaw = -0.38;
    const benchPts = P2.fromDrawing(
      (gg) => {
        D.rect(gg, -1.35, 0, 0.18, 0.98);
        D.rect(gg, 1.17, 0, 0.18, 0.98);
        D.rect(gg, -1.48, 0.66, 2.96, 0.24, 0.05);
        D.rect(gg, -1.38, 1.06, 2.76, 0.24, 0.05);
        D.rect(gg, -1.38, 1.38, 2.76, 0.24, 0.05);
        D.rect(gg, -1.25, 0.85, 0.14, 0.82);
        D.rect(gg, 1.11, 0.85, 0.14, 0.82);
      },
      { w: 3.1, h: 1.75, name: 'gardenBench' }
    );
    popup(benchPts, paintPlanks(C.wood, 3, false), {
      x: benchX,
      z: benchZ,
      yaw: benchYaw,
      scale: 1.12,
      solid: 1.2,
    });

    // Hand-Printed Acoustic Guitar leaning gently right beside the Wooden Bench!
    const guitarPts = P2.fromDrawing(
      (gg) => {
        D.ell(gg, 0, 0.56, 0.48, 0.54);
        D.ell(gg, 0, 1.12, 0.36, 0.38);
        D.rect(gg, -0.1, 1.38, 0.2, 0.96, 0.03);
        D.rect(gg, -0.15, 2.24, 0.3, 0.32, 0.05);
      },
      { w: 1.15, h: 2.65, name: 'acousticGuitar' }
    );
    const paintGuitar = (P) => {
      const { box, g } = P;
      P.gradient('#edd2a4', '#cf9c64', 0.5);
      P.felt(0.5);
      P.draw(() => {
        const cx = box.x0 + box.w * 0.5;
        // Dark rosewood fretboard & bridge
        g.fillStyle = '#6c4b37';
        g.fillRect(cx - box.w * 0.085, box.y0 + box.h * 0.5, box.w * 0.17, box.h * 0.44);
        g.fillRect(cx - box.w * 0.19, box.y0 + box.h * 0.16, box.w * 0.38, box.h * 0.045);
        // Soundhole + delicate cream rosette
        g.fillStyle = '#4a3225';
        g.beginPath();
        g.arc(cx, box.y0 + box.h * 0.36, box.w * 0.14, 0, 7);
        g.fill();
        g.strokeStyle = '#f8eed9';
        g.lineWidth = 0.03;
        g.stroke();
        // Delicate guitar strings
        g.strokeStyle = P2.rgba('#f7eedb', 0.78);
        g.lineWidth = 0.014;
        for (let s = -1; s <= 1; s++) {
          g.beginPath();
          g.moveTo(cx + s * box.w * 0.04, box.y0 + box.h * 0.18);
          g.lineTo(cx + s * box.w * 0.03, box.y0 + box.h * 0.88);
          g.stroke();
        }
      });
      P.innerShade(C.ink, { alpha: 0.22, blurPx: 4 });
    };
    const guitarH = popup(guitarPts, paintGuitar, {
      x: benchX + 1.65,
      z: benchZ + 0.65,
      yaw: -0.22,
      scale: 1.08,
    });
    guitarH.pivot.children[0].rotation.z = 0.2; // Leaning warmly against the bench!

    landmarks.guitar = { x: benchX, z: benchZ };
  }

  // === LANDMARK 4: Pale-Sage Glass Botanical Rose Conservatory + Single Open-Bottom Climbing-Rose Arch ===
  function buildConservatoryAndRoseArch(x, z, yaw = -0.42) {
    const paintGlassWall = (withDoor) => (P) => {
      const { box, g, r } = P;
      P.gradient('#e6f2ec', '#cbe0d6', 0.55);
      P.felt(0.4);
      // Cream-sage lower wainscoting base
      P.layer(
        (gg) => {
          gg.fillStyle = '#dbe6da';
          gg.fillRect(box.x0 - 0.1, box.y0 - 0.1, box.w + 0.2, box.h * 0.22);
        },
        '#dbe6da',
        { lip: 0.55 }
      );
      // Printed climbing pink roses clearly visible INSIDE the airy glasshouse!
      P.layer(
        (gg) => {
          for (let i = 0; i < 6; i++) {
            const px = box.x0 + box.w * (0.14 + i * 0.144);
            const py = box.y0 + box.h * (0.3 + (i % 2) * 0.16);
            gg.fillStyle = C.shrubSage;
            gg.beginPath();
            gg.arc(px, py, box.w * 0.075, 0, 7);
            gg.fill();
            gg.fillStyle = i % 2 === 0 ? C.rosePink : C.sakuraBase;
            gg.beginPath();
            gg.arc(px + (r() - 0.5) * 0.12, py + 0.18, box.w * 0.052, 0, 7);
            gg.fill();
          }
        },
        C.rosePink,
        { lip: 0.45 }
      );
      // Soft botanical lantern glow at dusk & night
      P.glow((gg) => {
        gg.fillStyle = '#ffebb8';
        gg.fillRect(box.x0 + box.w * 0.08, box.y0 + box.h * 0.25, box.w * 0.84, box.h * 0.62);
      });
      // Razor-crisp slender sage-green Victorian glazing mullions (in world units!)
      P.draw(() => {
        g.strokeStyle = C.glassFrame;
        g.lineWidth = 0.075;
        for (let i = 1; i < 5; i++) {
          const mx = box.x0 + (box.w * i) / 5;
          g.beginPath();
          g.moveTo(mx, box.y0 + box.h * 0.2);
          g.lineTo(mx, box.y1);
          g.stroke();
        }
        g.beginPath();
        g.moveTo(box.x0, box.y0 + box.h * 0.22);
        g.lineTo(box.x1, box.y0 + box.h * 0.22);
        g.moveTo(box.x0, box.y0 + box.h * 0.58);
        g.lineTo(box.x1, box.y0 + box.h * 0.58);
        g.stroke();
        if (withDoor) {
          g.strokeStyle = '#5c7c64';
          g.lineWidth = 0.11;
          g.strokeRect(box.x0 + box.w * 0.35, box.y0 + box.h * 0.03, box.w * 0.3, box.h * 0.68);
        }
      });
      P.innerShade(C.ink, { alpha: 0.14, blurPx: 5 });
    };

    const paintGlassRoof = (P) => {
      const { box, g } = P;
      P.gradient('#eff7f2', '#d2e5dc', 0.5);
      P.felt(0.4);
      P.draw(() => {
        g.strokeStyle = C.glassFrame;
        g.lineWidth = 0.07;
        for (let i = 1; i < 6; i++) {
          const rx = box.x0 + (box.w * i) / 6;
          g.beginPath();
          g.moveTo(rx, box.y0);
          g.lineTo(rx, box.y1);
          g.stroke();
        }
        g.beginPath();
        g.moveTo(box.x0, box.y0 + box.h * 0.5);
        g.lineTo(box.x1, box.y0 + box.h * 0.5);
        g.stroke();
      });
      P.innerShade(C.ink, { alpha: 0.14, blurPx: 5 });
    };

    const glassNode = boxFold({
      w: 7.4,
      d: 4.8,
      wallH: 3.9,
      roofH: 2.35,
      paper: H.paper,
      seed: 162,
      print: H.cardOpts(x, z),
      paints: {
        front: paintGlassWall(true),
        gable: paintGlassWall(false),
        roof: paintGlassRoof,
      },
    });
    const gh = popup(null, null, {
      node: glassNode,
      height: 6.25,
      x,
      z,
      yaw,
      solid: 3.0,
      wx: x - Math.sin(yaw) * 2.4,
      wz: z - Math.cos(yaw) * 2.4,
    });
    H.glowing(gh.group);
    H.lamp(x + Math.sin(yaw) * 3.2, 2.2, z + Math.cos(yaw) * 3.2, 0.9, 12);

    // Single Open-Bottom Climbing-Rose Arch flush in front of the Conservatory doorway (z = 0 in boxFold!)
    const ax = x + Math.sin(yaw) * 1.65;
    const az = z + Math.cos(yaw) * 1.65;
    const aw = 4.6,
      ah = 4.5,
      hw = aw * 0.31;
    const archOuter = [
      [-aw / 2, 0],
      [-hw, 0],
      [-hw, ah * 0.56],
      ...Array.from({ length: 13 }, (_, i) => {
        const a = Math.PI - (i / 12) * Math.PI;
        return [Math.cos(a) * hw, ah * 0.56 + Math.sin(a) * (ah * 0.22)];
      }),
      [hw, 0],
      [aw / 2, 0],
      [aw / 2, ah * 0.68],
      ...Array.from({ length: 13 }, (_, i) => {
        const a = (i / 12) * Math.PI;
        return [Math.cos(a) * (aw / 2), ah * 0.68 + Math.sin(a) * (ah * 0.32)];
      }),
      [-aw / 2, ah * 0.68],
    ];
    const paintArch = (P) => {
      const { r } = P;
      P.gradient(C.glassMint, C.glassFrame, 0.5);
      P.felt(0.6);
      P.layer(
        (g) => {
          g.fillStyle = C.shrubSage;
          for (let i = 0; i < 24; i++) {
            const a = Math.PI - (i / 23) * Math.PI;
            const px = Math.cos(a) * (aw * 0.41) + (r() - 0.5) * 0.3;
            const py = ah * 0.66 + Math.sin(a) * (ah * 0.26) + (r() - 0.5) * 0.24;
            g.beginPath();
            g.ellipse(px, py, 0.34, 0.2, a, 0, 7);
            g.fill();
          }
          for (const sx of [-aw * 0.4, aw * 0.4]) {
            for (let y = 0.5; y < ah * 0.66; y += 0.5) {
              g.beginPath();
              g.ellipse(sx + (r() - 0.5) * 0.18, y, 0.26, 0.16, r() * 2, 0, 7);
              g.fill();
            }
          }
        },
        C.shrubSage,
        { lip: 0.65 }
      );
      [C.rosePink, C.sakuraBase, C.magnoliaCream].forEach((col, ci) => {
        P.layer(
          (g) => {
            g.fillStyle = col;
            for (let i = 0; i < 16; i++) {
              if (i % 3 !== ci) continue;
              const a = Math.PI - (i / 15) * Math.PI;
              const px = Math.cos(a) * (aw * 0.4) + (r() - 0.5) * 0.28;
              const py = ah * 0.65 + Math.sin(a) * (ah * 0.25) + (r() - 0.5) * 0.26;
              for (let p = 0; p < 5; p++) {
                const pa = (p / 5) * 6.283;
                g.beginPath();
                g.arc(px + Math.cos(pa) * 0.14, py + Math.sin(pa) * 0.14, 0.14, 0, 7);
                g.fill();
              }
            }
          },
          col,
          { lip: 0.7 }
        );
      });
      P.innerShade(C.ink, { alpha: 0.2, blurPx: 5 });
    };
    const opts = H.cardOpts(ax, az, 1, null, RES);
    const frontArch = makeCard(archOuter, { ...opts, paint: paintArch, back: 'mirror', seed: 171 });
    const backArch = makeCard(archOuter, { ...opts, paint: paintArch, back: 'mirror', seed: 177 });
    backArch.position.z = -1.25;
    const archGrp = new H.THREE.Group();
    archGrp.add(frontArch, backArch);
    popup(null, null, { node: archGrp, height: ah, x: ax, z: az, yaw });

    LIFE.flowers.push([ax, az], [x, z + 2.5]);
    landmarks.conservatory = { x, z, ax, az, yaw };
  }

  // === LANDMARK 5: Central Stepping-Stone Patio + Walking, 180°-Flipping & Acting Paper-Cut Ginger Cat ===
  const catPos = new H.THREE.Vector3(RUG.x, 0, RUG.z);
  const catRig = new H.THREE.Group();
  const catFlipPivot = new H.THREE.Group();
  const catBouncePivot = new H.THREE.Group();
  catFlipPivot.add(catBouncePivot);
  catRig.add(catFlipPivot);

  const catPoseMeshes = {};
  const POSE_HEIGHTS = {
    nap: 2.05,
    walk: 2.55,
    typing: 2.65,
    painting: 2.7,
    guitar: 2.65,
    watering: 2.7,
  };
  let catHinge = null;
  let currentCatPose = 'nap';

  function setCatPose(pose) {
    const key = catPoseMeshes[pose] ? pose : catPoseMeshes.walk ? 'walk' : 'nap';
    currentCatPose = key;
    for (const [k, mesh] of Object.entries(catPoseMeshes)) {
      mesh.visible = k === key;
    }
  }

  function buildCatPatio() {
    for (const [key, img] of Object.entries(CAT_IMGS)) {
      if (!img) continue;
      const card = imageCard(img, {
        height: POSE_HEIGHTS[key] || 2.5,
        paper: H.paper,
        thickness: 0.085,
        back: 'mirror',
        rim: 0.032,
        tooth: 0.4,
      });
      card.visible = key === 'nap';
      catBouncePivot.add(card);
      catPoseMeshes[key] = card;
    }
    if (!Object.keys(catPoseMeshes).length) {
      const [pts, paint] = EX.critter.cat(1.9, { coat: '#e39850' });
      const fallback = makeCard(pts, { ...H.cardOpts(RUG.x, RUG.z), paint, back: 'mirror', seed: 251 });
      catBouncePivot.add(fallback);
      catPoseMeshes.nap = fallback;
    }
    setCatPose('nap');
    catHinge = popup(null, null, { node: catRig, height: 2.6, x: RUG.x, z: RUG.z, yaw: 0.04, level: true });
    landmarks.cat = { x: RUG.x, z: RUG.z };
  }

  // === LANDMARK 6: Large Gingham Picnic Blanket + Woven Picnic Basket & Afternoon Tea ===
  function buildPicnicCorner() {
    // Woven wicker picnic basket with arched handle
    const basketPts = P2.fromDrawing(
      (gg) => {
        D.rect(gg, -0.78, 0, 1.56, 0.88, 0.1);
        D.rect(gg, -0.84, 0.82, 1.68, 0.22, 0.08);
        gg.beginPath();
        gg.arc(0, 0.98, 0.56, 0, Math.PI, false);
        gg.arc(0, 0.98, 0.42, Math.PI, 0, true);
        gg.closePath();
        gg.fill();
      },
      { w: 1.9, h: 1.65, name: 'picnicBasket' }
    );
    const paintBasket = (P) => {
      const { box, g } = P;
      P.gradient('#e3bf8c', '#c1935d', 0.5);
      P.felt(0.55);
      P.marks('hatch', { color: P2.rgba(C.ink, 0.34), alpha: 0.42, size: 0.1, angle: 0.72 });
      P.marks('hatch', { color: P2.rgba(C.ink, 0.34), alpha: 0.42, size: 0.1, angle: -0.72 });
      P.draw(() => {
        g.fillStyle = '#fcf7eb';
        g.fillRect(box.x0 + box.w * 0.14, box.y0 + box.h * 0.48, box.w * 0.72, box.h * 0.08);
        g.strokeStyle = P2.rgba(C.ginghamRose, 0.78);
        g.lineWidth = 0.035;
        g.beginPath();
        g.moveTo(box.x0 + box.w * 0.14, box.y0 + box.h * 0.52);
        g.lineTo(box.x0 + box.w * 0.86, box.y0 + box.h * 0.52);
        g.stroke();
      });
      P.innerShade(C.ink, { alpha: 0.22, blurPx: 4 });
    };
    popup(basketPts, paintBasket, { x: PICNIC.x - 1.15, z: PICNIC.z - 0.45, yaw: 0.26, scale: 1.18 });

    // Porcelain Teapot + Teacups & Pastry Plate on the Gingham Blanket
    const teaPts = P2.fromDrawing(
      (gg) => {
        D.ell(gg, -0.42, 0.48, 0.42, 0.38);
        D.ell(gg, -0.42, 0.88, 0.14, 0.1);
        D.rect(gg, -0.05, 0.44, 0.24, 0.14);
        D.rect(gg, 0.28, 0.08, 0.68, 0.16, 0.06);
        D.ell(gg, 0.52, 0.36, 0.22, 0.18);
        D.ell(gg, 0.76, 0.32, 0.18, 0.15);
      },
      { w: 2.0, h: 1.15, name: 'teaSet' }
    );
    const paintTea = (P) => {
      const { box, g } = P;
      P.gradient('#fcf8ef', '#e5ddce', 0.5);
      P.felt(0.4);
      P.draw(() => {
        g.fillStyle = C.postboxBlue;
        g.beginPath();
        g.arc(box.x0 + box.w * 0.29, box.y0 + box.h * 0.42, box.w * 0.16, 0, 7);
        g.fill();
        g.fillStyle = '#e0b074';
        g.beginPath();
        g.arc(box.x0 + box.w * 0.76, box.y0 + box.h * 0.32, box.w * 0.1, 0, 7);
        g.fill();
        g.fillStyle = C.rosePink;
        g.beginPath();
        g.arc(box.x0 + box.w * 0.75, box.y0 + box.h * 0.42, box.w * 0.045, 0, 7);
        g.fill();
      });
      P.innerShade(C.ink, { alpha: 0.2, blurPx: 4 });
    };
    popup(teaPts, paintTea, { x: PICNIC.x + 0.8, z: PICNIC.z + 0.38, yaw: -0.18, scale: 1.12 });

    landmarks.picnic = { x: PICNIC.x, z: PICNIC.z };
  }

  // === LANDMARK 7: Petite Vintage French Pastel-Blue Garden Postbox ===
  function buildFrenchPostbox(x, z, yaw = 0.22) {
    const postPts = P2.fromDrawing(
      (gg) => {
        D.rect(gg, -0.44, 0, 0.88, 0.22, 0.04);
        D.rect(gg, -0.36, 0.2, 0.72, 1.56, 0.04);
        D.ell(gg, 0, 1.76, 0.4, 0.32);
        D.rect(gg, -0.43, 1.66, 0.86, 0.14, 0.04);
      },
      { w: 1.0, h: 2.2, name: 'frenchPostbox' }
    );
    const paintPostbox = (P) => {
      const { box, g } = P;
      P.gradient('#b2d3de', '#8cb5c4', 0.55);
      P.felt(0.5);
      P.draw(() => {
        // Mail slot & cream vintage "POSTE" plate
        g.fillStyle = '#48626e';
        g.fillRect(box.x0 + box.w * 0.24, box.y0 + box.h * 0.65, box.w * 0.52, box.h * 0.055);
        g.fillStyle = '#faf5e8';
        g.fillRect(box.x0 + box.w * 0.26, box.y0 + box.h * 0.42, box.w * 0.48, box.h * 0.16);
        g.strokeStyle = C.ink;
        g.lineWidth = 0.028;
        g.strokeRect(box.x0 + box.w * 0.26, box.y0 + box.h * 0.42, box.w * 0.48, box.h * 0.16);
        // Tiny envelope line art inside plate
        g.beginPath();
        g.moveTo(box.x0 + box.w * 0.3, box.y0 + box.h * 0.55);
        g.lineTo(box.x0 + box.w * 0.5, box.y0 + box.h * 0.46);
        g.lineTo(box.x0 + box.w * 0.7, box.y0 + box.h * 0.55);
        g.stroke();
      });
      P.innerShade(C.ink, { alpha: 0.2, blurPx: 4 });
    };
    popup(postPts, paintPostbox, { x, z, yaw, scale: 1.22, solid: 0.8 });
    landmarks.postbox = { x, z };
  }

  // === LANDMARK 8: Miniature Wooden Paper Windmill Pavilion with Rotating Paper Sails ===
  function buildWindmillPavilion(x, z, yaw = 0.14) {
    const R = 1.55;
    const hexFootprint = Array.from({ length: 6 }, (_, i) => {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      return [Math.cos(a) * R, Math.sin(a) * R];
    });

    const paintWindmillWall = (withDoor) => (P) => {
      const { box, g } = P;
      P.gradient(C.woodLight, C.wood, 0.55);
      P.felt(0.6);
      P.marks('plank', { color: P2.rgba(C.ink, 0.26), alpha: 0.35, size: 0.2 });
      P.draw(() => {
        if (withDoor) {
          const dw = box.w * 0.42;
          const dh = box.h * 0.44;
          const dx = box.x0 + (box.w - dw) / 2;
          g.fillStyle = C.woodDark;
          g.beginPath();
          g.moveTo(dx, box.y0);
          g.lineTo(dx, box.y0 + dh * 0.72);
          g.arc(dx + dw / 2, box.y0 + dh * 0.72, dw / 2, Math.PI, 0, true);
          g.lineTo(dx + dw, box.y0);
          g.closePath();
          g.fill();
          g.strokeStyle = C.ink;
          g.lineWidth = 0.045;
          g.stroke();
        }
      });
      P.innerShade(C.ink, { alpha: 0.22, blurPx: 4 });
    };

    const paintWindmillCap = (P) => {
      P.gradient(C.roofTerracotta, C.woodDark, 0.5);
      P.felt(0.65);
      P.marks('scallop', { color: P2.rgba(C.ink, 0.32), alpha: 0.38, size: 0.16 });
      P.innerShade(C.ink, { alpha: 0.22, blurPx: 4 });
    };

    const towerNode = prismFold(hexFootprint, {
      h: 3.15,
      roof: 'pyramid',
      roofH: 1.55,
      center: true,
      paper: H.paper,
      seed: 190,
      print: H.cardOpts(x, z),
      paints: {
        wall: [paintWindmillWall(true), paintWindmillWall(false)],
        roof: paintWindmillCap,
      },
    });

    // Rotating 4-Blade Lattice Paper Windmill Sails mounted cleanly onto the front of the pavilion!
    const sailHub = new H.THREE.Group();
    sailHub.position.set(0, 3.15, R * 0.94);

    const bladePts = (() => {
      const L = 2.75,
        BW = 0.42,
        HR = 0.28;
      return [
        [-HR, HR],
        [-BW, L],
        [BW, L],
        [HR, HR],
        [L, BW],
        [L, -BW],
        [HR, -HR],
        [BW, -L],
        [-BW, -L],
        [-HR, -HR],
        [-L, -BW],
        [-L, BW],
      ];
    })();
    const paintSails = (P) => {
      const { box, g } = P;
      const cx = (box.x0 + box.x1) / 2;
      const cy = (box.y0 + box.y1) / 2;
      P.gradient('#fcf6e7', '#ead4ae', 0.5);
      P.felt(0.5);
      P.draw(() => {
        g.strokeStyle = C.woodDark;
        g.lineWidth = 0.085;
        // Main wooden cross spars
        g.beginPath();
        g.moveTo(box.x0, cy);
        g.lineTo(box.x1, cy);
        g.moveTo(cx, box.y0);
        g.lineTo(cx, box.y1);
        g.stroke();
        // Delicate lattice cross-rungs along each of the 4 paper sails
        g.lineWidth = 0.042;
        for (let k = 1; k <= 5; k++) {
          const d = (k / 5.5) * (box.w * 0.46);
          const w = box.w * 0.068;
          g.beginPath();
          g.moveTo(cx - w, cy + d);
          g.lineTo(cx + w, cy + d);
          g.moveTo(cx - w, cy - d);
          g.lineTo(cx + w, cy - d);
          g.moveTo(cx + d, cy - w);
          g.lineTo(cx + d, cy + w);
          g.moveTo(cx - d, cy - w);
          g.lineTo(cx - d, cy + w);
          g.stroke();
        }
        // Central wooden hub disk
        g.fillStyle = C.woodDark;
        g.beginPath();
        g.arc(cx, cy, box.w * 0.055, 0, 7);
        g.fill();
      });
      P.innerShade(C.ink, { alpha: 0.18, blurPx: 4 });
    };

    const sailsCard = makeCard(bladePts, {
      ...H.cardOpts(x, z),
      paint: paintSails,
      back: 'mirror',
      seed: 196,
      folds: [],
    });
    sailHub.add(sailsCard);
    towerNode.add(sailHub);
    rotatingWindmills.push(sailHub);

    // Keep sails neatly tucked while folded flat, and pop out smoothly as the pavilion rises
    const origFollow = towerNode.userData.follow;
    towerNode.userData.follow = (p) => {
      origFollow?.(p);
      const s = Math.min(1, Math.max(0.001, (p - 0.35) / 0.65));
      sailHub.scale.setScalar(s);
    };
    towerNode.userData.follow(1);

    popup(null, null, { node: towerNode, height: 4.9, x, z, yaw, solid: 2.0 });
    landmarks.windmill = { x, z };
  }

  // Place all 8 Hero Landmarks!
  buildStudioHouse(-14.8, -12.6, 0.36);
  buildPondDeckAndEasel();
  buildBridgeBenchAndGuitar();
  buildConservatoryAndRoseArch(19.8, -12.4, -0.42);
  buildCatPatio();
  buildPicnicCorner();
  buildFrenchPostbox(4.4, -0.9, 0.22);
  buildWindmillPavilion(1.2, -14.8, 0.14);

  // ---- 7. Curated Perimeter Botanical Framing (Zero Cluttered Random Scatter!) ----
  const K = {
    sakura: () => {
      const h = between(7.0, 8.6);
      return [
        P2.roughen(EX.shape.tree(rnd, { w: h * 0.82, h, lobes: 8, canopy: 0.76, trunk: 0.24 }), rnd),
        paintWatercolorBlossomTree(C.sakuraBase, [C.sakuraMid, '#fbe2e7', C.rosePink]),
      ];
    },
    magnolia: () => {
      const h = between(6.6, 8.2);
      return [
        P2.roughen(EX.shape.tree(rnd, { w: h * 0.82, h, lobes: 8, canopy: 0.76, trunk: 0.24 }), rnd),
        paintWatercolorBlossomTree(C.magnoliaCream, ['#fffdf8', C.magnoliaShade, '#e2e9d3']),
      ];
    },
    sageTree: () => {
      const h = between(6.8, 8.4);
      return [
        P2.roughen(EX.shape.tree(rnd, { w: h * 0.8, h, lobes: 8, canopy: 0.76, trunk: 0.24 }), rnd),
        paintWatercolorBlossomTree(C.shrubSage, ['#b7cca7', C.cypressLight, C.magnoliaCream]),
      ];
    },
    cypress: () => cypressTreePiece(between(8.4, 10.8)),
    roseBush: () => roseShrubPiece(between(3.4, 4.8), between(1.9, 2.5), true),
    plainBush: () => roseShrubPiece(between(3.0, 4.2), between(1.7, 2.2), false),
    lavender: () => lavenderTuftPiece(between(2.2, 2.9), between(1.7, 2.2)),
  };

  // Curated perimeter trees — faithful to the exact silhouette rhythm of the approved blueprint
  const CURATED_TREES = [
    // Upper-left & behind Studio House
    [-21.5, -16.8, 'cypress', 1.0],
    [-19.2, -18.5, 'cypress', 0.92],
    [-11.8, -19.8, 'sakura', 1.05],
    [-8.2, -16.2, 'sakura', 0.92],
    [-5.4, -13.2, 'magnolia', 0.9],
    [-6.6, -20.8, 'cypress', 1.05],
    [-4.6, -19.4, 'cypress', 0.92],
    [-2.4, -18.2, 'sageTree', 0.96],

    // Left outer meadow border (framing house & pond with zero clipping)
    [-27.8, -12.6, 'sakura', 1.08],
    [-24.2, -10.8, 'magnolia', 0.92],
    [-22.6, -6.5, 'sakura', 0.98],
    [-28.4, -5.6, 'sakura', 1.12],
    [-25.6, -1.2, 'magnolia', 0.96],
    [-29.2, 2.8, 'cypress', 1.08],
    [-26.5, 4.4, 'cypress', 0.96],
    [-22.5, 8.2, 'sakura', 0.96],
    [-19.2, 10.6, 'magnolia', 0.94],
    [-29.0, 10.2, 'magnolia', 1.05],

    // Upper-right & behind Glass Conservatory
    [13.8, -16.8, 'cypress', 1.02],
    [15.6, -18.4, 'cypress', 0.94],
    [18.8, -19.6, 'sakura', 1.02],
    [24.4, -18.8, 'cypress', 1.08],
    [26.6, -17.0, 'cypress', 0.96],
    [28.8, -16.2, 'cypress', 1.04],

    // Right outer meadow border (beside Conservatory, Bench & lower-right stream)
    [29.2, -9.8, 'sakura', 1.06],
    [32.2, -6.4, 'magnolia', 1.0],
    [27.8, -3.5, 'cypress', 1.02],
    [25.2, -2.0, 'cypress', 0.92],
    [21.6, 4.2, 'cypress', 0.98],
    [23.5, 3.4, 'cypress', 0.9],
    [28.4, 2.2, 'magnolia', 0.98],
    [31.0, 8.5, 'sakura', 1.08],
    [27.2, 12.6, 'sageTree', 0.95],

    // Far-back rolling meadow horizon accents (subtle depth, never cluttered)
    [-29.5, -24.5, 'sageTree', 1.05],
    [-15.5, -26.5, 'magnolia', 0.98],
    [2.5, -25.5, 'sageTree', 0.96],
    [22.5, -25.5, 'magnolia', 1.0],
  ];

  for (const [tx, tz, kind, sc] of CURATED_TREES) {
    if (!isDry(tx, tz, 3.2)) continue;
    const [pts, paint] = K[kind]();
    popup(pts, paint, {
      x: tx,
      z: tz,
      cross: true,
      scale: sc,
      sway: kind === 'cypress' ? 0.55 : 0.72,
    });
  }

  // Curated low flowering rose bushes & lavender tufts (framing edges & landmarks cleanly)
  const CURATED_SHRUBS = [
    // Beside studio house & terrace
    [-19.6, -8.8, 'roseBush', 0.92],
    [-20.8, -12.0, 'plainBush', 0.95],
    // Beside glass conservatory
    [22.2, -7.2, 'roseBush', 0.9],
    [24.4, -8.8, 'roseBush', 0.88],
    [15.6, -12.6, 'roseBush', 0.8],
    // Lavender tufts near stream bridge & stepping-stone patio
    [9.4, -3.2, 'lavender', 0.95],
    [12.0, 3.8, 'roseBush', 0.72],
    [-3.6, 13.8, 'lavender', 0.96],
    [7.2, 11.6, 'lavender', 0.92],
    [8.8, 12.8, 'plainBush', 0.82],
    // Lower-left foreground flowering rose border (airy corner framing)
    [-25.2, 14.5, 'roseBush', 1.25],
    [-20.4, 15.6, 'roseBush', 1.18],
    [-15.2, 15.8, 'roseBush', 1.12],
    [-11.2, 12.6, 'roseBush', 0.88],
    // Lower-right foreground flowering rose border (clear of stream!)
    [19.2, 11.8, 'roseBush', 1.05],
    [22.6, 12.8, 'roseBush', 1.12],
    [26.5, 16.2, 'roseBush', 1.22],
    [21.2, 17.0, 'roseBush', 1.1],
  ];

  for (const [sx, sz, kind, sc] of CURATED_SHRUBS) {
    if (!isDry(sx, sz, 2.8)) continue;
    const [pts, paint] = K[kind]();
    popup(pts, paint, {
      x: sx,
      z: sz,
      yaw: (rnd() - 0.5) * 0.45,
      scale: sc,
      sway: 0.48,
    });
    if (kind === 'roseBush' || kind === 'lavender') LIFE.flowers.push([sx, sz]);
  }

  // ---- 8. Gentle Living Spring Garden Atmosphere ----
  const life = createLife({
    scene: H.scene,
    camera: H.camera,
    heroHeight: H.heroHeight,
    seed: 91,
    wind: [0.85, 0.32],
  });
  life.fallers({
    count: 42,
    cut: 'petal',
    colors: [C.sakuraBase, C.rosePink, C.magnoliaCream, '#fffaf2'],
    size: [0.16, 0.25],
    land: 6,
  });
  life.flock({ size: 5, height: 3.8, colors: ['#fcf8ee', '#f2e6d4'] });
  life.flyers({
    count: 9,
    colors: ['#fff8e6', '#f4b5c3', '#f6d682', '#cab6e4'],
    anchors: LIFE.flowers.slice(0, 10),
    roam: 1.5,
  });
  life.puffs({
    at: LIFE.chimneys,
    perEmitter: 3,
    life: 4.8,
    rise: 0.42,
    size: [0.18, 0.4],
    colors: ['#f9f3e6', '#f0e7d6'],
  });
  life.cloudShadows({ count: 3 });
  for (const [h, roam] of LIFE.floaters) life.critter(h.group, { behaviour: 'float', roam });
  life.reset(H.target);

  // ---- 9. Interactive 8-Station Pick Volumes + Subtle Watercolor Hover Ring ----
  const pickMeshes = [];
  const stationCenters = {};
  const invisiblePickMat = new H.THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });

  function addStationPicker(id, cx, cz, rx, ry, rz) {
    const geo = new H.THREE.BoxGeometry(rx * 2, ry * 2, rz * 2);
    const mesh = new H.THREE.Mesh(geo, invisiblePickMat);
    mesh.position.set(cx, ry, cz);
    mesh.userData.stationId = id;
    H.scene.add(mesh);
    pickMeshes.push(mesh);
    stationCenters[id] = { x: cx, z: cz, r: Math.max(rx, rz) };
  }

  addStationPicker('studio', -14.4, -11.4, 4.6, 4.0, 4.4);
  addStationPicker('pond', -10.8, 4.2, 5.8, 2.2, 4.0);
  addStationPicker('guitar', 18.2, 0.6, 3.0, 2.2, 2.6);
  addStationPicker('conservatory', 19.2, -11.4, 4.8, 3.6, 4.6);
  addStationPicker('cat', RUG.x, RUG.z, 2.8, 1.8, 2.4);
  addStationPicker('picnic', PICNIC.x, PICNIC.z, 3.2, 1.6, 2.6);
  addStationPicker('postbox', 4.4, -0.9, 1.6, 1.8, 1.6);
  addStationPicker('windmill', 1.2, -14.8, 2.6, 3.2, 2.6);

  // Delicate cream-rose watercolor highlight ring under hovered landmark
  const hoverRingGroup = new H.THREE.Group();
  const hoverRingMesh = new H.THREE.Mesh(
    new H.THREE.RingGeometry(0.86, 1.0, 48),
    new H.THREE.MeshBasicMaterial({
      color: '#fffbf0',
      transparent: true,
      opacity: 0.78,
      side: H.THREE.DoubleSide,
      depthWrite: false,
    })
  );
  hoverRingMesh.rotation.x = -Math.PI / 2;
  const hoverRingInner = new H.THREE.Mesh(
    new H.THREE.RingGeometry(0.78, 0.85, 48),
    new H.THREE.MeshBasicMaterial({
      color: C.rosePink,
      transparent: true,
      opacity: 0.55,
      side: H.THREE.DoubleSide,
      depthWrite: false,
    })
  );
  hoverRingInner.rotation.x = -Math.PI / 2;
  hoverRingGroup.add(hoverRingMesh, hoverRingInner);
  hoverRingGroup.position.y = 0.08;
  hoverRingGroup.visible = false;
  H.scene.add(hoverRingGroup);

  // ---- 10. Paper-Cut Cat Smart Waypoint Walking, 180° Flip & Live 3D Delights ----
  const BRIDGE_WEST = [6.6, 1.9];
  const BRIDGE_MID = [streamX(BRIDGE_Z), BRIDGE_Z];
  const BRIDGE_EAST = [14.6, -1.6];

  const isEastBank = (x, z) => x > streamX(z);

  function computeStationTarget(id) {
    // Compute exact deck/terrace world spots dynamically via Three.js localToWorld!
    if (id === 'studio' && landmarks.studio?.deckNode?.userData?.deck) {
      const deck = landmarks.studio.deckNode.userData.deck;
      deck.updateWorldMatrix(true, false);
      const entry = deck.localToWorld(new H.THREE.Vector3(0.0, 0, 1.2));
      const spot = deck.localToWorld(new H.THREE.Vector3(-0.15, 0, -1.55));
      return {
        bank: 'west',
        approach: [entry.x, entry.z],
        target: [spot.x, spot.z],
        pose: 'typing',
        facing: 1,
      };
    }
    if (id === 'pond' && landmarks.pond?.deckNode?.userData?.deck) {
      const deck = landmarks.pond.deckNode.userData.deck;
      deck.updateWorldMatrix(true, false);
      const entry = deck.localToWorld(new H.THREE.Vector3(2.9, 0, -1.1));
      const spot = deck.localToWorld(new H.THREE.Vector3(0.55, 0, -1.15));
      return {
        bank: 'west',
        approach: [entry.x, entry.z],
        target: [spot.x, spot.z],
        pose: 'painting',
        facing: -1,
      };
    }
    if (id === 'guitar') {
      return { bank: 'east', target: [17.4, 1.55], pose: 'guitar', facing: 1 };
    }
    if (id === 'conservatory') {
      return { bank: 'east', target: [17.5, -8.8], pose: 'watering', facing: 1 };
    }
    if (id === 'cat') {
      return { bank: 'west', target: [RUG.x, RUG.z], pose: 'nap', facing: 1 };
    }
    if (id === 'picnic') {
      return { bank: 'west', target: [PICNIC.x + 0.35, PICNIC.z + 1.35], pose: 'walk', facing: -1 };
    }
    if (id === 'postbox') {
      return { bank: 'west', target: [3.2, -0.35], pose: 'walk', facing: 1 };
    }
    if (id === 'windmill') {
      return { bank: 'west', target: [1.3, -11.3], pose: 'walk', facing: 1 };
    }
    return { bank: 'west', target: [RUG.x, RUG.z], pose: 'nap', facing: 1 };
  }

  let walkQueue = [];
  let pendingArrival = null;
  let catFacing = 1; // +1 faces right (+X), -1 flips 180° to face left (-X)
  let catFlipAngle = 0;
  let walkPhase = 0;
  let footstepDist = 0;
  let pulseTimer = 0;
  let windmillSpinAngle = 0;
  let windmillBoost = 0;

  let activeStationId = 'cat';
  let hoveredStationId = null;
  let modalBlocked = false;

  const listeners = {
    hover: [],
    click: [],
    arrive: [],
  };

  // Manual WASD / Arrow keyboard stroll state
  const moveKeys = new Set();
  const MOVE_MAP = {
    KeyW: [0, -1],
    ArrowUp: [0, -1],
    KeyS: [0, 1],
    ArrowDown: [0, 1],
    KeyA: [-1, 0],
    ArrowLeft: [-1, 0],
    KeyD: [1, 0],
    ArrowRight: [1, 0],
  };

  window.addEventListener('keydown', (e) => {
    if (modalBlocked) return;
    const tag = (e.target && e.target.tagName) || '';
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
    if (MOVE_MAP[e.code]) {
      e.preventDefault();
      moveKeys.add(e.code);
      walkQueue = [];
      pendingArrival = null;
    }
  });
  window.addEventListener('keyup', (e) => {
    moveKeys.delete(e.code);
  });
  window.addEventListener('blur', () => moveKeys.clear());

  function goToStation(stationId, { openSheet = true } = {}) {
    if (!isOpen) toggleFold();
    const spec = computeStationTarget(stationId);
    const startEast = isEastBank(catPos.x, catPos.z);
    const targetEast = spec.bank === 'east';

    const pts = [];
    // If currently standing on the pond wooden deck, exit neatly via the deck shore entrance first!
    if (Math.hypot(catPos.x - POND.x, catPos.z - POND.z) < POND.rx + 1.4 && stationId !== 'pond') {
      const pondSpec = computeStationTarget('pond');
      if (pondSpec.approach) pts.push(pondSpec.approach);
    }
    // If currently on the studio terrace, exit cleanly via the front terrace opening!
    if (
      landmarks.studio &&
      Math.hypot(catPos.x - landmarks.studio.tx, catPos.z - landmarks.studio.tz) < 3.4 &&
      stationId !== 'studio'
    ) {
      const studioSpec = computeStationTarget('studio');
      if (studioSpec.approach) pts.push(studioSpec.approach);
    }

    // Route over the arched wooden footbridge whenever crossing the stream!
    if (startEast !== targetEast) {
      if (!startEast && targetEast) pts.push(BRIDGE_WEST, BRIDGE_MID, BRIDGE_EAST);
      else pts.push(BRIDGE_EAST, BRIDGE_MID, BRIDGE_WEST);
    }

    if (spec.approach) pts.push(spec.approach);
    pts.push(spec.target);

    const distDirect = Math.hypot(catPos.x - spec.target[0], catPos.z - spec.target[1]);
    if (distDirect < 1.2 && startEast === targetEast) {
      // Already right at the station — immediately perform pose & notify!
      walkQueue = [];
      pendingArrival = null;
      activeStationId = stationId;
      catFacing = spec.facing;
      setCatPose(spec.pose);
      pulseCat();
      for (const fn of listeners.arrive) fn(stationId, { openSheet, immediate: true });
      return;
    }

    walkQueue = pts;
    pendingArrival = { id: stationId, pose: spec.pose, facing: spec.facing, openSheet };
    setCatPose('walk');
  }

  function pulseCat() {
    pulseTimer = 0.62;
  }

  // Curated dry garden spots for live 3D "Water & Bloom a Rose" magic!
  const BLOOM_SPOTS = [
    [15.4, -7.2],
    [20.4, -6.4],
    [14.2, -9.8],
    [22.4, -4.6],
    [15.8, -3.6],
    [21.2, -1.8],
    [13.4, -6.2],
    [24.0, -6.2],
    [7.2, 5.2],
    [-4.8, -5.2],
    [2.6, -4.8],
    [-6.6, 1.4],
    [16.2, 3.4],
    [-9.5, -6.4],
  ];
  let bloomCount = 0;

  function bloomRose() {
    const spot = BLOOM_SPOTS[bloomCount % BLOOM_SPOTS.length];
    const jitterX = bloomCount >= BLOOM_SPOTS.length ? (Math.random() - 0.5) * 1.4 : 0;
    const jitterZ = bloomCount >= BLOOM_SPOTS.length ? (Math.random() - 0.5) * 1.4 : 0;
    const bx = spot[0] + jitterX;
    const bz = spot[1] + jitterZ;
    const sc = 0.72 + (bloomCount % 4) * 0.12;
    bloomCount++;

    const [pts, paint] = roseShrubPiece(3.1, 1.85, true);
    const h = popup(pts, paint, {
      x: bx,
      z: bz,
      yaw: (Math.random() - 0.5) * 0.5,
      scale: sc,
      sway: 0.55,
    });
    H.fold(h, true, 0);
    LIFE.flowers.push([bx, bz]);
    pulseCat();
    return bloomCount;
  }

  function boostWindmill() {
    windmillBoost = 4.6;
    pulseCat();
  }

  // ---- 11. Per-Frame Step Loop: Cat Walking, 180° Flip, Acting & Windmill Sails ----
  const _projV = new H.THREE.Vector3();

  H.onStep((t, dt) => {
    life.update(dt, H.target);

    // Windmill sails spin gently in spring breeze (plus joyful burst when clicked!)
    windmillBoost = Math.max(0, windmillBoost - dt * 1.5);
    windmillSpinAngle += dt * (0.55 + windmillBoost);
    for (const hub of rotatingWindmills) hub.rotation.z = -windmillSpinAngle;

    // Subtle pulsing hover ring
    if (hoverRingGroup.visible && hoveredStationId && stationCenters[hoveredStationId]) {
      const s = stationCenters[hoveredStationId];
      const pulse = 1 + Math.sin(t * 4.2) * 0.045;
      hoverRingGroup.scale.setScalar(s.r * 0.62 * pulse);
    }

    // Cat movement (auto-walk queue OR manual WASD/Arrows)
    let movedDist = 0;
    if (isOpen && catHinge) {
      let ix = 0,
        iz = 0;
      for (const code of moveKeys) {
        ix += MOVE_MAP[code][0];
        iz += MOVE_MAP[code][1];
      }

      if (ix !== 0 || iz !== 0) {
        const len = Math.hypot(ix, iz);
        const speed = 10.5;
        const dx = (ix / len) * speed * dt;
        const dz = (iz / len) * speed * dt;
        const ox = catPos.x;
        const oz = catPos.z;
        walk.move(catPos, dx, dz);
        // Keep inside comfortable visible garden lawn
        catPos.x = H.THREE.MathUtils.clamp(catPos.x, -26, 26);
        catPos.z = H.THREE.MathUtils.clamp(catPos.z, -20, 15);
        movedDist = Math.hypot(catPos.x - ox, catPos.z - oz);
        if (Math.abs(ix) > 0.1) catFacing = ix < 0 ? -1 : 1;
        if (currentCatPose !== 'walk') setCatPose('walk');
      } else if (walkQueue.length > 0) {
        const [tx, tz] = walkQueue[0];
        const dx = tx - catPos.x;
        const dz = tz - catPos.z;
        const dist = Math.hypot(dx, dz);
        const stepLen = 11.8 * dt;
        if (dist <= stepLen + 0.12) {
          catPos.x = tx;
          catPos.z = tz;
          movedDist = dist;
          walkQueue.shift();
          if (walkQueue.length === 0 && pendingArrival) {
            const arr = pendingArrival;
            pendingArrival = null;
            activeStationId = arr.id;
            catFacing = arr.facing;
            setCatPose(arr.pose);
            pulseCat();
            for (const fn of listeners.arrive) fn(arr.id, { openSheet: arr.openSheet, immediate: false });
          }
        } else {
          catPos.x += (dx / dist) * stepLen;
          catPos.z += (dz / dist) * stepLen;
          movedDist = stepLen;
          if (Math.abs(dx) > 0.15) catFacing = dx < 0 ? -1 : 1;
        }
        const surf = walk.surface(catPos.x, catPos.z);
        const targetY = surf ? surf.y : 0;
        catPos.y += (targetY - catPos.y) * Math.min(1, dt * 18);
      } else {
        // Settle gently onto current walk surface height
        const surf = walk.surface(catPos.x, catPos.z);
        const targetY = surf ? surf.y : 0;
        catPos.y += (targetY - catPos.y) * Math.min(1, dt * 12);
      }

      // Apply world position to cat hinge group
      catHinge.group.position.set(catPos.x, catPos.y + 0.04, catPos.z);

      // Smooth Paper Mario 180° card-flip around Y!
      const targetFlip = catFacing < 0 ? Math.PI : 0;
      catFlipAngle += (targetFlip - catFlipAngle) * (1 - Math.exp(-dt * 12));
      catFlipPivot.rotation.y = catFlipAngle;

      // Joyful walking bounce + station acting micro-animations
      if (movedDist > 0.005) {
        walkPhase += dt * 15.5;
        footstepDist += movedDist;
        if (footstepDist > 1.85) {
          footstepDist = 0;
          soundFx?.playFootstep();
        }
        catBouncePivot.position.y = Math.abs(Math.sin(walkPhase)) * 0.28;
        catBouncePivot.rotation.z = Math.sin(walkPhase) * 0.085;
        catBouncePivot.scale.set(1, 1, 1);
      } else {
        let actY = 0;
        let actTilt = 0;
        let actScaleY = 1;
        if (pulseTimer > 0) {
          pulseTimer = Math.max(0, pulseTimer - dt);
          const p = pulseTimer / 0.62;
          actY = Math.sin(p * Math.PI) * 0.45;
          actTilt = Math.sin(p * Math.PI * 3) * 0.1;
        } else if (currentCatPose === 'nap') {
          actScaleY = 1 + Math.sin(t * 2.1) * 0.025;
        } else if (currentCatPose === 'typing') {
          actY = Math.abs(Math.sin(t * 11)) * 0.07;
          actTilt = Math.sin(t * 11) * 0.03;
        } else if (currentCatPose === 'painting') {
          actTilt = Math.sin(t * 3.8) * 0.07;
        } else if (currentCatPose === 'guitar') {
          actY = Math.abs(Math.sin(t * 5.2)) * 0.08;
          actTilt = Math.sin(t * 2.6) * 0.065;
        } else if (currentCatPose === 'watering') {
          actTilt = -0.05 + Math.sin(t * 3.4) * 0.075;
        } else {
          actScaleY = 1 + Math.sin(t * 2.6) * 0.02;
        }
        catBouncePivot.position.y += (actY - catBouncePivot.position.y) * Math.min(1, dt * 16);
        catBouncePivot.rotation.z += (actTilt - catBouncePivot.rotation.z) * Math.min(1, dt * 14);
        catBouncePivot.scale.set(1, actScaleY, 1);
      }
    }
  });

  H.start();

  // ---- 12. Unified Pointer Picking (Landmark Click vs Open Ground Fold) & Spacebar Sync ----
  let isOpen = true;
  let currentMood = 'day';
  H.setOpen(true);

  H.onRestart(() => {
    life.reset(H.target);
    isOpen = true;
    H.setOpen(true);
  });

  function toggleFold() {
    isOpen = !isOpen;
    H.setOpen(isOpen);
    if (!isOpen) {
      hoverRingGroup.visible = false;
      hoveredStationId = null;
      for (const fn of listeners.hover) fn(null, 0, 0);
    }
    return isOpen;
  }

  const raycaster = new H.THREE.Raycaster();
  const pointerNdc = new H.THREE.Vector2();

  function pickStationAt(clientX, clientY) {
    if (!isOpen) return null;
    const rect = H.renderer.domElement.getBoundingClientRect();
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, H.camera);
    const hits = raycaster.intersectObjects(pickMeshes, false);
    if (!hits.length) return null;
    return hits[0].object.userData.stationId || null;
  }

  let tapStart = null;
  H.renderer.domElement.addEventListener('pointermove', (e) => {
    if (modalBlocked || !isOpen) return;
    const hitId = pickStationAt(e.clientX, e.clientY);
    if (hitId !== hoveredStationId) {
      hoveredStationId = hitId;
      H.renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
      if (hitId && stationCenters[hitId]) {
        hoverRingGroup.position.set(stationCenters[hitId].x, 0.08, stationCenters[hitId].z);
        hoverRingGroup.visible = true;
      } else {
        hoverRingGroup.visible = false;
      }
    }
    for (const fn of listeners.hover) fn(hoveredStationId, e.clientX, e.clientY);
  });

  H.renderer.domElement.addEventListener('pointerleave', () => {
    hoveredStationId = null;
    hoverRingGroup.visible = false;
    for (const fn of listeners.hover) fn(null, 0, 0);
  });

  H.renderer.domElement.addEventListener('pointerdown', (e) => {
    tapStart = { x: e.clientX, y: e.clientY };
  });

  H.renderer.domElement.addEventListener('pointerup', (e) => {
    if (!tapStart) return;
    const moved = Math.hypot(e.clientX - tapStart.x, e.clientY - tapStart.y);
    tapStart = null;
    if (moved >= 6) return;

    const hitId = pickStationAt(e.clientX, e.clientY);
    if (hitId) {
      for (const fn of listeners.click) fn(hitId);
      goToStation(hitId, { openSheet: true });
    } else {
      toggleFold();
    }
  });

  function getCatScreenPos() {
    const rect = H.renderer.domElement.getBoundingClientRect();
    _projV.set(catPos.x, catPos.y + 3.05, catPos.z);
    _projV.project(H.camera);
    return {
      x: rect.left + (_projV.x * 0.5 + 0.5) * rect.width,
      y: rect.top + (-_projV.y * 0.5 + 0.5) * rect.height,
      visible: _projV.z < 1 && isOpen,
    };
  }

  return {
    landmarks,
    goToStation,
    setCatPose,
    pulseCat,
    bloomRose,
    boostWindmill,
    getCatScreenPos,
    getActiveStation: () => activeStationId,
    onFrame(fn) {
      H.onStep(fn);
    },
    setModalOpen(open) {
      modalBlocked = Boolean(open);
      if (modalBlocked) {
        moveKeys.clear();
        hoverRingGroup.visible = false;
      }
    },
    onStationHover(fn) {
      listeners.hover.push(fn);
    },
    onStationClick(fn) {
      listeners.click.push(fn);
    },
    onStationArrive(fn) {
      listeners.arrive.push(fn);
    },
    setMood(mode) {
      currentMood = mode;
      H.mixMood(mode, mode, 0);
      life.setNight(mode === 'night' ? 1 : mode === 'golden' ? 0.35 : 0);
    },
    toggleFold,
    getMood: () => currentMood,
    getOpen: () => isOpen,
  };
}
