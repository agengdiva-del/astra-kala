import * as THREE from 'three';
import { ProceduralTextureSet } from './textures';

export interface ProtagonistRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  armR: THREE.Group;
  armL: THREE.Group;
  legL: THREE.Group;
  legR: THREE.Group;
  scarfTailL: THREE.Mesh;
  scarfTailR: THREE.Mesh;
  staffGroup: THREE.Group;
  slashArc: THREE.Mesh;
  garudaGroup: THREE.Group;
  kurmaGroup: THREE.Group;
  nagaGroup: THREE.Group;
  bodyArmorMat: THREE.MeshStandardMaterial;
  staffGlowMat: THREE.MeshStandardMaterial;
  afterimageMat: THREE.MeshBasicMaterial;
}

export interface BossRig {
  kind: 'kirin' | 'troll';
  root: THREE.Group;
  bodyPivot: THREE.Group;
  headGroup: THREE.Group;
  jawGroup: THREE.Group;
  tailGroup: THREE.Group;
  legFL: THREE.Group;
  legFR: THREE.Group;
  legBL: THREE.Group;
  legBR: THREE.Group;
  armR: THREE.Group;
  armL: THREE.Group;
  haloGroup: THREE.Group;
  coreMat: THREE.MeshStandardMaterial;
  bladeMat: THREE.MeshStandardMaterial;
  armorMat: THREE.MeshStandardMaterial;
  scaleMat: THREE.MeshStandardMaterial;
  maneMat: THREE.MeshStandardMaterial;
  eyeMat: THREE.MeshStandardMaterial;
  telegraphRing: THREE.Mesh;
}

export interface EnemyRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  headGroup: THREE.Group;
  jawGroup: THREE.Group;
  tailGroup: THREE.Group;
  legFL: THREE.Group;
  legFR: THREE.Group;
  legBL: THREE.Group;
  legBR: THREE.Group;
  armR: THREE.Group;
  eyeMat: THREE.MeshStandardMaterial;
  scaleMat: THREE.MeshStandardMaterial;
  kind: 'wraith' | 'buta';
}

export interface WorldRefs {
  shrineRing: THREE.Mesh;
  shrineFlame: THREE.Mesh;
  lanternLights: THREE.PointLight[];
  collectibles: Array<{
    id: string;
    title: string;
    lore: string;
    group: THREE.Group;
    collected: boolean;
    position: THREE.Vector3;
  }>;
  npcPosition: THREE.Vector3;
  npcGroup: THREE.Group;
  shrinePosition: THREE.Vector3;
  arenaGateColliders: Array<{ x: number; z: number; r: number }>;
  skyDomeMat: THREE.MeshBasicMaterial;
  skyDome: THREE.Mesh;
  floodlightMats: THREE.MeshStandardMaterial[];
}

function addContactShadow(parent: THREE.Group, tex: THREE.CanvasTexture, radiusX: number, radiusZ = radiusX) {
  const geo = new THREE.PlaneGeometry(radiusX * 2, radiusZ * 2);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    opacity: 0.68,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.028;
  parent.add(mesh);
}

function buildMosque(textures: ProceduralTextureSet): THREE.Group {
  const mosque = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x9ca09e, roughness: 0.88, metalness: 0.03 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x6f7372, roughness: 0.84, metalness: 0.05 });
  const darkRecessMat = new THREE.MeshStandardMaterial({ color: 0x1b2024, roughness: 0.9, metalness: 0.08 });
  const eavesMat = new THREE.MeshStandardMaterial({ color: 0x4b5154, roughness: 0.82, metalness: 0.1 });
  const windowGlowMat = new THREE.MeshStandardMaterial({
    color: 0xd9e8d8,
    emissive: 0x4d7c70,
    emissiveIntensity: 0.35,
    roughness: 0.4,
  });

  // Ground floor main hall
  const floor1 = new THREE.Mesh(new THREE.BoxGeometry(24, 3.8, 13.5), darkRecessMat);
  floor1.position.y = 1.9;
  floor1.castShadow = true;
  floor1.receiveShadow = true;
  mosque.add(floor1);

  // Mid awning ledge
  const ledge1 = new THREE.Mesh(new THREE.BoxGeometry(25.4, 0.55, 14.8), eavesMat);
  ledge1.position.y = 3.9;
  ledge1.castShadow = true;
  mosque.add(ledge1);

  // Upper floor hall
  const floor2 = new THREE.Mesh(new THREE.BoxGeometry(23.5, 3.2, 13), wallMat);
  floor2.position.y = 5.65;
  floor2.castShadow = true;
  floor2.receiveShadow = true;
  mosque.add(floor2);

  // Front pillars & recessed colonnade arches
  for (let i = -5; i <= 5; i++) {
    const px = i * 2.15;
    const pillar1 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 3.8, 0.55), wallMat);
    pillar1.position.set(px, 1.9, 6.75);
    pillar1.castShadow = true;
    mosque.add(pillar1);

    const pillar2 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 3.0, 0.45), trimMat);
    pillar2.position.set(px, 5.6, 6.55);
    mosque.add(pillar2);

    if (i < 5) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.5, 0.14), windowGlowMat);
      win.position.set(px + 1.08, 5.55, 6.52);
      mosque.add(win);
    }
  }

  // Entrance sign/porch accent
  const porch = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.5, 3.4), eavesMat);
  porch.position.set(0, 3.65, 8.1);
  porch.castShadow = true;
  mosque.add(porch);

  const porchTrim = new THREE.Mesh(new THREE.BoxGeometry(6.2, 1.1, 0.28), new THREE.MeshStandardMaterial({
    color: 0x165e60,
    roughness: 0.65,
    metalness: 0.12,
  }));
  porchTrim.position.set(0, 4.15, 9.65);
  mosque.add(porchTrim);

  // Flat cantilevered main roof
  const roof = new THREE.Mesh(new THREE.BoxGeometry(25.8, 0.65, 15.2), eavesMat);
  roof.position.y = 7.45;
  roof.castShadow = true;
  mosque.add(roof);

  // Ornate Teal-Green & White Diamond-Patterned Dome (Kubah)
  const domeDrum = new THREE.Mesh(new THREE.CylinderGeometry(4.45, 4.65, 1.25, 28), wallMat);
  domeDrum.position.y = 8.3;
  mosque.add(domeDrum);

  const domePoints = [
    new THREE.Vector2(0.0, 5.6),
    new THREE.Vector2(0.7, 5.15),
    new THREE.Vector2(1.9, 4.45),
    new THREE.Vector2(3.15, 3.45),
    new THREE.Vector2(4.05, 2.2),
    new THREE.Vector2(4.55, 0.85),
    new THREE.Vector2(4.45, 0.0),
  ];
  const domeGeo = new THREE.LatheGeometry(domePoints, 36);
  const domeMat = new THREE.MeshStandardMaterial({
    map: textures.domeAlbedo,
    roughness: 0.36,
    metalness: 0.18,
  });
  const dome = new THREE.Mesh(domeGeo, domeMat);
  dome.position.y = 8.85;
  dome.castShadow = true;
  mosque.add(dome);

  // Crescent finial (Mustaka)
  const spireMat = new THREE.MeshStandardMaterial({ color: 0xc29c52, roughness: 0.3, metalness: 0.82 });
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.16, 1.9, 10), spireMat);
  spire.position.y = 15.2;
  mosque.add(spire);
  const spireBall = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), spireMat);
  spireBall.position.y = 14.55;
  mosque.add(spireBall);

  return mosque;
}

function buildMinaret(): THREE.Group {
  const minaret = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x7b7e80, roughness: 0.88, metalness: 0.04 });
  const lightMat = new THREE.MeshStandardMaterial({ color: 0x9ea2a4, roughness: 0.82, metalness: 0.05 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x26292c, roughness: 0.9, metalness: 0.08 });

  // Lower square pedestal
  const ped = new THREE.Mesh(new THREE.BoxGeometry(3.4, 5.2, 3.4), baseMat);
  ped.position.y = 2.6;
  ped.castShadow = true;
  minaret.add(ped);

  const balcony1 = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.6, 4.3), lightMat);
  balcony1.position.y = 5.4;
  minaret.add(balcony1);

  // Mid octagonal shaft
  const shaft1 = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.6, 7.6, 8), baseMat);
  shaft1.position.y = 9.5;
  shaft1.castShadow = true;
  minaret.add(shaft1);

  const balcony2 = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 1.95, 0.55, 8), lightMat);
  balcony2.position.y = 13.5;
  minaret.add(balcony2);

  // Speaker collar / recessed band
  const band = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 1.2, 8), darkMat);
  band.position.y = 14.35;
  minaret.add(band);

  // Upper shaft
  const shaft2 = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.2, 5.2, 8), lightMat);
  shaft2.position.y = 17.55;
  shaft2.castShadow = true;
  minaret.add(shaft2);

  const balcony3 = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.35, 0.45, 8), baseMat);
  balcony3.position.y = 20.3;
  minaret.add(balcony3);

  // Mini dome + spire
  const cap = new THREE.Mesh(new THREE.SphereGeometry(1.0, 16, 12), baseMat);
  cap.scale.set(1, 1.3, 1);
  cap.position.y = 21.35;
  minaret.add(cap);

  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.14, 3.2, 8), darkMat);
  spire.position.y = 23.6;
  minaret.add(spire);

  return minaret;
}

function buildWaterTower(textures: ProceduralTextureSet): THREE.Group {
  const tower = new THREE.Group();
  const concreteMat = new THREE.MeshStandardMaterial({
    map: textures.waterTowerAlbedo,
    bumpMap: textures.waterTowerBump,
    bumpScale: 0.1,
    roughness: 0.9,
    metalness: 0.04,
  });
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0xa4a6a8,
    roughness: 0.86,
    metalness: 0.03,
  });
  const antennaMat = new THREE.MeshStandardMaterial({
    color: 0x3f434a,
    roughness: 0.6,
    metalness: 0.55,
  });
  const panelMat = new THREE.MeshStandardMaterial({
    color: 0xd0d4da,
    roughness: 0.5,
    metalness: 0.2,
  });

  // Painted concrete base pedestal
  const base = new THREE.Mesh(new THREE.CylinderGeometry(3.25, 3.55, 3.2, 16), baseMat);
  base.position.y = 1.6;
  base.castShadow = true;
  base.receiveShadow = true;
  tower.add(base);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.4, 0.6, 16), concreteMat);
  collar.position.y = 3.4;
  tower.add(collar);

  // Ribbed cylindrical shaft
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.75, 13.5, 24), concreteMat);
  shaft.position.y = 10.45;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  tower.add(shaft);

  // Subtle vertical structural ribs around the shaft (matches reference photo)
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.28, 13.4, 0.28), baseMat);
    rib.position.set(Math.cos(ang) * 2.66, 10.45, Math.sin(ang) * 2.66);
    rib.rotation.y = -ang;
    tower.add(rib);
  }

  // Iconic flared inverted-cone / funnel water tank (LatheGeometry)
  const tankProfile = [
    new THREE.Vector2(2.5, 0.0),
    new THREE.Vector2(2.75, 1.3),
    new THREE.Vector2(3.35, 2.9),
    new THREE.Vector2(4.45, 5.0),
    new THREE.Vector2(5.75, 7.2),
    new THREE.Vector2(6.55, 8.8),
    new THREE.Vector2(6.72, 9.65),
    new THREE.Vector2(6.5, 10.1),
    new THREE.Vector2(0.0, 10.2),
  ];
  const tank = new THREE.Mesh(new THREE.LatheGeometry(tankProfile, 32), concreteMat);
  tank.position.y = 17.0;
  tank.castShadow = true;
  tank.receiveShadow = true;
  tower.add(tank);

  // Cellular Telecom Antenna Array on top of the water tower
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 4.6, 8), antennaMat);
  mast.position.y = 29.4;
  tower.add(mast);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.09, 8, 16), antennaMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 29.8;
  tower.add(ring);

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const ax = Math.cos(a) * 1.15;
    const az = Math.sin(a) * 1.15;
    const strut = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.1, 0.1), antennaMat);
    strut.position.set(ax * 0.5, 29.8, az * 0.5);
    strut.rotation.y = -a;
    tower.add(strut);

    // Dual vertical cellular panels
    [-0.24, 0.24].forEach((off) => {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.26, 2.35, 0.12), panelMat);
      panel.position.set(ax - Math.sin(a) * off, 29.9, az + Math.cos(a) * off);
      panel.rotation.y = -a + Math.PI / 2;
      tower.add(panel);
    });
  }

  return tower;
}

function buildFloodlightMast(): { group: THREE.Group; lensMats: THREE.MeshStandardMaterial[] } {
  const group = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x2c3036, roughness: 0.52, metalness: 0.72 });
  const lensMats: THREE.MeshStandardMaterial[] = [];

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 0.8, 12), new THREE.MeshStandardMaterial({
    color: 0x5c5e60,
    roughness: 0.88,
  }));
  plinth.position.y = 0.4;
  group.add(plinth);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.34, 23.5, 12), steelMat);
  pole.position.y = 12.15;
  pole.castShadow = true;
  group.add(pole);

  // Circular high-mast crown ring (exact match to photo)
  const crown = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.1, 10, 28), steelMat);
  crown.rotation.x = Math.PI / 2;
  crown.position.y = 23.6;
  group.add(crown);

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.08, 0.08), steelMat);
    arm.position.set(Math.cos(a) * 0.82, 23.6, Math.sin(a) * 0.82);
    arm.rotation.y = -a;
    group.add(arm);
  }

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const head = new THREE.Group();
    head.position.set(Math.cos(a) * 1.65, 23.45, Math.sin(a) * 1.65);
    head.rotation.y = -a + Math.PI / 2;

    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.24, 0.48), steelMat);
    housing.rotation.x = 0.42;
    head.add(housing);

    const lensMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      emissive: 0xfff3cf,
      emissiveIntensity: 0.45,
      roughness: 0.2,
    });
    lensMats.push(lensMat);
    const lens = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.36), lensMat);
    lens.position.set(0, -0.1, 0.11);
    lens.rotation.x = Math.PI / 2 + 0.42;
    head.add(lens);

    group.add(head);
  }

  return { group, lensMats };
}

