import * as THREE from 'three';

export interface ProceduralTextureSet {
  stoneAlbedo: THREE.CanvasTexture;
  stoneBump: THREE.CanvasTexture;
  mandalaAlbedo: THREE.CanvasTexture;
  bronzeAlbedo: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  particleGlow: THREE.CanvasTexture;
  furAlbedo: THREE.CanvasTexture;
  furBump: THREE.CanvasTexture;
  goldScaleAlbedo: THREE.CanvasTexture;
  goldScaleBump: THREE.CanvasTexture;
  dragonScaleAlbedo: THREE.CanvasTexture;
  dragonScaleBump: THREE.CanvasTexture;
  maneAlbedo: THREE.CanvasTexture;
  pavingAlbedo: THREE.CanvasTexture;
  pavingBump: THREE.CanvasTexture;
  waterTowerAlbedo: THREE.CanvasTexture;
  waterTowerBump: THREE.CanvasTexture;
  domeAlbedo: THREE.CanvasTexture;
  skyMap: THREE.CanvasTexture;
  trollSkinAlbedo: THREE.CanvasTexture;
  trollSkinBump: THREE.CanvasTexture;
  trollChestAlbedo: THREE.CanvasTexture;
  trollHammerAlbedo: THREE.CanvasTexture;
  trollHammerBump: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  // 1. Carved Mossy Basalt Temple Stone (Albedo)
  const stoneCanvas = document.createElement('canvas');
  stoneCanvas.width = 512;
  stoneCanvas.height = 512;
  const sCtx = stoneCanvas.getContext('2d')!;
  sCtx.fillStyle = '#25262b';
  sCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 1 + Math.random() * 3.5;
    const v = 28 + Math.floor(Math.random() * 32);
    sCtx.fillStyle = `rgb(${v}, ${v + 2}, ${v + 6})`;
    sCtx.fillRect(x, y, r, r);
  }
  for (let i = 0; i < 45; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const rad = 12 + Math.random() * 34;
    const grad = sCtx.createRadialGradient(x, y, 2, x, y, rad);
    grad.addColorStop(0, 'rgba(48, 72, 46, 0.36)');
    grad.addColorStop(1, 'rgba(48, 72, 46, 0)');
    sCtx.fillStyle = grad;
    sCtx.beginPath();
    sCtx.arc(x, y, rad, 0, Math.PI * 2);
    sCtx.fill();
  }
  sCtx.strokeStyle = 'rgba(10, 10, 14, 0.72)';
  sCtx.lineWidth = 3;
  for (let row = 0; row < 4; row++) {
    const y = row * 128;
    sCtx.beginPath();
    sCtx.moveTo(0, y);
    sCtx.lineTo(512, y);
    sCtx.stroke();
    const offset = row % 2 === 0 ? 0 : 64;
    for (let col = 0; col < 4; col++) {
      const x = (col * 128 + offset) % 512;
      sCtx.beginPath();
      sCtx.moveTo(x, y);
      sCtx.lineTo(x, y + 128);
      sCtx.stroke();
    }
  }
  const stoneAlbedo = new THREE.CanvasTexture(stoneCanvas);
  stoneAlbedo.wrapS = THREE.RepeatWrapping;
  stoneAlbedo.wrapT = THREE.RepeatWrapping;
  stoneAlbedo.repeat.set(14, 14);
  stoneAlbedo.colorSpace = THREE.SRGBColorSpace;
  stoneAlbedo.anisotropy = maxAnisotropy;

  // 2. Stone Bump Map
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 512;
  bumpCanvas.height = 512;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 3600; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 90 + Math.floor(Math.random() * 75);
    bCtx.fillStyle = `rgb(${v},${v},${v})`;
    bCtx.fillRect(x, y, 3, 3);
  }
  bCtx.strokeStyle = '#202020';
  bCtx.lineWidth = 4;
  for (let row = 0; row < 4; row++) {
    const y = row * 128;
    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.lineTo(512, y);
    bCtx.stroke();
  }
  const stoneBump = new THREE.CanvasTexture(bumpCanvas);
  stoneBump.wrapS = THREE.RepeatWrapping;
  stoneBump.wrapT = THREE.RepeatWrapping;
  stoneBump.repeat.set(14, 14);
  stoneBump.colorSpace = THREE.NoColorSpace;
  stoneBump.anisotropy = maxAnisotropy;

  // 3. Boss Sanctuary Mandala Floor Ring Texture
  const mCanvas = document.createElement('canvas');
  mCanvas.width = 1024;
  mCanvas.height = 1024;
  const mCtx = mCanvas.getContext('2d')!;
  mCtx.fillStyle = '#1b1c22';
  mCtx.fillRect(0, 0, 1024, 1024);

  const cx = 512;
  const cy = 512;
  for (let i = 0; i < 5000; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const v = 22 + Math.floor(Math.random() * 24);
    mCtx.fillStyle = `rgb(${v}, ${v + 1}, ${v + 4})`;
    mCtx.fillRect(x, y, 2, 2);
  }
  const ringRadii = [480, 456, 360, 344, 210, 120];
  ringRadii.forEach((r, idx) => {
    mCtx.strokeStyle = idx % 2 === 0 ? 'rgba(212, 168, 83, 0.55)' : 'rgba(130, 108, 68, 0.35)';
    mCtx.lineWidth = idx === 0 ? 8 : 3;
    mCtx.beginPath();
    mCtx.arc(cx, cy, r, 0, Math.PI * 2);
    mCtx.stroke();
  });
  for (let a = 0; a < 16; a++) {
    const ang = (a / 16) * Math.PI * 2;
    mCtx.strokeStyle = a % 2 === 0 ? 'rgba(212, 168, 83, 0.4)' : 'rgba(120, 110, 90, 0.22)';
    mCtx.lineWidth = a % 2 === 0 ? 3 : 1.5;
    mCtx.beginPath();
    mCtx.moveTo(cx + Math.cos(ang) * 120, cy + Math.sin(ang) * 120);
    mCtx.lineTo(cx + Math.cos(ang) * 456, cy + Math.sin(ang) * 456);
    mCtx.stroke();
  }
  const mandalaAlbedo = new THREE.CanvasTexture(mCanvas);
  mandalaAlbedo.colorSpace = THREE.SRGBColorSpace;
  mandalaAlbedo.anisotropy = maxAnisotropy;

  // 4. Brushed Sacred Bronze Texture
  const brCanvas = document.createElement('canvas');
  brCanvas.width = 256;
  brCanvas.height = 256;
  const brCtx = brCanvas.getContext('2d')!;
  brCtx.fillStyle = '#c89b3c';
  brCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    const shade = Math.floor((Math.random() - 0.5) * 32);
    brCtx.fillStyle = `rgb(${200 + shade}, ${155 + shade}, ${60 + Math.floor(shade * 0.4)})`;
    brCtx.fillRect(0, y, 256, 1);
  }
  const bronzeAlbedo = new THREE.CanvasTexture(brCanvas);
  bronzeAlbedo.colorSpace = THREE.SRGBColorSpace;
  bronzeAlbedo.anisotropy = maxAnisotropy;

  // 5. Soft Radial Contact Shadow
  const csCanvas = document.createElement('canvas');
  csCanvas.width = 128;
  csCanvas.height = 128;
  const csCtx = csCanvas.getContext('2d')!;
  const csGrad = csCtx.createRadialGradient(64, 64, 6, 64, 64, 60);
  csGrad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  csGrad.addColorStop(0.55, 'rgba(0, 0, 0, 0.28)');
  csGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  csCtx.fillStyle = csGrad;
  csCtx.fillRect(0, 0, 128, 128);
  const contactShadow = new THREE.CanvasTexture(csCanvas);
  contactShadow.colorSpace = THREE.SRGBColorSpace;

  // 6. Glowing Particle Sprite
  const pgCanvas = document.createElement('canvas');
  pgCanvas.width = 64;
  pgCanvas.height = 64;
  const pgCtx = pgCanvas.getContext('2d')!;
  const pgGrad = pgCtx.createRadialGradient(32, 32, 1, 32, 32, 30);
  pgGrad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  pgGrad.addColorStop(0.35, 'rgba(255, 225, 165, 0.8)');
  pgGrad.addColorStop(1, 'rgba(255, 140, 40, 0)');
  pgCtx.fillStyle = pgGrad;
  pgCtx.fillRect(0, 0, 64, 64);
  const particleGlow = new THREE.CanvasTexture(pgCanvas);
  particleGlow.colorSpace = THREE.SRGBColorSpace;

  // 7. Monkey Warrior Layered Fur Albedo & Bump (for Untitled_0319d218.png)
  const furCanvas = document.createElement('canvas');
  furCanvas.width = 256;
  furCanvas.height = 256;
  const fCtx = furCanvas.getContext('2d')!;
  fCtx.fillStyle = '#5c402c';
  fCtx.fillRect(0, 0, 256, 256);

  const furBumpCanvas = document.createElement('canvas');
  furBumpCanvas.width = 256;
  furBumpCanvas.height = 256;
  const fbCtx = furBumpCanvas.getContext('2d')!;
  fbCtx.fillStyle = '#707070';
  fbCtx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 2400; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const len = 10 + Math.random() * 18;
    const sway = (Math.random() - 0.5) * 4;
    const lum = Math.random();
    if (lum > 0.7) {
      fCtx.strokeStyle = 'rgba(148, 108, 72, 0.65)';
      fbCtx.strokeStyle = 'rgba(220,220,220,0.6)';
    } else if (lum > 0.35) {
      fCtx.strokeStyle = 'rgba(104, 72, 46, 0.65)';
      fbCtx.strokeStyle = 'rgba(155,155,155,0.5)';
    } else {
      fCtx.strokeStyle = 'rgba(54, 34, 22, 0.7)';
      fbCtx.strokeStyle = 'rgba(65,65,65,0.6)';
    }
    fCtx.lineWidth = 1.4;
    fCtx.beginPath();
    fCtx.moveTo(x, y);
    fCtx.lineTo(x + sway, y + len);
    fCtx.stroke();

    fbCtx.lineWidth = 1.5;
    fbCtx.beginPath();
    fbCtx.moveTo(x, y);
    fbCtx.lineTo(x + sway, y + len);
    fbCtx.stroke();
  }
  const furAlbedo = new THREE.CanvasTexture(furCanvas);
  furAlbedo.wrapS = THREE.RepeatWrapping;
  furAlbedo.wrapT = THREE.RepeatWrapping;
  furAlbedo.colorSpace = THREE.SRGBColorSpace;
  furAlbedo.anisotropy = maxAnisotropy;

  const furBump = new THREE.CanvasTexture(furBumpCanvas);
  furBump.wrapS = THREE.RepeatWrapping;
  furBump.wrapT = THREE.RepeatWrapping;
  furBump.colorSpace = THREE.NoColorSpace;
  furBump.anisotropy = maxAnisotropy;

  // 8. Gold Lamellar Armor Scale Albedo & Bump (for Monkey Warrior skirt/tassets)
  const gsCanvas = document.createElement('canvas');
  gsCanvas.width = 256;
  gsCanvas.height = 256;
  const gsCtx = gsCanvas.getContext('2d')!;
  gsCtx.fillStyle = '#14110f';
  gsCtx.fillRect(0, 0, 256, 256);

  const gsBumpCanvas = document.createElement('canvas');
  gsBumpCanvas.width = 256;
  gsBumpCanvas.height = 256;
  const gsbCtx = gsBumpCanvas.getContext('2d')!;
  gsbCtx.fillStyle = '#202020';
  gsbCtx.fillRect(0, 0, 256, 256);

  const cols = 8;
  const rows = 10;
  const cw = 256 / cols;
  const rh = 256 / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const px = c * cw + 3;
      const py = r * rh + 3;
      const grad = gsCtx.createLinearGradient(px, py, px, py + rh - 6);
      grad.addColorStop(0, '#f3ca6b');
      grad.addColorStop(0.55, '#b88224');
      grad.addColorStop(1, '#5e3d0f');
      gsCtx.fillStyle = grad;
      gsCtx.beginPath();
      gsCtx.roundRect(px, py, cw - 6, rh - 6, 4);
      gsCtx.fill();

      gsbCtx.fillStyle = '#d8d8d8';
      gsbCtx.beginPath();
      gsbCtx.roundRect(px, py, cw - 6, rh - 6, 4);
      gsbCtx.fill();
    }
  }
  const goldScaleAlbedo = new THREE.CanvasTexture(gsCanvas);
  goldScaleAlbedo.wrapS = THREE.RepeatWrapping;
  goldScaleAlbedo.wrapT = THREE.RepeatWrapping;
  goldScaleAlbedo.colorSpace = THREE.SRGBColorSpace;
  goldScaleAlbedo.anisotropy = maxAnisotropy;

  const goldScaleBump = new THREE.CanvasTexture(gsBumpCanvas);
  goldScaleBump.wrapS = THREE.RepeatWrapping;
  goldScaleBump.wrapT = THREE.RepeatWrapping;
  goldScaleBump.colorSpace = THREE.NoColorSpace;
  goldScaleBump.anisotropy = maxAnisotropy;

  // 9. Teal-Cyan Dragon Kirin Scale Albedo & Bump (for images_da33725a.jfif)
  const dsCanvas = document.createElement('canvas');
  dsCanvas.width = 512;
  dsCanvas.height = 512;
  const dsCtx = dsCanvas.getContext('2d')!;
  dsCtx.fillStyle = '#0e3640';
  dsCtx.fillRect(0, 0, 512, 512);

  const dsBumpCanvas = document.createElement('canvas');
  dsBumpCanvas.width = 512;
  dsBumpCanvas.height = 512;
  const dsbCtx = dsBumpCanvas.getContext('2d')!;
  dsbCtx.fillStyle = '#303030';
  dsbCtx.fillRect(0, 0, 512, 512);

  const sr = 18;
  for (let y = -sr; y < 512 + sr; y += sr * 1.15) {
    const rowIdx = Math.round(y / (sr * 1.15));
    const offset = rowIdx % 2 === 0 ? 0 : sr;
    for (let x = -sr; x < 512 + sr; x += sr * 2) {
      const cx2 = x + offset;
      const g = dsCtx.createRadialGradient(cx2, y - 4, 2, cx2, y, sr * 1.15);
      g.addColorStop(0, '#4bc6c9');
      g.addColorStop(0.55, '#1d7682');
      g.addColorStop(0.88, '#0b2d38');
      g.addColorStop(1, '#061a22');
      dsCtx.fillStyle = g;
      dsCtx.beginPath();
      dsCtx.arc(cx2, y, sr * 1.05, 0, Math.PI * 2);
      dsCtx.fill();

      const bg = dsbCtx.createRadialGradient(cx2, y - 4, 2, cx2, y, sr * 1.1);
      bg.addColorStop(0, '#f0f0f0');
      bg.addColorStop(0.7, '#909090');
      bg.addColorStop(1, '#181818');
      dsbCtx.fillStyle = bg;
      dsbCtx.beginPath();
      dsbCtx.arc(cx2, y, sr * 1.05, 0, Math.PI * 2);
      dsbCtx.fill();
    }
  }
  const dragonScaleAlbedo = new THREE.CanvasTexture(dsCanvas);
  dragonScaleAlbedo.wrapS = THREE.RepeatWrapping;
  dragonScaleAlbedo.wrapT = THREE.RepeatWrapping;
  dragonScaleAlbedo.repeat.set(3, 2);
  dragonScaleAlbedo.colorSpace = THREE.SRGBColorSpace;
  dragonScaleAlbedo.anisotropy = maxAnisotropy;

  const dragonScaleBump = new THREE.CanvasTexture(dsBumpCanvas);
  dragonScaleBump.wrapS = THREE.RepeatWrapping;
  dragonScaleBump.wrapT = THREE.RepeatWrapping;
  dragonScaleBump.repeat.set(3, 2);
  dragonScaleBump.colorSpace = THREE.NoColorSpace;
  dragonScaleBump.anisotropy = maxAnisotropy;

  // 10. Silver-Cream / Pale Teal Mane Texture
  const mnCanvas = document.createElement('canvas');
  mnCanvas.width = 256;
  mnCanvas.height = 256;
  const mnCtx = mnCanvas.getContext('2d')!;
  const mnGrad = mnCtx.createLinearGradient(0, 0, 0, 256);
  mnGrad.addColorStop(0, '#cfe3dc');
  mnGrad.addColorStop(0.45, '#729496');
  mnGrad.addColorStop(1, '#263a42');
  mnCtx.fillStyle = mnGrad;
  mnCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 650; i++) {
    const x = Math.random() * 256;
    mnCtx.strokeStyle = i % 2 === 0 ? 'rgba(235, 248, 245, 0.35)' : 'rgba(20, 42, 48, 0.35)';
    mnCtx.lineWidth = 1.2 + Math.random() * 1.5;
    mnCtx.beginPath();
    mnCtx.moveTo(x, 0);
    mnCtx.bezierCurveTo(x + 8, 90, x - 8, 170, x + 4, 256);
    mnCtx.stroke();
  }
  const maneAlbedo = new THREE.CanvasTexture(mnCanvas);
  maneAlbedo.colorSpace = THREE.SRGBColorSpace;
  maneAlbedo.anisotropy = maxAnisotropy;

  // 11. Indonesian Alun-Alun Paving Block Albedo & Bump (for map_7eb45677.jpg)
  const pvCanvas = document.createElement('canvas');
  pvCanvas.width = 512;
  pvCanvas.height = 512;
  const pvCtx = pvCanvas.getContext('2d')!;
  pvCtx.fillStyle = '#5c5853';
  pvCtx.fillRect(0, 0, 512, 512);

  const pvBumpCanvas = document.createElement('canvas');
  pvBumpCanvas.width = 512;
  pvBumpCanvas.height = 512;
  const pvbCtx = pvBumpCanvas.getContext('2d')!;
  pvbCtx.fillStyle = '#383838';
  pvbCtx.fillRect(0, 0, 512, 512);

  // Interlocking concrete brick paving blocks
  const bW = 32;
  const bH = 16;
  for (let row = 0; row < 512 / bH; row++) {
    const offset = row % 2 === 0 ? 0 : bW / 2;
    for (let col = -1; col < 512 / bW + 1; col++) {
      const bx = col * bW + offset;
      const by = row * bH;
      const shade = 112 + Math.floor((Math.random() - 0.5) * 26);
      const warm = Math.floor((Math.random() - 0.3) * 10);
      pvCtx.fillStyle = `rgb(${shade + warm}, ${shade + Math.floor(warm * 0.6)}, ${shade - 4})`;
      pvCtx.fillRect(bx + 1.2, by + 1.2, bW - 2.4, bH - 2.4);

      const bv = 175 + Math.floor((Math.random() - 0.5) * 35);
      pvbCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      pvbCtx.fillRect(bx + 1.5, by + 1.5, bW - 3, bH - 3);
    }
  }
  // Subtle sandy/dusty patches & weathered tire marks like the real plaza
  for (let i = 0; i < 36; i++) {
    const px = Math.random() * 512;
    const py = Math.random() * 512;
    const pr = 18 + Math.random() * 55;
    const pg = pvCtx.createRadialGradient(px, py, 2, px, py, pr);
    if (i % 3 === 0) {
      pg.addColorStop(0, 'rgba(132, 118, 98, 0.28)');
      pg.addColorStop(1, 'rgba(132, 118, 98, 0)');
    } else {
      pg.addColorStop(0, 'rgba(66, 62, 58, 0.22)');
      pg.addColorStop(1, 'rgba(66, 62, 58, 0)');
    }
    pvCtx.fillStyle = pg;
    pvCtx.beginPath();
    pvCtx.arc(px, py, pr, 0, Math.PI * 2);
    pvCtx.fill();
  }
  // Micro grit speckle
  for (let i = 0; i < 3200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 60 + Math.floor(Math.random() * 100);
    pvCtx.fillStyle = `rgba(${v},${v - 2},${v - 5},0.16)`;
    pvCtx.fillRect(x, y, 2, 2);
  }
  const pavingAlbedo = new THREE.CanvasTexture(pvCanvas);
  pavingAlbedo.wrapS = THREE.RepeatWrapping;
  pavingAlbedo.wrapT = THREE.RepeatWrapping;
  pavingAlbedo.repeat.set(42, 42);
  pavingAlbedo.colorSpace = THREE.SRGBColorSpace;
  pavingAlbedo.anisotropy = maxAnisotropy;

  const pavingBump = new THREE.CanvasTexture(pvBumpCanvas);
  pavingBump.wrapS = THREE.RepeatWrapping;
  pavingBump.wrapT = THREE.RepeatWrapping;
  pavingBump.repeat.set(42, 42);
  pavingBump.colorSpace = THREE.NoColorSpace;
  pavingBump.anisotropy = maxAnisotropy;

  // 12. Weathered Concrete Water Tower Texture (Menara Air)
  const wtCanvas = document.createElement('canvas');
  wtCanvas.width = 512;
  wtCanvas.height = 512;
  const wtCtx = wtCanvas.getContext('2d')!;
  wtCtx.fillStyle = '#5c5b5d';
  wtCtx.fillRect(0, 0, 512, 512);

  const wtBumpCanvas = document.createElement('canvas');
  wtBumpCanvas.width = 512;
  wtBumpCanvas.height = 512;
  const wtbCtx = wtBumpCanvas.getContext('2d')!;
  wtbCtx.fillStyle = '#909090';
  wtbCtx.fillRect(0, 0, 512, 512);

  // Panel grid seams (characteristic ribbed PDAM tower panels)
  wtCtx.strokeStyle = 'rgba(28, 28, 32, 0.55)';
  wtCtx.lineWidth = 3;
  wtbCtx.strokeStyle = '#383838';
  wtbCtx.lineWidth = 4;
  for (let x = 0; x <= 512; x += 32) {
    wtCtx.beginPath();
    wtCtx.moveTo(x, 0);
    wtCtx.lineTo(x, 512);
    wtCtx.stroke();
    wtbCtx.beginPath();
    wtbCtx.moveTo(x, 0);
    wtbCtx.lineTo(x, 512);
    wtbCtx.stroke();
  }
  for (let y = 0; y <= 512; y += 42) {
    wtCtx.beginPath();
    wtCtx.moveTo(0, y);
    wtCtx.lineTo(512, y);
    wtCtx.stroke();
    wtbCtx.beginPath();
    wtbCtx.moveTo(0, y);
    wtbCtx.lineTo(512, y);
    wtbCtx.stroke();
  }
  // Vertical rainwater weathering streaks
  for (let i = 0; i < 95; i++) {
    const sx = Math.random() * 512;
    const sw = 4 + Math.random() * 14;
    const sh = 90 + Math.random() * 422;
    const sg = wtCtx.createLinearGradient(sx, 0, sx, sh);
    sg.addColorStop(0, 'rgba(26, 26, 28, 0.58)');
    sg.addColorStop(0.6, 'rgba(38, 36, 36, 0.28)');
    sg.addColorStop(1, 'rgba(38, 36, 36, 0)');
    wtCtx.fillStyle = sg;
    wtCtx.fillRect(sx, 0, sw, sh);
  }
  for (let i = 0; i < 1800; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 50 + Math.floor(Math.random() * 85);
    wtCtx.fillStyle = `rgba(${v},${v},${v + 2},0.18)`;
    wtCtx.fillRect(x, y, 3, 3);
  }
  const waterTowerAlbedo = new THREE.CanvasTexture(wtCanvas);
  waterTowerAlbedo.wrapS = THREE.RepeatWrapping;
  waterTowerAlbedo.wrapT = THREE.RepeatWrapping;
  waterTowerAlbedo.colorSpace = THREE.SRGBColorSpace;
  waterTowerAlbedo.anisotropy = maxAnisotropy;

  const waterTowerBump = new THREE.CanvasTexture(wtBumpCanvas);
  waterTowerBump.wrapS = THREE.RepeatWrapping;
  waterTowerBump.wrapT = THREE.RepeatWrapping;
  waterTowerBump.colorSpace = THREE.NoColorSpace;
  waterTowerBump.anisotropy = maxAnisotropy;

  // 13. Mosque Teal-Green & White Diamond Mosaic Dome Texture (Kubah)
  const dmCanvas = document.createElement('canvas');
  dmCanvas.width = 512;
  dmCanvas.height = 512;
  const dmCtx = dmCanvas.getContext('2d')!;
  dmCtx.fillStyle = '#0e6f70';
  dmCtx.fillRect(0, 0, 512, 512);

  const dCols = 16;
  const dRows = 10;
  const dw = 512 / dCols;
  const dh = 512 / dRows;
  for (let r = 0; r < dRows; r++) {
    for (let c = 0; c < dCols; c++) {
      const cx3 = c * dw + dw / 2;
      const cy3 = r * dh + dh / 2;
      // Outer white diamond border
      dmCtx.fillStyle = '#dce7ea';
      dmCtx.beginPath();
      dmCtx.moveTo(cx3, cy3 - dh * 0.48);
      dmCtx.lineTo(cx3 + dw * 0.48, cy3);
      dmCtx.lineTo(cx3, cy3 + dh * 0.48);
      dmCtx.lineTo(cx3 - dw * 0.48, cy3);
      dmCtx.closePath();
      dmCtx.fill();

      // Inner deep teal diamond
      dmCtx.fillStyle = r % 2 === 0 ? '#0c6b6d' : '#13827a';
      dmCtx.beginPath();
      dmCtx.moveTo(cx3, cy3 - dh * 0.34);
      dmCtx.lineTo(cx3 + dw * 0.34, cy3);
      dmCtx.lineTo(cx3, cy3 + dh * 0.34);
      dmCtx.lineTo(cx3 - dw * 0.34, cy3);
      dmCtx.closePath();
      dmCtx.fill();

      // Crisp pale dot center
      dmCtx.fillStyle = '#cfe4e4';
      dmCtx.beginPath();
      dmCtx.arc(cx3, cy3, 3.2, 0, Math.PI * 2);
      dmCtx.fill();
    }
  }
  const domeAlbedo = new THREE.CanvasTexture(dmCanvas);
  domeAlbedo.wrapS = THREE.RepeatWrapping;
  domeAlbedo.wrapT = THREE.RepeatWrapping;
  domeAlbedo.repeat.set(2, 1);
  domeAlbedo.colorSpace = THREE.SRGBColorSpace;
  domeAlbedo.anisotropy = maxAnisotropy;

  // 14. Bright Cloudy Blue Sky Dome Gradient (Langit Biru Berawan, NO fog)
  const skyCanvas = document.createElement('canvas');
  skyCanvas.width = 1024;
  skyCanvas.height = 512;
  const skCtx = skyCanvas.getContext('2d')!;
  const skGrad = skCtx.createLinearGradient(0, 0, 0, 512);
  skGrad.addColorStop(0.0, '#1857aa');
  skGrad.addColorStop(0.22, '#347ed4');
  skGrad.addColorStop(0.42, '#6cb0ee');
  skGrad.addColorStop(0.54, '#b8ddf8');
  skGrad.addColorStop(0.61, '#dfeffc');
  skGrad.addColorStop(0.68, '#8faac4');
  skGrad.addColorStop(1.0, '#4f6275');
  skCtx.fillStyle = skGrad;
  skCtx.fillRect(0, 0, 1024, 512);

  // Warm crisp sun halo on the upper-left sky
  const sunGlow = skCtx.createRadialGradient(270, 175, 10, 270, 175, 170);
  sunGlow.addColorStop(0, 'rgba(255, 253, 240, 0.92)');
  sunGlow.addColorStop(0.28, 'rgba(255, 248, 220, 0.45)');
  sunGlow.addColorStop(1, 'rgba(255, 248, 220, 0)');
  skCtx.fillStyle = sunGlow;
  skCtx.fillRect(0, 0, 1024, 512);

  // Layered fluffy white cumulus cloud banks with soft blue-gray undersides
  const drawCloudPuff = (cx4: number, cy4: number, scale: number) => {
    // Shaded underside
    for (let p = 0; p < 5; p++) {
      const ox = (p - 2) * 19 * scale;
      const oy = (6 + Math.sin(p * 1.4) * 3) * scale;
      const r = (18 + (p === 2 ? 8 : 2)) * scale;
      const ug = skCtx.createRadialGradient(cx4 + ox, cy4 + oy, r * 0.1, cx4 + ox, cy4 + oy, r);
      ug.addColorStop(0, 'rgba(176, 198, 224, 0.72)');
      ug.addColorStop(1, 'rgba(176, 198, 224, 0)');
      skCtx.fillStyle = ug;
      skCtx.beginPath();
      skCtx.arc(cx4 + ox, cy4 + oy, r, 0, Math.PI * 2);
      skCtx.fill();
    }
    // Bright sunlit white puffs
    for (let p = 0; p < 6; p++) {
      const ox = (p - 2.5) * 17 * scale + (Math.random() - 0.5) * 6;
      const oy = (Math.random() - 0.5) * 8 * scale - (p === 2 || p === 3 ? 7 : 1) * scale;
      const r = (17 + (p === 2 || p === 3 ? 11 : Math.random() * 6)) * scale;
      const cg = skCtx.createRadialGradient(cx4 + ox, cy4 + oy - r * 0.18, r * 0.1, cx4 + ox, cy4 + oy, r);
      cg.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
      cg.addColorStop(0.65, 'rgba(244, 249, 255, 0.78)');
      cg.addColorStop(1, 'rgba(244, 249, 255, 0)');
      skCtx.fillStyle = cg;
      skCtx.beginPath();
      skCtx.arc(cx4 + ox, cy4 + oy, r, 0, Math.PI * 2);
      skCtx.fill();
    }
  };

  for (let i = 0; i < 20; i++) {
    const cx4 = (i / 20) * 1024 + (Math.random() - 0.5) * 40;
    const cy4 = 105 + Math.random() * 140;
    const scale = 0.65 + Math.random() * 0.85;
    drawCloudPuff(cx4, cy4, scale);
    // Wrap seamlessly at edges
    if (cx4 < 90) drawCloudPuff(cx4 + 1024, cy4, scale);
    if (cx4 > 934) drawCloudPuff(cx4 - 1024, cy4, scale);
  }
  const skyMap = new THREE.CanvasTexture(skyCanvas);
  skyMap.colorSpace = THREE.SRGBColorSpace;
  skyMap.anisotropy = maxAnisotropy;

  // 15. Troll Mottled Olive-Ochre Skin Albedo & Bump (exact palette of images__1__0d1b0073.jfif)
  const tsCanvas = document.createElement('canvas');
  tsCanvas.width = 512;
  tsCanvas.height = 512;
  const tsCtx = tsCanvas.getContext('2d')!;
  tsCtx.fillStyle = '#5f5627';
  tsCtx.fillRect(0, 0, 512, 512);

  const tsBumpCanvas = document.createElement('canvas');
  tsBumpCanvas.width = 512;
  tsBumpCanvas.height = 512;
  const tsbCtx = tsBumpCanvas.getContext('2d')!;
  tsbCtx.fillStyle = '#707070';
  tsbCtx.fillRect(0, 0, 512, 512);

  // Broad muscular shading blotches (warm ochre highlights & deep olive-brown creases)
  for (let i = 0; i < 65; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 24 + Math.random() * 64;
    const g = tsCtx.createRadialGradient(x, y, 2, x, y, r);
    if (i % 2 === 0) {
      g.addColorStop(0, 'rgba(138, 120, 48, 0.34)');
      g.addColorStop(1, 'rgba(138, 120, 48, 0)');
    } else {
      g.addColorStop(0, 'rgba(42, 36, 16, 0.38)');
      g.addColorStop(1, 'rgba(42, 36, 16, 0)');
    }
    tsCtx.fillStyle = g;
    tsCtx.beginPath();
    tsCtx.arc(x, y, r, 0, Math.PI * 2);
    tsCtx.fill();
  }

  // Signature pebbled reptilian/warty mottled olive-brown spots across shoulders/arms/thighs
  for (let i = 0; i < 820; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const rx = 2.5 + Math.random() * 6.5;
    const ry = 2.0 + Math.random() * 4.5;
    const rot = Math.random() * Math.PI;
    const dark = Math.random() > 0.36;
    tsCtx.save();
    tsCtx.translate(x, y);
    tsCtx.rotate(rot);
    tsCtx.fillStyle = dark ? 'rgba(54, 44, 18, 0.48)' : 'rgba(162, 144, 62, 0.32)';
    tsCtx.beginPath();
    tsCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    tsCtx.fill();
    tsCtx.restore();

    tsbCtx.save();
    tsbCtx.translate(x, y);
    tsbCtx.rotate(rot);
    tsbCtx.fillStyle = dark ? 'rgba(205,205,205,0.52)' : 'rgba(165,165,165,0.45)';
    tsbCtx.beginPath();
    tsbCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    tsbCtx.fill();
    tsbCtx.restore();
  }

  // Fine skin pore grain & wrinkle creases
  for (let i = 0; i < 2600; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 50 + Math.floor(Math.random() * 60);
    tsCtx.fillStyle = `rgba(${v + 24}, ${v + 18}, ${Math.floor(v * 0.45)}, 0.14)`;
    tsCtx.fillRect(x, y, 2.2, 2.2);
    tsbCtx.fillStyle = `rgba(${v + 70},${v + 70},${v + 70},0.22)`;
    tsbCtx.fillRect(x, y, 2, 2);
  }
  const trollSkinAlbedo = new THREE.CanvasTexture(tsCanvas);
  trollSkinAlbedo.wrapS = THREE.RepeatWrapping;
  trollSkinAlbedo.wrapT = THREE.RepeatWrapping;
  trollSkinAlbedo.colorSpace = THREE.SRGBColorSpace;
  trollSkinAlbedo.anisotropy = maxAnisotropy;

  const trollSkinBump = new THREE.CanvasTexture(tsBumpCanvas);
  trollSkinBump.wrapS = THREE.RepeatWrapping;
  trollSkinBump.wrapT = THREE.RepeatWrapping;
  trollSkinBump.colorSpace = THREE.NoColorSpace;
  trollSkinBump.anisotropy = maxAnisotropy;

  // 16. Troll Chest Skin Variant (with iconic X-scar across right pectoral & claw marks)
  const tcCanvas = document.createElement('canvas');
  tcCanvas.width = 512;
  tcCanvas.height = 512;
  const tcCtx = tcCanvas.getContext('2d')!;
  tcCtx.drawImage(tsCanvas, 0, 0);
  // Subtle X-shaped battle scar
  tcCtx.lineCap = 'round';
  tcCtx.strokeStyle = 'rgba(42, 34, 14, 0.55)';
  tcCtx.lineWidth = 7;
  tcCtx.beginPath();
  tcCtx.moveTo(215, 220);
  tcCtx.lineTo(295, 310);
  tcCtx.moveTo(290, 215);
  tcCtx.lineTo(222, 312);
  tcCtx.stroke();
  tcCtx.strokeStyle = 'rgba(182, 162, 92, 0.72)';
  tcCtx.lineWidth = 3;
  tcCtx.beginPath();
  tcCtx.moveTo(215, 220);
  tcCtx.lineTo(295, 310);
  tcCtx.moveTo(290, 215);
  tcCtx.lineTo(222, 312);
  tcCtx.stroke();
  const trollChestAlbedo = new THREE.CanvasTexture(tcCanvas);
  trollChestAlbedo.colorSpace = THREE.SRGBColorSpace;
  trollChestAlbedo.anisotropy = maxAnisotropy;

  // 17. Rough-Hewn Dark Stone/Iron War Hammer Texture
  const thCanvas = document.createElement('canvas');
  thCanvas.width = 512;
  thCanvas.height = 512;
  const thCtx = thCanvas.getContext('2d')!;
  thCtx.fillStyle = '#47433e';
  thCtx.fillRect(0, 0, 512, 512);

  const thBumpCanvas = document.createElement('canvas');
  thBumpCanvas.width = 512;
  thBumpCanvas.height = 512;
  const thbCtx = thBumpCanvas.getContext('2d')!;
  thbCtx.fillStyle = '#808080';
  thbCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const w = 2 + Math.random() * 6;
    const v = 36 + Math.floor(Math.random() * 68);
    thCtx.fillStyle = `rgb(${v + 4}, ${v + 1}, ${v - 2})`;
    thCtx.fillRect(x, y, w, w * 0.7);
    const bv = 55 + Math.floor(Math.random() * 145);
    thbCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    thbCtx.fillRect(x, y, w, w * 0.7);
  }
  // Battle nicks, chipped cracks & rusted grime
  for (let i = 0; i < 28; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    thCtx.strokeStyle = i % 3 === 0 ? 'rgba(130, 128, 122, 0.45)' : 'rgba(22, 18, 15, 0.65)';
    thCtx.lineWidth = 1.5 + Math.random() * 2.5;
    thCtx.beginPath();
    thCtx.moveTo(x, y);
    thCtx.lineTo(x + (Math.random() - 0.5) * 65, y + (Math.random() - 0.5) * 65);
    thCtx.stroke();
    thbCtx.strokeStyle = '#1a1a1a';
    thbCtx.lineWidth = 2.5;
    thbCtx.beginPath();
    thbCtx.moveTo(x, y);
    thbCtx.lineTo(x + (Math.random() - 0.5) * 65, y + (Math.random() - 0.5) * 65);
    thbCtx.stroke();
  }
  const trollHammerAlbedo = new THREE.CanvasTexture(thCanvas);
  trollHammerAlbedo.colorSpace = THREE.SRGBColorSpace;
  trollHammerAlbedo.anisotropy = maxAnisotropy;

  const trollHammerBump = new THREE.CanvasTexture(thBumpCanvas);
  trollHammerBump.colorSpace = THREE.NoColorSpace;
  trollHammerBump.anisotropy = maxAnisotropy;

  return {
    stoneAlbedo,
    stoneBump,
    mandalaAlbedo,
    bronzeAlbedo,
    contactShadow,
    particleGlow,
    furAlbedo,
    furBump,
    goldScaleAlbedo,
    goldScaleBump,
    dragonScaleAlbedo,
    dragonScaleBump,
    maneAlbedo,
    pavingAlbedo,
    pavingBump,
    waterTowerAlbedo,
    waterTowerBump,
    domeAlbedo,
    skyMap,
    trollSkinAlbedo,
    trollSkinBump,
    trollChestAlbedo,
    trollHammerAlbedo,
    trollHammerBump,
    dispose: () => {
      stoneAlbedo.dispose();
      stoneBump.dispose();
      mandalaAlbedo.dispose();
      bronzeAlbedo.dispose();
      contactShadow.dispose();
      particleGlow.dispose();
      furAlbedo.dispose();
      furBump.dispose();
      goldScaleAlbedo.dispose();
      goldScaleBump.dispose();
      dragonScaleAlbedo.dispose();
      dragonScaleBump.dispose();
      maneAlbedo.dispose();
      pavingAlbedo.dispose();
      pavingBump.dispose();
      waterTowerAlbedo.dispose();
      waterTowerBump.dispose();
      domeAlbedo.dispose();
      skyMap.dispose();
      trollSkinAlbedo.dispose();
      trollSkinBump.dispose();
      trollChestAlbedo.dispose();
      trollHammerAlbedo.dispose();
      trollHammerBump.dispose();
    },
  };
}
