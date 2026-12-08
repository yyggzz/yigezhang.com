/**
 * Yige's Spring Rose Garden Paper World (艺格的春日玫瑰花园 · yigezhang.com)
 * Built on the MIT-licensed papercraft engine (credit: xikhar/papercraft):
 * - Continuous printed watercolor spring meadow ground running past every edge of the macro lens
 * - Extruded matte cardstock pieces with real thickness, cut edges, kraft backs & PCSS coloured soft shadows
 * - Slotted 90-degree blossom/rose cross-trees, climbing-rose garden arbors, layered floral hedges,
 *   folded Sunlit Studio Cottage, walkable arched garden footbridge, lily pond & jetty, stone lanterns
 * - Living paper world: drifting rose petals, butterflies over flower beds, passing birds & chimney smoke
 * - Smooth Morning Spring / Golden Sunset / Warm Lamp Night mood transitions
 */

import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, layeredCard, clusterLayout, platform } from 'papercraft/lib/paperkit-3d.js';
import * as EX from 'papercraft/examples/countryside.js';
import { boxHouse, bridge } from 'papercraft/examples/built-ground.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from 'papercraft/harness.js';

// ---- 1. Fresh Spring Rose Garden Palette (derived specifically for Yige's studio garden) ----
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
  roseCream: '#f6e4bf',
  roseDeep: '#c45873',
  wisteria: '#a187c0',

  sageDark: '#477656',
  sageMid: '#6b9460',
  sageLight: '#92b372',
  meadowEdge: '#7b9c5c',

  bark: '#6e4730',
  wall: '#f4e8d2',
  roofRose: '#ce6e60',
  roofTerracotta: '#b96754',
  windowGlow: '#ffcb6b',
  doorTeal: '#4c8075',
  stone: '#c7baa3',
  wood: '#b07b4d',
  ink: '#3a281d',
};

// Custom Spring Rose Garden Lighting Moods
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
    lamp: 3.2,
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
    lamp: 5.4,
    post: {
      exposure: 0.96,
      tint: [0.98, 0.98, 1.03],
      saturation: 1.1,
      haze: '#111e4a',
      hazeStart: 16,
      hazeEnd: 58,
      hazeAmount: 0.85,
      vignette: 0.14,
      vignetteColor: '#0b0e28',
      shadowTint: '#16204d',
      shadowLift: 0.04,
    },
  },
};

// Leading lines: gentle meandering garden stream & cream courtyard footpath crossing once at the bridge
const streamX = (z) => -22.5 - z * 0.72 + Math.sin(z * 0.15) * 2.8 + Math.sin(z * 0.24 + 1.8) * 2.2;
const pathX = (z) => 5.5 + z * 0.65 + Math.sin(z * 0.14 + 0.9) * 2.3 + Math.sin(z * 0.22 + 0.3) * 2.4;