function buildSlattedBench(colorHex: number): THREE.Group {
  const bench = new THREE.Group();
  const paintMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.65, metalness: 0.18 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.62, metalness: 0.55 });

  // Seat slats
  [-0.18, 0, 0.18].forEach((z) => {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 0.14), paintMat);
    slat.position.set(0, 0.48, z);
    slat.castShadow = true;
    slat.receiveShadow = true;
    bench.add(slat);
  });
  // Backrest slats
  [0.72, 0.9, 1.08].forEach((y) => {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 0.06), paintMat);
    slat.position.set(0, y, -0.27);
    slat.rotation.x = -0.15;
    slat.castShadow = true;
    bench.add(slat);
  });
  // Steel leg frames
  [-0.95, 0.95].forEach((x) => {
    const fLeg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.08), frameMat);
    fLeg.position.set(x, 0.24, 0.2);
    bench.add(fLeg);

    const bLeg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.12, 0.08), frameMat);
    bLeg.position.set(x, 0.56, -0.24);
    bLeg.rotation.x = -0.06;
    bench.add(bLeg);

    const cross = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.52), frameMat);
    cross.position.set(x, 0.42, -0.02);
    bench.add(cross);
  });

  return bench;
}

function buildTallUprightTree(height: number, leafMat: THREE.MeshStandardMaterial, trunkMat: THREE.MeshStandardMaterial): THREE.Group {
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, height * 0.45, 8), trunkMat);
  trunk.position.y = height * 0.225;
  trunk.castShadow = true;
  tree.add(trunk);

  // Clustered irregular dark upright foliage (glodokan / Indonesian courtyard trees)
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    const rad = (1.65 - Math.abs(t - 0.45) * 1.45) * (height / 14);
    const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(Math.max(0.7, rad), 1), leafMat);
    puff.scale.set(0.85, 1.35 + (i % 2) * 0.25, 0.85);
    puff.position.set(
      (i % 2 === 0 ? -0.35 : 0.35) * (1 - t * 0.4),
      height * (0.28 + t * 0.62),
      ((i % 3) - 1) * 0.28,
    );
    puff.castShadow = true;
    tree.add(puff);
  }
  return tree;
}

function buildPalmTree(height: number, leafMat: THREE.MeshStandardMaterial, trunkMat: THREE.MeshStandardMaterial): THREE.Group {
  const palm = new THREE.Group();
  const segs = 6;
  const segH = height / segs;
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < segs; i++) {
    const rBot = 0.28 - i * 0.025;
    const rTop = 0.25 - i * 0.025;
    const lean = Math.sin(i * 0.42) * 0.14;
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, segH + 0.1, 8), trunkMat);
    seg.position.set(cx, cy + segH / 2, 0);
    seg.rotation.z = lean;
    palm.add(seg);
    cx -= Math.sin(lean) * segH;
    cy += Math.cos(lean) * segH;
  }
  // Arched palm fronds
  for (let f = 0; f < 7; f++) {
    const ang = (f / 7) * Math.PI * 2;
    const frond = new THREE.Mesh(new THREE.ConeGeometry(0.65, 3.6, 5), leafMat);
    frond.scale.set(0.55, 1, 0.16);
    frond.position.set(cx + Math.cos(ang) * 1.45, cy - 0.15, Math.sin(ang) * 1.45);
    frond.rotation.order = 'YXZ';
    frond.rotation.y = -ang + Math.PI / 2;
    frond.rotation.x = Math.PI * 0.56 + (f % 2) * 0.18;
    palm.add(frond);
  }
  return palm;
}

function buildRadioTower(): THREE.Group {
  const tower = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0x3b4048, roughness: 0.65, metalness: 0.6 });
  const h = 22;
  const spread = 1.45;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, h, 6), mat);
    leg.position.set(Math.cos(a) * spread * 0.6, h / 2, Math.sin(a) * spread * 0.6);
    leg.rotation.z = Math.cos(a) * 0.045;
    leg.rotation.x = -Math.sin(a) * 0.045;
    tower.add(leg);
  }
  for (let y = 3; y < h; y += 3.2) {
    const s = 1.35 * (1 - y / (h * 1.6));
    const ring = new THREE.Mesh(new THREE.BoxGeometry(s, 0.09, s), mat);
    ring.position.y = y;
    tower.add(ring);
  }
  return tower;
}

