/**
 * Yige's Spring Rose Garden Paper World (艺格的春日玫瑰花园 · yigezhang.com)
 * Built on the MIT-licensed papercraft engine (credit: xikhar/papercraft):
 * - Wide macro view with gentle, comfortable tilt-shift depth softening
 * - Continuous printed watercolor spring meadow ground running past every edge
 * - Extruded matte cardstock pieces with real thickness, cut edges, kraft backs & PCSS coloured shadows
 * - Rich courtyard landmarks: Sunlit Studio Cottage, Botanical Rose Greenhouse, Arched Garden Bridge,
 *   Lily Pond & Jetty, Stone Well, Outdoor Easel Nook, Streamside Guitar Nook, Climbing-Rose Arbors,
 *   Blossom & Olive Cross-Trees, Layered Floral Hedges, Stone Lanterns, Benches & Distant Layered Hills
 */

import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, layeredCard, boxFold, clusterLayout, platform } from 'papercraft/lib/paperkit-3d.js';
import * as EX from 'papercraft/examples/countryside.js';
import { boxHouse, bridge } from 'papercraft/examples/built-ground.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from 'papercraft/harness.js';

// ---- 1. Fresh Spring Rose Garden Palette ----
const C = {
  ground: '#bccd8e',
  washCool: '#a4ba79',
  washWarm: '#cfd99f',
  path: '#f5ecd9',
  stream: '#62b3b8',
  streamDeep: '#3d8b93',
  foam: '#f7f1e1',

  rosePink: '#df788e',
  sakuraBlush: '#efa4b2',
  peachBloom: '#f0b190',
  roseCream: '#f6e4bf',
  roseDeep: '#c45873',
  wisteria: '#a187c0',

  sageDark: '#477656',
  sageMid: '#6b9460',
  sageLight: '#92b372',
  meadowEdge: '#7b9c5c',
  hillGreen: '#8fae7a',

  bark: '#6e4730',
  wall: '#f4e8d2',
  roofRose: '#ce6e60',
  roofTerracotta: '#b96754',
  glassMint: '#cfe5dc',
  windowGlow: '#ffcb6b',
  doorTeal: '#4c8075',
  stone: '#c7baa3',
  wood: '#b07b4d',
  ink: '#3a281d',
};

const SPRING_MOODS = {
  golden: {
    key: '#ffca8c',
    ki: 3.35,
    dir: [-0.84, 0.5, 0.5],
    fill: '#c7bedb',
    fi: 0.85,
    sky: '#ffe8cc',
    skyG: '#8f7d6e',
    si: 0.45,
    leak: '#945539',
    glow: 0.85,
    lamp: 3.4,
    post: { exposure: 0.89, tint: [1.03, 0.99, 0.97], saturation: 1.02, haze: '#e8c494' },
  },
  night: {
    key: '#c6d6ff',
    ki: 1.55,
    fill: '#7890d2',
    fi: 0.72,
    sky: '#3c58b2',
    skyG: '#23263e',
    si: 0.85,
    leak: '#28388c',
    wrap: 0.42,
    glow: 1.55,
    lamp: 5.6,
    post: {
      exposure: 0.96,
      tint: [0.98, 0.98, 1.03],
      saturation: 1.1,
      haze: '#111e4a',
      hazeStart: 22,
      hazeEnd: 74,
      hazeAmount: 0.78,
      vignette: 0.12,
      vignetteColor: '#0b0e28',
      shadowTint: '#16204d',
      shadowLift: 0.04,
    },
  },
};

// Leading lines: gentle meandering garden stream & cream courtyard footpath crossing once at the bridge
const streamX = (z) => -23.5 - z * 0.68 + Math.sin(z * 0.14) * 2.8 + Math.sin(z * 0.23 + 1.8) * 2.1;
const pathX = (z) => 5.5 + z * 0.62 + Math.sin(z * 0.13 + 0.9) * 2.3 + Math.sin(z * 0.21 + 0.3) * 2.3;

