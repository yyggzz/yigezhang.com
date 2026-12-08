/**
 * Step 1: Three.js 3D Hand-Crafted Spring Rose Garden Paper Diorama
 * - Layered matte-cotton cardstock island with contour hills & meandering watercolor stream
 * - Real-time directional sunlight & PCFSoftShadowMap shadows across all paper layers
 * - Folded-paper 3D studio cottage, origami arch bridge, rose trellis arch, lanterns, trees & rose bushes
 * - Spring-physics pop-up hinge unfolding (flat -> elastic overshoot -> upright)
 * - Smooth damped diorama orbit/zoom camera + 3D drifting rose petals & night fireflies
 * - Morning Spring / Golden Sunset / Warm Lamp Night real lighting transitions
 */

import * as THREE from '../vendor/three.module.min.js';
import {
  createPaperBumpTexture,
  createWatercolorPaperTexture,
  createStreamTexture,
  makePaperMaterial,
} from './paperTextures.js';

const LIGHTING_PRESETS = {
  day: {
    bg: 0xe6ece2,
    fog: 0xe6ece2,
    sunColor: 0xfff8ea,
    sunIntensity: 2.05,
    sunPos: [14, 21, 13],
    hemiSky: 0xdff0ff,
    hemiGround: 0xd8cdb8,
    hemiIntensity: 1.05,
    fillColor: 0xffebe0,
    fillIntensity: 0.42,
    lampIntensity: 0.0,
    windowEmissive: 0xfff3da,
    windowEmissiveIntensity: 0.12,
  },
  sunset: {
    bg: 0xead8c8,
    fog: 0xead8c8,
    sunColor: 0xffb97c,
    sunIntensity: 2.25,
    sunPos: [20, 11, 9],
    hemiSky: 0xffd2b3,
    hemiGround: 0x9b7f6e,
    hemiIntensity: 0.85,
    fillColor: 0xd7b6d4,
    fillIntensity: 0.35,
    lampIntensity: 1.4,
    windowEmissive: 0xffcb74,
    windowEmissiveIntensity: 0.85,
  },
  night: {
    bg: 0x1d2536,
    fog: 0x1d2536,
    sunColor: 0x9bb8e8,
    sunIntensity: 0.72,
    sunPos: [-12, 18, 11],
    hemiSky: 0x45587c,
    hemiGround: 0x26242b,
    hemiIntensity: 0.62,
    fillColor: 0x5c729c,
    fillIntensity: 0.25,
    lampIntensity: 3.4,
    windowEmissive: 0xffcf77,
    windowEmissiveIntensity: 1.75,
  },
};

/** Helper: rounded rectangle THREE.Shape centered at origin */
function createRoundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

/** Helper: organic blob shape for terraced cardstock hills */
function createOrganicContourShape(points) {
  const shape = new THREE.Shape();
  if (points.length < 3) return shape;
  const firstMidX = (points[points.length - 1][0] + points[0][0]) / 2;
  const firstMidY = (points[points.length - 1][1] + points[0][1]) / 2;
  shape.moveTo(firstMidX, firstMidY);
  for (let i = 0; i < points.length; i++) {
    const curr = points[i];
    const next = points[(i + 1) % points.length];
    const midX = (curr[0] + next[0]) / 2;
    const midY = (curr[1] + next[1]) / 2;
    shape.quadraticCurveTo(curr[0], curr[1], midX, midY);
  }
  return shape;
}