export function buildSacredWorld(
  scene: THREE.Scene,
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean,
): WorldRefs {
  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.stoneAlbedo,
    bumpMap: textures.stoneBump,
    bumpScale: 0.06,
    roughness: 0.88,
    metalness: 0.05,
  });

  const bronzeMat = new THREE.MeshStandardMaterial({
    map: textures.bronzeAlbedo,
    color: 0xc29349,
    roughness: 0.28,
    metalness: 0.86,
  });

  // 0. Bright Cloudy Blue Sky Dome (NO fog, gentle cloud drift)
  const skyDomeMat = new THREE.MeshBasicMaterial({
    map: textures.skyMap,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(340, 48, 28), skyDomeMat);
  skyDome.rotation.y = Math.PI * 0.55;
  scene.add(skyDome);

  // 1. Wide Flat Surrounding Town Ground Plane (no mountain bowl blocking sky)
  const outerGround = new THREE.Mesh(
    new THREE.CircleGeometry(360, 72),
    new THREE.MeshStandardMaterial({
      color: 0x454c42,
      roughness: 0.96,
      metalness: 0.02,
    }),
  );
  outerGround.rotation.x = -Math.PI / 2;
  outerGround.position.y = -0.14;
  outerGround.receiveShadow = true;
  scene.add(outerGround);

  // 2. Expanded Open Alun-Alun Paving Block Plaza (180m x 180m)
  const pavingMat = new THREE.MeshStandardMaterial({
    map: textures.pavingAlbedo,
    bumpMap: textures.pavingBump,
    bumpScale: 0.08,
    roughness: 0.9,
    metalness: 0.03,
  });
  const plaza = new THREE.Mesh(new THREE.BoxGeometry(180, 0.2, 180), pavingMat);
  plaza.position.y = -0.1;
  plaza.receiveShadow = true;
  scene.add(plaza);

  // Concrete perimeter curb around the expanded paving field
  const curbMat = new THREE.MeshStandardMaterial({ color: 0x8a8782, roughness: 0.88 });
  [
    [0, 0.08, -90, 181.5, 0.22, 1.2],
    [0, 0.08, 90, 181.5, 0.22, 1.2],
    [-90, 0.08, 0, 1.2, 0.22, 181.5],
    [90, 0.08, 0, 1.2, 0.22, 181.5],
  ].forEach(([cx, cy, cz, cw, ch, cd]) => {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(cw, ch, cd), curbMat);
    curb.position.set(cx, cy, cz);
    curb.receiveShadow = true;
    scene.add(curb);
  });

  // Subtle dusty sandy patches across the wider plaza
  const dirtPatchMat = new THREE.MeshStandardMaterial({
    color: 0x8b7c68,
    roughness: 0.96,
    transparent: true,
    opacity: 0.36,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  [
    [14, -22, 11.5, 8.2, 0.3],
    [-22, -28, 9.5, 6.8, -0.5],
    [28, -8, 8.4, 6.2, 0.8],
    [-16, 22, 9.0, 5.4, 0.15],
    [42, 26, 10.5, 7.0, -0.35],
    [-46, 18, 9.8, 6.4, 0.45],
  ].forEach(([dx, dz, rx, rz, rot]) => {
    const patch = new THREE.Mesh(new THREE.CircleGeometry(1, 20), dirtPatchMat);
    patch.rotation.x = -Math.PI / 2;
    patch.rotation.z = rot;
    patch.scale.set(rx, rz, 1);
    patch.position.set(dx, 0.015, dz);
    patch.receiveShadow = true;
    scene.add(patch);
  });

  // Faint painted field circle indicating the expanded Boss Arena boundary (r = 28.5)
  const fieldLineMat = new THREE.MeshBasicMaterial({
    color: 0xf4f1ea,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  });
  const arenaLine = new THREE.Mesh(new THREE.RingGeometry(28.2, 28.75, 96), fieldLineMat);
  arenaLine.rotation.x = -Math.PI / 2;
  arenaLine.position.y = 0.025;
  scene.add(arenaLine);

  const centerLine = new THREE.Mesh(new THREE.RingGeometry(6.4, 6.8, 64), fieldLineMat);
  centerLine.rotation.x = -Math.PI / 2;
  centerLine.position.set(0, 0.025, -5);
  scene.add(centerLine);

  // Subtle cross-court walkway stripes leading toward the plaza landmarks
  const stripeGeo = new THREE.PlaneGeometry(0.45, 48);
  [
    [0, -56, 0],
    [0, 56, 0],
    [-56, 0, Math.PI / 2],
    [56, 0, Math.PI / 2],
  ].forEach(([sx, sz, srot]) => {
    const stripe = new THREE.Mesh(stripeGeo, fieldLineMat);
    stripe.rotation.x = -Math.PI / 2;
    stripe.rotation.z = srot;
    stripe.position.set(sx, 0.022, sz);
    scene.add(stripe);
  });

  const gateColliders: Array<{ x: number; z: number; r: number }> = [];

  // 3. Mosque (Masjid) + Minaret (Menara) on Left-Center Horizon (-Z)
  const mosque = buildMosque(textures);
  mosque.scale.setScalar(1.32);
  mosque.position.set(-28, 0, -84);
  scene.add(mosque);

  const minaret = buildMinaret();
  minaret.scale.setScalar(1.28);
  minaret.position.set(-54, 0, -82);
  scene.add(minaret);

  const radioTower = buildRadioTower();
  radioTower.scale.setScalar(1.25);
  radioTower.position.set(-64, 0, -98);
  scene.add(radioTower);

  // 4. High-Mast Floodlight Poles (Center horizon + East/West flanks)
  const floodlightMast = buildFloodlightMast();
  floodlightMast.group.scale.setScalar(1.18);
  floodlightMast.group.position.set(-2.5, 0, -40);
  scene.add(floodlightMast.group);
  gateColliders.push({ x: -2.5, z: -40, r: 0.7 });

  const mastWest = buildFloodlightMast();
  mastWest.group.scale.setScalar(1.05);
  mastWest.group.position.set(-58, 0, 22);
  scene.add(mastWest.group);
  gateColliders.push({ x: -58, z: 22, r: 0.65 });

  const mastEast = buildFloodlightMast();
  mastEast.group.scale.setScalar(1.05);
  mastEast.group.position.set(58, 0, 22);
  scene.add(mastEast.group);
  gateColliders.push({ x: 58, z: 22, r: 0.65 });

  const allFloodlightMats = [
    ...floodlightMast.lensMats,
    ...mastWest.lensMats,
    ...mastEast.lensMats,
  ];

  const lanternLights: THREE.PointLight[] = [];
  if (!isSoftwareGl) {
    const mastLight = new THREE.PointLight(0xeef6ff, 12, 75, 1.2);
    mastLight.position.set(-2.5, 25, -39);
    scene.add(mastLight);
    lanternLights.push(mastLight);
  }

  // 5. Iconic Flared Concrete Water Tower (Menara Air) on Right Horizon
  const waterTower = buildWaterTower(textures);
  waterTower.scale.setScalar(1.3);
  waterTower.position.set(50, 0, -68);
  scene.add(waterTower);
  gateColliders.push({ x: 50, z: -68, r: 4.5 });

  // 6. Slatted Blue & Dark-Brown Park Benches on East & West Plaza Edges
  const benchPlacements: Array<{ x: number; z: number; rotY: number; color: number }> = [
    { x: 24.0, z: -22.5, rotY: -Math.PI * 0.42, color: 0x1e6091 },
    { x: 27.0, z: -23.0, rotY: -Math.PI * 0.42, color: 0x1e6091 },
    { x: 30.0, z: -23.5, rotY: -Math.PI * 0.42, color: 0x1e6091 },
    { x: 33.0, z: -24.0, rotY: -Math.PI * 0.42, color: 0x4a3b2c },
    { x: 36.0, z: -24.5, rotY: -Math.PI * 0.42, color: 0x4a3b2c },
    // West flank seating row
    { x: -32.0, z: -23.0, rotY: Math.PI * 0.42, color: 0x1e6091 },
    { x: -35.0, z: -23.5, rotY: Math.PI * 0.42, color: 0x1e6091 },
    { x: -38.0, z: -24.0, rotY: Math.PI * 0.42, color: 0x4a3b2c },
  ];
  benchPlacements.forEach((bp) => {
    const bench = buildSlattedBench(bp.color);
    bench.position.set(bp.x, 0, bp.z);
    bench.rotation.y = bp.rotY;
    scene.add(bench);
    gateColliders.push({ x: bp.x, z: bp.z, r: 1.05 });
  });

  // 7. Trees framing the wider plaza skyline
  const darkLeafMat = new THREE.MeshStandardMaterial({ color: 0x213b25, roughness: 0.9, metalness: 0 });
  const palmLeafMat = new THREE.MeshStandardMaterial({ color: 0x2d4e2f, roughness: 0.86, metalness: 0 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a3a2c, roughness: 0.95, metalness: 0 });

  // Signature tall upright trees flanking the mosque dome
  const treeL = buildTallUprightTree(19.5, darkLeafMat, trunkMat);
  treeL.position.set(-39, 0, -72);
  scene.add(treeL);

  const treeR = buildTallUprightTree(17.5, darkLeafMat, trunkMat);
  treeR.position.set(-16, 0, -72.5);
  scene.add(treeR);

  // Palm trees across the whole 360° town perimeter
  [
    [-4, -76, 11.5],
    [5, -78, 10.6],
    [14, -75, 11.8],
    [24, -79, 10.2],
    [34, -74, 11.0],
    [66, -58, 11.4],
    [-68, -62, 11.8],
    [-82, -18, 11.0],
    [-82, 26, 10.6],
    [-78, 64, 11.2],
    [82, -20, 11.5],
    [82, 24, 11.0],
    [76, 66, 10.8],
    [-26, 82, 11.0],
    [18, 82, 10.5],
    [48, 78, 11.4],
  ].forEach(([px, pz, ph]) => {
    const palm = buildPalmTree(ph, palmLeafMat, trunkMat);
    palm.position.set(px, 0, pz);
    palm.rotation.y = Math.random() * Math.PI * 2;
    scene.add(palm);
  });

  // 8. Low Perimeter Warung / Town Houses (Red Terracotta & Blue Corrugated Roofs)
  const houseWallMat = new THREE.MeshStandardMaterial({ color: 0x9c968d, roughness: 0.88 });
  const roofRedMat = new THREE.MeshStandardMaterial({ color: 0x8b4234, roughness: 0.82 });
  const roofTintMat = new THREE.MeshStandardMaterial({ color: 0x2c6f91, roughness: 0.76 });
  const shopCoords: Array<[number, number, number, number, number, boolean]> = [
    [18, -86, 18, 4.8, 9, false],
    [66, -78, 20, 5.2, 11, true],
    [94, -46, 11, 4.6, 18, true],
    [95, -10, 11, 4.4, 20, false],
    [95, 34, 11, 4.8, 18, true],
    [92, 68, 14, 4.6, 14, false],
    [-94, -42, 11, 4.8, 18, false],
    [-95, 0, 11, 4.4, 20, true],
    [-95, 42, 11, 4.6, 18, false],
    [-52, 95, 22, 4.5, 10, true],
    [-8, 96, 20, 4.6, 10, false],
    [36, 95, 22, 4.8, 10, true],
  ];
  shopCoords.forEach(([sx, sz, sw, sh, sd, useRed]) => {
    const house = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(sw, sh, sd), houseWallMat);
    body.position.y = sh / 2;
    body.receiveShadow = true;
    house.add(body);

    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(Math.max(sw, sd) * 0.66, 2.8, 4),
      useRed ? roofRedMat : roofTintMat,
    );
    roof.position.y = sh + 1.3;
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(sw / Math.max(sw, sd), 1, sd / Math.max(sw, sd));
    house.add(roof);

    house.position.set(sx, 0, sz);
    scene.add(house);
  });

  // 9. Small Parked Quad / Motorbike Silhouettes far in front of Mosque
  const bikeMat = new THREE.MeshStandardMaterial({ color: 0x1d1f24, roughness: 0.65, metalness: 0.45 });
  [
    [-42, -52, 0.3],
    [-33, -55, -0.15],
    [-22, -52, 0.45],
    [40, -48, -0.25],
  ].forEach(([bx, bz, brot]) => {
    const bike = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.52, 1.5), bikeMat);
    body.position.y = 0.55;
    bike.add(body);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.38, 0.14), bikeMat);
    handle.position.set(0, 0.92, 0.45);
    bike.add(handle);
    [
      [-0.45, -0.52],
      [0.45, -0.52],
      [-0.45, 0.52],
      [0.45, 0.52],
    ].forEach(([wx, wz]) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.2, 10), bikeMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.28, wz);
      bike.add(wheel);
    });
    bike.position.set(bx, 0, bz);
    bike.rotation.y = brot;
    scene.add(bike);
    gateColliders.push({ x: bx, z: bz, r: 0.9 });
  });

  // 7. Interactive Kuil Cakra (Sacred Shrine)
  const shrinePos = new THREE.Vector3(-18, 0, 26);
  const shrineGroup = new THREE.Group();
  shrineGroup.position.copy(shrinePos);
  addContactShadow(shrineGroup, textures.contactShadow, 2.6);

  const shrineStep1 = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.7, 0.45, 16), stoneMat);
  shrineStep1.position.y = 0.225;
  shrineStep1.receiveShadow = true;
  shrineGroup.add(shrineStep1);

  const shrinePillar = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.0, 1.5, 16), stoneMat);
  shrinePillar.position.y = 1.2;
  shrinePillar.castShadow = true;
  shrineGroup.add(shrinePillar);

  const shrineRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.09, 16, 42), bronzeMat);
  shrineRing.position.y = 2.65;
  shrineGroup.add(shrineRing);

  const shrineFlame = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.36, 1),
    new THREE.MeshStandardMaterial({
      color: 0xffd166,
      emissive: 0xff9f1c,
      emissiveIntensity: 3.0,
      roughness: 0.15,
      metalness: 0.2,
    }),
  );
  shrineFlame.position.y = 2.65;
  shrineGroup.add(shrineFlame);

  if (!isSoftwareGl) {
    const sLight = new THREE.PointLight(0xffb74d, 8, 14, 1.6);
    sLight.position.y = 2.8;
    shrineGroup.add(sLight);
  }
  scene.add(shrineGroup);
  gateColliders.push({ x: shrinePos.x, z: shrinePos.z, r: 1.4 });

  // 8. NPC Pertapa Resi Wening
  const npcPos = new THREE.Vector3(-14.2, 0, 28.5);
  const npcGroup = new THREE.Group();
  npcGroup.position.copy(npcPos);
  npcGroup.rotation.y = Math.atan2(0 - npcPos.x, 0 - npcPos.z);
  addContactShadow(npcGroup, textures.contactShadow, 0.95);

  const robeMat = new THREE.MeshStandardMaterial({ color: 0x3b444b, roughness: 0.9, metalness: 0.02 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xc29b7a, roughness: 0.72, metalness: 0 });
  const hatMat = new THREE.MeshStandardMaterial({ color: 0x7d6542, roughness: 0.85, metalness: 0.05 });

  const npcRobe = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.62, 1.4, 20), robeMat);
  npcRobe.position.y = 0.7;
  npcRobe.castShadow = true;
  npcGroup.add(npcRobe);

  const npcShawl = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.45, 20), bronzeMat);
  npcShawl.position.y = 1.25;
  npcGroup.add(npcShawl);

  const npcHead = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 20), skinMat);
  npcHead.position.y = 1.66;
  npcGroup.add(npcHead);

  const npcHat = new THREE.Mesh(new THREE.ConeGeometry(0.58, 0.28, 24), hatMat);
  npcHat.position.y = 1.85;
  npcGroup.add(npcHat);

  const npcStaff = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.9, 10), hatMat);
  npcStaff.position.set(0.45, 0.95, 0.15);
  npcStaff.rotation.z = -0.1;
  npcGroup.add(npcStaff);

  scene.add(npcGroup);
  gateColliders.push({ x: npcPos.x, z: npcPos.z, r: 0.75 });

  // 9. Three Hidden Collectibles (Prasasti Purba)
  const collectibleConfigs = [
    {
      id: 'prasasti_1',
      title: 'Prasasti Retaknya Cakra',
      lore: 'Ukiran kuno mengisahkan malam saat Naga Kirin Kala menolak menghancurkan manusia dan membelah jam pasir langit menjadi tujuh segel.',
      pos: new THREE.Vector3(46, 0, -28),
    },
    {
      id: 'prasasti_2',
      title: 'Prasasti Tiga Wujud Sukma',
      lore: 'Para pertapa Mahameru mewariskan teknik penyatuan roh Garuda, Kurma, dan Naga bagi penerus Tongkat Emas.',
      pos: new THREE.Vector3(-48, 0, -26),
    },
    {
      id: 'prasasti_3',
      title: 'Prasasti Wasiat Kera Muda',
      lore: 'Terpahat sebuah ramalan: Pejuang bermahkota bulu keemasan akan bangkit membawa cahaya energi untuk menyembuhkan alam roh.',
      pos: new THREE.Vector3(38, 0, 44),
    },
  ];

  const collectibles = collectibleConfigs.map((cfg) => {
    const g = new THREE.Group();
    g.position.copy(cfg.pos);
    addContactShadow(g, textures.contactShadow, 1.1);

    const ped = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.65, 0.9), stoneMat);
    ped.position.y = 0.325;
    ped.castShadow = true;
    g.add(ped);

    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.95, 0.14),
      new THREE.MeshStandardMaterial({
        color: 0x3b3528,
        emissive: 0xd4a853,
        emissiveIntensity: 0.95,
        roughness: 0.35,
        metalness: 0.6,
      }),
    );
    slab.position.y = 1.25;
    g.add(slab);

    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.55, 0.03, 12, 32),
      new THREE.MeshBasicMaterial({ color: 0xffd166 }),
    );
    halo.position.y = 1.25;
    g.add(halo);

    scene.add(g);
    return {
      id: cfg.id,
      title: cfg.title,
      lore: cfg.lore,
      group: g,
      collected: false,
      position: cfg.pos.clone(),
    };
  });

  return {
    shrineRing,
    shrineFlame,
    lanternLights,
    collectibles,
    npcPosition: npcPos,
    npcGroup,
    shrinePosition: shrinePos,
    arenaGateColliders: gateColliders,
    skyDomeMat,
    skyDome,
    floodlightMats: allFloodlightMats,
  };
}

/**
 * High-Poly 3D Reconstruction of the Young Monkey Warrior
 * Matching reference attachment: /public/assets/aistudio/Untitled_0319d218.png
 */