export function mountSpringGarden() {
  const H = createHarness({
    ground: C.ground,
    stock: '#faf4e6',
    // Expanded wider framing so the entire lush spring courtyard breathes in view
    view: { pitch: 44, dist: 78, target: [0.5, 1.5, -7.5], fov: 29 },
    bounds: { x0: -80, x1: 80, z0: -76, z1: 48 },
    moods: SPRING_MOODS,
    light: {
      key: '#fff0cf',
      keyIntensity: 3.15,
      keyDir: [-0.76, 0.96, 0.56],
      fill: '#eef0f6',
      fillIntensity: 0.98,
      sky: '#f8f5e8',
      ground: '#a7ad84',
      skyIntensity: 0.48,
      leak: '#7c7648',
    },
    // Much wider crisp focus band & gentle subtle tilt-shift softening (zero harsh blur!)
    lens: {
      focusBand: 0.52,
      ramp: 0.44,
      maxBlur: 5.2,
      nearGain: 1.0,
      farGain: 0.72,
      depthWeight: 0.5,
      exposure: 0.96,
      tint: [1.0, 1.01, 0.99],
      saturation: 1.02,
      haze: '#dce6c8',
      hazeStart: 42,
      hazeEnd: 115,
      hazeAmount: 0.2,
      shadowTint: '#596b45',
    },
    play: false,
    autoOpen: true,
    crossTurn: 24,
  });

  const { walk } = H;
  let RES = 1;
  const popup = (pts, paint, o = {}) => H.popup(pts, paint, { res: RES, ...o });

  // ---- 2. Printed Spring Meadow Cotton Ground ----
  const POND = { x: pathX(-2.5) - 9.8, z: -2.8, rx: 5.8, rz: 3.2 };
  const inPond = (x, z, k = 1) => ((x - POND.x) / (POND.rx * k)) ** 2 + ((z - POND.z) / (POND.rz * k)) ** 2 < 1;
  const pondPts = (k) =>
    Array.from({ length: 40 }, (_, i) => {
      const a = (i / 40) * Math.PI * 2;
      const w = 1 + 0.06 * Math.sin(a * 3 + 0.8) + 0.04 * Math.sin(a * 5);
      return [POND.x + Math.cos(a) * POND.rx * k * w, POND.z + Math.sin(a) * POND.rz * k * w];
    });

  // Central courtyard garden patio (future nap home for our Paper Cat!)
  const PLAZA = { x: pathX(2.5) + 0.5, z: 2.5, r: 3.6 };

  // Secondary flower-bed lawn patches printed into the cotton sheet for visual richness
  const flowerLawns = [
    [16.5, -14.5, 9.5, 6.2, 0.18],
    [19.0, 2.0, 8.8, 5.8, -0.22],
    [-21.0, -5.5, 9.0, 6.0, 0.24],
  ];

  H.printGround(({ g, ppu, X, Z, rnd, washes, torn, band, ribbon, drifts }) => {
    washes([C.washCool, C.washCool, C.washWarm, C.washWarm, '#c6d699']);

    // Soft manicured sunlit flower-garden patches
    for (const [fx, fz, fw, fd, fa] of flowerLawns) {
      const ca = Math.cos(fa), sa = Math.sin(fa);
      const corner = ([u, v]) => [fx + u * ca - v * sa, fz + u * sa + v * ca];
      torn([[-fw / 2, -fd / 2], [fw / 2, -fd / 2], [fw / 2, fd / 2], [-fw / 2, fd / 2]].map(corner), P2.rgba('#d8e1a6', 0.65));
    }

    // Torn-paper meandering garden stream
    torn(band(streamX, (z) => 2.95 + Math.sin(z * 0.38) * 0.16), '#f2ead4');
    torn(band(streamX, (z) => 2.4 + Math.sin(z * 0.3 + 1.0) * 0.18), C.stream, 'rgba(250,245,230,0.38)');
    ribbon(streamX, 2.1, P2.rgba(C.streamDeep, 0.5), undefined, undefined, 0.4);
    for (let k = 0, n = Math.round(2.4 * (H.bounds.z1 - H.bounds.z0)); k < n; k++) {
      const z = H.bounds.z0 + rnd() * (H.bounds.z1 - H.bounds.z0);
      const x = streamX(z) + (rnd() - 0.5) * 3.4;
      const l = (0.55 + rnd() * 1.0) * ppu;
      const pale = k % 3 !== 0;
      g.strokeStyle = pale ? P2.rgba(C.foam, 0.86) : P2.rgba(C.streamDeep, 0.65);
      g.lineWidth = pale ? 0.11 * ppu : 0.08 * ppu;
      g.beginPath();
      g.moveTo(X(x) - l / 2, Z(z));
      g.quadraticCurveTo(X(x), Z(z) - 0.1 * ppu, X(x) + l / 2, Z(z));
      g.stroke();
    }

    // Spring lily pond with floating lotus pads & tiny pink/cream blooms
    torn(pondPts(1.12), '#f2ead4');
    torn(pondPts(1.0), C.stream, 'rgba(250,245,230,0.35)');
    torn(pondPts(0.58), P2.rgba(C.streamDeep, 0.45), 'rgba(0,0,0,0)');
    for (let k = 0; k < 68; k++) {
      const a = rnd() * 6.283;
      const r = Math.sqrt(rnd()) * 0.84;
      const x = POND.x + Math.cos(a) * POND.rx * r;
      const z = POND.z + Math.sin(a) * POND.rz * r;
      const l = (0.4 + rnd() * 0.65) * ppu;
      g.strokeStyle = P2.rgba(C.foam, 0.8);
      g.lineWidth = 0.09 * ppu;
      g.beginPath();
      g.moveTo(X(x) - l / 2, Z(z));
      g.quadraticCurveTo(X(x), Z(z) - 0.09 * ppu, X(x) + l / 2, Z(z));
      g.stroke();
    }
    for (let k = 0; k < 12; k++) {
      const a = rnd() * 6.283;
      const r = 0.48 + rnd() * 0.36;
      const x = POND.x + Math.cos(a) * POND.rx * r;
      const z = POND.z + Math.sin(a) * POND.rz * r;
      const rr = (0.36 + rnd() * 0.2) * ppu;
      g.fillStyle = '#5c8c57';
      g.beginPath();
      g.moveTo(X(x), Z(z));
      g.arc(X(x), Z(z), rr, a, a + 5.6);
      g.closePath();
      g.fill();
      if (k % 2 === 0) {
        g.fillStyle = k % 4 === 0 ? '#f3b2c0' : '#f8e6cb';
        g.beginPath();
        g.arc(X(x) + rr * 0.28, Z(z) - rr * 0.18, rr * 0.3, 0, 7);
        g.fill();
      }
    }

    // Winding cream cotton garden footpath + soft moss border
    torn(band(pathX, (z) => 1.32 + Math.sin(z * 0.45) * 0.14), C.path);
    ribbon(pathX, 0.75, P2.rgba('#fcf6e8', 0.5), undefined, undefined, 0.2);
    for (const sd of [-1, 1]) {
      ribbon((z) => pathX(z) + sd * (1.52 + Math.sin(z * 0.45) * 0.14), 0.38, P2.rgba(P2.shade(C.meadowEdge, -0.12), 0.24), undefined, undefined, 0.15);
    }

    // Round courtyard garden patio at PLAZA
    const plazaPts = Array.from({ length: 28 }, (_, i) => {
      const a = (i / 28) * Math.PI * 2;
      return [PLAZA.x + Math.cos(a) * PLAZA.r, PLAZA.z + Math.sin(a) * PLAZA.r * 0.85];
    });
    torn(plazaPts, '#f5edd9', 'rgba(130, 148, 98, 0.28)');

    // Path gravel grit
    for (let k = 0, n = Math.round(18 * (H.bounds.z1 - H.bounds.z0)); k < n; k++) {
      const z = H.bounds.z0 + rnd() * (H.bounds.z1 - H.bounds.z0);
      const x = pathX(z) + (rnd() - 0.5) * 2.2;
      const r = (0.045 + rnd() * 0.055) * ppu;
      g.fillStyle = rnd() < 0.55 ? P2.rgba(P2.shade(C.path, -0.28), 0.5) : P2.rgba('#fff9eb', 0.72);
      g.beginPath();
      g.ellipse(X(x), Z(z), r * 1.3, r, rnd() * 3, 0, 7);
      g.fill();
    }

    // Scattered spring meadow grass blades & tiny pink/cream daisy drifts
    drifts((x, y) => {
      if (rnd() < 0.66) {
        g.strokeStyle = P2.rgba(rnd() < 0.5 ? '#6d8a52' : '#89a363', 0.72);
        g.lineWidth = 1.4;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + (rnd() - 0.5) * 3, y - 4.5 - rnd() * 4.5);
        g.stroke();
      } else {
        g.fillStyle = rnd() < 0.45 ? '#f7ead6' : rnd() < 0.75 ? '#e99aae' : '#f2c886';
        for (let q = 0; q < 5; q++) {
          const t = (q / 5) * 6.283;
          g.beginPath();
          g.arc(x + Math.cos(t) * 2.1, y + Math.sin(t) * 2.1, 1.55, 0, 7);
          g.fill();
        }
      }
    });
  });

  // ---- 3. Bespoke Hand-Printed Spring Rose Garden Cardstock Pieces ----
  let rnd = P2.rng(2026);
  const D = P2.draw2;
  const between = (a, b) => a + rnd() * (b - a);
  const mound = (w, h, lobes = 7, depth = 0.18) => P2.shape.mound(rnd, { w, h, lobes, depth });
  const tuft = (w, h, n) => P2.shape.mound(rnd, { w, h, lobes: n, depth: 0.42 });
  const peak = (w, h, lean = 0.15) => {
    const p = [[w / 2, 0]];
    for (let i = 1; i < 28; i++) {
      const t = i / 28, x = w / 2 - t * w, k = Math.min(1, Math.abs(x / (w / 2) - lean));
      p.push([x, h * (1 - Math.pow(k, 1.7)) * (0.95 + 0.05 * Math.sin(t * 11))]);
    }
    p.push([-w / 2, 0]);
    return p;
  };

  /** Spring Blossom / Sakura / Magnolia Cross-Tree */
  function paintBlossomTree(baseCol, bloomCols, trunkCol = C.bark) {
    return (P) => {
      const { box, r, pts } = P;
      const cy0 = box.y0 + box.h * 0.25;
      const cx = (box.x0 + box.x1) / 2;
      const rx = box.w / 2;
      const ry = (box.y1 - cy0) / 2;
      const cy = cy0 + ry;
      const st = P2.spanAt(pts, box.y0 + box.h * 0.03);
      const T = Math.min(st ? (st[1] - st[0]) * 1.04 : box.w * 0.15, box.w * 0.16);

      P.gradient(P2.shade(baseCol, 0.1), P2.shade(baseCol, -0.09), 0.55);
      P.felt(0.95);

      const tips = [];
      const sx = cx + (r() - 0.5) * T * 0.25;
      const sy = cy0 + ry * 0.3;
      P.layer((g) => {
        P2.fillLimb(g, cx, box.y0 - box.h * 0.03, cx, (box.y0 + sy) / 2, sx, sy, T, T * 0.48);
        for (let i = 0; i < 6; i++) {
          const t = i / 5 - 0.5;
          const a = t * 2.15 + (r() - 0.5) * 0.2;
          const len = 0.72 + r() * 0.12;
          const ex = sx + Math.sin(a) * rx * len;
          const ey = sy + Math.cos(a) * (cy + ry * 0.64 - sy) * len;
          const mx = sx + (ex - sx) * 0.32;
          const my = sy + (ey - sy) * 0.7;
          P2.fillLimb(g, sx, sy, mx, my, ex, ey, T * 0.34, T * 0.1);
          tips.push([ex, ey]);
        }
      }, trunkCol, { lip: 0.75 });

      const placements = [...tips];
      for (let guard = 0; placements.length < 22 && guard < 600; guard++) {
        const px = cx + (r() - 0.5) * box.w * 0.86;
        const py = cy0 + r() * (box.y1 - cy0) * 0.92;
        if (((px - cx) / (rx * 0.88)) ** 2 + ((py - cy) / (ry * 0.88)) ** 2 > 1) continue;
        if (placements.some(([ox, oy]) => Math.hypot(px - ox, py - oy) < box.w * 0.15)) continue;
        placements.push([px, py]);
      }

      const flR = box.w * 0.088;
      bloomCols.forEach((col, ci) => {
        P.layer((g) => {
          g.fillStyle = col;
          placements.forEach(([px, py], idx) => {
            if (idx % bloomCols.length !== ci) return;
            const rr = flR * (0.85 + (idx % 3) * 0.12);
            for (let p = 0; p < 5; p++) {
              const a = (p / 5) * Math.PI * 2 + idx * 0.4;
              g.beginPath();
              g.arc(px + Math.cos(a) * rr * 0.55, py + Math.sin(a) * rr * 0.55, rr * 0.54, 0, 7);
              g.fill();
            }
          });
        }, col, { lip: 0.7, depth: 0.85 });
      });

      P.draw((g) => {
        placements.forEach(([px, py], idx) => {
          g.fillStyle = idx % 2 === 0 ? '#f6d887' : '#d8667c';
          g.beginPath();
          g.arc(px, py, flR * 0.25, 0, 7);
          g.fill();
        });
      });
    };
  }

  /** Climbing-Rose & Wisteria Arched Garden Trellis (clean open-bottom horseshoe arch) */
  function roseArborPiece({ w = 5.4, h = 5.2, bloomCol = C.rosePink, bloomCol2 = C.roseCream } = {}) {
    const hw = w * 0.31;
    const outer = [
      [-w / 2, 0],
      [-hw, 0],
      [-hw, h * 0.56],
      ...Array.from({ length: 13 }, (_, i) => {
        const a = Math.PI - (i / 12) * Math.PI;
        return [Math.cos(a) * hw, h * 0.56 + Math.sin(a) * (h * 0.22)];
      }),
      [hw, 0],
      [w / 2, 0],
      [w / 2, h * 0.68],
      ...Array.from({ length: 13 }, (_, i) => {
        const a = (i / 12) * Math.PI;
        return [Math.cos(a) * (w / 2), h * 0.68 + Math.sin(a) * (h * 0.32)];
      }),
      [-w / 2, h * 0.68],
    ];

    const paint = (P) => {
      const { r } = P;
      P.gradient(P2.shade(C.wood, 0.18), P2.shade(C.wood, -0.14), 0.5);
      P.felt(0.7);
      P.marks('hatch', { color: P2.shade(C.wood, -0.35), alpha: 0.42, size: 0.09, angle: 0.65 });
      P.marks('hatch', { color: P2.shade(C.wood, -0.35), alpha: 0.42, size: 0.09, angle: -0.65 });

      P.layer((g) => {
        g.fillStyle = C.sageMid;
        for (let i = 0; i < 24; i++) {
          const t = i / 23;
          const a = Math.PI - t * Math.PI;
          const px = Math.cos(a) * (w * 0.41) + (r() - 0.5) * 0.35;
          const py = h * 0.66 + Math.sin(a) * (h * 0.27) + (r() - 0.5) * 0.28;
          g.beginPath();
          g.ellipse(px, py, 0.38, 0.22, a, 0, 7);
          g.fill();
        }
        for (const sx of [-w * 0.41, w * 0.41]) {
          for (let y = 0.6; y < h * 0.66; y += 0.55) {
            g.beginPath();
            g.ellipse(sx + (r() - 0.5) * 0.2, y, 0.3, 0.18, r() * 2, 0, 7);
            g.fill();
          }
        }
      }, C.sageMid, { lip: 0.7 });

      [bloomCol, bloomCol2].forEach((col, ci) => {
        P.layer((g) => {
          g.fillStyle = col;
          for (let i = 0; i < 14; i++) {
            if (i % 2 !== ci) continue;
            const a = Math.PI - (i / 13) * Math.PI;
            const px = Math.cos(a) * (w * 0.4) + (r() - 0.5) * 0.35;
            const py = h * 0.65 + Math.sin(a) * (h * 0.25) + (r() - 0.5) * 0.3;
            for (let p = 0; p < 5; p++) {
              const pa = (p / 5) * 6.283;
              g.beginPath();
              g.arc(px + Math.cos(pa) * 0.16, py + Math.sin(pa) * 0.16, 0.16, 0, 7);
              g.fill();
            }
          }
        }, col, { lip: 0.75 });
      });
      P.innerShade(C.ink, { alpha: 0.26, blurPx: 6 });
    };

    return { outer, paint, w, h };
  }

  /** Folded-Paper Botanical Rose Glasshouse / Conservatory (inspired by spring-gardens-close.jpg!) */
  function buildGlasshouse(x, z, yaw = 0.22) {
    const paintGlassWall = (withDoor) => (P) => {
      const { box, g, r } = P;
      P.gradient('#e9efe6', '#cfe0d4', 0.5);
      P.felt(0.5);
      // Lower stone/cream wainscoting
      P.layer((gg) => {
        gg.fillStyle = C.wall;
        gg.fillRect(box.x0 - 0.1, box.y0 - 0.1, box.w + 0.2, box.h * 0.24);
      }, C.wall, { lip: 0.6 });
      // Printed potted pink roses seen inside the glasshouse!
      P.layer((gg) => {
        for (let i = 0; i < 5; i++) {
          const px = box.x0 + box.w * (0.18 + i * 0.16);
          const py = box.y0 + box.h * (0.3 + (i % 2) * 0.08);
          gg.fillStyle = C.sageMid;
          gg.beginPath();
          gg.arc(px, py, box.w * 0.09, 0, 7);
          gg.fill();
          gg.fillStyle = i % 2 === 0 ? C.rosePink : C.sakuraBlush;
          gg.beginPath();
          gg.arc(px + (r() - 0.5) * 0.1, py + 0.15, box.w * 0.055, 0, 7);
          gg.fill();
        }
      }, C.rosePink, { lip: 0.5 });
      // Soft glowing interior warmth at night
      P.glow((gg) => {
        gg.fillStyle = '#ffe29a';
        gg.fillRect(box.x0 + box.w * 0.12, box.y0 + box.h * 0.28, box.w * 0.76, box.h * 0.54);
      });
      // Timber mullion grid frame
      P.draw(() => {
        g.strokeStyle = '#6c806c';
        g.lineWidth = Math.max(2, box.w * 0.032);
        for (let i = 1; i < 4; i++) {
          const mx = box.x0 + (box.w * i) / 4;
          g.beginPath();
          g.moveTo(mx, box.y0 + box.h * 0.22);
          g.lineTo(mx, box.y1);
          g.stroke();
        }
        g.beginPath();
        g.moveTo(box.x0, box.y0 + box.h * 0.56);
        g.lineTo(box.x1, box.y0 + box.h * 0.56);
        g.stroke();
        if (withDoor) {
          g.strokeStyle = C.doorTeal;
          g.strokeRect(box.x0 + box.w * 0.36, box.y0 + box.h * 0.04, box.w * 0.28, box.h * 0.62);
        }
      });
      P.innerShade(C.ink, { alpha: 0.22, blurPx: 5 });
    };

    const paintGlassRoof = (P) => {
      const { box, g } = P;
      P.gradient('#edf4ee', '#cadcd3', 0.5);
      P.felt(0.5);
      P.draw(() => {
        g.strokeStyle = '#738874';
        g.lineWidth = Math.max(2, box.w * 0.025);
        for (let i = 1; i < 5; i++) {
          const rx = box.x0 + (box.w * i) / 5;
          g.beginPath();
          g.moveTo(rx, box.y0);
          g.lineTo(rx, box.y1);
          g.stroke();
        }
      });
      P.innerShade(C.ink, { alpha: 0.2, blurPx: 5 });
    };

    const node = boxFold({
      w: 4.6,
      d: 3.4,
      wallH: 2.7,
      roofH: 1.9,
      paper: H.paper,
      seed: 121,
      print: H.cardOpts(x, z),
      paints: {
        front: paintGlassWall(true),
        gable: paintGlassWall(false),
        roof: paintGlassRoof,
      },
    });
    const h = popup(null, null, { node, height: 4.6, x, z, yaw, solid: 2.8 });
    H.glowing(h.group);
    H.lamp(x, 1.8, z + 1.8, 0.8, 10);
    return h;
  }

  /** Layered Floral Rose Hedge Strip */
  function roseHedgePiece(w = 4.6, h = 2.05) {
    const pts = P2.roughen(mound(w, h, 8, 0.12), rnd);
    const paint = (P) => {
      const { box, r } = P;
      P.gradient(P2.shade(C.sageMid, 0.1), P2.shade(C.sageDark, -0.06), 0.55);
      P.felt(0.9);
      P.layer((g) => {
        g.fillStyle = C.wood;
        g.fillRect(box.x0 - 0.2, box.y0 - 0.1, box.w + 0.4, box.h * 0.28);
      }, C.wood, { lip: 0.65 });
      [C.rosePink, C.roseCream, C.sakuraBlush].forEach((col, ci) => {
        P.layer((g) => {
          g.fillStyle = col;
          const cols = 6;
          for (let i = 0; i < cols; i++) {
            if (i % 3 !== ci) continue;
            const px = box.x0 + ((i + 0.5) / cols) * box.w + (r() - 0.5) * 0.2;
            const py = box.y0 + box.h * (0.46 + (i % 2) * 0.22);
            for (let p = 0; p < 5; p++) {
              const a = (p / 5) * 6.283;
              g.beginPath();
              g.arc(px + Math.cos(a) * 0.15, py + Math.sin(a) * 0.15, 0.15, 0, 7);
              g.fill();
            }
          }
        }, col, { lip: 0.7 });
      });
      P.innerShade(C.ink, { alpha: 0.28, blurPx: 6 });
    };
    return [pts, paint];
  }

  /** Traditional Stone Garden Lantern (glows warmly at sunset & night) */
  function stoneLanternPiece() {
    const pts = P2.fromDrawing(
      (g) => {
        D.rect(g, -0.34, 0, 0.68, 0.24, 0.05);
        D.rect(g, -0.15, 0.22, 0.3, 0.92, 0.03);
        D.rect(g, -0.3, 1.1, 0.6, 0.16, 0.04);
        D.rect(g, -0.24, 1.24, 0.48, 0.52, 0.04);
        D.poly(g, [[-0.46, 1.74], [0, 2.12], [0.46, 1.74]]);
        D.ell(g, 0, 2.2, 0.1, 0.1);
      },
      { w: 1.0, h: 2.35, name: 'lantern' }
    );
    const paint = (P) => {
      const { box } = P;
      P.gradient(P2.shade(C.stone, 0.12), P2.shade(C.stone, -0.16), 0.5);
      P.felt(0.7);
      P.marks('dot', { color: P2.shade(C.stone, -0.45), alpha: 0.35, size: 0.04, density: 0.4 });
      P.glow((gg) => {
        gg.fillStyle = C.windowGlow;
        gg.fillRect(box.x0 + box.w * 0.32, box.y0 + box.h * 0.54, box.w * 0.36, box.h * 0.19);
      });
      P.innerShade(C.ink, { alpha: 0.32, blurPx: 5 });
    };
    return [pts, paint];
  }

  /** Outdoor Watercolor Easel Card (for Yige's garden painting corner!) */
  function gardenEaselPiece() {
    const pts = P2.fromDrawing(
      (g) => {
        D.rect(g, -0.75, 0, 0.16, 2.1);
        D.rect(g, 0.59, 0, 0.16, 2.1);
        D.rect(g, -0.1, 0.6, 0.2, 2.35);
        D.rect(g, -0.92, 0.95, 1.84, 1.48, 0.06);
        D.rect(g, -1.02, 0.85, 2.04, 0.18, 0.04);
      },
      { w: 2.2, h: 3.1, name: 'easel' }
    );
    const paint = (P) => {
      const { box, g } = P;
      P.gradient(P2.shade(C.wood, 0.16), P2.shade(C.wood, -0.12), 0.5);
      P.felt(0.6);
      // Cream canvas painting of pink roses on the easel!
      P.layer((gg) => {
        gg.fillStyle = '#fbf6ec';
        gg.fillRect(box.x0 + box.w * 0.12, box.y0 + box.h * 0.34, box.w * 0.76, box.h * 0.45);
      }, '#fbf6ec', { lip: 0.7 });
      P.draw(() => {
        const cx = box.x0 + box.w * 0.5;
        const cy = box.y0 + box.h * 0.56;
        g.fillStyle = C.sageLight;
        g.beginPath(); g.ellipse(cx, cy - 0.15, box.w * 0.24, box.h * 0.09, 0, 0, 7); g.fill();
        g.fillStyle = C.rosePink;
        g.beginPath(); g.arc(cx - 0.18, cy + 0.08, box.w * 0.09, 0, 7); g.fill();
        g.fillStyle = C.sakuraBlush;
        g.beginPath(); g.arc(cx + 0.16, cy + 0.12, box.w * 0.08, 0, 7); g.fill();
        g.fillStyle = C.roseCream;
        g.beginPath(); g.arc(cx, cy - 0.04, box.w * 0.075, 0, 7); g.fill();
      });
      P.innerShade(C.ink, { alpha: 0.24, blurPx: 4 });
    };
    return [pts, paint];
  }

  /** Stone Wishing Well with Rose-Terracotta Shingled Roof */
  function gardenWellPiece() {
    const pts = P2.fromDrawing(
      (g) => {
        D.rect(g, -0.68, 0, 1.36, 0.68, 0.08);
        D.rect(g, -0.58, 0.56, 0.12, 0.82);
        D.rect(g, 0.46, 0.56, 0.12, 0.82);
        D.poly(g, [[-0.92, 1.26], [0, 1.78], [0.92, 1.26]]);
      },
      { w: 2.0, h: 1.9, name: 'well' }
    );
    const paint = (P) => {
      const { box, g } = P;
      P.gradient(P2.shade(C.stone, 0.12), P2.shade(C.stone, -0.14), 0.45);
      P.marks('brick', { color: P2.shade(C.stone, -0.4), alpha: 0.45, size: 0.09 });
      P.draw(() => {
        g.fillStyle = C.wood;
        g.fillRect(box.x0 - 1, box.y0 + box.h * 0.36, box.w + 2, box.h * 0.34);
        g.fillStyle = C.roofRose;
        g.fillRect(box.x0 - 1, box.y0 + box.h * 0.68, box.w + 2, box.h * 0.36);
      });
      P.marks('scallop', { color: P2.shade(C.roofRose, -0.32), alpha: 0.55, size: 0.11, region: { ...box, y0: box.y0 + box.h * 0.7 } });
      P.innerShade(C.ink, { alpha: 0.28, blurPx: 5 });
    };
    return [pts, paint];
  }

  // Piece catalogue
  const K = {
    sakuraTree: () => {
      const h = between(7.2, 9.4);
      const w = h * between(0.78, 0.88);
      return [
        P2.roughen(EX.shape.tree(rnd, { w, h, lobes: 8, canopy: 0.76, trunk: 0.24 }), rnd),
        paintBlossomTree(C.sakuraBlush, [C.rosePink, C.roseCream, C.roseDeep]),
      ];
    },
    peachTree: () => {
      const h = between(6.8, 8.8);
      const w = h * between(0.78, 0.88);
      return [
        P2.roughen(EX.shape.tree(rnd, { w, h, lobes: 8, canopy: 0.76, trunk: 0.24 }), rnd),
        paintBlossomTree(C.peachBloom, [C.roseCream, C.rosePink, '#f7d5a8']),
      ];
    },
    creamTree: () => {
      const h = between(6.8, 8.9);
      const w = h * between(0.78, 0.88);
      return [
        P2.roughen(EX.shape.tree(rnd, { w, h, lobes: 8, canopy: 0.76, trunk: 0.24 }), rnd),
        paintBlossomTree(C.roseCream, ['#fff9ec', C.sakuraBlush, C.sageLight]),
      ];
    },
    springTree: () => {
      const h = between(7.2, 9.2);
      const w = h * between(0.76, 0.86);
      return [
        P2.roughen(EX.shape.tree(rnd, { w, h, lobes: 8, canopy: 0.75, trunk: 0.24 }), rnd),
        EX.paintTree({ leaf: C.sageLight, trunk: C.bark, accents: [C.sageDark, C.roseCream], ink: C.ink }, { trunkTop: 0.24 }),
      ];
    },
    pine: () => {
      const h = between(7.6, 10.0);
      return [
        P2.roughen(EX.shape.pine(rnd, { w: h * 0.58, h }), rnd),
        EX.paintPine({ leaf: C.sageDark, trunk: C.bark, ink: C.ink }),
      ];
    },
    roseHedge: () => roseHedgePiece(between(3.8, 5.2), between(1.9, 2.35)),
    flowers: () => [
      P2.roughen(mound(5.4, 2.0, 11, 0.24), rnd),
      EX.paintBush({ leaf: C.sageMid }, { bands: 0, flowers: true, motifs: false }),
    ],
    tuft: () => [tuft(3.2, 2.2, 7), EX.paintBush({ leaf: C.sageLight }, { bands: 2, flowers: false, motifs: false })],
    reeds: () => [tuft(2.8, 3.4, 9), EX.paintBush({ leaf: C.sageDark }, { bands: 1, flowers: false, motifs: false })],
    rock: () => {
      const w = between(3.2, 4.8);
      return [P2.roughen(mound(w, w * 0.54, 4, 0.1), rnd), EX.paintRock({ stone: C.stone, ink: C.ink })];
    },
    lantern: () => stoneLanternPiece(),
    easel: () => gardenEaselPiece(),
    well: () => gardenWellPiece(),
    bench: () => [EX.props.bench(2.1), EX.paintWood({ wood: C.wood })],
    fence: () => [EX.shape.fence({ w: 5.4, h: 1.9, pickets: 6 }), EX.paintWood({ wood: '#c8986b' }, { planks: 1 })],
    sign: () => [EX.props.signpost(3.0), EX.paintWood({ wood: '#c08c5c' }, { planks: 1 })],
    cat: () => EX.critter.cat(2.0, { coat: '#e39850' }),
    duck: () => EX.critter.duck(1.6),
    hill: (k) => [
      P2.roughen(peak(12 - k * 1.8, 8.2 - k * 1.7), rnd),
      EX.paintHill({ ground: P2.shade(C.hillGreen, -0.14 + k * 0.11), accent: C.roseCream, ink: C.ink }),
    ],
  };

  function roseBushStack(x, z, { yaw = 0, scale = 1, sway = 0.6 } = {}) {
    const w = between(4.8, 6.6);
    const col = rnd() < 0.55 ? C.sageDark : C.sageMid;
    const inner = P2.mix(col, '#f0d8c8', 0.42);
    const node = layeredCard(
      [
        { pts: P2.roughen(mound(w, w * 0.42, 6, 0.2), rnd), paint: EX.paintBush({ leaf: P2.shade(col, -0.08) }, { bands: 0, motifs: false, grass: false }) },
        { pts: P2.roughen(mound(w * 0.74, w * 0.32, 5, 0.15), rnd), paint: EX.paintBush({ leaf: inner, stem: C.sageDark }, { bands: 0, flowers: true }), z: 0.42 },
      ],
      H.cardOpts(x, z, scale, null, RES)
    );
    return popup(null, null, { node, height: w * 0.42, x, z, yaw, scale, sway });
  }

  // Strict water-clearance helpers so NOTHING ever stands in the stream or pond!
  const streamDist = (x, z) => {
    let d = 1e9;
    for (let s = -7; s <= 7; s += 0.25) d = Math.min(d, Math.hypot(x - streamX(z + s), s));
    return d;
  };
  const pathDist = (x, z) => {
    let d = 1e9;
    for (let s = -5; s <= 5; s += 0.25) d = Math.min(d, Math.hypot(x - pathX(z + s), s));
    return d;
  };
  const keepOut = [];
  const mark = (x, z, r) => keepOut.push([x, z, r]);
  const isDry = (x, z, margin = 4.0) => streamDist(x, z) > margin && !inPond(x, z, 1.24);
  const free = (x, z, m = 0) =>
    isDry(x, z, 3.6 + m) &&
    pathDist(x, z) > 1.85 + m &&
    Math.hypot(x - PLAZA.x, z - PLAZA.z) > PLAZA.r + m &&
    keepOut.every(([hx, hz, r]) => Math.hypot(x - hx, z - hz) > r + m);

  function placeRoseArbor(x, z, yaw = 0, scale = 1, bloomCol = C.rosePink, bloomCol2 = C.roseCream) {
    // Hard guard: never place an arbor overlapping water!
    if (!isDry(x, z, 4.6)) return null;
    const ar = roseArborPiece({ bloomCol, bloomCol2 });
    const opts = H.cardOpts(x, z, scale, null, RES);
    const front = makeCard(ar.outer, { ...opts, paint: ar.paint, back: 'mirror', seed: Math.round(Math.abs(x * 11 + z * 7)) + 1 });
    const back = makeCard(ar.outer, { ...opts, paint: ar.paint, back: 'mirror', seed: Math.round(Math.abs(x * 13 + z * 5)) + 9 });
    back.position.z = -1.5;
    const grp = new H.THREE.Group();
    grp.add(front, back);
    return popup(null, null, { node: grp, height: ar.h, x, z, yaw, scale, solid: 2.2 });
  }

  const LIFE = { chimneys: [], flowers: [], floaters: [], creatures: [] };

  function group(x, z, kinds, size = 1, ok = free) {
    clusterLayout(x, z, { n: kinds.length, size: size * 5.2, seed: Math.round(x * 13 + z * 7) & 1023 }).forEach((c, i) => {
      if (!ok(c.x, c.z, 0.2)) return;
      if (kinds[i] === 'bush') {
        roseBushStack(c.x, c.z, { yaw: c.yaw, scale: c.scale * size });
        LIFE.flowers.push([c.x, c.z]);
        return;
      }
      const [pts, paint] = K[kinds[i]]();
      const h = popup(pts, paint, {
        x: c.x,
        z: c.z,
        yaw: c.yaw,
        scale: c.scale * size,
        sway: ['tuft', 'reeds', 'flowers', 'roseHedge'].includes(kinds[i]) ? 0.55 : 0,
      });
      if (kinds[i] === 'flowers' || kinds[i] === 'roseHedge') LIFE.flowers.push([c.x, c.z]);
      if (kinds[i] === 'cat') LIFE.creatures.push([h, 'pet']);
    });
  }

  // ---- 4. Rich Spring Courtyard Landmarks ----
  const side = (z) => Math.sign(pathX(z) - streamX(z)) || 1;
  const at = (z, off) => [pathX(z) + side(z) * off, z];
  const houseColors = (roof) => ({ wall: C.wall, roof, window: C.windowGlow, door: C.doorTeal, ink: C.ink });

  // 1) Yige's Sunlit Studio Cottage + Rear Garden Cottage
  const cottages = [
    [at(-10.5, 5.8), { w: 5.4, d: 4.2, wallH: 3.6, roofH: 2.6 }, C.roofRose, 71, -0.24, 3.4, 4.8],
    [at(-18.0, 6.4), { w: 4.5, d: 3.6, wallH: 3.1, roofH: 2.3, windows: 1 }, C.roofTerracotta, 79, 0.18, 3.0, 4.2],
  ];
  for (const [[x, z], dims, roof, seed, yaw, solid, keep] of cottages) {
    if (!isDry(x, z, 4.5)) continue;
    const node = boxHouse({ ...dims, colors: houseColors(roof), paper: H.paper, seed, print: H.cardOpts(x, z) });
    const h = popup(null, null, { node, height: dims.wallH + dims.roofH, x, z, yaw, solid });
    if (node.userData.chimneyTop) LIFE.chimneys.push(node.userData.chimneyTop);
    H.glowing(h.group);
    H.lamp(x + Math.sin(yaw) * 2.6, 2.2, z + Math.cos(yaw) * 2.6, 1.0, 13);
    mark(x, z, keep);
  }

  // 2) Botanical Rose Glasshouse / Conservatory on the sunny western terrace (far clear of stream!)
  {
    const gx = streamX(-7.5) - 8.2;
    const gz = -7.5;
    if (isDry(gx, gz, 5.0)) {
      buildGlasshouse(gx, gz, 0.28);
      mark(gx, gz, 4.6);
      LIFE.flowers.push([gx, gz + 2]);
    }
  }

  // 3) Stone Wishing Well & Outdoor Watercolor Easel Nook
  {
    const [wx, wz] = at(-7.0, 10.6);
    if (isDry(wx, wz, 4.2)) {
      popup(...K.well(), { x: wx, z: wz, yaw: -0.25, scale: 1.45, solid: 1.3 });
      mark(wx, wz, 2.3);
    }
  }
  {
    // Painter's easel standing on dry grass overlooking the lily pond!
    const ex = POND.x + POND.rx + 2.4;
    const ez = POND.z - 2.6;
    if (isDry(ex, ez, 4.0)) {
      popup(...K.easel(), { x: ex, z: ez, yaw: -0.35, scale: 1.05 });
      mark(ex, ez, 2.0);
    }
  }

  // 4) Climbing-Rose & Wisteria Garden Arbors — ALL strictly on dry garden meadows!
  const arborSpots = [
    [pathX(-3.8) + 5.6, -3.8, -0.34, C.rosePink, C.roseCream],
    [pathX(1.2) + 7.2, 1.2, -0.48, C.wisteria, C.sakuraBlush],
    [streamX(-1.5) - 7.8, -1.5, 0.3, C.rosePink, C.peachBloom],
    [pathX(-14.5) + 12.2, -14.5, -0.22, C.sakuraBlush, C.roseCream],
  ];
  for (const [ax, az, ayaw, c1, c2] of arborSpots) {
    if (placeRoseArbor(ax, az, ayaw, 1.0, c1, c2)) {
      LIFE.flowers.push([ax, az]);
      mark(ax, az, 3.2);
    }
  }

  // 5) Floral Rose Hedges lining the garden walkways & western terrace
  for (const [hx, hz, hyaw] of [
    [pathX(-1.5) + 3.0, -1.5, -0.45],
    [pathX(4.2) + 4.8, 4.2, -0.2],
    [pathX(-7.8) + 2.8, -7.8, -0.35],
    [PLAZA.x - 4.4, PLAZA.z + 1.5, 0.25],
    [PLAZA.x + 4.4, PLAZA.z - 2.0, -0.35],
    [streamX(-4.0) - 6.6, -4.0, 0.3],
    [streamX(3.5) - 6.4, 3.5, 0.18],
    [16.0, -8.5, -0.3],
  ]) {
    if (!isDry(hx, hz, 3.8)) continue;
    popup(...K.roseHedge(), { x: hx, z: hz, yaw: hyaw, sway: 0.4 });
    LIFE.flowers.push([hx, hz]);
    mark(hx, hz, 2.3);
  }

  // 6) Walkable Arched Garden Bridge where footpath crosses the spring stream
  let bz = -18;
  for (let z = -42; z < 10; z += 0.1) {
    if (Math.sign(pathX(z) - streamX(z)) !== Math.sign(pathX(z + 0.1) - streamX(z + 0.1))) {
      bz = z;
      break;
    }
  }
  {
    const dxp = pathX(bz + 0.5) - pathX(bz - 0.5);
    const dxr = streamX(bz + 0.5) - streamX(bz - 0.5);
    const yawB = Math.atan2(dxp, 1);
    const cross = Math.abs(Math.sin(yawB - Math.atan2(dxr, 1)));
    const span = Math.min(14.5, (2 * 3.2) / Math.max(0.4, cross) + 1.6);
    const br = popup(null, null, {
      node: bridge({
        span,
        width: 3.1,
        paper: H.paper,
        colors: { stone: C.stone, wood: C.wood },
        seed: 91,
        paints: {
          deck: EX.paintWood({ wood: C.wood }, { planks: 5 }),
          side: (deckH, arch) => EX.paintBridgeSide({ stone: C.stone, wood: C.wood }, { deckH, arch }),
        },
      }),
      height: 4,
      x: streamX(bz),
      z: bz,
      yaw: yawB,
      self: true,
    });
    walk.add(br.pivot.children[0]);
    mark(streamX(bz), bz, span / 2 + 1.4);
  }
  walk.block((x, z) => streamDist(x, z) < 2.6);

  // 7) Lily Pond Wooden Jetty, Reeds & Floating Ducks
  {
    const JW = 5.4, JD = 1.9, JH = 0.52;
    const x0 = POND.x + POND.rx * 0.94;
    const jx = x0 - JW / 2 + 0.4;
    const jz = POND.z + JD / 2;
    const posts = (w, h) =>
      P2.fromDrawing(
        (gg) => {
          D.rect(gg, -w / 2, h - 0.16, w, 0.16);
          const n = Math.round(w / 0.75);
          for (let i = 0; i <= n; i++) D.rect(gg, -w / 2 + (n ? (i * (w - 0.16)) / n : 0), 0, 0.16, h);
        },
        { w: w + 0.1, h: h + 0.05, name: 'posts' }
      );
    const wood = (n, vertical) => EX.paintWood({ wood: C.wood }, { planks: n, vertical });
    const jetty = platform({
      w: JW,
      d: JD,
      h: JH,
      paper: H.paper,
      seed: 141,
      facePts: posts(JW, JH),
      supportPts: posts(JW * 0.9, JH).map(([px, py]) => [px, py - JH]),
      paints: { face: wood(1, true), deck: wood(Math.round(JW / 0.42), true), support: wood(1, true) },
      print: H.cardOpts(jx, jz),
    });
    popup(null, null, { node: jetty, height: JH, x: jx, z: jz, level: true });
    walk.add(jetty);
    for (const [a, r] of [[2.3, 1.02], [2.9, 1.04], [3.9, 1.0], [4.6, 1.03], [5.6, 1.05]]) {
      popup(...K.reeds(), { x: POND.x + Math.cos(a) * POND.rx * r, z: POND.z + Math.sin(a) * POND.rz * r, yaw: (rnd() - 0.5) * 0.6, sway: 0.7 });
    }
    LIFE.floaters.push([popup(...K.duck(), { x: POND.x - 2.3, z: POND.z + 1.2, yaw: 0.65, scale: 1.1 }), 0.45]);
    LIFE.floaters.push([popup(...K.duck(), { x: streamX(-10) + 0.4, z: -10, yaw: -0.35, scale: 0.95 }), 0.35]);
    LIFE.floaters.push([popup(...K.duck(), { x: streamX(-2) - 0.3, z: -2, yaw: 0.45, scale: 0.9 }), 0.3]);
    walk.block((x, z) => inPond(x, z, 0.98));
    mark(POND.x, POND.z, Math.max(POND.rx, POND.rz) * 1.1);
  }

  // 8) Stone Garden Lanterns, Benches, Fences & Signpost
  for (const [z, sd] of [[-5.5, 1], [-14.0, -1], [1.2, -1], [5.2, 1], [-22.0, 1]]) {
    const x = pathX(z) + side(z) * sd * 2.1;
    if (!isDry(x, z, 3.8)) continue;
    const lh = popup(...K.lantern(), { x, z, scale: 1.15 });
    H.glowing(lh.group);
    H.lamp(x, 2.6, z + 0.3, 0.78, 11);
    mark(x, z, 1.2);
  }
  for (const [bx, bz2, byaw] of [
    [...at(5.6, 3.2), -0.32],
    [streamX(-5.0) - 5.2, -5.0, 0.35],
    [15.5, -1.5, -0.4],
  ]) {
    if (!isDry(bx, bz2, 3.8)) continue;
    popup(...K.bench(), { x: bx, z: bz2, yaw: byaw });
    mark(bx, bz2, 2.2);
  }
  for (const [fx, fz, fyaw] of [
    [...at(-2.5, 3.1), -0.45],
    [streamX(-12.0) - 6.0, -12.0, 0.25],
    [13.8, -11.5, -0.3],
  ]) {
    if (!isDry(fx, fz, 3.8)) continue;
    popup(...K.fence(), { x: fx, z: fz, yaw: fyaw });
    mark(fx, fz, 2.2);
  }
  {
    const sx = pathX(bz + 4.2) + 2.3, sz = bz + 4.2;
    if (isDry(sx, sz, 3.8)) {
      popup(...K.sign(), { x: sx, z: sz, yaw: -0.35 });
      mark(sx, sz, 1.3);
    }
  }

  // 9) Distant Layered Paper Hills framing the upper horizon
  for (const [hx, hz] of [[-32, -38], [28, -36], [4, -42]]) {
    for (let k = 0; k < 3; k++) popup(...K.hill(k), { x: hx + (k - 1) * 0.9, z: hz + k * 1.4 });
    mark(hx, hz + 1.4, 6.0);
  }

  // 10) Hero Blossom Groves framing the wider courtyard
  const heroTrees = [
    [PLAZA.x - 4.8, PLAZA.z - 4.4, 'sakuraTree'],
    [PLAZA.x - 1.2, PLAZA.z - 5.2, 'creamTree'],
    [PLAZA.x + 6.2, PLAZA.z - 5.6, 'sakuraTree'],
    [POND.x - 4.8, POND.z - 3.6, 'creamTree'],
    [POND.x + 4.4, POND.z + 4.4, 'springTree'],
    [17.5, -6.5, 'peachTree'],
    [22.0, -13.0, 'sakuraTree'],
    [-26.0, -12.0, 'sakuraTree'],
    [-23.5, 2.5, 'peachTree'],
  ];
  for (const [tx, tz, kind] of heroTrees) {
    if (free(tx, tz, 0.6)) {
      popup(...K[kind](), { x: tx, z: tz, cross: true, sway: 0.75 });
      mark(tx, tz, 2.8);
    }
  }

  // ---- 5. Lush Expanded Botanical Fill across the entire wider frame ----
  rnd = P2.rng(505);
  const cellSeed = (gx, gz, salt) =>
    (Math.imul(Math.round(gx * 10), 73856093) ^ Math.imul(Math.round(gz * 10), 19349663) ^ Math.imul(salt, 83492791)) >>> 0;
  const ph = [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28, rnd() * 6.28];
  const lush = (x, z) =>
    0.52 +
    0.22 * Math.sin(x * 0.11 + ph[0]) * Math.sin(z * 0.13 + ph[1]) +
    0.16 * Math.sin(x * 0.19 + z * 0.14 + ph[2]) +
    0.1 * Math.sin(x * 0.05 - z * 0.28 + ph[3]);

  const trees = [];
  const placed = [];
  const DRESS = ['bush', 'bush', 'roseHedge', 'flowers', 'flowers', 'rock', 'tuft', 'tuft', 'cat'];
  const CAP = { cat: 2 };
  const used = {};
  const kindsFor = (n) => {
    const out = [];
    const maxKinds = [...new Set(DRESS)].filter((k) => (used[k] || 0) < (CAP[k] ?? Infinity)).length;
    n = Math.min(n, maxKinds);
    while (out.length < n) {
      const k = DRESS[Math.floor(rnd() * DRESS.length)];
      if (!out.includes(k) && (used[k] || 0) < (CAP[k] ?? Infinity)) {
        out.push(k);
        used[k] = (used[k] || 0) + 1;
      }
    }
    return out;
  };

  const corridor = (x, z) => z > PLAZA.z - 1 && z < PLAZA.z + 12 && Math.abs(x - PLAZA.x) < 6.0 + (z - PLAZA.z) * 0.25;

  for (let gz = -56; gz <= 24; gz += 3.1) {
    for (let gx = -56; gx <= 56; gx += 3.1) {
      rnd = P2.rng(cellSeed(gx, gz, 19));
      const x = gx + (rnd() - 0.5) * 2.5;
      const z = gz + (rnd() - 0.5) * 2.5;
      const l = lush(x, z);
      if (!H.inFrame(x, z, 0.12, 4) || l < 0.24 || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 2.9)) continue;
      placed.push([x, z]);

      if (l > 0.52 && free(x, z, 1.4) && !corridor(x, z) && trees.every(([tx, tz]) => Math.hypot(x - tx, z - tz) > 4.7)) {
        trees.push([x, z]);
        const pick = rnd();
        const kind = pick < 0.34 ? 'sakuraTree' : pick < 0.56 ? 'creamTree' : pick < 0.72 ? 'peachTree' : pick < 0.88 ? 'springTree' : 'pine';
        popup(...K[kind](), { x, z, cross: true, sway: 0.72 });
      } else if (free(x, z, 0.85)) {
        group(x, z, kindsFor(3 + Math.floor(rnd() * 4)), 1.08);
      }
    }
  }

  // Fine floral accents between clusters
  for (let gz = -38; gz <= 18; gz += 2.2) {
    for (let gx = -48; gx <= 48; gx += 2.2) {
      rnd = P2.rng(cellSeed(gx, gz, 69));
      const x = gx + (rnd() - 0.5) * 1.6;
      const z = gz + (rnd() - 0.5) * 1.6;
      if (!H.inFrame(x, z, 0.05, 1) || lush(x, z) < 0.25 || !free(x, z, 0.35) || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 1.85)) continue;
      placed.push([x, z]);
      const k = ['flowers', 'tuft', 'flowers', 'rock'][Math.floor(rnd() * 4)];
      popup(...K[k](), { x, z, yaw: (rnd() - 0.5) * 0.65, scale: 0.65 + rnd() * 0.25, sway: k === 'rock' ? 0 : 0.55 });
    }
  }

  // Gentle corner foreground framing (tucked at outer bottom corners so the center view stays wide & clear!)
  rnd = P2.rng(303);
  for (const [sx, dz, s, kind] of [
    [-1.08, 4.6, 1.55, 'sakuraTree'],
    [1.08, 5.2, 1.6, 'creamTree'],
    [-0.55, 7.6, 1.35, 'bush'],
    [0.58, 7.8, 1.3, 'bush'],
  ]) {
    const p = H.groundAt(sx, -1);
    if (!p) continue;
    const x = p.x;
    const z = p.z + dz;
    if (!isDry(x, z, 3.2)) continue;
    if (kind === 'bush') roseBushStack(x, z, { scale: s, yaw: (rnd() - 0.5) * 0.35 });
    else popup(...K[kind](), { x, z, cross: true, scale: s, sway: 0.55 });
  }

  // ---- 6. Living Spring Garden Atmosphere ----
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 88, wind: [0.92, 0.38] });
  life.fallers({ count: 64, cut: 'petal', colors: [C.sakuraBlush, C.rosePink, C.roseCream, '#fff8ee'], size: [0.18, 0.28], land: 8 });
  life.flock({ size: 6, height: 3.6, colors: ['#faf4e8', '#f2e4d0'] });
  life.flyers({ count: 12, colors: ['#fff7e2', '#f7b2c2', '#f5d278', '#c8b2e6'], anchors: LIFE.flowers.slice(0, 12), roam: 1.6 });
  life.puffs({ at: LIFE.chimneys, perEmitter: 3, life: 4.5, rise: 0.45, size: [0.2, 0.44], colors: ['#f6efe0', '#efe5d0'] });
  life.cloudShadows({ count: 4 });
  for (const [h, roam] of LIFE.floaters) life.critter(h.group, { behaviour: 'float', roam });
  life.reset(H.target);
  H.onStep((_t, dt) => life.update(dt, H.target));
  H.onRestart(() => life.reset(H.target));

  H.start();

  let isOpen = true;
  let currentMood = 'day';

  return {
    setMood(mode) {
      currentMood = mode;
      H.mixMood(mode, mode, 0);
      life.setNight(mode === 'night' ? 1 : mode === 'golden' ? 0.35 : 0);
    },
    toggleFold() {
      isOpen = !isOpen;
      H.setOpen(isOpen);
      return isOpen;
    },
    getMood: () => currentMood,
    getOpen: () => isOpen,
  };
}