export function mountSpringGarden() {
  const H = createHarness({
    ground: C.ground,
    stock: '#faf4e6',
    view: { pitch: 47, dist: 64, target: [1.5, 1.5, -5.5], fov: 26 },
    bounds: { x0: -62, x1: 62, z0: -60, z1: 38 },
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
    lens: {
      exposure: 0.95,
      tint: [1.0, 1.01, 0.99],
      saturation: 1.02,
      haze: '#dce6c8',
      hazeStart: 30,
      hazeEnd: 92,
      hazeAmount: 0.26,
      shadowTint: '#596b45',
    },
    play: false,
    autoOpen: true,
    crossTurn: 24,
  });

  const { walk } = H;
  let RES = 1;
  const popup = (pts, paint, o = {}) => H.popup(pts, paint, { res: RES, ...o });

  // ---- 2. Printed Spring Meadow Cotton Ground (runs past every edge of the macro lens) ----
  const POND = { x: pathX(-2.5) - 9.2, z: -2.8, rx: 5.8, rz: 3.2 };
  const inPond = (x, z, k = 1) => ((x - POND.x) / (POND.rx * k)) ** 2 + ((z - POND.z) / (POND.rz * k)) ** 2 < 1;
  const pondPts = (k) =>
    Array.from({ length: 40 }, (_, i) => {
      const a = (i / 40) * Math.PI * 2;
      const w = 1 + 0.06 * Math.sin(a * 3 + 0.8) + 0.04 * Math.sin(a * 5);
      return [POND.x + Math.cos(a) * POND.rx * k * w, POND.z + Math.sin(a) * POND.rz * k * w];
    });

  // Central courtyard garden plaza (future nap spot for our Paper Cat!)
  const PLAZA = { x: pathX(2.5) + 0.5, z: 2.5, r: 3.4 };

  H.printGround(({ g, ppu, X, Z, rnd, washes, torn, band, ribbon, drifts }) => {
    // Soft spring watercolor washes across the cotton sheet
    washes([C.washCool, C.washCool, C.washWarm, C.washWarm, '#c6d699']);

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

    // Spring lily pond with floating lotus pads & tiny pink blooms
    torn(pondPts(1.12), '#f2ead4');
    torn(pondPts(1.0), C.stream, 'rgba(250,245,230,0.35)');
    torn(pondPts(0.58), P2.rgba(C.streamDeep, 0.45), 'rgba(0,0,0,0)');
    for (let k = 0; k < 64; k++) {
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
    for (let k = 0; k < 11; k++) {
      const a = rnd() * 6.283;
      const r = 0.5 + rnd() * 0.34;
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

    // Winding cream cotton garden footpath + soft moss border & pebble grit
    torn(band(pathX, (z) => 1.32 + Math.sin(z * 0.45) * 0.14), C.path);
    ribbon(pathX, 0.75, P2.rgba('#fcf6e8', 0.5), undefined, undefined, 0.2);
    for (const sd of [-1, 1]) {
      ribbon((z) => pathX(z) + sd * (1.52 + Math.sin(z * 0.45) * 0.14), 0.38, P2.rgba(P2.shade(C.meadowEdge, -0.12), 0.24), undefined, undefined, 0.15);
    }

    // Round courtyard garden patio mat at PLAZA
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

    // Scattered spring meadow grass blades & tiny pink/cream daisy petals
    drifts((x, y) => {
      if (rnd() < 0.68) {
        g.strokeStyle = P2.rgba(rnd() < 0.5 ? '#6d8a52' : '#89a363', 0.72);
        g.lineWidth = 1.4;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + (rnd() - 0.5) * 3, y - 4.5 - rnd() * 4.5);
        g.stroke();
      } else {
        g.fillStyle = rnd() < 0.5 ? '#f7ead6' : rnd() < 0.75 ? '#e99aae' : '#f2c886';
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

  /**
   * Spring Blossom & Rose Tree layered paper print (inspired by spring-gardens-close.jpg):
   * Luminous petal crown + tapered dark-bark trunk & branches + 18-24 chunky 5-petal blossoms in 3 contrasting tones!
   */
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

      // Trunk & branching limbs as one layered cut sheet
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

      // Scattered chunky blossoms in 3 contrasting tones (each tone its own cut layer!)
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

      // Warm golden-cream blossom centers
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

  /**
   * Climbing-Rose & Wisteria Arched Garden Trellis Card (clean open-bottom horseshoe arch!)
   */
  function roseArborPiece({ w = 5.4, h = 5.2, bloomCol = C.rosePink, bloomCol2 = C.roseCream } = {}) {
    const hw = w * 0.31;
    // Single clean closed polygon: left pillar base -> inner arch opening -> right pillar base -> outer arch top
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
      const { box, r } = P;
      P.gradient(P2.shade(C.wood, 0.18), P2.shade(C.wood, -0.14), 0.5);
      P.felt(0.7);
      // Printed wooden trellis cross-slats
      P.marks('hatch', { color: P2.shade(C.wood, -0.35), alpha: 0.42, size: 0.09, angle: 0.65 });
      P.marks('hatch', { color: P2.shade(C.wood, -0.35), alpha: 0.42, size: 0.09, angle: -0.65 });

      // Lush sage climbing vines across top & pillars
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

      // Abundant pink & cream climbing roses draped over the arch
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

  /**
   * Layered Floral Garden Hedge Strip (inspired by spring-gardens-close.jpg's charming flower borders!)
   */
  function roseHedgePiece(w = 4.6, h = 2.05) {
    const pts = P2.roughen(mound(w, h, 8, 0.12), rnd);
    const paint = (P) => {
      const { box, r } = P;
      P.gradient(P2.shade(C.sageMid, 0.1), P2.shade(C.sageDark, -0.06), 0.55);
      P.felt(0.9);
      // Lower stone/wood planter band
      P.layer((g) => {
        g.fillStyle = C.wood;
        g.fillRect(box.x0 - 0.2, box.y0 - 0.1, box.w + 0.4, box.h * 0.28);
      }, C.wood, { lip: 0.65 });
      // Cream & pink rose row along the hedge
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

  /**
   * Traditional Stone Garden Lantern Card (glows warmly at sunset & night!)
   */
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
      const { box, g } = P;
      P.gradient(P2.shade(C.stone, 0.12), P2.shade(C.stone, -0.16), 0.5);
      P.felt(0.7);
      P.marks('dot', { color: P2.shade(C.stone, -0.45), alpha: 0.35, size: 0.04, density: 0.4 });
      // Warm amber glowing window pane (brightens automatically in golden/night moods via P.glow!)
      P.glow((gg) => {
        gg.fillStyle = C.windowGlow;
        gg.fillRect(box.x0 + box.w * 0.32, box.y0 + box.h * 0.54, box.w * 0.36, box.h * 0.19);
      });
      P.innerShade(C.ink, { alpha: 0.32, blurPx: 5 });
    };
    return [pts, paint];
  }

  // Piece catalogue for our Spring Rose Garden
  const K = {
    sakuraTree: () => {
      const h = between(7.0, 9.2);
      const w = h * between(0.78, 0.88);
      return [
        P2.roughen(EX.shape.tree(rnd, { w, h, lobes: 8, canopy: 0.76, trunk: 0.24 }), rnd),
        paintBlossomTree(C.sakuraBlush, [C.rosePink, C.roseCream, C.roseDeep]),
      ];
    },
    creamTree: () => {
      const h = between(6.8, 8.8);
      const w = h * between(0.78, 0.88);
      return [
        P2.roughen(EX.shape.tree(rnd, { w, h, lobes: 8, canopy: 0.76, trunk: 0.24 }), rnd),
        paintBlossomTree(C.roseCream, ['#fff9ec', C.sakuraBlush, C.sageLight]),
      ];
    },
    springTree: () => {
      const h = between(7.2, 9.0);
      const w = h * between(0.76, 0.86);
      return [
        P2.roughen(EX.shape.tree(rnd, { w, h, lobes: 8, canopy: 0.75, trunk: 0.24 }), rnd),
        EX.paintTree({ leaf: C.sageLight, trunk: C.bark, accents: [C.sageDark, C.roseCream], ink: C.ink }, { trunkTop: 0.24 }),
      ];
    },
    pine: () => {
      const h = between(7.4, 9.6);
      return [
        P2.roughen(EX.shape.pine(rnd, { w: h * 0.58, h }), rnd),
        EX.paintPine({ leaf: C.sageDark, trunk: C.bark, ink: C.ink }),
      ];
    },
    roseHedge: () => roseHedgePiece(between(3.8, 5.0), between(1.9, 2.3)),
    flowers: () => [
      P2.roughen(mound(5.4, 2.0, 11, 0.24), rnd),
      EX.paintBush({ leaf: C.sageMid }, { bands: 0, flowers: true, motifs: false }),
    ],
    tuft: () => [tuft(3.2, 2.2, 7), EX.paintBush({ leaf: C.sageLight }, { bands: 2, flowers: false, motifs: false })],
    reeds: () => [tuft(2.8, 3.4, 9), EX.paintBush({ leaf: C.sageDark }, { bands: 1, flowers: false, motifs: false })],
    rock: () => {
      const w = between(3.2, 4.6);
      return [P2.roughen(mound(w, w * 0.54, 4, 0.1), rnd), EX.paintRock({ stone: C.stone, ink: C.ink })];
    },
    lantern: () => stoneLanternPiece(),
    bench: () => [EX.props.bench(2.1), EX.paintWood({ wood: C.wood })],
    fence: () => [EX.shape.fence({ w: 5.2, h: 1.9, pickets: 6 }), EX.paintWood({ wood: '#c8986b' }, { planks: 1 })],
    sign: () => [EX.props.signpost(3.0), EX.paintWood({ wood: '#c08c5c' }, { planks: 1 })],
    cat: () => EX.critter.cat(2.0, { coat: '#e39850' }),
    duck: () => EX.critter.duck(1.6),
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

  function placeRoseArbor(x, z, yaw = 0, scale = 1, bloomCol = C.rosePink, bloomCol2 = C.roseCream) {
    const ar = roseArborPiece({ bloomCol, bloomCol2 });
    const opts = H.cardOpts(x, z, scale, null, RES);
    const front = makeCard(ar.outer, { ...opts, paint: ar.paint, back: 'mirror', seed: Math.round(Math.abs(x * 11 + z * 7)) + 1 });
    const back = makeCard(ar.outer, { ...opts, paint: ar.paint, back: 'mirror', seed: Math.round(Math.abs(x * 13 + z * 5)) + 9 });
    back.position.z = -1.6;
    const grp = new H.THREE.Group();
    grp.add(front, back);
    return popup(null, null, { node: grp, height: ar.h, x, z, yaw, scale, solid: 2.2 });
  }

  // Distance helpers so meadow fill respects stream, footpath, pond & landmarks
  const streamDist = (x, z) => {
    let d = 1e9;
    for (let s = -7; s <= 7; s += 0.3) d = Math.min(d, Math.hypot(x - streamX(z + s), s));
    return d;
  };
  const pathDist = (x, z) => {
    let d = 1e9;
    for (let s = -5; s <= 5; s += 0.3) d = Math.min(d, Math.hypot(x - pathX(z + s), s));
    return d;
  };
  const keepOut = [];
  const mark = (x, z, r) => keepOut.push([x, z, r]);
  const free = (x, z, m = 0) =>
    streamDist(x, z) > 3.2 + m &&
    pathDist(x, z) > 1.85 + m &&
    !inPond(x, z, 1.15) &&
    Math.hypot(x - PLAZA.x, z - PLAZA.z) > PLAZA.r + m &&
    keepOut.every(([hx, hz, r]) => Math.hypot(x - hx, z - hz) > r + m);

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

  // ---- 4. Build Yige's Spring Rose Garden Courtyard Landmarks ----
  const side = (z) => Math.sign(pathX(z) - streamX(z)) || 1;
  const at = (z, off) => [pathX(z) + side(z) * off, z];
  const houseColors = (roof) => ({ wall: C.wall, roof, window: C.windowGlow, door: C.doorTeal, ink: C.ink });

  // 1) Yige's Sunlit Studio Cottage (Folded Paper BoxHouse with glowing windows & chimney smoke!)
  const cottages = [
    [at(-10.5, 5.8), { w: 5.4, d: 4.2, wallH: 3.6, roofH: 2.6 }, C.roofRose, 71, -0.24, 3.4, 4.8],
    [at(-17.5, 6.2), { w: 4.5, d: 3.6, wallH: 3.1, roofH: 2.3, windows: 1 }, C.roofTerracotta, 79, 0.18, 3.0, 4.2],
  ];
  for (const [[x, z], dims, roof, seed, yaw, solid, keep] of cottages) {
    const node = boxHouse({ ...dims, colors: houseColors(roof), paper: H.paper, seed, print: H.cardOpts(x, z) });
    const h = popup(null, null, { node, height: dims.wallH + dims.roofH, x, z, yaw, solid });
    if (node.userData.chimneyTop) LIFE.chimneys.push(node.userData.chimneyTop);
    H.glowing(h.group);
    H.lamp(x + Math.sin(yaw) * 2.6, 2.2, z + Math.cos(yaw) * 2.6, 1.0, 12);
    mark(x, z, keep);
  }

  // 2) Climbing-Rose & Wisteria Garden Arbors framing the courtyard path!
  for (const [ax, az, ayaw, c1, c2] of [
    [pathX(-4.0) + 5.2, -4.0, -0.35, C.rosePink, C.roseCream],
    [pathX(0.5) + 6.4, 0.5, -0.52, C.wisteria, C.sakuraBlush],
    [pathX(-13.5) - 6.8, -13.5, 0.32, C.rosePink, C.sakuraBlush],
  ]) {
    placeRoseArbor(ax, az, ayaw, 1.0, c1, c2);
    LIFE.flowers.push([ax, az]);
    mark(ax, az, 3.2);
  }

  // 3) Floral Rose Hedges lining the garden walkways (signature spring-gardens.jpg look!)
  for (const [hx, hz, hyaw] of [
    [pathX(-1.5) + 2.8, -1.5, -0.45],
    [pathX(3.8) + 4.4, 3.8, -0.2],
    [pathX(-7.5) + 2.5, -7.5, -0.35],
    [PLAZA.x - 4.2, PLAZA.z + 1.4, 0.25],
    [PLAZA.x + 3.8, PLAZA.z - 2.2, -0.35],
  ]) {
    popup(...K.roseHedge(), { x: hx, z: hz, yaw: hyaw, sway: 0.4 });
    LIFE.flowers.push([hx, hz]);
    mark(hx, hz, 2.3);
  }

  // 4) Walkable Arched Garden Bridge where footpath crosses the spring stream
  let bz = -18;
  for (let z = -38; z < 10; z += 0.1) {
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
    mark(streamX(bz), bz, span / 2 + 1.2);
  }
  walk.block((x, z) => streamDist(x, z) < 2.6);

  // 5) Lily Pond Wooden Jetty & Floating Spring Ducks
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
    walk.block((x, z) => inPond(x, z, 0.98));
    mark(POND.x, POND.z, Math.max(POND.rx, POND.rz) * 1.08);
  }

  // 6) Stone Garden Lanterns (with warm glowing pools at golden hour & night!) & Benches
  for (const [z, sd] of [[-5.5, 1], [-14.0, -1], [1.2, -1], [4.8, 1]]) {
    const x = pathX(z) + side(z) * sd * 2.1;
    const lh = popup(...K.lantern(), { x, z, scale: 1.15 });
    H.glowing(lh.group);
    H.lamp(x, 2.6, z + 0.3, 0.75, 10);
    mark(x, z, 1.2);
  }
  {
    const [bx, bz2] = at(5.6, 3.0);
    popup(...K.bench(), { x: bx, z: bz2, yaw: -0.32 });
    mark(bx, bz2, 2.2);
  }
  {
    const [fx, fz] = at(-2.5, 3.1);
    popup(...K.fence(), { x: fx, z: fz, yaw: -0.45 });
    mark(fx, fz, 2.2);
  }

  // 7) Hero Blossom Grove framing the Central Courtyard (pink sakura + cream magnolia + spring sage)
  const heroTrees = [
    [PLAZA.x - 4.6, PLAZA.z - 4.4, 'sakuraTree'],
    [PLAZA.x - 1.2, PLAZA.z - 5.2, 'creamTree'],
    [PLAZA.x + 5.8, PLAZA.z - 5.8, 'sakuraTree'],
    [POND.x - 4.8, POND.z - 3.6, 'creamTree'],
    [POND.x + 4.4, POND.z + 4.2, 'springTree'],
  ];
  for (const [tx, tz, kind] of heroTrees) {
    if (free(tx, tz, 0.8)) {
      popup(...K[kind](), { x: tx, z: tz, cross: true, sway: 0.75 });
      mark(tx, tz, 2.8);
    }
  }

  // ---- 5. Dense Botanical Garden Fill (following SKILL.md Law 8: dense, chunky, readable!) ----
  rnd = P2.rng(505);
  const cellSeed = (gx, gz, salt) =>
    (Math.imul(Math.round(gx * 10), 73856093) ^ Math.imul(Math.round(gz * 10), 19349663) ^ Math.imul(salt, 83492791)) >>> 0;
  const ph = [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28, rnd() * 6.28];
  const lush = (x, z) =>
    0.5 +
    0.24 * Math.sin(x * 0.12 + ph[0]) * Math.sin(z * 0.14 + ph[1]) +
    0.16 * Math.sin(x * 0.21 + z * 0.15 + ph[2]) +
    0.1 * Math.sin(x * 0.05 - z * 0.31 + ph[3]);

  const trees = [];
  const placed = [];
  const DRESS = ['bush', 'bush', 'roseHedge', 'flowers', 'flowers', 'rock', 'tuft', 'tuft', 'bench', 'cat'];
  const CAP = { cat: 2, bench: 2 };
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

  // Keep a clear viewing corridor in front of the central courtyard plaza
  const corridor = (x, z) => z > PLAZA.z - 1 && z < PLAZA.z + 13 && Math.abs(x - PLAZA.x) < 6.5 + (z - PLAZA.z) * 0.3;

  for (let gz = -44; gz <= 16; gz += 3.2) {
    for (let gx = -44; gx <= 44; gx += 3.2) {
      rnd = P2.rng(cellSeed(gx, gz, 19));
      const x = gx + (rnd() - 0.5) * 2.5;
      const z = gz + (rnd() - 0.5) * 2.5;
      const l = lush(x, z);
      if (!H.inFrame(x, z, 0.12, 4) || l < 0.26 || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 3.0)) continue;
      placed.push([x, z]);

      if (l > 0.54 && free(x, z, 1.5) && !corridor(x, z) && trees.every(([tx, tz]) => Math.hypot(x - tx, z - tz) > 4.9)) {
        trees.push([x, z]);
        const pick = rnd();
        const kind = pick < 0.38 ? 'sakuraTree' : pick < 0.66 ? 'creamTree' : pick < 0.86 ? 'springTree' : 'pine';
        popup(...K[kind](), { x, z, cross: true, sway: 0.72 });
      } else if (free(x, z, 0.9)) {
        group(x, z, kindsFor(3 + Math.floor(rnd() * 4)), 1.08);
      }
    }
  }

  // Fine floral accents between groups
  for (let gz = -28; gz <= 12; gz += 2.2) {
    for (let gx = -38; gx <= 38; gx += 2.2) {
      rnd = P2.rng(cellSeed(gx, gz, 69));
      const x = gx + (rnd() - 0.5) * 1.6;
      const z = gz + (rnd() - 0.5) * 1.6;
      if (!H.inFrame(x, z, 0.05, 1) || lush(x, z) < 0.28 || !free(x, z, 0.4) || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 1.9)) continue;
      placed.push([x, z]);
      const k = ['flowers', 'tuft', 'flowers', 'rock'][Math.floor(rnd() * 4)];
      popup(...K[k](), { x, z, yaw: (rnd() - 0.5) * 0.65, scale: 0.65 + rnd() * 0.25, sway: k === 'rock' ? 0 : 0.55 });
    }
  }

  // Big soft-blurred foreground blossom trees & rose bushes framing the very bottom edge (miniature scale!)
  rnd = P2.rng(303);
  for (const [sx, dz, s, kind] of [
    [-1.04, 5.2, 1.9, 'sakuraTree'],
    [-0.36, 6.8, 1.75, 'bush'],
    [1.04, 7.0, 2.0, 'creamTree'],
    [0.32, 8.0, 1.5, 'bush'],
  ]) {
    const p = H.groundAt(sx, -1);
    if (!p) continue;
    const x = p.x;
    const z = p.z + dz;
    if (kind === 'bush') roseBushStack(x, z, { scale: s, yaw: (rnd() - 0.5) * 0.35 });
    else popup(...K[kind](), { x, z, cross: true, scale: s, sway: 0.55 });
  }

  // ---- 6. Living Spring Garden Atmosphere (petals, butterflies, birds, chimney smoke, cloud shadows) ----
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 88, wind: [0.92, 0.38] });
  life.fallers({ count: 56, cut: 'petal', colors: [C.sakuraBlush, C.rosePink, C.roseCream, '#fff8ee'], size: [0.18, 0.28], land: 8 });
  life.flock({ size: 5, height: 3.4, colors: ['#faf4e8', '#f2e4d0'] });
  life.flyers({ count: 10, colors: ['#fff7e2', '#f7b2c2', '#f5d278', '#c8b2e6'], anchors: LIFE.flowers.slice(0, 10), roam: 1.5 });
  life.puffs({ at: LIFE.chimneys, perEmitter: 3, life: 4.5, rise: 0.45, size: [0.2, 0.44], colors: ['#f6efe0', '#efe5d0'] });
  life.cloudShadows({ count: 4 });
  for (const [h, roam] of LIFE.floaters) life.critter(h.group, { behaviour: 'float', roam });
  life.reset(H.target);
  H.onStep((_t, dt) => life.update(dt, H.target));
  H.onRestart(() => life.reset(H.target));

  H.start();

  // Expose clean controller for our HUD buttons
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
    replayUnfold() {
      isOpen = true;
      window.__papercraft?.restart();
    },
    getMood: () => currentMood,
    getOpen: () => isOpen,
  };
}