export function buildProtagonist(textures: ProceduralTextureSet): ProtagonistRig {
  const root = new THREE.Group();
  addContactShadow(root, textures.contactShadow, 1.1);

  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  // Calibrated PBR Material Suite matching reference palette
  const furMat = new THREE.MeshStandardMaterial({
    map: textures.furAlbedo,
    bumpMap: textures.furBump,
    bumpScale: 0.055,
    color: 0x8b6243,
    roughness: 0.82,
    metalness: 0.02,
  });

  const darkFurMat = new THREE.MeshStandardMaterial({
    map: textures.furAlbedo,
    bumpMap: textures.furBump,
    bumpScale: 0.045,
    color: 0x452d20,
    roughness: 0.86,
    metalness: 0.02,
  });

  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xe6bfa0,
    roughness: 0.62,
    metalness: 0.0,
  });

  const innerEarMat = new THREE.MeshStandardMaterial({
    color: 0xc98a73,
    roughness: 0.68,
    metalness: 0.0,
  });

  const tunicMat = new THREE.MeshStandardMaterial({
    color: 0x36393d,
    roughness: 0.85,
    metalness: 0.08,
  });

  const pantsMat = new THREE.MeshStandardMaterial({
    color: 0x331c19,
    roughness: 0.88,
    metalness: 0.04,
  });

  const crimsonMat = new THREE.MeshStandardMaterial({
    color: 0xa62620,
    roughness: 0.72,
    metalness: 0.06,
  });

  const bodyArmorMat = new THREE.MeshPhysicalMaterial({
    map: textures.bronzeAlbedo,
    color: 0xf4c451,
    roughness: 0.22,
    metalness: 0.92,
    clearcoat: 0.6,
    clearcoatRoughness: 0.2,
  });

  const lamellarSkirtMat = new THREE.MeshStandardMaterial({
    map: textures.goldScaleAlbedo,
    bumpMap: textures.goldScaleBump,
    bumpScale: 0.06,
    roughness: 0.34,
    metalness: 0.74,
    side: THREE.DoubleSide,
  });

  const footMat = new THREE.MeshStandardMaterial({
    color: 0x26201f,
    roughness: 0.78,
    metalness: 0.05,
  });

  // High-poly sculpted Legs (baggy martial trousers + red ankle wraps + barefoot toes)
  const buildLeg = (side: -1 | 1): THREE.Group => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.2, 0.72, 0);

    // Sculpted baggy martial pant profile via LatheGeometry (high-poly 28 seg)
    const pantPts = [
      new THREE.Vector2(0.085, -0.52),
      new THREE.Vector2(0.115, -0.44),
      new THREE.Vector2(0.19, -0.26),
      new THREE.Vector2(0.195, -0.1),
      new THREE.Vector2(0.155, 0.02),
    ];
    const pantGeo = new THREE.LatheGeometry(pantPts, 28);
    const pantMesh = new THREE.Mesh(pantGeo, pantsMat);
    pantMesh.castShadow = true;
    pantMesh.receiveShadow = true;
    leg.add(pantMesh);

    // Crimson ankle wrap
    const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.14, 24), crimsonMat);
    wrap.position.y = -0.52;
    leg.add(wrap);
    const wrapRing = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.014, 12, 24), crimsonMat);
    wrapRing.rotation.x = Math.PI / 2;
    wrapRing.position.y = -0.47;
    leg.add(wrapRing);

    // Barefoot simian foot with rounded heel & 3 articulated toes
    const footBase = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 16), footMat);
    footBase.scale.set(0.92, 0.56, 1.38);
    footBase.position.set(0, -0.66, 0.07);
    footBase.castShadow = true;
    leg.add(footBase);

    [-0.06, 0, 0.06].forEach((tx, ti) => {
      const toe = new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 12), footMat);
      toe.scale.set(0.9, 0.72, 1.35);
      toe.position.set(tx, -0.69, 0.21 + (ti === 1 ? 0.025 : 0));
      leg.add(toe);
    });

    return leg;
  };

  const legL = buildLeg(-1);
  const legR = buildLeg(1);
  bodyPivot.add(legL, legR);

  // Sculpted Torso (athletic young warrior proportions matching Untitled_0319d218.png)
  const torsoPts = [
    new THREE.Vector2(0.19, 0.72),
    new THREE.Vector2(0.24, 0.86),
    new THREE.Vector2(0.295, 1.08),
    new THREE.Vector2(0.32, 1.24),
    new THREE.Vector2(0.21, 1.36),
  ];
  const torsoGeo = new THREE.LatheGeometry(torsoPts, 36);
  const torso = new THREE.Mesh(torsoGeo, tunicMat);
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyPivot.add(torso);

  // Cross-collar dark lapel trim + golden braided chest cord & tassel
  const lapelGeo = new THREE.TorusGeometry(0.22, 0.036, 14, 30, Math.PI * 1.15);
  const lapel = new THREE.Mesh(lapelGeo, new THREE.MeshStandardMaterial({ color: 0x1b1c1f, roughness: 0.82 }));
  lapel.position.set(0, 1.2, 0.14);
  lapel.rotation.x = Math.PI * 0.36;
  lapel.rotation.z = Math.PI * 0.92;
  bodyPivot.add(lapel);

  const cordCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.08, 1.25, 0.27),
    new THREE.Vector3(-0.11, 1.08, 0.31),
    new THREE.Vector3(-0.06, 0.98, 0.305),
  ]);
  const cord = new THREE.Mesh(new THREE.TubeGeometry(cordCurve, 20, 0.015, 12, false), bodyArmorMat);
  bodyPivot.add(cord);
  const cordBead = new THREE.Mesh(new THREE.SphereGeometry(0.032, 16, 14), bodyArmorMat);
  cordBead.position.set(-0.095, 1.09, 0.315);
  bodyPivot.add(cordBead);

  // Red Knotted Waist Sash + Bow Loops + Front Tabard + Lamellar Gold Skirt Tassets
  const waistBand = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.052, 18, 40), crimsonMat);
  waistBand.rotation.x = Math.PI / 2;
  waistBand.position.y = 0.78;
  waistBand.castShadow = true;
  bodyPivot.add(waistBand);

  const waistGoldTrim = new THREE.Mesh(new THREE.TorusGeometry(0.265, 0.014, 12, 40), bodyArmorMat);
  waistGoldTrim.rotation.x = Math.PI / 2;
  waistGoldTrim.position.y = 0.825;
  bodyPivot.add(waistGoldTrim);

  // Waist bow knot
  const bowCenter = new THREE.Mesh(new THREE.SphereGeometry(0.055, 18, 14), crimsonMat);
  bowCenter.position.set(0, 0.77, 0.295);
  bodyPivot.add(bowCenter);
  [-1, 1].forEach((side) => {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.02, 12, 20), crimsonMat);
    loop.position.set(side * 0.075, 0.775, 0.29);
    loop.rotation.y = side * 0.4;
    bodyPivot.add(loop);
  });

  // Left & Right Curved Black-and-Gold Lamellar Tassets (Skirt Plates)
  const buildTasset = (side: -1 | 1) => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.18, 0);
    shape.lineTo(0.18, 0);
    shape.lineTo(0.24, -0.38);
    shape.quadraticCurveTo(0.12, -0.43, 0.02, -0.35);
    shape.quadraticCurveTo(-0.1, -0.44, -0.22, -0.36);
    shape.closePath();

    const plateGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.028,
      bevelEnabled: true,
      bevelSize: 0.012,
      bevelThickness: 0.012,
      bevelSegments: 4,
    });
    const plate = new THREE.Mesh(plateGeo, lamellarSkirtMat);
    plate.position.set(side * 0.22, 0.76, 0.08);
    plate.rotation.y = side * 1.15;
    plate.rotation.x = -0.18;
    plate.castShadow = true;
    bodyPivot.add(plate);

    // Sculpted gold border rim around tasset bottom
    const trimCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.22, -0.36, 0.03),
      new THREE.Vector3(-0.1, -0.42, 0.03),
      new THREE.Vector3(0.02, -0.35, 0.03),
      new THREE.Vector3(0.13, -0.42, 0.03),
      new THREE.Vector3(0.24, -0.38, 0.03),
    ]);
    const trimMesh = new THREE.Mesh(new THREE.TubeGeometry(trimCurve, 24, 0.018, 12, false), bodyArmorMat);
    plate.add(trimMesh);
  };
  buildTasset(-1);
  buildTasset(1);

  // Center Front Dark Tabard Flap with Coiled Gold Emblem
  const tabShape = new THREE.Shape();
  tabShape.moveTo(-0.1, 0);
  tabShape.lineTo(0.1, 0);
  tabShape.lineTo(0.13, -0.38);
  tabShape.quadraticCurveTo(0, -0.46, -0.13, -0.38);
  tabShape.closePath();
  const tabGeo = new THREE.ExtrudeGeometry(tabShape, {
    depth: 0.022,
    bevelEnabled: true,
    bevelSize: 0.01,
    bevelThickness: 0.01,
    bevelSegments: 3,
  });
  const tabard = new THREE.Mesh(tabGeo, new THREE.MeshStandardMaterial({ color: 0x1b1a20, roughness: 0.72, metalness: 0.12 }));
  tabard.position.set(0, 0.73, 0.25);
  tabard.rotation.x = -0.14;
  tabard.castShadow = true;
  bodyPivot.add(tabard);

  const emblemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.04, -0.25, 0.036),
    new THREE.Vector3(0.03, -0.21, 0.036),
    new THREE.Vector3(0.04, -0.28, 0.036),
    new THREE.Vector3(-0.03, -0.31, 0.036),
    new THREE.Vector3(-0.01, -0.35, 0.036),
  ]);
  tabard.add(new THREE.Mesh(new THREE.TubeGeometry(emblemCurve, 24, 0.011, 10, false), bodyArmorMat));

  // Back Plate Skirt Flap
  const backTasset = new THREE.Mesh(tabGeo, lamellarSkirtMat);
  backTasset.scale.set(1.6, 0.92, 1);
  backTasset.position.set(0, 0.74, -0.25);
  backTasset.rotation.x = 0.2;
  bodyPivot.add(backTasset);

  // Crimson Knotted Neck Scarf + Two Dynamic Flowing Ribbon Tails
  const scarfCollar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.068, 20, 44), crimsonMat);
  scarfCollar.rotation.x = Math.PI / 2;
  scarfCollar.position.y = 1.33;
  scarfCollar.castShadow = true;
  bodyPivot.add(scarfCollar);

  const scarfKnot = new THREE.Mesh(new THREE.SphereGeometry(0.068, 20, 16), crimsonMat);
  scarfKnot.scale.set(1.15, 0.95, 0.85);
  scarfKnot.position.set(0, 1.29, 0.265);
  bodyPivot.add(scarfKnot);

  const tailGeo = new THREE.ExtrudeGeometry(
    (() => {
      const s = new THREE.Shape();
      s.moveTo(-0.032, 0);
      s.lineTo(0.032, 0);
      s.lineTo(0.055, -0.28);
      s.lineTo(-0.01, -0.24);
      s.lineTo(-0.055, -0.31);
      s.closePath();
      return s;
    })(),
    { depth: 0.014, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.005, bevelSegments: 2 },
  );
  const scarfTailL = new THREE.Mesh(tailGeo, crimsonMat);
  scarfTailL.position.set(-0.035, 1.26, 0.28);
  scarfTailL.rotation.set(-0.22, 0.15, -0.22);
  bodyPivot.add(scarfTailL);

  const scarfTailR = new THREE.Mesh(tailGeo, crimsonMat);
  scarfTailR.position.set(0.035, 1.26, 0.28);
  scarfTailR.rotation.set(-0.25, -0.12, 0.28);
  bodyPivot.add(scarfTailR);

  // Layered Golden Dragon-Scale Shoulder Pauldrons (3 cascading bevel tiers per shoulder!)
  [-1, 1].forEach((side) => {
    const pGroup = new THREE.Group();
    pGroup.position.set(side * 0.31, 1.28, 0);
    for (let tier = 0; tier < 3; tier++) {
      const plate = new THREE.Mesh(
        new THREE.SphereGeometry(0.18 - tier * 0.018, 24, 16, 0, Math.PI * 1.15, 0, Math.PI * 0.52),
        bodyArmorMat,
      );
      plate.position.set(side * (tier * 0.055), -tier * 0.055, 0);
      plate.rotation.z = side * (-0.32 - tier * 0.18);
      plate.rotation.y = side * -Math.PI * 0.55;
      plate.castShadow = true;
      pGroup.add(plate);
    }
    bodyPivot.add(pGroup);
  });

  // High-Poly Expressive Young Monkey Head (matching Untitled_0319d218.png proportions!)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.66, 0.02);
  bodyPivot.add(headGroup);

  // Main furry cranium
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.32, 40, 32), furMat);
  cranium.scale.set(1.04, 1.0, 0.96);
  cranium.castShadow = true;
  headGroup.add(cranium);

  // Heart-shaped peach face mask & rounded protruding muzzle
  const faceMask = new THREE.Mesh(new THREE.SphereGeometry(0.24, 32, 28), skinMat);
  faceMask.scale.set(1.02, 0.78, 0.56);
  faceMask.position.set(0, -0.02, 0.21);
  headGroup.add(faceMask);

  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.155, 32, 24), skinMat);
  muzzle.scale.set(1.18, 0.68, 0.76);
  muzzle.position.set(0, -0.115, 0.27);
  headGroup.add(muzzle);

  // Subtle determined smile line & dark nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.024, 16, 12), new THREE.MeshStandardMaterial({ color: 0x7c4f41, roughness: 0.45 }));
  nose.scale.set(1.4, 0.7, 0.8);
  nose.position.set(0, -0.075, 0.375);
  headGroup.add(nose);

  const smileCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.07, -0.145, 0.345),
    new THREE.Vector3(0, -0.155, 0.365),
    new THREE.Vector3(0.07, -0.135, 0.345),
  ]);
  headGroup.add(new THREE.Mesh(new THREE.TubeGeometry(smileCurve, 16, 0.009, 8, false), new THREE.MeshStandardMaterial({ color: 0x5c362c, roughness: 0.6 })));

  // Expressive Large Eyes (Sclera + Dark Iris + Specular Glint + Fierce Angled Fur Brows)
  const scleraMat = new THREE.MeshStandardMaterial({ color: 0xf8f6f2, roughness: 0.15, metalness: 0.0 });
  const irisMat = new THREE.MeshStandardMaterial({ color: 0x1a0e08, roughness: 0.08, metalness: 0.15 });
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  [-1, 1].forEach((side) => {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(side * 0.115, 0.015, 0.285);
    eyeGroup.rotation.y = side * 0.22;

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.068, 24, 20), scleraMat);
    sclera.scale.set(1.05, 0.82, 0.45);
    eyeGroup.add(sclera);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.044, 20, 18), irisMat);
    iris.scale.set(0.95, 0.95, 0.5);
    iris.position.set(side * -0.006, 0, 0.02);
    eyeGroup.add(iris);

    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.013, 12, 10), glintMat);
    glint.position.set(side * -0.014 + 0.012, 0.016, 0.04);
    eyeGroup.add(glint);

    headGroup.add(eyeGroup);

    // Fierce angled eyebrow fur ridge
    const browCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.04, 0.065, 0.33),
      new THREE.Vector3(side * 0.11, 0.10, 0.32),
      new THREE.Vector3(side * 0.185, 0.075, 0.27),
    ]);
    const brow = new THREE.Mesh(new THREE.TubeGeometry(browCurve, 14, 0.022, 10, false), darkFurMat);
    headGroup.add(brow);

    // Rounded Monkey Ears with Inner Peach Concha
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.11, 24, 20), skinMat);
    ear.scale.set(0.52, 1.0, 0.85);
    ear.position.set(side * 0.315, -0.01, -0.02);
    ear.rotation.z = side * -0.18;
    ear.castShadow = true;
    headGroup.add(ear);

    const innerEar = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 14), innerEarMat);
    innerEar.scale.set(0.45, 0.82, 0.65);
    innerEar.position.set(side * 0.328, -0.01, 0.005);
    headGroup.add(innerEar);
  });

  // High-Poly Dense Spiky Fur Crown, Sideburns, Cheek Fluff & Topknot Tuft!
  const spikeGeo = new THREE.ConeGeometry(0.082, 0.31, 14);
  spikeGeo.translate(0, 0.14, 0);

  // 1) Ring of spiky hair around crown & back sweeping upward
  for (let i = 0; i < 24; i++) {
    const phi = (i / 24) * Math.PI * 2;
    const isFront = Math.sin(phi) > 0.45;
    if (isFront) continue; // leave face open
    const spike = new THREE.Mesh(spikeGeo, i % 3 === 0 ? darkFurMat : furMat);
    spike.position.set(Math.cos(phi) * 0.24, 0.16, Math.sin(phi) * 0.23 - 0.02);
    spike.rotation.z = -Math.cos(phi) * 0.62;
    spike.rotation.x = Math.sin(phi) * 0.52 - 0.25;
    spike.scale.set(0.88 + (i % 3) * 0.16, 0.92 + (i % 4) * 0.18, 0.9);
    spike.castShadow = true;
    headGroup.add(spike);
  }

  // 2) Sweeping side cheek fur tufts framing the peach muzzle
  [-1, 1].forEach((side) => {
    for (let j = 0; j < 4; j++) {
      const tuft = new THREE.Mesh(spikeGeo, furMat);
      tuft.position.set(side * (0.25 - j * 0.025), -0.04 - j * 0.055, 0.11 + j * 0.03);
      tuft.rotation.z = side * (-1.15 - j * 0.12);
      tuft.rotation.x = 0.22;
      tuft.scale.set(0.82, 0.68, 0.72);
      headGroup.add(tuft);
    }
  });

  // 3) Mid-crown spiky layers + High Topknot Flame Tuft
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const s = new THREE.Mesh(spikeGeo, furMat);
    s.position.set(Math.cos(a) * 0.13, 0.27, Math.sin(a) * 0.13 - 0.03);
    s.rotation.z = -Math.cos(a) * 0.42;
    s.rotation.x = Math.sin(a) * 0.35 - 0.2;
    s.scale.set(0.8, 0.98 + (i % 2) * 0.22, 0.8);
    s.castShadow = true;
    headGroup.add(s);
  }
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const tk = new THREE.Mesh(spikeGeo, i % 2 === 0 ? furMat : darkFurMat);
    tk.position.set(Math.cos(a) * 0.045, 0.39, -0.06 + Math.sin(a) * 0.045);
    tk.rotation.z = -Math.cos(a) * 0.22;
    tk.rotation.x = Math.sin(a) * 0.2 - 0.18;
    tk.scale.set(0.68, 1.05, 0.68);
    headGroup.add(tk);
  }

  // Signature Golden Hair Beads/Ornaments tucked into the spiky crown (exact detail from Untitled_0319d218.png!)
  const beadPositions: Array<[number, number, number, number]> = [
    [-0.08, 0.31, 0.18, 0.038],
    [0.04, 0.29, 0.23, 0.042],
    [0.12, 0.25, 0.21, 0.032],
    [0.0, 0.38, 0.12, 0.036],
    [-0.14, 0.27, 0.12, 0.03],
    [0.1, 0.35, 0.08, 0.034],
  ];
  beadPositions.forEach(([bx, by, bz, br]) => {
    const bead = new THREE.Mesh(new THREE.SphereGeometry(br, 18, 16), bodyArmorMat);
    bead.position.set(bx, by, bz);
    bead.castShadow = true;
    headGroup.add(bead);
  });

  // Left & Right Articulated Arms with Gold-Trimmed Lacquer Bracers & Sculpted Hands
  const buildArm = (side: -1 | 1): THREE.Group => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.32, 1.24, 0);

    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.078, 0.32, 20), tunicMat);
    upper.position.y = -0.16;
    upper.castShadow = true;
    arm.add(upper);

    // Lacquer dark forearm bracer with flared gold cuff rim
    const bracer = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.072, 0.28, 22),
      new THREE.MeshStandardMaterial({ color: 0x201917, roughness: 0.48, metalness: 0.28 }),
    );
    bracer.position.y = -0.4;
    bracer.castShadow = true;
    arm.add(bracer);

    const cuffTop = new THREE.Mesh(new THREE.TorusGeometry(0.096, 0.015, 12, 24), bodyArmorMat);
    cuffTop.rotation.x = Math.PI / 2;
    cuffTop.position.y = -0.27;
    arm.add(cuffTop);

    const cuffBot = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.014, 12, 24), bodyArmorMat);
    cuffBot.rotation.x = Math.PI / 2;
    cuffBot.position.y = -0.52;
    arm.add(cuffBot);

    // Peach hand palm & curled thumb/fingers
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.076, 18, 16), skinMat);
    hand.position.set(0, -0.59, 0.015);
    hand.castShadow = true;
    arm.add(hand);

    for (let f = 0; f < 3; f++) {
      const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.055, 6, 10), skinMat);
      finger.position.set((f - 1) * 0.032, -0.65, 0.04);
      finger.rotation.x = 0.55;
      arm.add(finger);
    }

    return arm;
  };

  const armL = buildArm(-1);
  const armR = buildArm(1);
  bodyPivot.add(armL, armR);

  // High-Poly Magic Staff with Intricate Golden Dragon-Crown Finial!
  const staffGroup = new THREE.Group();
  staffGroup.position.set(0, -0.58, 0.14);
  staffGroup.rotation.x = Math.PI * 0.42;

  const shaftMat = new THREE.MeshStandardMaterial({
    color: 0x2a1a14,
    roughness: 0.42,
    metalness: 0.25,
  });
  const staffGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffe599,
    emissive: 0xffa62b,
    emissiveIntensity: 2.0,
    roughness: 0.15,
    metalness: 0.65,
  });

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.042, 2.58, 24), shaftMat);
  shaft.castShadow = true;
  staffGroup.add(shaft);

  // Bottom golden ferrule & pommel
  const botFerrulePts = [
    new THREE.Vector2(0, -1.48),
    new THREE.Vector2(0.06, -1.36),
    new THREE.Vector2(0.052, -1.26),
    new THREE.Vector2(0.072, -1.21),
    new THREE.Vector2(0.048, -1.16),
    new THREE.Vector2(0.044, -1.04),
  ];
  staffGroup.add(new THREE.Mesh(new THREE.LatheGeometry(botFerrulePts, 28), bodyArmorMat));

  // Top Ornate Sculpted Golden Dragon-Crown Finial
  const topCollarPts = [
    new THREE.Vector2(0.044, 0.72),
    new THREE.Vector2(0.072, 0.8),
    new THREE.Vector2(0.06, 0.94),
    new THREE.Vector2(0.095, 1.12),
    new THREE.Vector2(0.115, 1.24),
    new THREE.Vector2(0.07, 1.38),
    new THREE.Vector2(0.0, 1.48),
  ];
  const finialCore = new THREE.Mesh(new THREE.LatheGeometry(topCollarPts, 32), bodyArmorMat);
  finialCore.castShadow = true;
  staffGroup.add(finialCore);

  // Helical golden scrollwork dragons coiling up the finial
  for (let h = 0; h < 2; h++) {
    const pts: THREE.Vector3[] = [];
    for (let s = 0; s <= 18; s++) {
      const t = s / 18;
      const a = t * Math.PI * 2.6 + h * Math.PI;
      const r = 0.068 + Math.sin(t * Math.PI) * 0.055;
      pts.push(new THREE.Vector3(Math.cos(a) * r, 0.76 + t * 0.56, Math.sin(a) * r));
    }
    const scroll = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.017, 12, false), bodyArmorMat);
    staffGroup.add(scroll);
  }

  // Twin flaring golden dragon crests on top of the finial
  [-1, 1].forEach((side) => {
    const crestCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.05, 1.18, 0),
      new THREE.Vector3(side * 0.16, 1.27, 0.02),
      new THREE.Vector3(side * 0.11, 1.38, -0.02),
    ]);
    staffGroup.add(new THREE.Mesh(new THREE.TubeGeometry(crestCurve, 18, 0.026, 12, false), bodyArmorMat));
  });

  // Glowing golden energy jewel inside the dragon crown
  const crownGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.068, 2), staffGlowMat);
  crownGem.position.y = 1.46;
  staffGroup.add(crownGem);

  // Slash Arc VFX
  const slashGeo = new THREE.RingGeometry(1.15, 2.45, 36, 1, -Math.PI * 0.48, Math.PI * 0.96);
  const slashMat = new THREE.MeshBasicMaterial({
    color: 0xffd166,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const slashArc = new THREE.Mesh(slashGeo, slashMat);
  slashArc.rotation.x = -Math.PI / 2;
  slashArc.position.y = 1.15;
  bodyPivot.add(slashArc);

  armR.add(staffGroup);

  // Transformation Visual Forms
  const garudaGroup = new THREE.Group();
  garudaGroup.visible = false;
  const wingMat = new THREE.MeshStandardMaterial({
    color: 0xff5a1f,
    emissive: 0xd93800,
    emissiveIntensity: 1.9,
    roughness: 0.3,
    metalness: 0.4,
    side: THREE.DoubleSide,
  });
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0);
  wingShape.lineTo(1.45, 0.95);
  wingShape.lineTo(1.1, 0.22);
  wingShape.lineTo(1.55, -0.2);
  wingShape.lineTo(0.28, -0.45);
  wingShape.closePath();
  const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelSize: 0.02,
    bevelThickness: 0.02,
    bevelSegments: 3,
  });
  [-1, 1].forEach((side) => {
    const wing = new THREE.Mesh(wingGeo, wingMat);
    wing.position.set(side * 0.2, 1.25, -0.24);
    wing.scale.x = side;
    wing.rotation.y = side * -0.4;
    garudaGroup.add(wing);
  });
  bodyPivot.add(garudaGroup);

  const kurmaGroup = new THREE.Group();
  kurmaGroup.visible = false;
  const shellMat = new THREE.MeshStandardMaterial({
    color: 0x3b4d3f,
    emissive: 0x1e4d3a,
    emissiveIntensity: 0.75,
    roughness: 0.65,
    metalness: 0.42,
  });
  const carapace = new THREE.Mesh(new THREE.SphereGeometry(0.64, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.62), shellMat);
  carapace.position.set(0, 1.15, -0.24);
  carapace.rotation.x = -Math.PI * 0.45;
  kurmaGroup.add(carapace);
  const poiseRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.92, 0.045, 14, 40),
    new THREE.MeshBasicMaterial({ color: 0x52b788, transparent: true, opacity: 0.75 }),
  );
  poiseRing.rotation.x = Math.PI / 2;
  poiseRing.position.y = 0.25;
  kurmaGroup.add(poiseRing);
  bodyPivot.add(kurmaGroup);

  const nagaGroup = new THREE.Group();
  nagaGroup.visible = false;
  const nagaMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 2.2,
    roughness: 0.2,
    metalness: 0.6,
  });
  for (let i = 0; i < 5; i++) {
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 1), nagaMat);
    const a = (i / 5) * Math.PI * 2;
    orb.position.set(Math.cos(a) * 0.95, 1.25, Math.sin(a) * 0.95);
    nagaGroup.add(orb);
  }
  bodyPivot.add(nagaGroup);

  const afterimageMat = new THREE.MeshBasicMaterial({
    color: 0xffd166,
    transparent: true,
    opacity: 0.55,
    wireframe: true,
  });

  return {
    root,
    bodyPivot,
    armR,
    armL,
    legL,
    legR,
    scarfTailL,
    scarfTailR,
    staffGroup,
    slashArc,
    garudaGroup,
    kurmaGroup,
    nagaGroup,
    bodyArmorMat,
    staffGlowMat,
    afterimageMat,
  };
}