export function createDioramaWorld({ containerEl, soundFx }) {
  // Renderer
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  containerEl.appendChild(renderer.domElement);

  // Scene & Fog
  const scene = new THREE.Scene();
  const bgColor = new THREE.Color(LIGHTING_PRESETS.day.bg);
  scene.background = bgColor;
  scene.fog = new THREE.FogExp2(LIGHTING_PRESETS.day.fog, 0.0145);

  // Tilt-shift Diorama Camera (narrow FOV for crisp physical miniature proportions)
  const camera = new THREE.PerspectiveCamera(29, 16 / 9, 0.5, 110);

  // Camera Orbit State
  const camState = {
    target: new THREE.Vector3(0.2, 0.35, 0.2),
    azimuth: -0.26,
    targetAzimuth: -0.26,
    polar: 0.94, // ~36 deg elevation above ground
    targetPolar: 0.94,
    distance: 23.5,
    targetDistance: 23.5,
    parallaxX: 0,
    parallaxY: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
  };

  // Lights
  const hemiLight = new THREE.HemisphereLight(
    LIGHTING_PRESETS.day.hemiSky,
    LIGHTING_PRESETS.day.hemiGround,
    LIGHTING_PRESETS.day.hemiIntensity
  );
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(LIGHTING_PRESETS.day.sunColor, LIGHTING_PRESETS.day.sunIntensity);
  sunLight.position.set(...LIGHTING_PRESETS.day.sunPos);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 48;
  const shadowSpan = 12.2;
  sunLight.shadow.camera.left = -shadowSpan;
  sunLight.shadow.camera.right = shadowSpan;
  sunLight.shadow.camera.top = shadowSpan;
  sunLight.shadow.camera.bottom = -shadowSpan;
  sunLight.shadow.bias = -0.0006;
  sunLight.shadow.normalBias = 0.03;
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight(LIGHTING_PRESETS.day.fillColor, LIGHTING_PRESETS.day.fillIntensity);
  fillLight.position.set(-14, 10, -12);
  scene.add(fillLight);

  // Shared Paper Textures & Materials
  const paperBump = createPaperBumpTexture(256);
  const meadowTex = createWatercolorPaperTexture('#bed3ac', '#d9e8c8');
  meadowTex.repeat.set(3, 3);
  const hillTex = createWatercolorPaperTexture('#b2ca9f', '#cde0b9');
  hillTex.repeat.set(2, 2);
  const creamPaperTex = createWatercolorPaperTexture('#f7f2e7', '#efe5d2');
  const streamTex = createStreamTexture(256);

  const mats = {
    kraftBase: makePaperMaterial(0xb9a690, paperBump),
    cottonEdge: makePaperMaterial(0xf3ede0, paperBump),
    meadow: makePaperMaterial(0xffffff, paperBump, { map: meadowTex, bumpScale: 0.036 }),
    hill: makePaperMaterial(0xffffff, paperBump, { map: hillTex, bumpScale: 0.036 }),
    hillLight: makePaperMaterial(0xd1e0bf, paperBump),
    stone: makePaperMaterial(0xf6efe1, paperBump),
    wallCream: makePaperMaterial(0xffffff, paperBump, { map: creamPaperTex }),
    roofRose: makePaperMaterial(0xd48e82, paperBump),
    roofTrim: makePaperMaterial(0xfbf6ec, paperBump),
    woodBirch: makePaperMaterial(0xd8bc95, paperBump),
    woodWarm: makePaperMaterial(0xb8946e, paperBump),
    sageDark: makePaperMaterial(0x6e8b74, paperBump),
    sageMid: makePaperMaterial(0x88a88b, paperBump),
    sageLight: makePaperMaterial(0xa7c29e, paperBump),
    blossomPink: makePaperMaterial(0xe9b6bc, paperBump),
    rosePink: makePaperMaterial(0xe0909a, paperBump),
    roseCream: makePaperMaterial(0xf7e3cf, paperBump),
    roseCoral: makePaperMaterial(0xe5a28f, paperBump),
    lanternMetal: makePaperMaterial(0x5c6b63, paperBump),
    stream: new THREE.MeshStandardMaterial({
      map: streamTex,
      roughness: 0.34,
      metalness: 0.05,
      transparent: true,
      opacity: 0.94,
    }),
    windowGlow: new THREE.MeshStandardMaterial({
      color: 0xfff5e0,
      emissive: new THREE.Color(LIGHTING_PRESETS.day.windowEmissive),
      emissiveIntensity: LIGHTING_PRESETS.day.windowEmissiveIntensity,
      roughness: 0.4,
    }),
    lanternBulb: new THREE.MeshStandardMaterial({
      color: 0xfff3d4,
      emissive: new THREE.Color(0xffc96b),
      emissiveIntensity: 0.25,
      roughness: 0.3,
    }),
  };

  // Root Diorama Island Group
  const dioramaGroup = new THREE.Group();
  scene.add(dioramaGroup);

  // Track all pop-up hinged items & warm lights
  const popUpItems = [];
  const warmPointLights = [];

  function registerPopUp(object3d, x, y, z, { delay = null, rotY = 0 } = {}) {
    const hinge = new THREE.Group();
    hinge.position.set(x, y, z);
    hinge.rotation.y = rotY;
    hinge.add(object3d);
    dioramaGroup.add(hinge);

    const radialDist = Math.hypot(x, z);
    const autoDelay = delay !== null ? delay : 0.14 + radialDist * 0.085 + Math.random() * 0.1;

    popUpItems.push({
      hinge,
      delay: autoDelay,
      angle: -Math.PI * 0.52,
      velocity: 0,
      popped: false,
    });
    hinge.rotation.x = -Math.PI * 0.52;
    hinge.scale.setScalar(0.001);
    return hinge;
  }

  // =========================================================================
  // 1. Layered Cardstock Courtyard Base Island
  // =========================================================================
  function buildCardstockIsland() {
    const baseShape = createRoundedRectShape(18.4, 13.6, 1.8);

    // Bottom kraft cardboard board
    const kraftGeo = new THREE.ExtrudeGeometry(baseShape, {
      depth: 0.26,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 2,
    });
    kraftGeo.rotateX(Math.PI / 2);
    const kraftMesh = new THREE.Mesh(kraftGeo, mats.kraftBase);
    kraftMesh.position.y = -0.52;
    kraftMesh.receiveShadow = true;
    dioramaGroup.add(kraftMesh);

    // Middle cream cotton page-stack rim
    const rimShape = createRoundedRectShape(18.1, 13.3, 1.65);
    const rimGeo = new THREE.ExtrudeGeometry(rimShape, {
      depth: 0.3,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 2,
    });
    rimGeo.rotateX(Math.PI / 2);
    const rimMesh = new THREE.Mesh(rimGeo, mats.cottonEdge);
    rimMesh.position.y = -0.22;
    rimMesh.receiveShadow = true;
    dioramaGroup.add(rimMesh);

    // Top spring meadow cardstock slab
    const topShape = createRoundedRectShape(17.7, 12.9, 1.5);
    const topGeo = new THREE.ExtrudeGeometry(topShape, {
      depth: 0.2,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 2,
    });
    topGeo.rotateX(Math.PI / 2);
    const topMesh = new THREE.Mesh(topGeo, mats.meadow);
    topMesh.position.y = 0.0;
    topMesh.receiveShadow = true;
    dioramaGroup.add(topMesh);

    // Elevated cardstock hill terrace — Back-Left (behind Studio Cottage)
    const hillLeftShape = createOrganicContourShape([
      [-8.2, -5.8],
      [-2.0, -5.9],
      [-0.8, -3.4],
      [-3.5, -1.6],
      [-8.0, -1.8],
    ]);
    const hillLeftGeo = new THREE.ExtrudeGeometry(hillLeftShape, {
      depth: 0.26,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.04,
      bevelSegments: 2,
    });
    hillLeftGeo.rotateX(Math.PI / 2);
    const hillLeft = new THREE.Mesh(hillLeftGeo, mats.hill);
    hillLeft.position.y = 0.26;
    hillLeft.receiveShadow = true;
    hillLeft.castShadow = true;
    dioramaGroup.add(hillLeft);

    // Second stacked contour tier on back-left
    const hillLeftTopShape = createOrganicContourShape([
      [-8.0, -5.6],
      [-4.2, -5.6],
      [-3.6, -3.8],
      [-7.6, -3.6],
    ]);
    const hillLeftTopGeo = new THREE.ExtrudeGeometry(hillLeftTopShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 2,
    });
    hillLeftTopGeo.rotateX(Math.PI / 2);
    const hillLeftTop = new THREE.Mesh(hillLeftTopGeo, mats.hillLight);
    hillLeftTop.position.y = 0.48;
    hillLeftTop.receiveShadow = true;
    hillLeftTop.castShadow = true;
    dioramaGroup.add(hillLeftTop);

    // Elevated Rose Garden Terrace — Back-Right
    const hillRightShape = createOrganicContourShape([
      [4.0, -5.6],
      [8.2, -5.5],
      [8.3, 0.2],
      [4.5, 0.5],
      [3.5, -2.2],
    ]);
    const hillRightGeo = new THREE.ExtrudeGeometry(hillRightShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.04,
      bevelSegments: 2,
    });
    hillRightGeo.rotateX(Math.PI / 2);
    const hillRight = new THREE.Mesh(hillRightGeo, mats.hillLight);
    hillRight.position.y = 0.24;
    hillRight.receiveShadow = true;
    hillRight.castShadow = true;
    dioramaGroup.add(hillRight);

    // Subtle front-left meadow mound
    const moundShape = createOrganicContourShape([
      [-8.0, 2.2],
      [-5.2, 2.4],
      [-4.4, 5.4],
      [-7.8, 5.5],
    ]);
    const moundGeo = new THREE.ExtrudeGeometry(moundShape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.03,
      bevelSegments: 2,
    });
    moundGeo.rotateX(Math.PI / 2);
    const mound = new THREE.Mesh(moundGeo, mats.hill);
    mound.position.y = 0.16;
    mound.receiveShadow = true;
    mound.castShadow = true;
    dioramaGroup.add(mound);
  }

  // =========================================================================
  // 2. Meandering Watercolor Paper Stream & Cream Stepping Stones
  // =========================================================================
  function buildStreamAndPaths() {
    // Winding ribbon path for the garden stream
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(3.1, 0.035, -6.3),
      new THREE.Vector3(2.2, 0.035, -3.1),
      new THREE.Vector3(1.6, 0.035, 0.2),
      new THREE.Vector3(2.5, 0.035, 3.3),
      new THREE.Vector3(1.9, 0.035, 6.3),
    ]);

    const segs = 48;
    const halfWidth = 0.88;
    const pts = curve.getSpacedPoints(segs);

    // Cream cardstock riverbank under-layer
    const buildRibbonGeo = (hw, yOffset) => {
      const positions = [];
      const uvs = [];
      const indices = [];
      for (let i = 0; i <= segs; i++) {
        const p = pts[i];
        const prev = pts[Math.max(0, i - 1)];
        const next = pts[Math.min(segs, i + 1)];
        const tx = next.x - prev.x;
        const tz = next.z - prev.z;
        const len = Math.hypot(tx, tz) || 1;
        const nx = -tz / len;
        const nz = tx / len;
        positions.push(p.x - nx * hw, yOffset, p.z - nz * hw);
        positions.push(p.x + nx * hw, yOffset, p.z + nz * hw);
        const u = i / segs;
        uvs.push(u, 0, u, 1);
        if (i < segs) {
          const a = i * 2;
          const b = a + 1;
          const c = a + 2;
          const d = a + 3;
          indices.push(a, c, b, b, c, d);
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      return geo;
    };

    const bankMesh = new THREE.Mesh(buildRibbonGeo(halfWidth + 0.22, 0.02), mats.cottonEdge);
    bankMesh.receiveShadow = true;
    dioramaGroup.add(bankMesh);

    const waterMesh = new THREE.Mesh(buildRibbonGeo(halfWidth, 0.042), mats.stream);
    waterMesh.receiveShadow = true;
    dioramaGroup.add(waterMesh);

    // Stepping stones winding from Cottage -> Center Courtyard -> Bridge -> Rose Arch -> Bench
    const stones = [
      [-4.1, 0.3, 0.62, 0.44],
      [-3.2, 1.0, 0.55, 0.42],
      [-2.1, 1.5, 0.68, 0.48],
      [-0.9, 1.6, 0.56, 0.44],
      [0.2, 1.0, 0.6, 0.45],
      [0.85, 0.5, 0.52, 0.38],
      // East side of bridge
      [3.15, 0.1, 0.56, 0.42],
      [4.1, -0.35, 0.6, 0.46],
      [5.1, -0.85, 0.62, 0.45],
      // Branch toward front-right garden bench
      [4.3, 1.05, 0.52, 0.38],
      [5.05, 1.95, 0.58, 0.42],
      // Branch toward front-center easel plaza
      [-1.5, 2.7, 0.56, 0.42],
      [-1.0, 3.65, 0.62, 0.46],
    ];

    const stoneGeo = new THREE.CylinderGeometry(1, 1.06, 0.07, 14);
    stones.forEach(([sx, sz, rx, rz], idx) => {
      const m = new THREE.Mesh(stoneGeo, mats.stone);
      m.position.set(sx, 0.035, sz);
      m.scale.set(rx, 1, rz);
      m.rotation.y = idx * 0.7;
      m.receiveShadow = true;
      m.castShadow = true;
      dioramaGroup.add(m);
    });

    // Center Courtyard Round Paper-Woven Plaza Mat (future Cat Nap home!)
    const plazaMat = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.6, 0.045, 32), mats.stone);
    plazaMat.position.set(-1.3, 0.025, 1.9);
    plazaMat.receiveShadow = true;
    dioramaGroup.add(plazaMat);
  }

  // =========================================================================
  // 3. Folded-Paper 3D Architectural Pieces
  // =========================================================================

  /** Sunlit Folded-Paper Studio Cottage (Back-Left Plaza) */
  function createStudioCottage() {
    const g = new THREE.Group();

    // Stone foundation plinth
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.24, 2.6), mats.cottonEdge);
    plinth.position.y = 0.12;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    g.add(plinth);

    // Cream cotton-paper walls
    const walls = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.75, 2.2), mats.wallCream);
    walls.position.y = 1.11;
    walls.castShadow = true;
    walls.receiveShadow = true;
    g.add(walls);

    // Folded origami pitched roof (triangular prism via ExtrudeGeometry)
    const roofShape = new THREE.Shape();
    roofShape.moveTo(-1.82, 0);
    roofShape.lineTo(0, 1.25);
    roofShape.lineTo(1.82, 0);
    roofShape.closePath();
    const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
      depth: 2.65,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 2,
    });
    roofGeo.translate(0, 0, -1.325);
    const roof = new THREE.Mesh(roofGeo, mats.roofRose);
    roof.position.y = 1.96;
    roof.castShadow = true;
    roof.receiveShadow = true;
    g.add(roof);

    // White cardstock gable trim strip
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 2.78), mats.roofTrim);
    ridge.position.y = 3.22;
    ridge.castShadow = true;
    g.add(ridge);

    // Cute folded chimney
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.85, 0.42), mats.wallCream);
    chimney.position.set(0.85, 2.85, -0.45);
    chimney.castShadow = true;
    g.add(chimney);
    const chimneyCap = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.1, 0.54), mats.roofRose);
    chimneyCap.position.set(0.85, 3.3, -0.45);
    g.add(chimneyCap);

    // Birch wooden door
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.16, 0.08), mats.roofTrim);
    doorFrame.position.set(-0.72, 0.82, 1.11);
    g.add(doorFrame);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.06, 0.09), mats.woodBirch);
    door.position.set(-0.72, 0.79, 1.12);
    g.add(door);

    // Glowing warm windows (front + side)
    const addWindow = (wx, wy, wz, ry = 0, w = 0.68, h = 0.64) => {
      const wg = new THREE.Group();
      wg.position.set(wx, wy, wz);
      wg.rotation.y = ry;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, h + 0.14, 0.08), mats.roofTrim);
      wg.add(frame);
      const pane = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.095), mats.windowGlow);
      wg.add(pane);
      // Tiny window cross muntins
      const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.05, h, 0.11), mats.roofTrim);
      const hBar = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, 0.11), mats.roofTrim);
      wg.add(vBar, hBar);
      // Little flower sill box
      const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.12, 0.18), mats.woodWarm);
      sill.position.set(0, -h / 2 - 0.06, 0.06);
      wg.add(sill);
      g.add(wg);
    };

    addWindow(0.68, 1.16, 1.11, 0, 0.82, 0.68);
    addWindow(1.51, 1.16, 0.0, Math.PI / 2, 0.72, 0.64);
    addWindow(-1.51, 1.16, 0.0, -Math.PI / 2, 0.72, 0.64);

    // Warm cottage window light (comes alive at sunset & night!)
    const cottageLight = new THREE.PointLight(0xffcb78, 0, 7.5, 1.8);
    cottageLight.position.set(0.6, 1.25, 1.85);
    g.add(cottageLight);
    warmPointLights.push(cottageLight);

    return g;
  }

  /** Folded-Paper Origami Wooden Arch Bridge over the Stream */
  function createArchBridge() {
    const g = new THREE.Group();
    const plankCount = 9;
    const span = 2.65;
    const width = 1.28;

    for (let i = 0; i < plankCount; i++) {
      const t = i / (plankCount - 1) - 0.5; // -0.5..0.5
      const x = t * span;
      const archY = Math.cos(t * Math.PI) * 0.42 + 0.06;
      const slope = -Math.sin(t * Math.PI) * 0.42;

      const plank = new THREE.Mesh(
        new THREE.BoxGeometry(span / plankCount + 0.04, 0.08, width),
        i % 2 === 0 ? mats.woodBirch : mats.woodWarm
      );
      plank.position.set(x, archY, 0);
      plank.rotation.z = slope;
      plank.castShadow = true;
      plank.receiveShadow = true;
      g.add(plank);

      // Railing posts at edges & center
      if (i === 0 || i === 4 || i === 8) {
        [-width / 2 + 0.07, width / 2 - 0.07].forEach((rz) => {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.62, 0.09), mats.roofTrim);
          post.position.set(x, archY + 0.3, rz);
          post.castShadow = true;
          g.add(post);
        });
      }
    }

    // Curved paper side handrails
    [-width / 2 + 0.07, width / 2 - 0.07].forEach((rz) => {
      const railCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-span / 2, 0.64, rz),
        new THREE.Vector3(0, 1.06, rz),
        new THREE.Vector3(span / 2, 0.64, rz),
      ]);
      const railGeo = new THREE.TubeGeometry(railCurve, 18, 0.045, 6, false);
      const rail = new THREE.Mesh(railGeo, mats.woodWarm);
      rail.castShadow = true;
      g.add(rail);
    });

    return g;
  }

  /** Layered 3D Paper Rose Rosette helper */
  function createPaperRoseCluster(scale = 1, palette = [mats.rosePink, mats.roseCream, mats.roseCoral]) {
    const cluster = new THREE.Group();
    const rosetteGeo = new THREE.DodecahedronGeometry(0.14 * scale, 0);
    const leafGeo = new THREE.ConeGeometry(0.11 * scale, 0.24 * scale, 4);

    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.random() * 0.4;
      const r = (0.08 + Math.random() * 0.14) * scale;
      const rose = new THREE.Mesh(rosetteGeo, palette[i % palette.length]);
      rose.position.set(Math.cos(a) * r, (Math.random() - 0.3) * 0.12 * scale, Math.sin(a) * r);
      rose.scale.set(1, 0.72, 1);
      rose.rotation.set(Math.random(), Math.random(), Math.random());
      rose.castShadow = true;
      cluster.add(rose);

      const leaf = new THREE.Mesh(leafGeo, i % 2 === 0 ? mats.sageDark : mats.sageMid);
      leaf.position.set(Math.cos(a + 0.5) * (r + 0.08 * scale), -0.04 * scale, Math.sin(a + 0.5) * (r + 0.08 * scale));
      leaf.rotation.set(Math.PI / 2.2, a, 0);
      cluster.add(leaf);
    }
    return cluster;
  }

  /** Botanical Rose Trellis Arch (Right-Back Garden Terrace) */
  function createRoseArch() {
    const g = new THREE.Group();

    // Two slender sage-paper pillars
    [-0.95, 0.95].forEach((px) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.13, 1.85, 0.13), mats.roofTrim);
      pillar.position.set(px, 0.92, 0);
      pillar.castShadow = true;
      g.add(pillar);
    });

    // Curved paper arch top
    const archPts = [];
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI - (i / 14) * Math.PI;
      archPts.push(new THREE.Vector3(Math.cos(a) * 0.95, 1.82 + Math.sin(a) * 0.92, 0));
    }
    const archCurve = new THREE.CatmullRomCurve3(archPts);
    const archMesh = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 22, 0.07, 6, false), mats.roofTrim);
    archMesh.castShadow = true;
    g.add(archMesh);

    // Climbing paper roses & foliage wrapping the arch!
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      const p = archCurve.getPoint(t);
      const cl = createPaperRoseCluster(0.95);
      cl.position.set(p.x + (Math.random() - 0.5) * 0.12, p.y, (Math.random() - 0.5) * 0.18);
      g.add(cl);
    }
    [-0.95, 0.95].forEach((px) => {
      for (let h = 0.45; h <= 1.55; h += 0.52) {
        const cl = createPaperRoseCluster(0.85);
        cl.position.set(px, h, 0.08);
        g.add(cl);
      }
    });

    return g;
  }

  /** Stylized Multi-Tier Folded-Paper Spring Tree */
  function createPaperTree(variant = 'sage', heightScale = 1) {
    const g = new THREE.Group();

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 0.65 * heightScale, 6), mats.woodWarm);
    trunk.position.y = 0.32 * heightScale;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    g.add(trunk);

    if (variant === 'blossom') {
      // Soft rounded layered origami cherry/rose blossom canopy
      const puffs = [
        [0, 1.25, 0, 0.68],
        [-0.36, 1.05, 0.22, 0.46],
        [0.38, 1.1, -0.18, 0.48],
        [0.12, 1.52, 0.12, 0.42],
      ];
      puffs.forEach(([px, py, pz, r], idx) => {
        const puff = new THREE.Mesh(
          new THREE.IcosahedronGeometry(r * heightScale, 1),
          idx % 2 === 0 ? mats.blossomPink : mats.roseCream
        );
        puff.position.set(px * heightScale, py * heightScale, pz * heightScale);
        puff.scale.y = 0.85;
        puff.castShadow = true;
        puff.receiveShadow = true;
        g.add(puff);
      });
    } else {
      // Crisp 3-tier folded origami pine / olive tree
      const foliageMat = variant === 'dark' ? mats.sageDark : variant === 'light' ? mats.sageLight : mats.sageMid;
      const tiers = [
        { y: 0.9, r: 0.72, h: 0.92 },
        { y: 1.48, r: 0.56, h: 0.84 },
        { y: 1.98, r: 0.38, h: 0.72 },
      ];
      tiers.forEach((tier, i) => {
        const cone = new THREE.Mesh(
          new THREE.ConeGeometry(tier.r * heightScale, tier.h * heightScale, 6),
          foliageMat
        );
        cone.position.y = tier.y * heightScale;
        cone.rotation.y = i * 0.52;
        cone.castShadow = true;
        cone.receiveShadow = true;
        g.add(cone);
      });
    }

    return g;
  }

  /** Layered Paper Rose Bush */
  function createRoseBush(scale = 1) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45 * scale, 1), mats.sageMid);
    base.position.y = 0.24 * scale;
    base.scale.set(1.15, 0.68, 1.05);
    base.castShadow = true;
    base.receiveShadow = true;
    g.add(base);

    const side = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32 * scale, 1), mats.sageLight);
    side.position.set(0.3 * scale, 0.18 * scale, 0.14 * scale);
    side.scale.set(1.05, 0.7, 1);
    side.castShadow = true;
    g.add(side);

    const cl = createPaperRoseCluster(0.85 * scale);
    cl.position.set(0.05 * scale, 0.44 * scale, 0.08 * scale);
    g.add(cl);

    return g;
  }

  /** Folded-Paper Garden Bench */
  function createGardenBench() {
    const g = new THREE.Group();
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.09, 0.48), mats.woodBirch);
    seat.position.y = 0.38;
    seat.castShadow = true;
    seat.receiveShadow = true;
    g.add(seat);

    const back = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.42, 0.08), mats.woodBirch);
    back.position.set(0, 0.66, -0.2);
    back.rotation.x = -0.14;
    back.castShadow = true;
    g.add(back);

    [-0.5, 0.5].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.38, 0.44), mats.woodWarm);
      leg.position.set(lx, 0.19, 0);
      leg.castShadow = true;
      g.add(leg);
    });
    return g;
  }

  /** Miniature Garden Post Lantern (glows warmly at sunset/night!) */
  function createGardenLantern() {
    const g = new THREE.Group();
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 1.15, 6), mats.lanternMetal);
    post.position.y = 0.57;
    post.castShadow = true;
    g.add(post);

    const bulb = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), mats.lanternBulb);
    bulb.position.y = 1.24;
    g.add(bulb);

    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.16, 6), mats.lanternMetal);
    cap.position.y = 1.4;
    cap.castShadow = true;
    g.add(cap);

    const pt = new THREE.PointLight(0xffcf7a, 0, 5.5, 1.9);
    pt.position.y = 1.24;
    g.add(pt);
    warmPointLights.push(pt);
    return g;
  }

  // =========================================================================
  // 4. Assemble the Spring Rose Garden Courtyard
  // =========================================================================
  buildCardstockIsland();
  buildStreamAndPaths();

  // Key Landmarks
  registerPopUp(createStudioCottage(), -4.5, 0.25, -2.5, { delay: 0.16, rotY: 0.22 });
  registerPopUp(createArchBridge(), 1.9, 0.0, 0.2, { delay: 0.28, rotY: -0.16 });
  registerPopUp(createRoseArch(), 5.8, 0.24, -1.8, { delay: 0.38, rotY: -0.35 });
  registerPopUp(createGardenBench(), 5.7, 0.0, 2.55, { delay: 0.46, rotY: -0.58 });

  // 4 Garden Lanterns lighting the stepping-stone trail & bridge
  registerPopUp(createGardenLantern(), -2.3, 0.0, -0.45, { delay: 0.42 });
  registerPopUp(createGardenLantern(), 0.5, 0.0, -0.95, { delay: 0.5 });
  registerPopUp(createGardenLantern(), 3.6, 0.0, 1.35, { delay: 0.56 });
  registerPopUp(createGardenLantern(), -3.3, 0.0, 3.65, { delay: 0.62 });

  // Perimeter & Courtyard Folded-Paper Trees (balanced framing without blocking front view!)
  const treeSpecs = [
    [-7.3, 0.48, -4.6, 'dark', 1.22],
    [-5.8, 0.48, -4.9, 'blossom', 1.08],
    [-2.1, 0.26, -4.7, 'sage', 1.12],
    [-0.4, 0.0, -5.0, 'light', 0.92],
    [4.4, 0.24, -4.6, 'blossom', 1.16],
    [6.6, 0.24, -4.4, 'dark', 1.25],
    [7.5, 0.24, -2.6, 'sage', 1.05],
    [7.4, 0.0, 0.9, 'blossom', 0.96],
    [7.1, 0.0, 4.1, 'sage', 1.02],
    [-7.4, 0.26, -1.5, 'sage', 1.08],
    [-7.2, 0.16, 3.1, 'blossom', 1.0],
    [-6.1, 0.16, 4.6, 'dark', 0.95],
  ];
  treeSpecs.forEach(([tx, ty, tz, variant, sc]) => {
    registerPopUp(createPaperTree(variant, sc), tx, ty, tz, { rotY: Math.random() * Math.PI * 2 });
  });

  // Layered Paper Rose Bushes nestled along cottage, stream, arch & courtyard corners
  const bushSpecs = [
    [-6.3, 0.26, -2.4, 1.05],
    [-2.4, 0.26, -2.6, 0.95],
    [-5.7, 0.0, 0.4, 0.9],
    [0.3, 0.0, -3.1, 0.85],
    [0.4, 0.0, 2.7, 0.9],
    [3.8, 0.24, -2.6, 1.05],
    [6.9, 0.24, -0.7, 1.0],
    [4.4, 0.0, 3.8, 0.95],
    [-4.3, 0.16, 4.4, 0.9],
    [0.6, 0.0, 5.1, 0.85],
  ];
  bushSpecs.forEach(([bx, by, bz, sc]) => {
    registerPopUp(createRoseBush(sc), bx, by, bz, { rotY: Math.random() * Math.PI * 2 });
  });

  // =========================================================================
  // 5. 3D Floating Spring Rose Petals & Night Fireflies
  // =========================================================================
  const petalGeo = new THREE.PlaneGeometry(0.18, 0.11);
  const petalMats = [
    new THREE.MeshBasicMaterial({ color: 0xeba1aa, side: THREE.DoubleSide, transparent: true, opacity: 0.88 }),
    new THREE.MeshBasicMaterial({ color: 0xf7dfcf, side: THREE.DoubleSide, transparent: true, opacity: 0.88 }),
  ];
  const petals3D = [];
  for (let i = 0; i < 42; i++) {
    const m = new THREE.Mesh(petalGeo, petalMats[i % 2]);
    m.position.set(
      (Math.random() - 0.5) * 18,
      1.2 + Math.random() * 5.2,
      (Math.random() - 0.5) * 13
    );
    m.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    scene.add(m);
    petals3D.push({
      mesh: m,
      vx: -0.35 - Math.random() * 0.35,
      vy: -0.25 - Math.random() * 0.22,
      vz: (Math.random() - 0.5) * 0.2,
      phase: Math.random() * Math.PI * 2,
    });
  }

  const fireflyGeo = new THREE.SphereGeometry(0.065, 8, 8);
  const fireflyMat = new THREE.MeshBasicMaterial({ color: 0xffe49c, transparent: true, opacity: 0 });
  const fireflies3D = [];
  for (let i = 0; i < 24; i++) {
    const m = new THREE.Mesh(fireflyGeo, fireflyMat.clone());
    const bx = (Math.random() - 0.5) * 14;
    const by = 0.65 + Math.random() * 2.2;
    const bz = (Math.random() - 0.5) * 10;
    m.position.set(bx, by, bz);
    scene.add(m);
    fireflies3D.push({ mesh: m, bx, by, bz, phase: Math.random() * Math.PI * 2, speed: 0.9 + Math.random() * 1.1 });
  }

  // =========================================================================
  // 6. Lighting Transition State & Pop-Up Replay
  // =========================================================================
  let currentMode = 'day';
  let popClock = 0;
  let playPopSound = false;

  function setTimeOfDay(mode) {
    if (!LIGHTING_PRESETS[mode]) return;
    currentMode = mode;
  }

  function replayPopUp(withSound = true) {
    popClock = 0;
    playPopSound = withSound;
    if (withSound) soundFx?.playPaperFlip();
    popUpItems.forEach((item) => {
      item.angle = -Math.PI * 0.52;
      item.velocity = 0;
      item.popped = false;
      item.hinge.rotation.x = item.angle;
      item.hinge.scale.setScalar(0.001);
    });
  }

  // =========================================================================
  // 7. Pointer Orbit / Zoom / Gentle Parallax Controls
  // =========================================================================
  const dom = renderer.domElement;

  const onPointerDown = (e) => {
    camState.dragging = true;
    camState.lastX = e.clientX;
    camState.lastY = e.clientY;
    dom.style.cursor = 'grabbing';
  };

  const onPointerMove = (e) => {
    const rect = dom.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    camState.parallaxX = nx * 0.08;
    camState.parallaxY = ny * 0.04;

    if (!camState.dragging) return;
    const dx = e.clientX - camState.lastX;
    const dy = e.clientY - camState.lastY;
    camState.lastX = e.clientX;
    camState.lastY = e.clientY;

    camState.targetAzimuth -= dx * 0.0055;
    camState.targetPolar = Math.max(0.56, Math.min(1.18, camState.targetPolar - dy * 0.0042));
  };

  const onPointerUp = () => {
    camState.dragging = false;
    dom.style.cursor = 'grab';
  };

  const onWheel = (e) => {
    e.preventDefault();
    camState.targetDistance = Math.max(14.5, Math.min(29, camState.targetDistance + e.deltaY * 0.012));
  };

  dom.style.cursor = 'grab';
  dom.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  dom.addEventListener('wheel', onWheel, { passive: false });

  function resetCamera() {
    camState.targetAzimuth = -0.26;
    camState.targetPolar = 0.94;
    camState.targetDistance = 23.5;
  }

  // Resize handler
  function handleResize() {
    const w = containerEl.clientWidth || window.innerWidth;
    const h = containerEl.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', handleResize);
  handleResize();

  // =========================================================================
  // 8. Main Animation Loop
  // =========================================================================
  let lastNow = performance.now();
  let rafId = 0;
  let elapsed = 0;
  const targetBg = new THREE.Color();
  const targetSunColor = new THREE.Color();
  const targetHemiSky = new THREE.Color();
  const targetHemiGround = new THREE.Color();
  const targetWinEmissive = new THREE.Color();
  const targetSunPos = new THREE.Vector3();

  function animate(now) {
    const dt = Math.min(0.05, (now - lastNow) / 1000);
    lastNow = now;
    elapsed += dt;
    popClock += dt;

    // 1) Spring Pop-Up Hinge Physics
    for (let i = 0; i < popUpItems.length; i++) {
      const item = popUpItems[i];
      if (popClock < item.delay) continue;
      if (!item.popped) {
        item.popped = true;
        item.hinge.scale.setScalar(1);
        if (playPopSound && i % 4 === 0) {
          soundFx?.playPaperPop(i % 7);
        }
      }
      // Damped harmonic spring toward angle = 0 (upright!)
      const stiffness = 135;
      const damping = 13.5;
      const force = -stiffness * item.angle - damping * item.velocity;
      item.velocity += force * dt;
      item.angle += item.velocity * dt;
      item.hinge.rotation.x = item.angle;
    }

    // 2) Smooth Lighting Preset Lerp
    const p = LIGHTING_PRESETS[currentMode];
    const lerpAmt = Math.min(1, dt * 3.2);
    targetBg.setHex(p.bg);
    scene.background.lerp(targetBg, lerpAmt);
    scene.fog.color.lerp(targetBg, lerpAmt);

    targetSunColor.setHex(p.sunColor);
    sunLight.color.lerp(targetSunColor, lerpAmt);
    sunLight.intensity += (p.sunIntensity - sunLight.intensity) * lerpAmt;
    targetSunPos.set(...p.sunPos);
    sunLight.position.lerp(targetSunPos, lerpAmt);

    targetHemiSky.setHex(p.hemiSky);
    targetHemiGround.setHex(p.hemiGround);
    hemiLight.color.lerp(targetHemiSky, lerpAmt);
    hemiLight.groundColor.lerp(targetHemiGround, lerpAmt);
    hemiLight.intensity += (p.hemiIntensity - hemiLight.intensity) * lerpAmt;

    targetWinEmissive.setHex(p.windowEmissive);
    mats.windowGlow.emissive.lerp(targetWinEmissive, lerpAmt);
    mats.windowGlow.emissiveIntensity += (p.windowEmissiveIntensity - mats.windowGlow.emissiveIntensity) * lerpAmt;
    mats.lanternBulb.emissiveIntensity += ((p.lampIntensity > 0 ? 1.8 : 0.2) - mats.lanternBulb.emissiveIntensity) * lerpAmt;

    warmPointLights.forEach((lt, idx) => {
      const flicker = p.lampIntensity > 0 ? 1 + Math.sin(elapsed * 4.2 + idx * 1.7) * 0.05 : 1;
      lt.intensity += (p.lampIntensity * flicker - lt.intensity) * lerpAmt;
      lt.visible = lt.intensity > 0.02;
    });

    // 3) Gentle Stream Flow
    streamTex.offset.x -= dt * 0.14;

    // 4) Drifting 3D Spring Rose Petals
    for (let i = 0; i < petals3D.length; i++) {
      const pt = petals3D[i];
      pt.phase += dt * 1.8;
      pt.mesh.position.x += (pt.vx + Math.sin(pt.phase) * 0.18) * dt;
      pt.mesh.position.y += pt.vy * dt;
      pt.mesh.position.z += (pt.vz + Math.cos(pt.phase * 0.8) * 0.12) * dt;
      pt.mesh.rotation.x += dt * 1.3;
      pt.mesh.rotation.y += dt * 0.9;
      if (pt.mesh.position.y < 0.08 || pt.mesh.position.x < -10) {
        pt.mesh.position.set(5 + Math.random() * 6, 4.8 + Math.random() * 2.5, (Math.random() - 0.5) * 12);
      }
    }

    // 5) Night Fireflies
    const ffTarget = currentMode === 'night' ? 1 : currentMode === 'sunset' ? 0.35 : 0;
    for (let i = 0; i < fireflies3D.length; i++) {
      const f = fireflies3D[i];
      f.phase += dt * f.speed;
      f.mesh.position.set(
        f.bx + Math.sin(f.phase * 0.9) * 0.55,
        f.by + Math.cos(f.phase * 1.2) * 0.25,
        f.bz + Math.cos(f.phase * 0.7) * 0.55
      );
      const pulse = 0.4 + 0.6 * Math.abs(Math.sin(f.phase * 1.5));
      f.mesh.material.opacity += (ffTarget * pulse - f.mesh.material.opacity) * Math.min(1, dt * 4);
    }

    // 6) Smooth Damped Diorama Camera
    const camLerp = Math.min(1, dt * 6.5);
    camState.azimuth += (camState.targetAzimuth - camState.azimuth) * camLerp;
    camState.polar += (camState.targetPolar - camState.polar) * camLerp;
    camState.distance += (camState.targetDistance - camState.distance) * camLerp;

    const az = camState.azimuth + (camState.dragging ? 0 : camState.parallaxX);
    const po = Math.max(0.5, Math.min(1.22, camState.polar + (camState.dragging ? 0 : camState.parallaxY)));

    const cx = camState.target.x + camState.distance * Math.sin(po) * Math.sin(az);
    const cy = camState.target.y + camState.distance * Math.cos(po);
    const cz = camState.target.z + camState.distance * Math.sin(po) * Math.cos(az);
    camera.position.set(cx, cy, cz);
    camera.lookAt(camState.target);

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(animate);
  }

  // Trigger initial graceful pop-up wave!
  replayPopUp(false);
  rafId = requestAnimationFrame(animate);

  return {
    setTimeOfDay,
    replayPopUp,
    resetCamera,
    destroy() {
      cancelAnimationFrame(rafId);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
    },
  };
}