/**
 * High-Poly 3D Quadrupedal Teal-Cyan Horned Dragon Kirin Beast
 * Matching reference attachment: /public/assets/aistudio/images_da33725a.jfif
 */
function buildKirinBeastGeometry(
  textures: ProceduralTextureSet,
  scale: number,
  isBoss: boolean,
) {
  const root = new THREE.Group();
  addContactShadow(root, textures.contactShadow, 1.65 * scale, 2.35 * scale);

  const bodyPivot = new THREE.Group();
  bodyPivot.scale.setScalar(scale);
  root.add(bodyPivot);

  const scaleMat = new THREE.MeshPhysicalMaterial({
    map: textures.dragonScaleAlbedo,
    bumpMap: textures.dragonScaleBump,
    bumpScale: 0.085,
    color: isBoss ? 0x26929c : 0x227e8a,
    roughness: 0.42,
    metalness: 0.16,
    clearcoat: 0.32,
    clearcoatRoughness: 0.45,
  });

  const bellyMat = new THREE.MeshStandardMaterial({
    map: textures.dragonScaleAlbedo,
    bumpMap: textures.dragonScaleBump,
    bumpScale: 0.05,
    color: 0x163844,
    roughness: 0.58,
    metalness: 0.1,
  });

  const maneMat = new THREE.MeshStandardMaterial({
    map: textures.maneAlbedo,
    color: isBoss ? 0xd2e6e0 : 0xaac4c2,
    roughness: 0.78,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });

  const hornMat = new THREE.MeshStandardMaterial({
    color: 0x28274d,
    roughness: 0.38,
    metalness: 0.35,
  });

  const barbelMat = new THREE.MeshStandardMaterial({
    color: 0x45457a,
    roughness: 0.42,
    metalness: 0.28,
  });

  const clawMat = new THREE.MeshStandardMaterial({
    color: 0xc9b498,
    roughness: 0.32,
    metalness: 0.15,
  });

  const mouthInnerMat = new THREE.MeshStandardMaterial({
    color: 0x6b141a,
    emissive: 0x3b080a,
    emissiveIntensity: 0.65,
    roughness: 0.45,
  });

  const tongueMat = new THREE.MeshStandardMaterial({
    color: 0x695a8a,
    roughness: 0.3,
    metalness: 0.08,
  });

  const eyeMat = new THREE.MeshStandardMaterial({
    color: isBoss ? 0xffd166 : 0x5eead4,
    emissive: isBoss ? 0xff8c1a : 0x06b6d4,
    emissiveIntensity: 2.8,
    roughness: 0.1,
  });

  // 1. Low-Slung Muscular Quadrupedal Body (facing +Z)
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.68, 36, 28), scaleMat);
  chest.scale.set(0.95, 0.88, 1.15);
  chest.position.set(0, 1.05, 0.65);
  chest.castShadow = true;
  chest.receiveShadow = true;
  bodyPivot.add(chest);

  const ribMid = new THREE.Mesh(new THREE.SphereGeometry(0.58, 32, 24), scaleMat);
  ribMid.scale.set(0.86, 0.78, 1.25);
  ribMid.position.set(0, 0.96, -0.05);
  ribMid.castShadow = true;
  bodyPivot.add(ribMid);

  const haunch = new THREE.Mesh(new THREE.SphereGeometry(0.56, 32, 24), scaleMat);
  haunch.scale.set(0.92, 0.82, 1.12);
  haunch.position.set(0, 1.02, -0.78);
  haunch.castShadow = true;
  bodyPivot.add(haunch);

  const underbelly = new THREE.Mesh(new THREE.SphereGeometry(0.48, 24, 18), bellyMat);
  underbelly.scale.set(0.9, 0.52, 1.85);
  underbelly.position.set(0, 0.68, 0.0);
  bodyPivot.add(underbelly);

  // Muscular curved neck rising strongly to the head
  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.05, 0.75),
    new THREE.Vector3(0, 1.32, 1.18),
    new THREE.Vector3(0, 1.48, 1.56),
  ]);
  const neckMesh = new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 28, 0.44, 24, false), scaleMat);
  neckMesh.castShadow = true;
  bodyPivot.add(neckMesh);

  // 2. Sculpted Sweeping Spiky Cream/Silver-Teal Mane & Jagged Dorsal Spine Ridge
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0, 0);
  bladeShape.quadraticCurveTo(0.22, 0.45, -0.18, 1.05);
  bladeShape.quadraticCurveTo(-0.08, 0.48, -0.26, 0.02);
  bladeShape.closePath();
  const maneBladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.075,
    bevelEnabled: true,
    bevelSize: 0.022,
    bevelThickness: 0.022,
    bevelSegments: 3,
  });

  // Towering curved crown mane behind the skull (exact silhouette of images_da33725a.jfif!)
  for (let i = 0; i < 16; i++) {
    const t = i / 15;
    const spreadX = Math.sin(i * 2.15) * 0.28;
    const blade = new THREE.Mesh(maneBladeGeo, maneMat);
    const zPos = 1.42 - t * 1.15;
    const yPos = 1.52 - t * 0.28;
    const hScale = 1.25 - Math.abs(t - 0.22) * 0.65;
    blade.position.set(spreadX, yPos, zPos);
    blade.rotation.y = Math.PI * 0.5 + spreadX * 0.55;
    blade.rotation.z = -0.35 - t * 0.42;
    blade.scale.set(0.85, hScale, 0.85);
    blade.castShadow = true;
    bodyPivot.add(blade);
  }

  // Jagged Dorsal Spine Fins sweeping along the arched back
  for (let i = 0; i < 11; i++) {
    const t = i / 10;
    const fin = new THREE.Mesh(maneBladeGeo, maneMat);
    fin.position.set(0, 1.38 - t * 0.34, 0.28 - t * 1.35);
    fin.rotation.y = Math.PI * 0.5;
    fin.rotation.z = -0.85 - t * 0.2;
    fin.scale.set(0.55, 0.65 - t * 0.24, 0.68);
    bodyPivot.add(fin);
  }

  // 3. Four Heavy Muscular Dragon Legs with Hock Fur Tufts & 3-Toed Clawed Paws
  const buildBeastLeg = (x: number, z: number, front: boolean): THREE.Group => {
    const leg = new THREE.Group();
    leg.position.set(x, front ? 1.05 : 1.0, z);

    // Upper thigh/shoulder muscle
    const thigh = new THREE.Mesh(new THREE.SphereGeometry(front ? 0.33 : 0.35, 24, 20), scaleMat);
    thigh.scale.set(0.88, 1.25, 0.98);
    thigh.position.y = -0.18;
    thigh.castShadow = true;
    leg.add(thigh);

    // Lower armored leg angled dynamically
    const lowerCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.3, 0),
      new THREE.Vector3(0, -0.62, front ? 0.14 : -0.16),
      new THREE.Vector3(0, -0.92, front ? 0.24 : 0.06),
    ]);
    const lowerMesh = new THREE.Mesh(new THREE.TubeGeometry(lowerCurve, 18, front ? 0.19 : 0.175, 18, false), bellyMat);
    lowerMesh.castShadow = true;
    leg.add(lowerMesh);

    // Feathered pale-teal elbow/hock fur tufts sweeping back
    for (let k = 0; k < 2; k++) {
      const tuft = new THREE.Mesh(maneBladeGeo, maneMat);
      tuft.position.set(0, -0.52 - k * 0.1, front ? -0.1 : -0.22);
      tuft.rotation.y = Math.PI * 0.5;
      tuft.rotation.z = -1.6 + k * 0.25;
      tuft.scale.set(0.32, 0.44, 0.42);
      leg.add(tuft);
    }

    // Heavy Dragon Paw flush at y = -1.0 (which equals world y = 0!)
    const pawZ = front ? 0.26 : 0.1;
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 16), bellyMat);
    paw.scale.set(1.05, 0.58, 1.25);
    paw.position.set(0, -0.95, pawZ);
    paw.castShadow = true;
    leg.add(paw);

    // Three curved ivory/bone claws
    [-0.12, 0, 0.12].forEach((cx) => {
      const clawCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(cx, -0.94, pawZ + 0.18),
        new THREE.Vector3(cx * 1.15, -0.92, pawZ + 0.34),
        new THREE.Vector3(cx * 1.2, -1.02, pawZ + 0.44),
      ]);
      const claw = new THREE.Mesh(new THREE.TubeGeometry(clawCurve, 12, 0.036, 10, false), clawMat);
      leg.add(claw);
    });

    return leg;
  };

  const legFL = buildBeastLeg(-0.52, 0.72, true);
  const legFR = buildBeastLeg(0.52, 0.72, true);
  const legBL = buildBeastLeg(-0.48, -0.84, false);
  const legBR = buildBeastLeg(0.48, -0.84, false);
  bodyPivot.add(legFL, legFR, legBL, legBR);

  // 4. Fearsome Wide-Jawed Dragon Head (Antlers, Whiskers, Fangs, Purplish-Blue Tongue!)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.56, 1.72);
  bodyPivot.add(headGroup);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.52, 36, 28), scaleMat);
  skull.scale.set(1.12, 0.78, 1.18);
  skull.castShadow = true;
  headGroup.add(skull);

  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.38, 32, 24), scaleMat);
  snout.scale.set(1.14, 0.56, 1.05);
  snout.position.set(0, 0.04, 0.42);
  snout.castShadow = true;
  headGroup.add(snout);

  // Heavy furrowed teal brow ridges + glowing dragon eyes
  [-1, 1].forEach((side) => {
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.28, 8, 14), scaleMat);
    brow.position.set(side * 0.28, 0.24, 0.34);
    brow.rotation.z = side * 1.15;
    brow.rotation.y = side * -0.45;
    headGroup.add(brow);

    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.072, 18, 16), eyeMat);
    eye.position.set(side * 0.32, 0.14, 0.36);
    headGroup.add(eye);
  });

  // Upper gum & row of sharp curved ivory fangs
  const upperMouth = new THREE.Mesh(new THREE.SphereGeometry(0.31, 20, 14), mouthInnerMat);
  upperMouth.scale.set(1.1, 0.35, 0.9);
  upperMouth.position.set(0, -0.08, 0.42);
  headGroup.add(upperMouth);

  const fangGeo = new THREE.ConeGeometry(0.036, 0.18, 12);
  for (let i = -3; i <= 3; i++) {
    const f = new THREE.Mesh(fangGeo, clawMat);
    f.rotation.x = Math.PI;
    f.position.set(i * 0.085, -0.14, 0.64 - Math.abs(i) * 0.06);
    headGroup.add(f);
  }

  // Animated Open Lower Jaw with Lower Fangs & Long Purplish-Blue Tongue!
  const jawGroup = new THREE.Group();
  jawGroup.position.set(0, -0.16, 0.14);
  jawGroup.rotation.x = 0.48;
  headGroup.add(jawGroup);

  const lowerJaw = new THREE.Mesh(new THREE.SphereGeometry(0.34, 28, 22), scaleMat);
  lowerJaw.scale.set(1.08, 0.36, 1.18);
  lowerJaw.position.set(0, -0.12, 0.28);
  lowerJaw.castShadow = true;
  jawGroup.add(lowerJaw);

  const lowerMouth = new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 14), mouthInnerMat);
  lowerMouth.scale.set(1.0, 0.25, 0.95);
  lowerMouth.position.set(0, -0.02, 0.26);
  jawGroup.add(lowerMouth);

  for (let i = -2; i <= 2; i++) {
    const lf = new THREE.Mesh(fangGeo, clawMat);
    lf.position.set(i * 0.095, 0.02, 0.56 - Math.abs(i) * 0.07);
    jawGroup.add(lf);
  }

  // Signature Long Purplish-Blue Lolling Tongue (from images_da33725a.jfif!)
  const tongueCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.02, 0.12),
    new THREE.Vector3(0, -0.02, 0.52),
    new THREE.Vector3(-0.08, -0.18, 0.88),
    new THREE.Vector3(-0.14, -0.32, 1.06),
  ]);
  const tongue = new THREE.Mesh(new THREE.TubeGeometry(tongueCurve, 24, 0.095, 16, false), tongueMat);
  tongue.scale.set(1.25, 0.55, 1.0);
  jawGroup.add(tongue);

  // Branching Dark-Indigo Antlers / Horns sweeping upward & backward
  [-1, 1].forEach((side) => {
    const antlerMain = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.22, 0.34, 0.02),
      new THREE.Vector3(side * 0.48, 0.72, -0.18),
      new THREE.Vector3(side * 0.62, 1.12, -0.42),
      new THREE.Vector3(side * 0.46, 1.32, -0.58),
    ]);
    const mainMesh = new THREE.Mesh(new THREE.TubeGeometry(antlerMain, 24, 0.075, 14, false), hornMat);
    mainMesh.castShadow = true;
    headGroup.add(mainMesh);

    const tine = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.46, 0.68, -0.16),
      new THREE.Vector3(side * 0.76, 0.96, 0.04),
    ]);
    headGroup.add(new THREE.Mesh(new THREE.TubeGeometry(tine, 12, 0.042, 12, false), hornMat));

    // Three sweeping Violet-Slate Cheek Whiskers/Barbels per side!
    for (let w = 0; w < 3; w++) {
      const wCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.44, 0.08 - w * 0.14, 0.24 - w * 0.04),
        new THREE.Vector3(side * (0.86 + w * 0.08), 0.16 - w * 0.12, -0.18),
        new THREE.Vector3(side * (0.98 + w * 0.12), 0.42 - w * 0.16, -0.68),
      ]);
      const barbel = new THREE.Mesh(new THREE.TubeGeometry(wCurve, 20, 0.048 - w * 0.006, 12, false), barbelMat);
      barbel.castShadow = true;
      headGroup.add(barbel);
    }
  });

  // 5. Long Muscular Tapering Tail with Feathered Teal-Cyan Fan Plume!
  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 1.0, -1.24);
  bodyPivot.add(tailGroup);

  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.1, -0.75),
    new THREE.Vector3(0, 0.22, -1.45),
    new THREE.Vector3(0, 0.42, -2.05),
  ]);
  const tailMesh = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 28, 0.18, 18, false), scaleMat);
  tailMesh.castShadow = true;
  tailGroup.add(tailMesh);

  // Small tail spine fins
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    const f = new THREE.Mesh(maneBladeGeo, maneMat);
    f.position.set(0, 0.12 + t * 0.2, -0.25 - t * 1.15);
    f.rotation.y = Math.PI * 0.5;
    f.rotation.z = -1.05;
    f.scale.set(0.32, 0.36 - t * 0.12, 0.42);
    tailGroup.add(f);
  }

  // Dramatic Flared Feathered Tail Fan Plume (7 layered curved feathers)
  const fanGroup = new THREE.Group();
  fanGroup.position.set(0, 0.4, -1.95);
  tailGroup.add(fanGroup);

  for (let f = -3; f <= 3; f++) {
    const feather = new THREE.Mesh(maneBladeGeo, maneMat);
    feather.scale.set(0.55, 1.15 - Math.abs(f) * 0.12, 0.58);
    feather.rotation.y = Math.PI * 0.5 + f * 0.24;
    feather.rotation.z = -1.25 + f * 0.1;
    feather.rotation.x = Math.PI * 0.08 * f;
    feather.castShadow = true;
    fanGroup.add(feather);
  }

  return {
    root,
    bodyPivot,
    headGroup,
    jawGroup,
    tailGroup,
    legFL,
    legFR,
    legBL,
    legBR,
    scaleMat,
    maneMat,
    eyeMat,
  };
}

export function buildBossBataraKala(textures: ProceduralTextureSet): BossRig {
  const beast = buildKirinBeastGeometry(textures, 1.95, true);

  const armorMat = new THREE.MeshStandardMaterial({
    color: 0x1d4047,
    roughness: 0.4,
    metalness: 0.45,
  });
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x06b6d4,
    emissiveIntensity: 2.2,
    roughness: 0.2,
  });
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xffd166,
    emissive: 0xd97706,
    emissiveIntensity: 1.8,
    roughness: 0.2,
    metalness: 0.85,
  });

  // Floating Sacred Corrupted Rune Halo arching above the massive Dragon Kirin Boss
  const haloGroup = new THREE.Group();
  haloGroup.position.set(0, 2.55, 0.15);
  const outerHalo = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.055, 14, 48), coreMat);
  haloGroup.add(outerHalo);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rune = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 1), bladeMat);
    rune.position.set(Math.cos(a) * 1.18, Math.sin(a) * 1.18, 0);
    haloGroup.add(rune);
  }
  beast.bodyPivot.add(haloGroup);

  // Dummy arm pivots mapped to front claws so existing boss animations smoothly move front paws
  const armR = beast.legFR;
  const armL = beast.legFL;

  // Ground Telegraph Ring for AoE Pounce & Slams
  const teleMat = new THREE.MeshBasicMaterial({
    color: 0xef4444,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const telegraphRing = new THREE.Mesh(new THREE.RingGeometry(0.5, 5.8, 48), teleMat);
  telegraphRing.rotation.x = -Math.PI / 2;
  telegraphRing.position.y = 0.055;
  beast.root.add(telegraphRing);

  return {
    kind: 'kirin',
    ...beast,
    armR,
    armL,
    haloGroup,
    coreMat,
    bladeMat,
    armorMat,
    telegraphRing,
  };
}

/**
 * High-Poly 3D Reconstruction of Level 2 Boss: Raksasa Troll Kala
 * Exact anatomical & weapon match to: /public/assets/aistudio/images__1__0d1b0073.jfif
 */
export function buildBossTrollKala(textures: ProceduralTextureSet): BossRig {
  const scale = 1.62;
  const root = new THREE.Group();
  addContactShadow(root, textures.contactShadow, 2.35 * (scale / 1.5), 1.95 * (scale / 1.5));

  const bodyPivot = new THREE.Group();
  bodyPivot.scale.setScalar(scale);
  root.add(bodyPivot);

  // Calibrated PBR Materials matching reference palette
  const skinMat = new THREE.MeshPhysicalMaterial({
    map: textures.trollSkinAlbedo,
    bumpMap: textures.trollSkinBump,
    bumpScale: 0.085,
    color: 0xffffff,
    roughness: 0.68,
    metalness: 0.04,
    clearcoat: 0.14,
    clearcoatRoughness: 0.65,
  });

  const chestMat = new THREE.MeshPhysicalMaterial({
    map: textures.trollChestAlbedo,
    bumpMap: textures.trollSkinBump,
    bumpScale: 0.08,
    color: 0xffffff,
    roughness: 0.66,
    metalness: 0.04,
    clearcoat: 0.14,
    clearcoatRoughness: 0.65,
  });

  const darkSkinMat = new THREE.MeshStandardMaterial({
    map: textures.trollSkinAlbedo,
    bumpMap: textures.trollSkinBump,
    bumpScale: 0.06,
    color: 0xb8ad74,
    roughness: 0.78,
    metalness: 0.02,
  });

  const bristleMat = new THREE.MeshStandardMaterial({
    color: 0x3b2c1d,
    roughness: 0.94,
    metalness: 0.02,
  });

  const darkBristleMat = new THREE.MeshStandardMaterial({
    color: 0x241b12,
    roughness: 0.95,
    metalness: 0.02,
  });

  const loinclothMat = new THREE.MeshStandardMaterial({
    color: 0x4e3522,
    roughness: 0.92,
    metalness: 0.03,
    side: THREE.DoubleSide,
  });

  const cordMat = new THREE.MeshStandardMaterial({
    color: 0x1e1812,
    roughness: 0.9,
  });

  const mouthInnerMat = new THREE.MeshStandardMaterial({
    color: 0x5c1114,
    emissive: 0x240406,
    emissiveIntensity: 0.45,
    roughness: 0.35,
  });

  const tongueMat = new THREE.MeshPhysicalMaterial({
    color: 0xa6332c,
    emissive: 0x360808,
    emissiveIntensity: 0.2,
    roughness: 0.24,
    clearcoat: 0.65,
    clearcoatRoughness: 0.2,
  });

  const tuskMat = new THREE.MeshStandardMaterial({
    color: 0xe6d4a8,
    roughness: 0.34,
    metalness: 0.08,
  });

  const nailMat = new THREE.MeshStandardMaterial({
    color: 0x2c2618,
    roughness: 0.45,
    metalness: 0.12,
  });

  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0xd97706,
    emissiveIntensity: 2.2,
    roughness: 0.15,
  });

  const steelBladeMat = new THREE.MeshStandardMaterial({
    color: 0x484d54,
    roughness: 0.34,
    metalness: 0.86,
  });

  const ironTrimMat = new THREE.MeshStandardMaterial({
    color: 0x2a2725,
    roughness: 0.56,
    metalness: 0.72,
  });

  const woodHandleMat = new THREE.MeshStandardMaterial({
    color: 0x453224,
    roughness: 0.84,
    metalness: 0.06,
  });

  const hammerStoneMat = new THREE.MeshStandardMaterial({
    map: textures.trollHammerAlbedo,
    bumpMap: textures.trollHammerBump,
    bumpScale: 0.11,
    roughness: 0.84,
    metalness: 0.22,
  });

  const coreMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    emissive: 0xb45309,
    emissiveIntensity: 1.4,
    roughness: 0.3,
  });

  // Shared bristle spike geometry
  const tuftGeo = new THREE.ConeGeometry(0.055, 0.26, 8);
  tuftGeo.translate(0, 0.11, 0);

  // 1. Thick Powerful Bent-Knee Legs + Shaggy Calf Fur + Wide 4-Toed Barefoot Troll Feet
  const buildTrollLeg = (side: -1 | 1): THREE.Group => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.44, 1.08, 0.0);

    // Muscular wide thigh
    const thigh = new THREE.Mesh(new THREE.SphereGeometry(0.32, 26, 22), skinMat);
    thigh.scale.set(0.92, 1.28, 1.04);
    thigh.position.set(side * 0.04, -0.22, 0.08);
    thigh.rotation.x = -0.32;
    thigh.rotation.z = side * -0.14;
    thigh.castShadow = true;
    thigh.receiveShadow = true;
    leg.add(thigh);

    // Thick bent knee cap
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 16), darkSkinMat);
    knee.position.set(side * 0.06, -0.52, 0.22);
    knee.castShadow = true;
    leg.add(knee);

    // Sculpted lower calf angling slightly back to ankle
    const calfCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.06, -0.48, 0.2),
      new THREE.Vector3(side * 0.05, -0.74, -0.02),
      new THREE.Vector3(side * 0.03, -0.96, -0.05),
    ]);
    const calf = new THREE.Mesh(new THREE.TubeGeometry(calfCurve, 18, 0.185, 18, false), skinMat);
    calf.castShadow = true;
    leg.add(calf);

    // Shaggy dark brown fur tufts around lower calves & backs of legs (signature image detail!)
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const tuft = new THREE.Mesh(tuftGeo, i % 2 === 0 ? bristleMat : darkBristleMat);
      tuft.position.set(
        side * 0.05 + Math.cos(a) * 0.16,
        -0.58 - (i % 3) * 0.12,
        -0.02 + Math.sin(a) * 0.17,
      );
      tuft.rotation.x = Math.PI + (Math.sin(a) * 0.45 - 0.15);
      tuft.rotation.z = Math.cos(a) * 0.5;
      tuft.scale.set(0.9, 0.85 + (i % 3) * 0.2, 0.9);
      leg.add(tuft);
    }

    // Large Flat Splayed Barefoot Troll Foot flush at y = -1.08 (world y = 0!)
    const footSole = new THREE.Mesh(new THREE.SphereGeometry(0.24, 22, 16), darkSkinMat);
    footSole.scale.set(1.12, 0.42, 1.55);
    footSole.position.set(side * 0.04, -1.0, 0.14);
    footSole.castShadow = true;
    footSole.receiveShadow = true;
    leg.add(footSole);

    // Four thick splayed troll toes with dark horn toenails
    [-0.17, -0.06, 0.055, 0.165].forEach((tx, idx) => {
      const tLen = idx === 0 ? 0.18 : idx === 3 ? 0.14 : 0.19;
      const toe = new THREE.Mesh(new THREE.CapsuleGeometry(0.054, tLen, 8, 12), skinMat);
      toe.rotation.x = Math.PI / 2;
      toe.rotation.z = side * (idx - 1.5) * -0.08;
      toe.position.set(side * 0.04 + tx, -1.02, 0.36 + (idx === 0 || idx === 1 ? 0.05 : 0.01));
      toe.castShadow = true;
      leg.add(toe);

      const nail = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), nailMat);
      nail.scale.set(0.95, 0.45, 1.2);
      nail.position.set(side * 0.04 + tx, -1.02, 0.47 + (idx === 0 || idx === 1 ? 0.05 : 0.01));
      leg.add(nail);
    });

    return leg;
  };

  const legL = buildTrollLeg(-1);
  const legR = buildTrollLeg(1);
  bodyPivot.add(legL, legR);

  // 2. Massive Pelvis, Waist Cord & Tattered Dark-Brown Leather Loincloth
  const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.56, 28, 22), darkSkinMat);
  pelvis.scale.set(1.18, 0.68, 0.88);
  pelvis.position.set(0, 1.18, 0.02);
  pelvis.castShadow = true;
  bodyPivot.add(pelvis);

  const beltCord = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.028, 12, 36), cordMat);
  beltCord.rotation.x = Math.PI / 2 + 0.12;
  beltCord.position.set(0, 1.24, 0.03);
  bodyPivot.add(beltCord);

  const makeLoincloth = (isBack: boolean) => {
    const s = new THREE.Shape();
    s.moveTo(-0.22, 0);
    s.lineTo(0.22, 0);
    s.lineTo(0.18, -0.58);
    s.lineTo(0.11, -0.49);
    s.lineTo(0.05, -0.62);
    s.lineTo(-0.02, -0.5);
    s.lineTo(-0.09, -0.63);
    s.lineTo(-0.15, -0.51);
    s.lineTo(-0.2, -0.59);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.032,
      bevelEnabled: true,
      bevelSize: 0.012,
      bevelThickness: 0.012,
      bevelSegments: 2,
    });
    const flap = new THREE.Mesh(g, loinclothMat);
    flap.position.set(0, 1.16, isBack ? -0.44 : 0.44);
    flap.rotation.x = isBack ? 0.18 : -0.14;
    flap.castShadow = true;
    bodyPivot.add(flap);
  };
  makeLoincloth(false);
  makeLoincloth(true);

  // 3. Massive Hunched Barrel Torso, Deep Pectorals with X-Scar, Six-Pack Abs & Trapezius Hump
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 1.22, 0.0);
  bodyPivot.add(torsoGroup);

  // Thick lower waist/gut core
  const abdomen = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.54, 0.72, 28), skinMat);
  abdomen.scale.set(1.12, 1.0, 0.86);
  abdomen.position.set(0, 0.34, 0.06);
  abdomen.rotation.x = 0.08;
  abdomen.castShadow = true;
  abdomen.receiveShadow = true;
  torsoGroup.add(abdomen);

  // Sculpted Six-Pack Abs blocks
  for (let row = 0; row < 3; row++) {
    [-0.14, 0.14].forEach((ax) => {
      const ab = new THREE.Mesh(new THREE.SphereGeometry(0.145, 16, 12), skinMat);
      ab.scale.set(1.05, 0.68, 0.52);
      ab.position.set(ax, 0.18 + row * 0.2, 0.49);
      torsoGroup.add(ab);
    });
  }

  // Huge Muscular Ribcage & Barrel Upper Chest (with X-Scar texture!)
  const chestCore = new THREE.Mesh(new THREE.SphereGeometry(0.76, 36, 28), chestMat);
  chestCore.scale.set(1.14, 0.96, 0.88);
  chestCore.position.set(0, 0.98, 0.06);
  chestCore.castShadow = true;
  chestCore.receiveShadow = true;
  torsoGroup.add(chestCore);

  // Prominent Sculpted Pectoral Slabs
  [-1, 1].forEach((side) => {
    const pec = new THREE.Mesh(new THREE.SphereGeometry(0.4, 24, 18), side === -1 ? chestMat : skinMat);
    pec.scale.set(1.08, 0.82, 0.74);
    pec.position.set(side * 0.36, 0.98, 0.46);
    pec.rotation.z = side * -0.14;
    pec.castShadow = true;
    torsoGroup.add(pec);
  });

  // Iconic Massive Hunched Trapezius / Upper Back Hump towering behind the skull!
  const hump = new THREE.Mesh(new THREE.SphereGeometry(0.68, 32, 24), skinMat);
  hump.scale.set(1.22, 0.84, 0.92);
  hump.position.set(0, 1.48, -0.18);
  hump.castShadow = true;
  torsoGroup.add(hump);

  // Huge Dark-Brown Shaggy Dorsal Bristle Mane along neck & hunched back
  for (let i = 0; i < 48; i++) {
    const row = Math.floor(i / 6); // 8 rows down back
    const col = (i % 6) - 2.5;
    const t = row / 7;
    const spike = new THREE.Mesh(tuftGeo, i % 3 === 0 ? darkBristleMat : bristleMat);
    const zBack = 0.08 - t * 0.72;
    const yArch = 1.98 - Math.pow(t - 0.18, 2) * 1.45 - Math.abs(col) * 0.06;
    spike.position.set(col * 0.15 + (Math.random() - 0.5) * 0.04, yArch, zBack);
    spike.rotation.x = -0.35 - t * 1.15;
    spike.rotation.z = -col * 0.14;
    spike.scale.set(1.15, 0.88 + (1 - Math.abs(col) / 3) * 0.52, 1.1);
    spike.castShadow = true;
    torsoGroup.add(spike);
  }

  // 4. Brutal Forward-Set Roaring Troll Head (exact likeness of images__1__0d1b0073.jfif!)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.56, 0.52);
  torsoGroup.add(headGroup);

  // Thick forward-jutting skull
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.38, 30, 24), skinMat);
  skull.scale.set(0.95, 1.05, 1.08);
  skull.castShadow = true;
  headGroup.add(skull);

  // Heavy furrowed olive brow ridge overhanging the menacing eyes
  const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.42, 8, 14), darkSkinMat);
  brow.rotation.z = Math.PI / 2;
  brow.position.set(0, 0.18, 0.34);
  headGroup.add(brow);

  // Tiny fierce yellow-orange slit eyes tucked beneath the brow
  [-1, 1].forEach((side) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.042, 14, 12), eyeMat);
    eye.scale.set(1.25, 0.72, 0.7);
    eye.position.set(side * 0.14, 0.12, 0.37);
    headGroup.add(eye);
  });

  // Broad flat bulbous troll nose + dark nostrils
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.115, 18, 14), darkSkinMat);
  nose.scale.set(1.32, 0.88, 1.02);
  nose.position.set(0, 0.03, 0.41);
  headGroup.add(nose);
  [-0.06, 0.06].forEach((nx) => {
    const nostril = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), cordMat);
    nostril.position.set(nx, -0.02, 0.49);
    headGroup.add(nostril);
  });

  // Swept-back horizontal pointed troll ears (iconic shape from image!)
  [-1, 1].forEach((side) => {
    const earShape = new THREE.Shape();
    earShape.moveTo(0, 0.08);
    earShape.quadraticCurveTo(0.24, 0.11, 0.42, 0.02);
    earShape.quadraticCurveTo(0.2, -0.08, 0, -0.08);
    earShape.closePath();
    const earGeo = new THREE.ExtrudeGeometry(earShape, {
      depth: 0.035,
      bevelEnabled: true,
      bevelSize: 0.012,
      bevelThickness: 0.012,
      bevelSegments: 2,
    });
    const ear = new THREE.Mesh(earGeo, darkSkinMat);
    ear.position.set(side * 0.28, 0.14, 0.02);
    ear.scale.x = side;
    ear.rotation.y = side * -0.45;
    ear.rotation.z = side * 0.12;
    ear.castShadow = true;
    headGroup.add(ear);
  });

  // Wide roaring upper crimson gum & row of sharp uneven upper teeth
  const upperMouth = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 14), mouthInnerMat);
  upperMouth.scale.set(1.05, 0.65, 0.9);
  upperMouth.position.set(0, -0.1, 0.28);
  headGroup.add(upperMouth);

  const toothGeo = new THREE.ConeGeometry(0.028, 0.11, 8);
  for (let i = -3; i <= 3; i++) {
    const t = new THREE.Mesh(toothGeo, tuskMat);
    t.rotation.x = Math.PI;
    t.position.set(i * 0.055, -0.14, 0.45 - Math.abs(i) * 0.035);
    t.scale.y = i % 2 === 0 ? 1.15 : 0.85;
    headGroup.add(t);
  }

  // Animated Huge Open Lower Jaw with MASSIVE Twin Upward Tusks & Long Red Lolling Tongue!
  const jawGroup = new THREE.Group();
  jawGroup.position.set(0, -0.16, 0.08);
  jawGroup.rotation.x = 0.56;
  headGroup.add(jawGroup);

  const lowerJaw = new THREE.Mesh(new THREE.SphereGeometry(0.29, 24, 18), skinMat);
  lowerJaw.scale.set(1.06, 0.55, 1.15);
  lowerJaw.position.set(0, -0.18, 0.22);
  lowerJaw.castShadow = true;
  jawGroup.add(lowerJaw);

  const lowerMouth = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 12), mouthInnerMat);
  lowerMouth.scale.set(0.95, 0.35, 0.9);
  lowerMouth.position.set(0, -0.06, 0.2);
  jawGroup.add(lowerMouth);

  // Lower uneven teeth row
  for (let i = -2; i <= 2; i++) {
    const lt = new THREE.Mesh(toothGeo, tuskMat);
    lt.position.set(i * 0.058, -0.02, 0.43 - Math.abs(i) * 0.03);
    jawGroup.add(lt);
  }

  // Signature TWIN HUGE CURVED IVORY LOWER TUSKS!
  [-1, 1].forEach((side) => {
    const tuskCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.22, -0.04, 0.32),
      new THREE.Vector3(side * 0.3, 0.14, 0.44),
      new THREE.Vector3(side * 0.26, 0.34, 0.42),
    ]);
    const tusk = new THREE.Mesh(new THREE.TubeGeometry(tuskCurve, 18, 0.046, 12, false), tuskMat);
    tusk.castShadow = true;
    jawGroup.add(tusk);
    // Tapered tusk tip
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.16, 12), tuskMat);
    tip.position.set(side * 0.25, 0.4, 0.41);
    tip.rotation.z = side * 0.22;
    jawGroup.add(tip);
  });

  // Signature Long Glistening Red Lolling Tongue sweeping out & curving sideways!
  const tongueCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.05, 0.14),
    new THREE.Vector3(0.02, -0.04, 0.44),
    new THREE.Vector3(0.11, -0.14, 0.68),
    new THREE.Vector3(0.26, -0.22, 0.78),
  ]);
  const tongue = new THREE.Mesh(new THREE.TubeGeometry(tongueCurve, 22, 0.072, 14, false), tongueMat);
  tongue.scale.set(1.22, 0.56, 1.0);
  jawGroup.add(tongue);

  // 5. Right Arm (Viewer's Left in image): Heavy Notched Dark-Iron Cleaver / Dagger
  const buildTrollArm = (side: -1 | 1): THREE.Group => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.94, 1.32, 0.06);

    // Massive bouldering deltoid shoulder
    const deltoid = new THREE.Mesh(new THREE.SphereGeometry(0.38, 26, 20), skinMat);
    deltoid.scale.set(1.06, 1.02, 1.0);
    deltoid.castShadow = true;
    arm.add(deltoid);

    // Thick bulging bicep/upper arm
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.58, 10, 18), skinMat);
    upper.position.set(side * 0.12, -0.44, 0.04);
    upper.rotation.z = side * -0.16;
    upper.castShadow = true;
    arm.add(upper);

    // Massive mottled forearm
    const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.72, 22), skinMat);
    fore.position.set(side * 0.18, -0.96, 0.16);
    fore.rotation.x = -0.32;
    fore.rotation.z = side * 0.08;
    fore.castShadow = true;
    arm.add(fore);

    // Chunky gripping troll fist
    const fist = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 16), darkSkinMat);
    fist.position.set(side * 0.14, -1.32, 0.28);
    fist.scale.set(0.95, 1.08, 1.15);
    fist.castShadow = true;
    arm.add(fist);

    return arm;
  };

  // In right-handed Three.js space with boss facing +Z:
  // Troll's anatomical RIGHT arm is at x = -0.94 (viewer's LEFT when looking at the troll's front!)
  // Troll's anatomical LEFT arm is at x = +0.94 (viewer's RIGHT when looking at the troll's front!)
  const armR = buildTrollArm(-1);
  const armL = buildTrollArm(1);
  torsoGroup.add(armR, armL);

  // WEAPON 1 (Troll Right Hand / Viewer's Left): Heavy Notched Dark-Iron Cleaver / Dagger
  const cleaverGroup = new THREE.Group();
  cleaverGroup.position.set(-0.14, -1.32, 0.34);
  cleaverGroup.rotation.set(0.75, 0.15, -0.68);

  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.052, 0.42, 16), woodHandleMat);
  cleaverGroup.add(grip);
  const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.082, 14, 12), ironTrimMat);
  pommel.position.y = 0.22;
  cleaverGroup.add(pommel);
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.075, 0.14), ironTrimMat);
  guard.position.y = -0.22;
  cleaverGroup.add(guard);

  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(-0.085, 0);
  bladeShape.lineTo(0.085, 0);
  bladeShape.lineTo(0.095, -0.45);
  // Iconic battle notch chipped out of the cutting edge
  bladeShape.lineTo(0.045, -0.49);
  bladeShape.lineTo(0.092, -0.56);
  bladeShape.lineTo(0.08, -0.98);
  bladeShape.lineTo(0.02, -1.04);
  bladeShape.lineTo(0.06, -1.09);
  bladeShape.lineTo(-0.02, -1.24);
  bladeShape.lineTo(-0.09, -0.95);
  bladeShape.closePath();
  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelSize: 0.014,
    bevelThickness: 0.016,
    bevelSegments: 2,
  });
  const cleaverBlade = new THREE.Mesh(bladeGeo, steelBladeMat);
  cleaverBlade.position.set(0, -0.24, -0.018);
  cleaverBlade.castShadow = true;
  cleaverGroup.add(cleaverBlade);
  armR.add(cleaverGroup);

  // WEAPON 2 (Troll Left Hand / Viewer's Right): MASSIVE Rough-Hewn Stone/Iron War Hammer!
  const hammerGroup = new THREE.Group();
  hammerGroup.position.set(0.14, -1.32, 0.34);
  hammerGroup.rotation.set(0.95, 0.18, 0.88);

  // Long thick dark wood shaft
  const hShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.075, 2.05, 18), woodHandleMat);
  hShaft.position.y = -0.68;
  hShaft.castShadow = true;
  hammerGroup.add(hShaft);

  // Heavy dark iron socket collar where shaft enters stone block
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.115, 0.24, 16), ironTrimMat);
  collar.position.y = -1.46;
  hammerGroup.add(collar);

  // Huge chamfered octagonal blocky Stone War Hammer head
  const hShape = new THREE.Shape();
  hShape.moveTo(-0.36, -0.44);
  hShape.lineTo(0.36, -0.44);
  hShape.lineTo(0.44, -0.34);
  hShape.lineTo(0.44, 0.34);
  hShape.lineTo(0.36, 0.44);
  hShape.lineTo(-0.36, 0.44);
  hShape.lineTo(-0.44, 0.34);
  hShape.lineTo(-0.44, -0.34);
  hShape.closePath();
  const hHeadGeo = new THREE.ExtrudeGeometry(hShape, {
    depth: 0.94,
    bevelEnabled: true,
    bevelSize: 0.075,
    bevelThickness: 0.075,
    bevelSegments: 3,
  });
  hHeadGeo.center();
  const hHead = new THREE.Mesh(hHeadGeo, hammerStoneMat);
  hHead.position.set(0, -1.88, 0);
  hHead.castShadow = true;
  hHead.receiveShadow = true;
  hammerGroup.add(hHead);

  // Raised central riveted iron bolt bosses on both striking ends
  [-0.55, 0.55].forEach((bz) => {
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.08, 12), ironTrimMat);
    bolt.rotation.x = Math.PI / 2;
    bolt.position.set(0, -1.88, bz);
    hammerGroup.add(bolt);
  });
  armL.add(hammerGroup);

  // Empty tailGroup & haloGroup placeholders so shared BossRig contract stays clean
  const tailGroup = new THREE.Group();
  bodyPivot.add(tailGroup);
  const haloGroup = new THREE.Group();
  haloGroup.visible = false;
  bodyPivot.add(haloGroup);

  // Ground Telegraph Ring for AoE Hammer Slams & Leaps
  const teleMat = new THREE.MeshBasicMaterial({
    color: 0xf97316,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const telegraphRing = new THREE.Mesh(new THREE.RingGeometry(0.5, 6.2, 48), teleMat);
  telegraphRing.rotation.x = -Math.PI / 2;
  telegraphRing.position.y = 0.055;
  root.add(telegraphRing);

  return {
    kind: 'troll',
    root,
    bodyPivot,
    headGroup,
    jawGroup,
    tailGroup,
    legFL: legL,
    legFR: legR,
    legBL: legL,
    legBR: legR,
    armR,
    armL,
    haloGroup,
    coreMat,
    bladeMat: steelBladeMat,
    armorMat: ironTrimMat,
    scaleMat: skinMat,
    maneMat: bristleMat,
    eyeMat,
    telegraphRing,
  };
}

export function buildSpiritEnemy(
  kind: 'wraith' | 'buta',
  textures: ProceduralTextureSet,
): EnemyRig {
  const scale = kind === 'buta' ? 1.18 : 0.88;
  const beast = buildKirinBeastGeometry(textures, scale, false);

  // Tint heavy Kirin Rawa slightly darker emerald/slate for visual variety
  if (kind === 'buta') {
    beast.scaleMat.color.setHex(0x185c6b);
    beast.eyeMat.color.setHex(0xff9f1c);
    beast.eyeMat.emissive.setHex(0xea580c);
  }

  return {
    ...beast,
    armR: beast.legFR,
    kind,
  };
}
