import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EQUIPMENT_RECIPES } from '../data/progressionData';
import {
  GamePhase,
  HudSnapshot,
  NpcQuestState,
  PlayerProgression,
  TimeOfDay,
  TransformationId,
  WeatherMode,
} from '../types/game';
import { soundEngine } from './audio';
import {
  BossRig,
  buildBossBataraKala,
  buildBossTrollKala,
  buildProtagonist,
  buildSacredWorld,
  buildSpiritEnemy,
  EnemyRig,
  ProtagonistRig,
  WorldRefs,
} from './models';
import { createProceduralTextures, ProceduralTextureSet } from './textures';

// Pre-allocated math helpers (Zero GC in tick loop)
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _camTarget = new THREE.Vector3();
const _camGoal = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();

interface ParticleItem {
  active: boolean;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  color: THREE.Color;
}

interface BossProjectile {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
}

interface EnemyEntity {
  id: string;
  rig: EnemyRig;
  home: THREE.Vector3;
  hp: number;
  maxHp: number;
  alive: boolean;
  respawnTimer: number;
  attackTimer: number;
  windupTimer: number;
  windupDuration: number;
  hitFlash: number;
  didHitThisSwing: boolean;
}

export interface EngineCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onOpenShrine: () => void;
  onOpenNpcDialogue: () => void;
  onCollectiblePicked: (title: string, lore: string) => void;
  onGameEnd: (result: 'victory' | 'gameover', endingName?: string) => void;
  onLevel2Unlocked?: () => void;
}

export class GameEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private textures: ProceduralTextureSet;
  private isSoftwareGl: boolean;

  private keyLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private rimLight!: THREE.DirectionalLight;
  private world!: WorldRefs;
  private playerRig!: ProtagonistRig;
  private kirinBossRig!: BossRig;
  private trollBossRig!: BossRig;
  private bossRig!: BossRig;
  private enemies: EnemyEntity[] = [];
  private projectiles: BossProjectile[] = [];
  private playerProjectiles: Array<{ mesh: THREE.Mesh; vel: THREE.Vector3; life: number; dmg: number }> = [];
  private shockwaves: Array<{ mesh: THREE.Mesh; life: number; maxLife: number; maxScale: number }> = [];
  private afterimages: Array<{ mesh: THREE.Group; life: number }> = [];

  // Particle system
  private particlePoints!: THREE.Points;
  private particles: ParticleItem[] = [];
  private particlePositions!: Float32Array;
  private particleColors!: Float32Array;
  private ambientPoints!: THREE.Points;
  private ambientPositions!: Float32Array;

  // Game Loop State
  private frameId = 0;
  private disposed = false;
  private clock = new THREE.Clock();
  private phase: GamePhase = 'title';
  private pausedModalOpen = false;
  private titleOrbitAngle = 0.65;

  // Time & Feel
  private hitstopTimer = 0;
  private slowMoTimer = 0;
  private shakeIntensity = 0;
  private hudThrottle = 0;

  // Weather & Lighting
  private weather: WeatherMode = 'clear';
  private timeOfDay: TimeOfDay = 'dusk';

  // Camera
  private camYaw = 0;
  private camPitch = 0.38;
  private lockOnActive = false;
  private isDraggingCam = false;
  private lastPointerX = 0;
  private lastPointerY = 0;

  // Input State (Continuous vs Edge-Triggered + Mobile Virtual Stick)
  private heldKeys = new Set<string>();
  private virtualMoveForward = 0;
  private virtualMoveRight = 0;
  private camTouchId: number | null = null;
  private lastTouchX = 0;
  private lastTouchY = 0;
  private queuedLight = false;
  private queuedHeavy = false;

  // Progression (synced from React)
  private progression: PlayerProgression = {
    unlockedSkills: [],
    equippedWeaponId: 'wpn_bamboo',
    equippedArmorId: 'arm_traveler',
    equippedRelicId: 'rel_none',
    ownedEquipmentIds: ['wpn_bamboo', 'arm_traveler', 'rel_none'],
    essence: 0,
    relicShards: 0,
    ngPlusLevel: 0,
    highScore: 0,
    level2Unlocked: false,
  };

  // Player Combat State
  private playerPos = new THREE.Vector3(0, 0, 32);
  private playerYaw = Math.PI;
  private hp = 120;
  private maxHp = 120;
  private stamina = 100;
  private maxStamina = 100;
  private energy = 100;
  private maxEnergy = 100;
  private focus = 0;
  private maxFocus = 100;
  private score = 0;
  private comboCount = 0;
  private comboScoreTimer = 0;
  private healsLeft = 3;
  private maxHeals = 3;
  private activeForm: TransformationId = 'human';
  private formTimer = 0;
  private formCooldowns = { garuda: 0, kurma: 0, naga: 0 };
  private skillCooldowns = { spin: 0, dash: 0, shield: 0 };
  private shieldTimer = 0;
  private shieldMesh!: THREE.Mesh;

  private actionState:
    | 'idle'
    | 'light'
    | 'heavy'
    | 'dodge'
    | 'parry'
    | 'ultimate'
    | 'hurt' = 'idle';
  private actionTimer = 0;
  private actionDuration = 0;
  private comboStep = 0;
  private comboResetTimer = 0;
  private didStrikeThisAction = false;
  private iframeTimer = 0;
  private perfectDodgeTriggeredThisDodge = false;
  private parryWindowTimer = 0;
  private counterReadyTimer = 0;
  private playerHitFlash = 0;

  // Boss Combat State
  private bossLevel: 1 | 2 = 1;
  private bossActive = false;
  private bossPos = new THREE.Vector3(0, 0, -5);
  private bossYaw = 0;
  private bossHp = 1000;
  private bossMaxHp = 1000;
  private bossPosture = 0;
  private bossMaxPosture = 120;
  private bossPhase: 1 | 2 = 1;
  private bossState:
    | 'dormant'
    | 'idle'
    | 'windup'
    | 'strike'
    | 'recover'
    | 'staggered'
    | 'phase_transition'
    | 'dead' = 'dormant';
  private bossTimer = 0;
  private bossAttackKind: 'slash' | 'slam' | 'spin' | 'flurry' | 'meteor' | 'orbs' = 'slash';
  private bossFlurryCount = 0;
  private bossDidHitThisSwing = false;
  private bossHitFlash = 0;
  private bossParriedCount = 0;

  // Quest & UI Banners
  private quest: NpcQuestState = {
    talkedToHermit: false,
    spiritsDefeated: 0,
    spiritsRequired: 3,
    relicsFound: 0,
    relicsTotal: 3,
    bossDefeated: false,
    questClaimed: false,
  };
  private interactPrompt: string | null = null;
  private combatBanner: string | null = null;
  private combatBannerTimer = 0;
  private endingUnlocked: string | null = null;

  constructor(container: HTMLElement, callbacks: EngineCallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    // 1. Software WebGL Guard
    this.isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(56, width / height, 0.2, 700);

    // 2. Mandatory RoomEnvironment reflections
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // 3. Textures & 3-Point Lighting Rig
    this.textures = createProceduralTextures(
      this.isSoftwareGl ? 1 : Math.min(8, this.renderer.capabilities.getMaxAnisotropy()),
    );
    this.setupLighting();
    this.world = buildSacredWorld(this.scene, this.textures, this.isSoftwareGl);
    this.playerPos.set(0, 0, 5.5);
    this.playerRig = buildProtagonist(this.textures);
    this.playerRig.root.position.copy(this.playerPos);
    this.playerRig.root.rotation.y = Math.PI;
    this.scene.add(this.playerRig.root);

    // 3D Translucent Golden Aegis Shield Sphere for Skill [B]
    const shieldGeo = new THREE.SphereGeometry(1.55, 24, 18);
    const shieldMat = new THREE.MeshBasicMaterial({
      color: 0xffd166,
      wireframe: true,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    });
    this.shieldMesh = new THREE.Mesh(shieldGeo, shieldMat);
    this.shieldMesh.position.y = 1.25;
    this.shieldMesh.visible = false;
    this.playerRig.root.add(this.shieldMesh);

    this.kirinBossRig = buildBossBataraKala(this.textures);
    this.kirinBossRig.root.position.copy(this.bossPos);
    this.scene.add(this.kirinBossRig.root);

    this.trollBossRig = buildBossTrollKala(this.textures);
    this.trollBossRig.root.position.set(0, 0, -5);
    this.trollBossRig.root.visible = false;
    this.scene.add(this.trollBossRig.root);

    this.bossRig = this.kirinBossRig;

    this.spawnCourtyardEnemies();
    this.setupParticles();
    this.applyAtmosphere();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.clock.start();
    this.tick();
  }

  private setupLighting() {
    this.hemiLight = new THREE.HemisphereLight(0x94a3b8, 0x292524, 0.72);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xffcf8b, 2.3);
    this.keyLight.position.set(28, 38, 22);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    const d = 38;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.camera.near = 2;
    this.keyLight.shadow.camera.far = 110;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0x60a5fa, 0.85);
    this.rimLight.position.set(-24, 16, -28);
    this.scene.add(this.rimLight);
  }

  private spawnCourtyardEnemies() {
    const spawns: Array<{ kind: 'wraith' | 'buta'; pos: THREE.Vector3 }> = [
      { kind: 'wraith', pos: new THREE.Vector3(18, 0, 26) },
      { kind: 'buta', pos: new THREE.Vector3(-34, 0, 8) },
      { kind: 'wraith', pos: new THREE.Vector3(34, 0, -6) },
      { kind: 'buta', pos: new THREE.Vector3(46, 0, 32) },
      { kind: 'wraith', pos: new THREE.Vector3(-48, 0, -34) },
      { kind: 'buta', pos: new THREE.Vector3(-40, 0, 44) },
    ];
    spawns.forEach((sp, idx) => {
      const rig = buildSpiritEnemy(sp.kind, this.textures);
      rig.root.position.copy(sp.pos);
      this.scene.add(rig.root);
      this.enemies.push({
        id: `enemy_${idx}`,
        rig,
        home: sp.pos.clone(),
        hp: sp.kind === 'buta' ? 210 : 125,
        maxHp: sp.kind === 'buta' ? 210 : 125,
        alive: true,
        respawnTimer: 0,
        attackTimer: 1.5,
        windupTimer: 0,
        windupDuration: sp.kind === 'buta' ? 0.72 : 0.55,
        hitFlash: 0,
        didHitThisSwing: false,
      });
    });
  }

  private setupParticles() {
    // Combat burst particle pool (220)
    const count = 220;
    this.particlePositions = new Float32Array(count * 3);
    this.particleColors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      this.particles.push({
        active: false,
        pos: new THREE.Vector3(0, -50, 0),
        vel: new THREE.Vector3(),
        life: 0,
        maxLife: 1,
        color: new THREE.Color(0xffd166),
      });
      this.particlePositions[i * 3 + 1] = -50;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.particlePositions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(this.particleColors, 3));
    const mat = new THREE.PointsMaterial({
      size: 0.48,
      map: this.textures.particleGlow,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.particlePoints = new THREE.Points(geo, mat);
    this.particlePoints.frustumCulled = false;
    this.scene.add(this.particlePoints);

    // Ambient mist / embers / storm particles (160)
    const ambCount = 160;
    this.ambientPositions = new Float32Array(ambCount * 3);
    for (let i = 0; i < ambCount; i++) {
      this.ambientPositions[i * 3] = (Math.random() - 0.5) * 85;
      this.ambientPositions[i * 3 + 1] = Math.random() * 14 + 0.3;
      this.ambientPositions[i * 3 + 2] = (Math.random() - 0.5) * 85;
    }
    const ambGeo = new THREE.BufferGeometry();
    ambGeo.setAttribute('position', new THREE.BufferAttribute(this.ambientPositions, 3));
    const ambMat = new THREE.PointsMaterial({
      size: 0.32,
      map: this.textures.particleGlow,
      color: 0xffd280,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.ambientPoints = new THREE.Points(ambGeo, ambMat);
    this.ambientPoints.frustumCulled = false;
    this.scene.add(this.ambientPoints);
  }

  private emitParticles(origin: THREE.Vector3, count: number, hexColor: number, speed = 7) {
    let spawned = 0;
    for (let i = 0; i < this.particles.length && spawned < count; i++) {
      const p = this.particles[i];
      if (!p.active) {
        p.active = true;
        p.pos.copy(origin);
        p.pos.y += 0.8 + Math.random() * 0.6;
        const theta = Math.random() * Math.PI * 2;
        const up = 0.25 + Math.random() * 0.9;
        const spd = (0.45 + Math.random() * 0.75) * speed;
        p.vel.set(Math.cos(theta) * spd, up * spd * 0.65, Math.sin(theta) * spd);
        p.life = 0;
        p.maxLife = 0.35 + Math.random() * 0.4;
        p.color.setHex(hexColor);
        spawned++;
      }
    }
  }

  private spawnShockwave(pos: THREE.Vector3, colorHex: number, maxScale: number, duration = 0.5) {
    const geo = new THREE.RingGeometry(0.6, 1.0, 32);
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(pos.x, 0.08, pos.z);
    this.scene.add(mesh);
    this.shockwaves.push({ mesh, life: 0, maxLife: duration, maxScale });
  }

  private spawnAfterimage() {
    const clone = this.playerRig.bodyPivot.clone();
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        (child as THREE.Mesh).material = this.playerRig.afterimageMat;
      }
    });
    clone.position.copy(this.playerPos);
    clone.rotation.y = this.playerYaw;
    this.scene.add(clone);
    this.afterimages.push({ mesh: clone, life: 0.9 });
  }

  public applyAtmosphere() {
    // Fog is strictly disabled for crystal-clear plaza visibility
    this.scene.fog = null;

    let skyColor = 0x5aa4e6;
    let skyTint = 0xffffff;
    let floodEmissive = 0.25;
    let mastIntensity = 4;

    if (this.bossPhase === 2 && this.bossActive) {
      skyColor = 0x6b3a44;
      skyTint = 0xd99188;
      this.keyLight.color.setHex(0xffb59a);
      this.keyLight.intensity = 2.6;
      this.hemiLight.color.setHex(0xf1b2a8);
      this.hemiLight.groundColor.setHex(0x473a36);
      floodEmissive = 2.6;
      mastIntensity = 24;
    } else if (this.timeOfDay === 'dawn') {
      skyColor = 0x7cb8ed;
      skyTint = 0xfff5e6;
      this.keyLight.color.setHex(0xfff1d0);
      this.keyLight.intensity = 2.6;
      this.hemiLight.color.setHex(0xbae6fd);
      this.hemiLight.groundColor.setHex(0x70695f);
      floodEmissive = 0.2;
      mastIntensity = 3;
    } else if (this.timeOfDay === 'night') {
      skyColor = 0x162238;
      skyTint = 0x2d4363;
      this.keyLight.color.setHex(0xb8d0f2);
      this.keyLight.intensity = 1.45;
      this.hemiLight.color.setHex(0x6fa8dc);
      this.hemiLight.groundColor.setHex(0x282d36);
      floodEmissive = 3.2;
      mastIntensity = 36;
    } else {
      // Bright Sunny Cloudy Blue Sky (Langit Biru Berawan)
      skyColor = 0x5aa4e6;
      skyTint = 0xffffff;
      this.keyLight.color.setHex(0xfff8eb);
      this.keyLight.intensity = 2.55;
      this.hemiLight.color.setHex(0x93c5fd);
      this.hemiLight.groundColor.setHex(0x787166);
      floodEmissive = 0.25;
      mastIntensity = 4;
    }

    this.scene.background = new THREE.Color(skyColor);
    if (this.world?.skyDomeMat) {
      this.world.skyDomeMat.color.setHex(skyTint);
    }
    if (this.world?.floodlightMats) {
      this.world.floodlightMats.forEach((m) => {
        m.emissiveIntensity = floodEmissive;
      });
    }
    if (this.world?.lanternLights) {
      this.world.lanternLights.forEach((l) => {
        l.intensity = mastIntensity;
      });
    }
  }

  public setWeatherAndTime(weather: WeatherMode, timeOfDay: TimeOfDay) {
    this.weather = weather;
    this.timeOfDay = timeOfDay;
    this.applyAtmosphere();
    this.pushHudSnapshot();
  }

  public syncProgression(prog: PlayerProgression) {
    this.progression = prog;
    this.recomputeStats(false);
    this.pushHudSnapshot();
  }

  private recomputeStats(fullHeal: boolean) {
    const hasMagic1 = this.progression.unlockedSkills.includes('magic_1');
    const hasMagic2 = this.progression.unlockedSkills.includes('magic_2');
    const hasMagic3 = this.progression.unlockedSkills.includes('magic_3');

    const eqArmor = EQUIPMENT_RECIPES.find((e) => e.id === this.progression.equippedArmorId);
    const eqWeapon = EQUIPMENT_RECIPES.find((e) => e.id === this.progression.equippedWeaponId);
    const eqRelic = EQUIPMENT_RECIPES.find((e) => e.id === this.progression.equippedRelicId);

    const bonusStam =
      (eqArmor?.staminaBonus || 0) + (eqWeapon?.staminaBonus || 0) + (eqRelic?.staminaBonus || 0);
    const bonusHp = (eqArmor?.defenseBonus || 0) * 2 + (hasMagic1 ? 30 : 0);

    this.maxHp = 120 + bonusHp;
    this.maxStamina = 100 + bonusStam + (hasMagic3 ? 25 : 0);
    const hasMagic4 = this.progression.unlockedSkills.includes('magic_4');
    this.maxEnergy = 100 + (hasMagic1 ? 25 : 0) + (hasMagic3 ? 25 : 0) + (hasMagic4 ? 35 : 0);
    this.maxHeals = hasMagic2 ? 4 : 3;

    if (fullHeal) {
      this.hp = this.maxHp;
      this.stamina = this.maxStamina;
      this.energy = this.maxEnergy;
      this.healsLeft = this.maxHeals;
    } else {
      this.hp = Math.min(this.hp, this.maxHp);
      this.stamina = Math.min(this.stamina, this.maxStamina);
      this.energy = Math.min(this.energy, this.maxEnergy);
    }
  }

  private getAttackPower(): number {
    const eqWpn = EQUIPMENT_RECIPES.find((e) => e.id === this.progression.equippedWeaponId);
    const eqArm = EQUIPMENT_RECIPES.find((e) => e.id === this.progression.equippedArmorId);
    const eqRel = EQUIPMENT_RECIPES.find((e) => e.id === this.progression.equippedRelicId);
    let base = 24 + (eqWpn?.attackBonus || 0) + (eqArm?.attackBonus || 0) + (eqRel?.attackBonus || 0);
    if (this.activeForm === 'garuda') base *= 1.25;
    if (this.activeForm === 'naga') base *= 1.32;
    return base;
  }

  private getDamageReduction(): number {
    const eqArm = EQUIPMENT_RECIPES.find((e) => e.id === this.progression.equippedArmorId);
    const eqRel = EQUIPMENT_RECIPES.find((e) => e.id === this.progression.equippedRelicId);
    const def = (eqArm?.defenseBonus || 0) + (eqRel?.defenseBonus || 0);
    let mult = Math.max(0.45, 1 - def * 0.011);
    if (this.activeForm === 'kurma') {
      mult *= this.progression.unlockedSkills.includes('spirit_2') ? 0.35 : 0.48;
    }
    return mult;
  }

  private configureBossRig(level: 1 | 2, ngScale: number, activateImmediately: boolean) {
    this.bossLevel = level;
    this.kirinBossRig.root.visible = level === 1;
    this.trollBossRig.root.visible = level === 2;
    this.bossRig = level === 1 ? this.kirinBossRig : this.trollBossRig;

    this.bossMaxHp = Math.round((level === 1 ? 950 : 1350) * ngScale);
    this.bossHp = this.bossMaxHp;
    this.bossMaxPosture = level === 1 ? 120 : 150;
    this.bossPosture = 0;
    this.bossPhase = 1;
    this.bossParriedCount = 0;
    this.bossActive = activateImmediately;
    this.bossState = activateImmediately ? 'idle' : 'dormant';
    this.bossTimer = activateImmediately ? 0.65 : 0;
    this.bossPos.set(0, 0, -5);
    this.bossYaw = 0;
    this.bossRig.root.position.copy(this.bossPos);
    this.bossRig.root.rotation.y = 0;
    this.bossRig.root.scale.setScalar(1);
    this.bossRig.bodyPivot.position.y = 0;
    this.bossRig.bodyPivot.rotation.set(0, 0, 0);
    this.bossRig.armR.rotation.set(0, 0, 0);
    this.bossRig.armL.rotation.set(0, 0, 0);
    this.bossRig.root.visible = true;

    if (level === 1) {
      this.bossRig.scaleMat.color.setHex(0x26929c);
      this.bossRig.eyeMat.color.setHex(0xffd166);
      this.bossRig.eyeMat.emissive.setHex(0xff8c1a);
      this.bossRig.coreMat.color.setHex(0x38bdf8);
      this.bossRig.coreMat.emissive.setHex(0x06b6d4);
      this.bossRig.bladeMat.emissive.setHex(0xd97706);
    } else {
      this.bossRig.scaleMat.color.setHex(0xffffff);
      this.bossRig.eyeMat.color.setHex(0xfde047);
      this.bossRig.eyeMat.emissive.setHex(0xd97706);
      this.bossRig.coreMat.color.setHex(0xd97706);
      this.bossRig.coreMat.emissive.setHex(0xb45309);
      this.bossRig.bladeMat.emissive.setHex(0x000000);
    }
  }

  public startNewGame(ngPlus = false, startLevel: 1 | 2 = 1) {
    soundEngine.unlock();
    const lockedAttempt = startLevel === 2 && !this.progression.level2Unlocked;
    const effectiveLevel: 1 | 2 = lockedAttempt ? 1 : startLevel;

    soundEngine.playGong(effectiveLevel === 2 ? 0.65 : 0.45);
    this.phase = 'playing';
    this.pausedModalOpen = false;

    if (effectiveLevel === 2) {
      this.playerPos.set(0, 0, 10.5);
      this.playerYaw = Math.PI;
    } else {
      this.playerPos.set(0, 0, 32);
      this.playerYaw = Math.PI;
    }
    this.camYaw = 0;
    this.camPitch = effectiveLevel === 2 ? 0.28 : 0.38;
    this.actionState = 'idle';
    this.activeForm = 'human';
    this.formTimer = 0;
    this.formCooldowns = { garuda: 0, kurma: 0, naga: 0 };
    this.skillCooldowns = { spin: 0, dash: 0, shield: 0 };
    this.shieldTimer = 0;
    if (this.shieldMesh) this.shieldMesh.visible = false;
    this.focus = 0;
    this.score = ngPlus ? this.score : 0;
    this.comboCount = 0;
    this.comboScoreTimer = 0;
    this.updateFormVisuals();
    this.recomputeStats(true);

    // Reset Boss scaled with NG+
    const ngScale = 1 + (ngPlus ? this.progression.ngPlusLevel + 1 : this.progression.ngPlusLevel) * 0.45;
    this.configureBossRig(effectiveLevel, ngScale, effectiveLevel === 2);

    // Clear projectiles
    this.projectiles.forEach((p) => this.scene.remove(p.mesh));
    this.projectiles = [];
    this.playerProjectiles.forEach((p) => this.scene.remove(p.mesh));
    this.playerProjectiles = [];

    // Respawn courtyard enemies
    this.enemies.forEach((e) => {
      e.alive = true;
      e.hp = Math.round(e.maxHp * ngScale);
      e.rig.root.position.copy(e.home);
      e.rig.root.visible = true;
    });

    this.applyAtmosphere();
    if (effectiveLevel === 2) {
      this.showBanner('BOSS LEVEL 2: RAKSASA TROLL KALA — Penjaga Palu Batu!');
      this.spawnShockwave(this.bossPos, 0xf97316, 12, 0.65);
    } else if (lockedAttempt) {
      this.showBanner('Kalahkan Naga Kirin Kala (Level 1) terlebih dahulu untuk membuka Level 2!');
    } else {
      this.showBanner('Jelajahi Lapangan atau masuki lingkaran tengah untuk menantang Naga Kirin Kala');
    }
    this.pushHudSnapshot();
  }

  public reviveAtShrine() {
    soundEngine.playPentatonicChime(2);
    this.phase = 'playing';
    this.pausedModalOpen = false;
    this.playerPos.set(this.bossLevel === 2 ? 0 : -15, 0, this.bossLevel === 2 ? 12 : 26);
    this.playerYaw = Math.PI * (this.bossLevel === 2 ? 1 : 0.8);
    this.actionState = 'idle';
    this.activeForm = 'human';
    this.skillCooldowns = { spin: 0, dash: 0, shield: 0 };
    this.shieldTimer = 0;
    if (this.shieldMesh) this.shieldMesh.visible = false;
    this.updateFormVisuals();
    this.recomputeStats(true);

    // Reset current boss level cleanly so player keeps Level 2 progress
    const ngScale = 1 + this.progression.ngPlusLevel * 0.45;
    this.configureBossRig(this.bossLevel, ngScale, this.bossLevel === 2);

    this.projectiles.forEach((p) => this.scene.remove(p.mesh));
    this.projectiles = [];
    this.playerProjectiles.forEach((p) => this.scene.remove(p.mesh));
    this.playerProjectiles = [];
    this.applyAtmosphere();
    this.showBanner(
      this.bossLevel === 2
        ? 'Bangkit kembali menghadapi Raksasa Troll Kala (Level 2)!'
        : 'Bangkit di Kuil Cakra — HP, Energi & Air Suci Tirta terisi penuh',
    );
    this.pushHudSnapshot();
  }

  public setModalPause(paused: boolean) {
    this.pausedModalOpen = paused;
    this.heldKeys.clear();
  }

  public setPhase(phase: GamePhase) {
    this.phase = phase;
    this.heldKeys.clear();
  }

  public restAtShrine() {
    this.recomputeStats(true);
    soundEngine.playPentatonicChime(4);
    this.emitParticles(this.playerPos, 24, 0xffd166, 4.5);
    this.showBanner('Meditasi Kuil Cakra: HP & Air Suci Tirta Pulih Penuh');
    this.pushHudSnapshot();
  }

  public markHermitTalked() {
    this.quest.talkedToHermit = true;
    this.pushHudSnapshot();
  }

  public claimQuestReward(): number {
    if (!this.quest.questClaimed && this.quest.spiritsDefeated >= this.quest.spiritsRequired) {
      this.quest.questClaimed = true;
      this.pushHudSnapshot();
      return 280;
    }
    return 0;
  }

  private getScoreMultiplier(): number {
    return Math.min(5, 1 + Math.floor(this.comboCount / 4));
  }

  private awardScore(basePoints: number, addCombo = true) {
    if (addCombo) {
      this.comboCount++;
      this.comboScoreTimer = 4.5;
    }
    const mult = this.getScoreMultiplier();
    this.score += Math.round(basePoints * mult);
    if (this.score > this.progression.highScore) {
      this.progression.highScore = this.score;
    }
  }

  public triggerTransformation(target: 'garuda' | 'kurma' | 'naga') {
    if (this.phase !== 'playing' || this.pausedModalOpen) return;
    if (this.formCooldowns[target] > 0 || this.activeForm === target) return;
    if (this.energy < 25) {
      this.showBanner('Energi tidak cukup untuk Transformasi (Butuh 25 Energi)');
      return;
    }
    this.energy = Math.max(0, this.energy - 25);

    this.activeForm = target;
    const extraDur = this.progression.unlockedSkills.includes('spirit_1') ? 3 : 0;
    this.formTimer = 12 + extraDur;
    const cdScale = this.progression.unlockedSkills.includes('spirit_2') ? 0.8 : 1.0;
    this.formCooldowns[target] = Math.round(18 * cdScale);

    if (this.progression.unlockedSkills.includes('spirit_3')) {
      this.hp = Math.min(this.maxHp, this.hp + this.maxHp * 0.15);
    }

    this.updateFormVisuals();
    soundEngine.playTransform(target);

    if (target === 'garuda') {
      this.emitParticles(this.playerPos, 32, 0xff5a1f, 8);
      this.spawnShockwave(this.playerPos, 0xff5a1f, 6.2, 0.45);
      this.dealAoEDamage(6.0, this.getAttackPower() * 1.4, 22);
      this.showBanner('Wujud Garuda Bara: Sayap Api & Kecepatan Penuh!');
    } else if (target === 'kurma') {
      this.emitParticles(this.playerPos, 28, 0x52b788, 6);
      this.spawnShockwave(this.playerPos, 0x52b788, 5.0, 0.45);
      this.showBanner('Wujud Kurma Besi: Zirah Batu & Anti-Stagger!');
    } else {
      this.emitParticles(this.playerPos, 32, 0x38bdf8, 8);
      this.spawnShockwave(this.playerPos, 0x38bdf8, 6.5, 0.45);
      this.dealAoEDamage(6.2, this.getAttackPower() * 1.25, 25);
      this.showBanner('Wujud Naga Kabut: Petir & Energi Cepat Pulih!');
    }
    this.shakeIntensity = Math.max(this.shakeIntensity, 0.22);
    this.pushHudSnapshot();
  }

  public triggerEnergyWave() {
    if (this.phase !== 'playing' || this.pausedModalOpen) return;
    if (this.energy < 35) {
      this.showBanner('Energi belum cukup untuk Gelombang Energi (Butuh 35)');
      return;
    }
    this.energy -= 35;
    this.faceNearestTarget();
    soundEngine.playTransform('naga');

    // High-poly glowing Golden-Cyan Qi Energy Sphere + orbiting halo ring
    const orbGroup = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 24, 20),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
    );
    const innerRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.68, 0.08, 12, 28),
      new THREE.MeshBasicMaterial({ color: 0xffd166 }),
    );
    innerRing.rotation.x = Math.PI / 2;
    orbGroup.add(innerRing);

    orbGroup.position.set(
      this.playerPos.x + Math.sin(this.playerYaw) * 1.2,
      1.35,
      this.playerPos.z + Math.cos(this.playerYaw) * 1.2,
    );
    const vel = new THREE.Vector3(Math.sin(this.playerYaw) * 20, 0, Math.cos(this.playerYaw) * 20);
    this.scene.add(orbGroup);
    this.playerProjectiles.push({
      mesh: orbGroup,
      vel,
      life: 1.8,
      dmg: this.getAttackPower() * 2.25,
    });

    this.emitParticles(orbGroup.position, 22, 0x38bdf8, 6.5);
    this.shakeIntensity = Math.max(this.shakeIntensity, 0.14);
    this.showBanner('GELOMBANG ENERGI!');
    this.pushHudSnapshot();
  }

  public triggerWhirlwind() {
    if (this.phase !== 'playing' || this.pausedModalOpen) return;
    const cost = this.progression.unlockedSkills.includes('magic_4') ? 20 : 25;
    if (this.skillCooldowns.spin > 0 || this.energy < cost) {
      if (this.energy < cost) this.showBanner(`Energi kurang untuk Putaran Topan (Butuh ${cost})`);
      return;
    }
    this.energy -= cost;
    this.skillCooldowns.spin = 5;
    const boosted = this.progression.unlockedSkills.includes('staff_4');
    const radius = boosted ? 7.6 : 5.8;
    const dmg = this.getAttackPower() * (boosted ? 2.6 : 1.9);

    this.playerRig.bodyPivot.rotation.y += Math.PI * 2;
    this.spawnShockwave(this.playerPos, 0x38bdf8, radius + 1.0, 0.48);
    this.spawnShockwave(this.playerPos, 0xffd166, radius * 0.72, 0.38);
    this.emitParticles(this.playerPos, 38, 0x38bdf8, 9.5);
    this.emitParticles(this.playerPos, 24, 0xffd166, 7.5);
    this.dealAoEDamage(radius, dmg, boosted ? 34 : 24, true);
    this.awardScore(110, true);
    soundEngine.playTransform('garuda');
    this.shakeIntensity = Math.max(this.shakeIntensity, 0.24);
    this.showBanner('PUTARAN TOPAN!');
    this.pushHudSnapshot();
  }

  public triggerThunderDash() {
    if (this.phase !== 'playing' || this.pausedModalOpen) return;
    const cost = this.progression.unlockedSkills.includes('magic_4') ? 24 : 30;
    if (this.skillCooldowns.dash > 0 || this.energy < cost) {
      if (this.energy < cost) this.showBanner(`Energi kurang untuk Tebasan Kilat (Butuh ${cost})`);
      return;
    }
    this.energy -= cost;
    this.skillCooldowns.dash = 6;
    this.faceNearestTarget();

    const boosted = this.progression.unlockedSkills.includes('shadow_4');
    const dist = boosted ? 12.5 : 9.2;
    const dmg = this.getAttackPower() * (boosted ? 3.2 : 2.3);

    // Trail of golden lightning afterimages along dash path
    const start = this.playerPos.clone();
    for (let s = 0; s < 3; s++) {
      this.spawnAfterimage();
      this.playerPos.x += Math.sin(this.playerYaw) * (dist / 3);
      this.playerPos.z += Math.cos(this.playerYaw) * (dist / 3);
    }
    this.constrainPosition(this.playerPos, 84);
    this.playerRig.root.position.copy(this.playerPos);
    this.iframeTimer = Math.max(this.iframeTimer, 0.45);

    this.spawnShockwave(this.playerPos, 0xfde047, 5.8, 0.42);
    this.emitParticles(start, 20, 0xfde047, 7.5);
    this.emitParticles(this.playerPos, 36, 0x38bdf8, 10.0);
    this.dealAoEDamage(5.2, dmg, boosted ? 38 : 28, true);
    this.awardScore(140, true);
    soundEngine.playPerfectDodge();
    this.shakeIntensity = Math.max(this.shakeIntensity, 0.28);
    this.showBanner('TEBASAN KILAT!');
    this.pushHudSnapshot();
  }

  public triggerAegisShield() {
    if (this.phase !== 'playing' || this.pausedModalOpen) return;
    const cost = this.progression.unlockedSkills.includes('magic_4') ? 32 : 40;
    if (this.skillCooldowns.shield > 0 || this.energy < cost) {
      if (this.energy < cost) this.showBanner(`Energi kurang untuk Perisai Emas (Butuh ${cost})`);
      return;
    }
    this.energy -= cost;
    this.skillCooldowns.shield = 12;
    const boosted = this.progression.unlockedSkills.includes('spirit_4');
    this.shieldTimer = boosted ? 9 : 6;
    this.shieldMesh.visible = true;
    const heal = boosted ? 35 : 15;
    this.hp = Math.min(this.maxHp, this.hp + heal);

    this.spawnShockwave(this.playerPos, 0xffd166, 4.8, 0.55);
    this.emitParticles(this.playerPos, 28, 0xffd166, 6.0);
    soundEngine.playPentatonicChime(4);
    this.showBanner(`PERISAI EMAS AKTIF (+${heal} HP · -75% Damage)`);
    this.pushHudSnapshot();
  }

  public triggerHeal() {
    if (this.phase !== 'playing' || this.pausedModalOpen) return;
    if (this.healsLeft <= 0 || this.hp >= this.maxHp) return;
    this.healsLeft--;
    const mult = this.progression.unlockedSkills.includes('magic_2') ? 1.25 : 1.0;
    this.hp = Math.min(this.maxHp, this.hp + 52 * mult);
    this.energy = Math.min(this.maxEnergy, this.energy + 30);
    soundEngine.playPentatonicChime(3);
    this.emitParticles(this.playerPos, 22, 0x34d399, 4.5);
    this.showBanner('Air Suci Tirta Diminum (+30 Energi)');
    this.pushHudSnapshot();
  }

  public triggerUltimate() {
    if (this.phase !== 'playing' || this.pausedModalOpen) return;
    if (this.focus < this.maxFocus || this.actionState === 'ultimate') return;
    this.focus = 0;
    this.actionState = 'ultimate';
    this.actionTimer = 0;
    this.actionDuration = 0.95;
    this.didStrikeThisAction = false;
    this.iframeTimer = 1.0;
    soundEngine.playTransform('ultimate');
    this.awardScore(400, true);
    this.showBanner('ULTIMATE: GADA LANGIT RUNTUH!');
    this.pushHudSnapshot();
  }

  private updateFormVisuals() {
    this.playerRig.garudaGroup.visible = this.activeForm === 'garuda';
    this.playerRig.kurmaGroup.visible = this.activeForm === 'kurma';
    this.playerRig.nagaGroup.visible = this.activeForm === 'naga';

    if (this.activeForm === 'garuda') {
      this.playerRig.staffGlowMat.emissive.setHex(0xff4d00);
    } else if (this.activeForm === 'kurma') {
      this.playerRig.staffGlowMat.emissive.setHex(0x10b981);
    } else if (this.activeForm === 'naga') {
      this.playerRig.staffGlowMat.emissive.setHex(0x0ea5e9);
    } else {
      this.playerRig.staffGlowMat.emissive.setHex(0xffa62b);
    }
  }

  private showBanner(text: string) {
    this.combatBanner = text;
    this.combatBannerTimer = 2.4;
  }

  private bindEvents() {
    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onWindowBlur);

    const dom = this.renderer.domElement;
    dom.addEventListener('mousedown', this.onMouseDown);
    window.addEventListener('mousemove', this.onMouseMove);
    window.addEventListener('mouseup', this.onMouseUp);
    dom.addEventListener('touchstart', this.onTouchStart, { passive: true });
    dom.addEventListener('touchmove', this.onTouchMove, { passive: true });
    dom.addEventListener('touchend', this.onTouchEnd, { passive: true });
    dom.addEventListener('touchcancel', this.onTouchEnd, { passive: true });
    dom.addEventListener('contextmenu', this.onContextMenu);
    dom.addEventListener('webglcontextlost', this.onContextLost);
  }

  public setVirtualMove(right: number, forward: number) {
    this.virtualMoveRight = right;
    this.virtualMoveForward = forward;
  }

  public triggerLightAttack() {
    if (this.phase !== 'playing' || this.pausedModalOpen) return;
    soundEngine.unlock();
    this.attemptLightAttack();
  }

  public triggerHeavyAttack() {
    if (this.phase !== 'playing' || this.pausedModalOpen) return;
    soundEngine.unlock();
    this.attemptHeavyAttack();
  }

  public triggerDodge() {
    if (this.phase !== 'playing' || this.pausedModalOpen) return;
    soundEngine.unlock();
    this.attemptDodge();
  }

  public triggerParry() {
    if (this.phase !== 'playing' || this.pausedModalOpen) return;
    soundEngine.unlock();
    this.attemptParry();
  }

  public toggleLockOn() {
    this.lockOnActive = !this.lockOnActive;
    this.pushHudSnapshot();
  }

  public triggerInteract() {
    if (this.phase !== 'playing' || this.pausedModalOpen) return;
    this.handleInteract();
  }

  private onTouchStart = (e: TouchEvent) => {
    if (this.phase !== 'playing' || this.pausedModalOpen || this.camTouchId !== null) return;
    const t = e.changedTouches[0];
    if (!t) return;
    this.camTouchId = t.identifier;
    this.lastTouchX = t.clientX;
    this.lastTouchY = t.clientY;
  };

  private onTouchMove = (e: TouchEvent) => {
    if (this.camTouchId === null || this.lockOnActive || this.phase !== 'playing') return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === this.camTouchId) {
        const dx = t.clientX - this.lastTouchX;
        const dy = t.clientY - this.lastTouchY;
        this.lastTouchX = t.clientX;
        this.lastTouchY = t.clientY;
        this.camYaw -= dx * 0.0065;
        this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * 0.0045, 0.14, 1.05);
        break;
      }
    }
  };

  private onTouchEnd = (e: TouchEvent) => {
    if (this.camTouchId === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === this.camTouchId) {
        this.camTouchId = null;
        break;
      }
    }
  };

  private onResize = () => {
    if (this.disposed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private onWindowBlur = () => {
    this.heldKeys.clear();
    this.isDraggingCam = false;
  };

  private onContextMenu = (e: MouseEvent) => {
    e.preventDefault();
  };

  private onContextLost = (e: Event) => {
    e.preventDefault();
  };

  private onMouseDown = (e: MouseEvent) => {
    if (this.phase !== 'playing' || this.pausedModalOpen) return;
    soundEngine.unlock();
    if (e.button === 0) {
      this.isDraggingCam = true;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      this.attemptLightAttack();
    } else if (e.button === 2) {
      this.attemptHeavyAttack();
    }
  };

  private onMouseMove = (e: MouseEvent) => {
    if (this.phase !== 'playing' || this.pausedModalOpen) return;
    if (this.isDraggingCam && !this.lockOnActive) {
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      this.camYaw -= dx * 0.006;
      this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * 0.004, 0.14, 1.05);
    }
  };

  private onMouseUp = () => {
    this.isDraggingCam = false;
  };

  private onKeyDown = (e: KeyboardEvent) => {
    if (this.phase !== 'playing' || this.pausedModalOpen) return;
    const code = e.code;
    this.heldKeys.add(code);

    if (e.repeat) return;
    soundEngine.unlock();

    if (code === 'KeyJ') this.attemptLightAttack();
    else if (code === 'KeyK') this.attemptHeavyAttack();
    else if (code === 'KeyC') this.triggerEnergyWave();
    else if (code === 'KeyZ') this.triggerWhirlwind();
    else if (code === 'KeyX') this.triggerThunderDash();
    else if (code === 'KeyB') this.triggerAegisShield();
    else if (code === 'Space') {
      e.preventDefault();
      this.attemptDodge();
    } else if (code === 'KeyF' || code === 'KeyQ') {
      this.attemptParry();
    } else if (code === 'Digit1') {
      this.triggerTransformation('garuda');
    } else if (code === 'Digit2') {
      this.triggerTransformation('kurma');
    } else if (code === 'Digit3') {
      this.triggerTransformation('naga');
    } else if (code === 'KeyR') {
      this.triggerUltimate();
    } else if (code === 'KeyH') {
      this.triggerHeal();
    } else if (code === 'KeyV') {
      this.lockOnActive = !this.lockOnActive;
      this.pushHudSnapshot();
    } else if (code === 'KeyE') {
      this.handleInteract();
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.heldKeys.delete(e.code);
  };

  private attemptLightAttack() {
    if (this.actionState === 'light' && this.actionTimer > this.actionDuration * 0.45) {
      this.queuedLight = true;
      return;
    }
    if (this.actionState !== 'idle') return;
    this.startLightAttack();
  }

  private startLightAttack() {
    this.queuedLight = false;
    this.comboStep = (this.comboStep % 3) + 1;
    this.comboResetTimer = 1.1;
    this.actionState = 'light';
    this.actionTimer = 0;
    this.actionDuration = this.comboStep === 3 ? 0.42 : 0.32;
    this.didStrikeThisAction = false;
    this.faceNearestTarget();
    soundEngine.playWhoosh(false);
  }

  private attemptHeavyAttack() {
    if (this.actionState === 'light' && this.actionTimer > this.actionDuration * 0.4) {
      this.queuedHeavy = true;
      return;
    }
    if (this.actionState !== 'idle') return;
    this.startHeavyAttack();
  }

  private startHeavyAttack() {
    this.queuedHeavy = false;
    if (this.stamina < 18 || this.energy < 12) return;
    this.stamina -= 18;
    this.energy -= 12;
    this.actionState = 'heavy';
    this.actionTimer = 0;
    this.actionDuration = 0.54;
    this.didStrikeThisAction = false;
    this.faceNearestTarget();
    soundEngine.playWhoosh(true);
  }

  private attemptDodge() {
    if (this.actionState === 'dodge' || this.actionState === 'ultimate') return;
    const cost = this.progression.unlockedSkills.includes('shadow_1') ? 14 : 19;
    if (this.stamina < cost) return;
    this.stamina -= cost;
    this.actionState = 'dodge';
    this.actionTimer = 0;
    this.actionDuration = 0.36;
    this.perfectDodgeTriggeredThisDodge = false;
    this.iframeTimer = this.progression.unlockedSkills.includes('shadow_1') ? 0.36 : 0.31;
    this.queuedLight = false;
    this.queuedHeavy = false;

    // Steer dodge in movement direction
    const moveDir = this.getMoveDirection();
    if (moveDir.lengthSq() > 0.01) {
      this.playerYaw = Math.atan2(moveDir.x, moveDir.z);
    }
    soundEngine.playWhoosh(false);
  }

  private attemptParry() {
    if (this.actionState === 'ultimate' || this.actionState === 'dodge') return;
    this.actionState = 'parry';
    this.actionTimer = 0;
    this.actionDuration = 0.34;
    this.parryWindowTimer = this.progression.unlockedSkills.includes('shadow_3') ? 0.33 : 0.27;
    this.faceNearestTarget();
    soundEngine.playWhoosh(false);
  }

  private handleInteract() {
    // 1. Collectibles
    for (const c of this.world.collectibles) {
      if (!c.collected && this.playerPos.distanceTo(c.position) < 3.0) {
        c.collected = true;
        c.group.visible = false;
        this.quest.relicsFound++;
        this.awardScore(350, false);
        this.energy = this.maxEnergy;
        soundEngine.playPentatonicChime(5);
        this.emitParticles(c.position, 28, 0xffd166, 5);
        this.callbacks.onCollectiblePicked(c.title, c.lore);
        this.pushHudSnapshot();
        return;
      }
    }
    // 2. Shrine
    if (this.playerPos.distanceTo(this.world.shrinePosition) < 3.8) {
      this.callbacks.onOpenShrine();
      return;
    }
    // 3. NPC Hermit
    if (this.playerPos.distanceTo(this.world.npcPosition) < 3.4) {
      this.callbacks.onOpenNpcDialogue();
      return;
    }
  }

  private faceNearestTarget() {
    let bestDist = 11;
    let targetPos: THREE.Vector3 | null = null;
    if (this.bossActive && this.bossState !== 'dead') {
      const d = this.playerPos.distanceTo(this.bossPos);
      if (d < bestDist) {
        bestDist = d;
        targetPos = this.bossPos;
      }
    }
    for (const e of this.enemies) {
      if (!e.alive) continue;
      const d = this.playerPos.distanceTo(e.rig.root.position);
      if (d < bestDist) {
        bestDist = d;
        targetPos = e.rig.root.position;
      }
    }
    if (targetPos) {
      this.playerYaw = Math.atan2(targetPos.x - this.playerPos.x, targetPos.z - this.playerPos.z);
    }
  }

  private getMoveDirection(): THREE.Vector3 {
    let f = this.virtualMoveForward;
    let s = this.virtualMoveRight;
    if (this.heldKeys.has('KeyW') || this.heldKeys.has('ArrowUp')) f += 1;
    if (this.heldKeys.has('KeyS') || this.heldKeys.has('ArrowDown')) f -= 1;
    if (this.heldKeys.has('KeyD') || this.heldKeys.has('ArrowRight')) s += 1;
    if (this.heldKeys.has('KeyA') || this.heldKeys.has('ArrowLeft')) s -= 1;

    _forward.set(-Math.sin(this.camYaw), 0, -Math.cos(this.camYaw));
    _right.set(Math.cos(this.camYaw), 0, -Math.sin(this.camYaw));
    _v1.set(0, 0, 0).addScaledVector(_forward, f).addScaledVector(_right, s);
    if (_v1.lengthSq() > 1) _v1.normalize();
    return _v1;
  }

  private tick = () => {
    if (this.disposed) return;

    const rawDt = this.clock.getDelta();
    const clampedDt = Math.min(rawDt, 0.05);

    if (this.phase === 'title') {
      this.updateTitleScene(clampedDt);
    } else if (this.phase === 'playing' && !this.pausedModalOpen) {
      this.updateGameplay(clampedDt);
    }

    this.updateAmbientAndParticles(clampedDt);
    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private updateTitleScene(dt: number) {
    this.titleOrbitAngle += dt * 0.12;
    const t = performance.now() * 0.002;
    // Gentle arc in front of hero looking north (-Z) to showcase mosque, floodlight mast & water tower
    const sway = Math.sin(this.titleOrbitAngle) * 4.5;
    this.camera.position.set(sway, 4.2 + Math.cos(this.titleOrbitAngle * 0.7) * 0.35, 16.5);
    this.camera.lookAt(0, 4.8, -14);

    // Subtle idle life for both high-poly hero & dragon-kirin boss on title screen!
    this.playerRig.scarfTailL.rotation.x = -0.25 + Math.sin(t * 2.2) * 0.16;
    this.playerRig.scarfTailR.rotation.x = -0.28 + Math.cos(t * 2.0) * 0.18;
    this.playerRig.bodyPivot.position.y = Math.sin(t * 1.4) * 0.03;

    this.bossRig.jawGroup.rotation.x = 0.42 + Math.sin(t * 1.6) * 0.12;
    this.bossRig.tailGroup.rotation.y = Math.sin(t * 1.5) * 0.22;
    this.bossRig.bodyPivot.position.y = Math.sin(t * 1.1) * 0.08;
    this.bossRig.haloGroup.rotation.z += dt * 0.55;

    this.world.shrineRing.rotation.y += dt * 0.8;
    this.world.shrineFlame.rotation.y += dt * 1.4;
    this.world.skyDome.rotation.y += dt * 0.008;
  }

  private updateGameplay(rawDt: number) {
    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= rawDt;
      this.updateCamera(rawDt);
      return;
    }

    let timeScale = 1.0;
    if (this.slowMoTimer > 0) {
      this.slowMoTimer -= rawDt;
      timeScale = 0.24;
    }
    const dt = rawDt * timeScale;

    // Cooldowns & timers
    if (this.combatBannerTimer > 0) {
      this.combatBannerTimer -= rawDt;
      if (this.combatBannerTimer <= 0) this.combatBanner = null;
    }
    if (this.comboResetTimer > 0) {
      this.comboResetTimer -= dt;
      if (this.comboResetTimer <= 0) this.comboStep = 0;
    }
    if (this.iframeTimer > 0) this.iframeTimer -= rawDt;
    if (this.parryWindowTimer > 0) this.parryWindowTimer -= rawDt;
    if (this.counterReadyTimer > 0) this.counterReadyTimer -= rawDt;

    (['garuda', 'kurma', 'naga'] as const).forEach((k) => {
      if (this.formCooldowns[k] > 0) this.formCooldowns[k] = Math.max(0, this.formCooldowns[k] - rawDt);
    });
    (['spin', 'dash', 'shield'] as const).forEach((k) => {
      if (this.skillCooldowns[k] > 0) this.skillCooldowns[k] = Math.max(0, this.skillCooldowns[k] - rawDt);
    });
    if (this.shieldTimer > 0) {
      this.shieldTimer -= rawDt;
      this.shieldMesh.visible = true;
      this.shieldMesh.rotation.y += rawDt * 1.8;
      this.shieldMesh.rotation.x += rawDt * 0.7;
      if (this.shieldTimer <= 0) {
        this.shieldTimer = 0;
        this.shieldMesh.visible = false;
      }
    }
    if (this.activeForm !== 'human') {
      this.formTimer -= rawDt;
      if (this.formTimer <= 0) {
        this.activeForm = 'human';
        this.updateFormVisuals();
      }
    }

    // Stamina & Energy regen + Combo score timer
    if (this.comboScoreTimer > 0) {
      this.comboScoreTimer -= rawDt;
      if (this.comboScoreTimer <= 0) this.comboCount = 0;
    }
    let energyRegen = this.activeForm === 'naga' ? 16 : 10;
    if (this.progression.unlockedSkills.includes('magic_4')) energyRegen *= 1.5;
    this.energy = Math.min(this.maxEnergy, this.energy + energyRegen * rawDt);

    if (this.actionState === 'idle') {
      let regen = this.progression.unlockedSkills.includes('magic_1') ? 28 : 22;
      if (this.activeForm === 'naga') regen *= 1.35;
      this.stamina = Math.min(this.maxStamina, this.stamina + regen * rawDt);
    }

    this.updatePlayer(dt, rawDt);
    this.updateBoss(dt);
    this.updateEnemies(dt);
    this.updateProjectiles(dt);
    this.updateProximityPrompts();
    this.updateCamera(rawDt);

    // Shrine & Cloud drift
    this.world.shrineRing.rotation.y += rawDt * 1.2;
    this.world.shrineFlame.rotation.y += rawDt * 2.1;
    this.world.skyDome.rotation.y += rawDt * 0.008;

    this.hudThrottle += rawDt;
    if (this.hudThrottle >= 0.05) {
      this.hudThrottle = 0;
      this.pushHudSnapshot();
    }
  }

  private updatePlayer(dt: number, rawDt: number) {
    this.actionTimer += dt;
    const rig = this.playerRig;

    // Reset slash arc opacity
    const slashMat = rig.slashArc.material as THREE.MeshBasicMaterial;
    slashMat.opacity = THREE.MathUtils.damp(slashMat.opacity, 0, 14, rawDt);

    if (this.playerHitFlash > 0) {
      this.playerHitFlash -= rawDt;
      rig.bodyArmorMat.emissive.setHex(this.playerHitFlash > 0 ? 0xef4444 : 0x000000);
    }

    if (this.actionState === 'idle') {
      const moveDir = this.getMoveDirection();
      const sprinting = this.heldKeys.has('ShiftLeft') && this.stamina > 4 && moveDir.lengthSq() > 0;
      if (sprinting) this.stamina = Math.max(0, this.stamina - 14 * rawDt);

      let speed = sprinting ? 10.6 : 6.8;
      if (this.activeForm === 'garuda') speed *= 1.3;

      if (moveDir.lengthSq() > 0.01) {
        this.playerPos.addScaledVector(moveDir, speed * dt);
        const targetYaw = Math.atan2(moveDir.x, moveDir.z);
        this.playerYaw = this.dampAngle(this.playerYaw, targetYaw, 14, dt);

        const walkCycle = performance.now() * (sprinting ? 0.014 : 0.009);
        rig.legL.rotation.x = Math.sin(walkCycle) * 0.55;
        rig.legR.rotation.x = -Math.sin(walkCycle) * 0.55;
        rig.armL.rotation.x = -Math.sin(walkCycle) * 0.4;
        rig.armR.rotation.x = Math.sin(walkCycle) * 0.25 - 0.3;
        rig.bodyPivot.position.y = Math.abs(Math.sin(walkCycle)) * 0.08;
      } else {
        rig.legL.rotation.x = THREE.MathUtils.damp(rig.legL.rotation.x, 0, 10, dt);
        rig.legR.rotation.x = THREE.MathUtils.damp(rig.legR.rotation.x, 0, 10, dt);
        rig.armL.rotation.x = THREE.MathUtils.damp(rig.armL.rotation.x, 0.1, 10, dt);
        rig.armR.rotation.x = THREE.MathUtils.damp(rig.armR.rotation.x, -0.35, 10, dt);
        rig.bodyPivot.position.y = THREE.MathUtils.damp(rig.bodyPivot.position.y, 0, 10, dt);
      }
      rig.bodyPivot.rotation.set(0, 0, 0);
      rig.staffGroup.scale.setScalar(1);
    } else if (this.actionState === 'light') {
      const p = Math.min(1, this.actionTimer / this.actionDuration);
      // Forward lunge
      if (p < 0.45) {
        this.playerPos.x += Math.sin(this.playerYaw) * 5.2 * dt;
        this.playerPos.z += Math.cos(this.playerYaw) * 5.2 * dt;
      }
      const swingDir = this.comboStep % 2 === 1 ? 1 : -1;
      rig.armR.rotation.x = -1.35 + Math.sin(p * Math.PI) * 1.4;
      rig.bodyPivot.rotation.y = swingDir * (p - 0.5) * 1.1;
      slashMat.opacity = Math.sin(p * Math.PI) * 0.78;
      rig.slashArc.rotation.z = this.playerYaw + swingDir * p * 1.4;

      if (!this.didStrikeThisAction && p >= 0.35) {
        this.didStrikeThisAction = true;
        const staffMult = this.progression.unlockedSkills.includes('staff_1') ? 1.18 : 1.0;
        const stepMult = this.comboStep === 3 ? 1.38 : 1.0;
        const counterMult = this.counterReadyTimer > 0 ? (this.progression.unlockedSkills.includes('shadow_3') ? 2.6 : 2.15) : 1.0;
        if (this.counterReadyTimer > 0) {
          this.counterReadyTimer = 0;
          this.showBanner('SERANGAN BALAS TELAK!');
        }
        const dmg = this.getAttackPower() * staffMult * stepMult * counterMult;
        this.performConeHit(3.6, dmg, 14 * stepMult, false);
      }
      if (p >= 1) {
        this.actionState = 'idle';
        if (this.queuedHeavy) this.startHeavyAttack();
        else if (this.queuedLight) this.startLightAttack();
      }
    } else if (this.actionState === 'heavy') {
      const p = Math.min(1, this.actionTimer / this.actionDuration);
      if (p < 0.55) {
        this.playerPos.x += Math.sin(this.playerYaw) * 7.2 * dt;
        this.playerPos.z += Math.cos(this.playerYaw) * 7.2 * dt;
        rig.bodyPivot.position.y = Math.sin((p / 0.55) * Math.PI) * 1.45;
      } else {
        rig.bodyPivot.position.y = 0;
      }
      rig.armR.rotation.x = -2.2 + p * 3.1;
      slashMat.opacity = p > 0.45 ? (1 - p) * 1.4 : 0;

      if (!this.didStrikeThisAction && p >= 0.56) {
        this.didStrikeThisAction = true;
        const heavySkill = this.progression.unlockedSkills.includes('staff_2') ? 1.28 : 1.0;
        const dmg = this.getAttackPower() * 1.95 * heavySkill;
        this.spawnShockwave(this.playerPos, 0xffb703, 4.5, 0.38);
        this.dealAoEDamage(4.3, dmg, 34 * heavySkill, true);
      }
      if (p >= 1) {
        rig.bodyPivot.position.y = 0;
        this.actionState = 'idle';
      }
    } else if (this.actionState === 'dodge') {
      const p = Math.min(1, this.actionTimer / this.actionDuration);
      const speed = 15.5 * (1 - p * 0.4);
      this.playerPos.x += Math.sin(this.playerYaw) * speed * dt;
      this.playerPos.z += Math.cos(this.playerYaw) * speed * dt;
      rig.bodyPivot.rotation.x = p * Math.PI * 2;
      if (p >= 1) {
        rig.bodyPivot.rotation.x = 0;
        this.actionState = 'idle';
      }
    } else if (this.actionState === 'parry') {
      const p = Math.min(1, this.actionTimer / this.actionDuration);
      rig.armR.rotation.x = -0.95;
      rig.armR.rotation.z = 0.65;
      if (p >= 1) {
        rig.armR.rotation.z = 0;
        this.actionState = 'idle';
      }
    } else if (this.actionState === 'ultimate') {
      const p = Math.min(1, this.actionTimer / this.actionDuration);
      rig.bodyPivot.position.y = Math.sin(p * Math.PI) * 2.4;
      const scaleBoost = 1 + Math.sin(p * Math.PI) * 2.1;
      rig.staffGroup.scale.set(1.4, scaleBoost, 1.4);
      rig.armR.rotation.x = -2.4 + p * 3.5;

      if (!this.didStrikeThisAction && p >= 0.62) {
        this.didStrikeThisAction = true;
        const ultBonus = this.progression.unlockedSkills.includes('staff_3') ? 1.35 : 1.0;
        const dmg = this.getAttackPower() * 4.4 * ultBonus;
        this.spawnShockwave(this.playerPos, 0xffd166, 11.5, 0.65);
        this.emitParticles(this.playerPos, 55, 0xffd166, 12);
        this.dealAoEDamage(9.5, dmg, 62, true);
        this.shakeIntensity = 0.65;
        soundEngine.playHit(true, true);
      }
      if (p >= 1) {
        rig.bodyPivot.position.y = 0;
        rig.staffGroup.scale.setScalar(1);
        this.actionState = 'idle';
      }
    } else if (this.actionState === 'hurt') {
      if (this.actionTimer >= this.actionDuration) {
        this.actionState = 'idle';
      }
    }

    // Flowing crimson scarf tail sway
    const swayT = performance.now() * 0.005;
    rig.scarfTailL.rotation.x = -0.22 + Math.sin(swayT) * 0.16;
    rig.scarfTailR.rotation.x = -0.25 + Math.cos(swayT * 1.1) * 0.18;

    // Rotate Naga orbs
    if (this.activeForm === 'naga') {
      rig.nagaGroup.rotation.y += rawDt * 3.5;
    }

    // Clamp player within expanded 180x180 Alun-Alun plaza perimeter
    this.constrainPosition(this.playerPos, 84);
    rig.root.position.copy(this.playerPos);
    rig.root.rotation.y = this.playerYaw;
  }

  private performConeHit(range: number, dmg: number, postureDmg: number, heavy: boolean) {
    let hitAny = false;
    const focusBonus = this.progression.unlockedSkills.includes('staff_3') ? 1.25 : 1.0;
    const isCrit = this.activeForm === 'naga' && Math.random() < 0.42;
    const finalDmg = isCrit ? dmg * 1.55 : dmg;

    if (this.bossActive && this.bossState !== 'dead') {
      const dist = this.playerPos.distanceTo(this.bossPos);
      if (dist <= range + 1.6) {
        this.damageBoss(finalDmg, postureDmg, heavy || isCrit);
        hitAny = true;
      }
    }
    for (const e of this.enemies) {
      if (!e.alive) continue;
      if (this.playerPos.distanceTo(e.rig.root.position) <= range + 0.8) {
        this.damageEnemy(e, finalDmg, heavy || isCrit);
        hitAny = true;
      }
    }

    if (hitAny) {
      this.focus = Math.min(this.maxFocus, this.focus + 12 * focusBonus);
      this.energy = Math.min(this.maxEnergy, this.energy + (heavy ? 12 : 7));
      this.awardScore(heavy ? 65 : 25, true);
      this.hitstopTimer = heavy ? 0.065 : 0.032;
      this.shakeIntensity = Math.max(this.shakeIntensity, heavy ? 0.25 : 0.1);
      soundEngine.playHit(heavy, isCrit);
    }
  }

  private dealAoEDamage(radius: number, dmg: number, postureDmg: number, heavy = false) {
    let hitAny = false;
    if (this.bossActive && this.bossState !== 'dead') {
      if (this.playerPos.distanceTo(this.bossPos) <= radius + 1.4) {
        this.damageBoss(dmg, postureDmg, true);
        hitAny = true;
      }
    }
    for (const e of this.enemies) {
      if (!e.alive) continue;
      if (this.playerPos.distanceTo(e.rig.root.position) <= radius) {
        this.damageEnemy(e, dmg, true);
        hitAny = true;
      }
    }
    if (hitAny) {
      const focusBonus = this.progression.unlockedSkills.includes('staff_3') ? 1.25 : 1.0;
      this.focus = Math.min(this.maxFocus, this.focus + 20 * focusBonus);
      this.energy = Math.min(this.maxEnergy, this.energy + 12);
      this.awardScore(85, true);
      this.hitstopTimer = 0.065;
      this.shakeIntensity = Math.max(this.shakeIntensity, heavy ? 0.35 : 0.2);
      soundEngine.playHit(true, false);
    }
  }

  private damageBoss(dmg: number, postureDmg: number, heavy: boolean) {
    const mult = this.bossState === 'staggered' ? 1.6 : 1.0;
    const armorBreak = this.progression.unlockedSkills.includes('magic_3') ? 1.15 : 1.0;
    this.bossHp = Math.max(0, this.bossHp - dmg * mult * armorBreak);
    this.bossPosture = Math.min(this.bossMaxPosture, this.bossPosture + postureDmg);
    this.bossHitFlash = 0.14;
    this.emitParticles(this.bossPos, heavy ? 22 : 12, heavy ? 0xffd166 : 0xff9f1c, 7);

    // Phase 2 transition at 50%
    if (this.bossPhase === 1 && this.bossHp > 0 && this.bossHp <= this.bossMaxHp * 0.5) {
      this.bossPhase = 2;
      this.bossState = 'phase_transition';
      this.bossTimer = 0;
      this.bossPosture = 0;
      if (this.bossLevel === 1) {
        this.bossRig.scaleMat.color.setHex(0x521d2d);
        this.bossRig.eyeMat.color.setHex(0xef4444);
        this.bossRig.eyeMat.emissive.setHex(0xdc2626);
        this.bossRig.coreMat.color.setHex(0xef4444);
        this.bossRig.coreMat.emissive.setHex(0xdc2626);
        this.bossRig.bladeMat.emissive.setHex(0xef4444);
        this.showBanner('FASE 2: NAGA KIRIN KALA MEMBANGKITKAN BADAI WAKTU!');
      } else {
        this.bossRig.scaleMat.color.setHex(0xe8c7b0);
        this.bossRig.eyeMat.color.setHex(0xef4444);
        this.bossRig.eyeMat.emissive.setHex(0xdc2626);
        this.bossRig.coreMat.color.setHex(0xf97316);
        this.bossRig.coreMat.emissive.setHex(0xea580c);
        this.showBanner('FASE 2: RAKSASA TROLL KALA MENGAMUK!');
      }
      this.applyAtmosphere();
      soundEngine.playGong(0.75);
      this.spawnShockwave(this.bossPos, 0xef4444, 14, 0.7);
      this.shakeIntensity = 0.55;
    } else if (this.bossPosture >= this.bossMaxPosture && this.bossState !== 'staggered' && this.bossHp > 0) {
      this.bossState = 'staggered';
      this.bossTimer = 0;
      this.bossPosture = 0;
      this.awardScore(250, true);
      soundEngine.playParry();
      this.showBanner('POSTUR HANCUR! Serang Sekarang (Damage 1.6x)!');
    }

    if (this.bossHp <= 0 && this.bossState !== 'dead') {
      if (this.bossLevel === 1) {
        this.advanceToLevel2Boss();
      } else {
        this.handleBossVictory();
      }
    }
  }

  private advanceToLevel2Boss() {
    this.progression.level2Unlocked = true;
    this.callbacks.onLevel2Unlocked?.();
    this.awardScore(2500, false);
    this.progression.essence += 220;
    this.hp = Math.min(this.maxHp, this.hp + Math.round(this.maxHp * 0.55));
    this.energy = Math.min(this.maxEnergy, this.energy + Math.round(this.maxEnergy * 0.45));
    this.healsLeft = Math.min(this.maxHeals, this.healsLeft + 1);

    // Clear old Level 1 boss projectiles
    this.projectiles.forEach((p) => this.scene.remove(p.mesh));
    this.projectiles = [];

    this.emitParticles(this.bossPos, 60, 0xffd166, 10);
    this.spawnShockwave(this.bossPos, 0xf97316, 16, 0.85);
    soundEngine.playGong(0.9);
    this.shakeIntensity = 0.65;

    const ngScale = 1 + this.progression.ngPlusLevel * 0.45;
    this.configureBossRig(2, ngScale, true);
    this.applyAtmosphere();
    this.showBanner('NAGA KIRIN TUMBANG! BOSS LEVEL 2: RAKSASA TROLL KALA BANGKIT!');
    this.pushHudSnapshot();
  }

  private handleBossVictory() {
    this.bossState = 'dead';
    this.bossActive = false;
    this.quest.bossDefeated = true;
    this.awardScore(3500, false);
    this.emitParticles(this.bossPos, 70, 0xffd166, 11);
    this.spawnShockwave(this.bossPos, 0xffd166, 15, 0.8);
    soundEngine.playGong(0.8);

    // Determine Ending
    let ending = 'Ending A: Pewaris Takhta Besi';
    if (this.quest.relicsFound >= this.quest.relicsTotal && this.bossParriedCount >= 2) {
      ending = 'Ending C (True Ending): Keselarasan Kala';
    } else if (this.quest.talkedToHermit && this.quest.spiritsDefeated >= this.quest.spiritsRequired) {
      ending = 'Ending B: Penjaga Fajar';
    }
    this.endingUnlocked = ending;
    this.phase = 'victory';
    this.callbacks.onGameEnd('victory', ending);
  }

  private damageEnemy(e: EnemyEntity, dmg: number, heavy: boolean) {
    e.hp -= dmg;
    e.hitFlash = 0.14;
    this.emitParticles(e.rig.root.position, heavy ? 16 : 9, 0x38bdf8, 5.5);
    if (e.hp <= 0) {
      e.alive = false;
      e.rig.root.visible = false;
      e.respawnTimer = 28;
      this.quest.spiritsDefeated++;
      const gain = e.rig.kind === 'buta' ? 110 : 65;
      this.progression.essence += gain;
      this.awardScore(e.rig.kind === 'buta' ? 500 : 320, false);
      this.showBanner(`+${gain} Sari Sukma · +${e.rig.kind === 'buta' ? 500 : 320} Nilai`);
      this.emitParticles(e.rig.root.position, 28, 0xa7f3d0, 7);
    }
  }

  private updateBoss(dt: number) {
    const rig = this.bossRig;
    const dist = this.playerPos.distanceTo(this.bossPos);
    const teleMat = rig.telegraphRing.material as THREE.MeshBasicMaterial;
    teleMat.opacity = THREE.MathUtils.damp(teleMat.opacity, 0, 10, dt);

    if (this.bossHitFlash > 0) {
      this.bossHitFlash -= dt;
      rig.armorMat.emissive.setHex(this.bossHitFlash > 0 ? 0xfbbf24 : 0x000000);
    }

    const beastT = performance.now() * 0.004;
    const isTroll = rig.kind === 'troll';
    if (!isTroll) {
      rig.haloGroup.rotation.z += dt * (this.bossPhase === 2 ? 2.2 : 0.65);
      rig.tailGroup.rotation.y = Math.sin(beastT * 0.9) * 0.28;
      rig.jawGroup.rotation.x = this.bossState === 'windup' ? 0.72 : 0.42 + Math.sin(beastT * 0.7) * 0.1;
    } else {
      rig.jawGroup.rotation.x =
        this.bossState === 'windup' || this.bossState === 'phase_transition'
          ? 0.78
          : 0.52 + Math.sin(beastT * 0.9) * 0.12;
      rig.headGroup.rotation.y = Math.sin(beastT * 0.45) * 0.08;
    }

    if (this.bossState === 'dead') {
      rig.bodyPivot.position.y = THREE.MathUtils.damp(rig.bodyPivot.position.y, -2.5, 3, dt);
      rig.root.scale.y = THREE.MathUtils.damp(rig.root.scale.y, 0.05, 3, dt);
      return;
    }

    if (this.bossState === 'dormant') {
      if (dist < 18.5) {
        this.bossActive = true;
        this.bossState = 'idle';
        this.bossTimer = 0.6;
        soundEngine.playGong(0.6);
        this.showBanner(
          isTroll
            ? 'RAKSASA TROLL KALA — Penjaga Palu Batu'
            : 'NAGA KIRIN KALA — Dewa Buas Penjaga Waktu',
        );
      }
      return;
    }

    this.bossTimer += dt;
    const targetYaw = Math.atan2(this.playerPos.x - this.bossPos.x, this.playerPos.z - this.bossPos.z);

    if (this.bossState === 'phase_transition') {
      rig.bodyPivot.position.y = Math.sin(this.bossTimer * 6) * 0.4;
      if (isTroll) {
        rig.armR.rotation.x = -1.2;
        rig.armL.rotation.x = -1.6;
      }
      if (this.bossTimer >= 1.2) {
        rig.bodyPivot.position.y = 0;
        if (isTroll) {
          rig.armR.rotation.x = 0;
          rig.armL.rotation.x = 0;
        }
        this.bossState = 'idle';
        this.bossTimer = 0;
      }
      return;
    }

    if (this.bossState === 'staggered') {
      rig.bodyPivot.position.y = -0.55;
      rig.bodyPivot.rotation.x = 0.35;
      if (this.bossTimer >= 3.0) {
        rig.bodyPivot.position.y = 0;
        rig.bodyPivot.rotation.x = 0;
        this.bossState = 'idle';
        this.bossTimer = 0;
      }
      return;
    }

    // Regenerate boss posture slowly when idle
    this.bossPosture = Math.max(0, this.bossPosture - 3.5 * dt);

    if (this.bossState === 'idle') {
      this.bossYaw = this.dampAngle(this.bossYaw, targetYaw, 5, dt);
      rig.armR.rotation.x = THREE.MathUtils.damp(rig.armR.rotation.x, isTroll ? -0.15 : -0.3, 6, dt);
      if (isTroll) {
        rig.armL.rotation.x = THREE.MathUtils.damp(rig.armL.rotation.x, -0.1, 6, dt);
      }
      rig.bodyPivot.rotation.set(0, 0, 0);

      if (dist > 5.2) {
        const moveSpd = isTroll
          ? this.bossPhase === 2 ? 4.9 : 3.6
          : this.bossPhase === 2 ? 5.2 : 3.9;
        this.bossPos.x += Math.sin(this.bossYaw) * moveSpd * dt;
        this.bossPos.z += Math.cos(this.bossYaw) * moveSpd * dt;
        const gait = performance.now() * (this.bossPhase === 2 ? 0.011 : 0.008);
        if (isTroll) {
          rig.legFL.rotation.x = Math.sin(gait) * 0.42;
          rig.legFR.rotation.x = -Math.sin(gait) * 0.42;
          rig.armR.rotation.x = -Math.sin(gait) * 0.28 - 0.12;
          rig.armL.rotation.x = Math.sin(gait) * 0.24 - 0.1;
          rig.bodyPivot.position.y = Math.abs(Math.sin(gait)) * 0.14;
        } else {
          rig.legFL.rotation.x = Math.sin(gait) * 0.48;
          rig.legBR.rotation.x = Math.sin(gait) * 0.48;
          rig.legFR.rotation.x = -Math.sin(gait) * 0.48;
          rig.legBL.rotation.x = -Math.sin(gait) * 0.48;
        }
      } else {
        rig.bodyPivot.position.y = THREE.MathUtils.damp(rig.bodyPivot.position.y, 0, 8, dt);
      }

      const decideTime = this.bossPhase === 2 ? 0.85 : 1.25;
      if (this.bossTimer >= decideTime) {
        this.chooseBossAttack(dist);
      }
    } else if (this.bossState === 'windup') {
      this.bossYaw = this.dampAngle(this.bossYaw, targetYaw, 6, dt);
      const windupDur =
        this.bossAttackKind === 'meteor' ? 0.95 : this.bossAttackKind === 'slam' ? 0.82 : 0.58;
      const p = Math.min(1, this.bossTimer / windupDur);
      if (isTroll) {
        if (this.bossAttackKind === 'slam') {
          rig.armL.rotation.x = -0.1 - p * 2.5;
          rig.armR.rotation.x = 0.25;
        } else if (this.bossAttackKind === 'flurry') {
          const swingLeft = this.bossFlurryCount % 2 === 1;
          rig.armR.rotation.x = swingLeft ? 0.1 : -0.1 - p * 2.1;
          rig.armL.rotation.x = swingLeft ? -0.1 - p * 2.2 : 0.1;
        } else if (this.bossAttackKind === 'meteor') {
          rig.armL.rotation.x = -0.2 - p * 2.5;
          rig.armR.rotation.x = -0.2 - p * 2.1;
        } else {
          rig.armR.rotation.x = -0.15 - p * 2.0;
        }
      } else {
        rig.armR.rotation.x = -0.3 - p * 1.9;
      }
      if (this.bossAttackKind === 'slam' || this.bossAttackKind === 'meteor') {
        teleMat.opacity = 0.55;
        rig.telegraphRing.scale.setScalar(0.5 + p * 0.7);
      }
      if (this.bossAttackKind === 'meteor') {
        rig.bodyPivot.position.y = p * 3.2;
      }
      if (this.bossTimer >= windupDur) {
        this.bossState = 'strike';
        this.bossTimer = 0;
        this.bossDidHitThisSwing = false;
        soundEngine.playWhoosh(true);
      }
    } else if (this.bossState === 'strike') {
      const strikeDur = this.bossAttackKind === 'spin' ? 0.52 : 0.34;
      const p = Math.min(1, this.bossTimer / strikeDur);

      if (this.bossAttackKind === 'meteor') {
        this.bossPos.x += Math.sin(this.bossYaw) * 14 * dt;
        this.bossPos.z += Math.cos(this.bossYaw) * 14 * dt;
        rig.bodyPivot.position.y = Math.max(0, 3.2 * (1 - p * 1.3));
      } else if (this.bossAttackKind === 'spin') {
        rig.bodyPivot.rotation.y = p * Math.PI * 2;
      } else {
        this.bossPos.x += Math.sin(this.bossYaw) * 6.0 * dt;
        this.bossPos.z += Math.cos(this.bossYaw) * 6.0 * dt;
      }
      if (isTroll) {
        if (this.bossAttackKind === 'slam') {
          rig.armL.rotation.x = -2.6 + p * 3.3;
        } else if (this.bossAttackKind === 'flurry') {
          const swingLeft = this.bossFlurryCount % 2 === 1;
          if (swingLeft) rig.armL.rotation.x = -2.3 + p * 3.1;
          else rig.armR.rotation.x = -2.2 + p * 3.0;
        } else if (this.bossAttackKind === 'meteor') {
          rig.armL.rotation.x = -2.7 + p * 3.4;
          rig.armR.rotation.x = -2.3 + p * 3.0;
        } else {
          rig.armR.rotation.x = -2.2 + p * 3.0;
        }
      } else {
        rig.armR.rotation.x = -2.2 + p * 3.0;
      }

      if (!this.bossDidHitThisSwing && p >= 0.42) {
        this.bossDidHitThisSwing = true;
        if (this.bossAttackKind === 'orbs') {
          this.fireBossOrbs();
        } else {
          const hitRange =
            this.bossAttackKind === 'meteor' ? 6.4 : this.bossAttackKind === 'spin' ? 5.6 : 4.8;
          const dmg =
            (this.bossAttackKind === 'meteor' ? 38 : this.bossAttackKind === 'slam' ? 32 : 24) *
            (isTroll ? 1.15 : 1.0);
          if (this.bossAttackKind === 'slam' || this.bossAttackKind === 'meteor') {
            this.spawnShockwave(this.bossPos, isTroll ? 0xf97316 : 0xef4444, hitRange, 0.45);
            this.shakeIntensity = Math.max(this.shakeIntensity, isTroll ? 0.34 : 0.28);
            soundEngine.playHit(true, false);
          }
          if (dist <= hitRange) {
            this.resolveIncomingAttack(dmg, this.bossAttackKind !== 'meteor');
          }
        }
      }

      if (p >= 1) {
        rig.bodyPivot.position.y = 0;
        rig.bodyPivot.rotation.y = 0;
        if (this.bossAttackKind === 'flurry' && this.bossFlurryCount < 2) {
          this.bossFlurryCount++;
          this.bossState = 'windup';
          this.bossTimer = 0.22;
        } else {
          this.bossState = 'recover';
          this.bossTimer = 0;
        }
      }
    } else if (this.bossState === 'recover') {
      rig.armR.rotation.x = THREE.MathUtils.damp(rig.armR.rotation.x, isTroll ? -0.15 : -0.3, 6, dt);
      if (isTroll) rig.armL.rotation.x = THREE.MathUtils.damp(rig.armL.rotation.x, -0.1, 6, dt);
      const recDur = this.bossPhase === 2 ? 0.52 : 0.78;
      if (this.bossTimer >= recDur) {
        this.bossState = 'idle';
        this.bossTimer = 0;
      }
    }

    this.constrainPosition(this.bossPos, 28);
    rig.root.position.copy(this.bossPos);
    rig.root.rotation.y = this.bossYaw;
  }

  private chooseBossAttack(dist: number) {
    this.bossState = 'windup';
    this.bossTimer = 0;
    this.bossFlurryCount = 0;
    const r = Math.random();
    if (this.bossPhase === 2) {
      if (dist > 11) this.bossAttackKind = r < 0.5 ? 'meteor' : 'orbs';
      else if (r < 0.35) this.bossAttackKind = 'flurry';
      else if (r < 0.65) this.bossAttackKind = 'slam';
      else this.bossAttackKind = 'spin';
    } else {
      if (dist > 9) this.bossAttackKind = 'slam';
      else if (r < 0.45) this.bossAttackKind = 'slash';
      else if (r < 0.78) this.bossAttackKind = 'slam';
      else this.bossAttackKind = 'spin';
    }
  }

  private fireBossOrbs() {
    const isTroll = this.bossLevel === 2;
    for (let i = -1; i <= 1; i++) {
      const mesh = new THREE.Mesh(
        isTroll
          ? new THREE.DodecahedronGeometry(0.45, 0)
          : new THREE.SphereGeometry(0.32, 10, 10),
        isTroll
          ? new THREE.MeshStandardMaterial({ color: 0x5c4a38, emissive: 0xc2410c, emissiveIntensity: 0.7, roughness: 0.9 })
          : new THREE.MeshBasicMaterial({ color: 0xef4444 }),
      );
      mesh.position.set(this.bossPos.x, isTroll ? 2.1 : 1.5, this.bossPos.z);
      const angle = this.bossYaw + i * 0.24;
      const vel = new THREE.Vector3(Math.sin(angle) * (isTroll ? 15 : 14), 0, Math.cos(angle) * (isTroll ? 15 : 14));
      this.scene.add(mesh);
      this.projectiles.push({ mesh, vel, life: 3.2 });
    }
  }

  private updateProjectiles(dt: number) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.life -= dt;
      pr.mesh.position.addScaledVector(pr.vel, dt);
      if (pr.mesh.position.distanceTo(this.playerPos) < 1.35) {
        this.resolveIncomingAttack(22, true);
        this.scene.remove(pr.mesh);
        this.projectiles.splice(i, 1);
        continue;
      }
      if (pr.life <= 0) {
        this.scene.remove(pr.mesh);
        this.projectiles.splice(i, 1);
      }
    }

    // Player Energy Wave projectiles
    for (let i = this.playerProjectiles.length - 1; i >= 0; i--) {
      const pp = this.playerProjectiles[i];
      pp.life -= dt;
      pp.mesh.position.addScaledVector(pp.vel, dt);
      pp.mesh.rotation.y += dt * 8;
      let hit = false;

      if (this.bossActive && this.bossState !== 'dead') {
        if (pp.mesh.position.distanceTo(this.bossPos) < 2.8) {
          this.damageBoss(pp.dmg, 30, true);
          this.awardScore(140, true);
          this.spawnShockwave(pp.mesh.position, 0x38bdf8, 5.2, 0.35);
          soundEngine.playHit(true, true);
          hit = true;
        }
      }
      if (!hit) {
        for (const e of this.enemies) {
          if (!e.alive) continue;
          if (pp.mesh.position.distanceTo(e.rig.root.position) < 2.2) {
            this.damageEnemy(e, pp.dmg, true);
            this.awardScore(110, true);
            this.spawnShockwave(pp.mesh.position, 0x38bdf8, 3.8, 0.3);
            soundEngine.playHit(true, false);
            hit = true;
            break;
          }
        }
      }

      if (hit || pp.life <= 0) {
        this.scene.remove(pp.mesh);
        this.playerProjectiles.splice(i, 1);
      }
    }
  }

  private updateEnemies(dt: number) {
    const tNow = performance.now() * 0.004;
    for (const e of this.enemies) {
      if (!e.alive) {
        e.respawnTimer -= dt;
        if (e.respawnTimer <= 0) {
          e.alive = true;
          e.hp = e.maxHp;
          e.rig.root.position.copy(e.home);
          e.rig.root.visible = true;
        }
        continue;
      }

      if (e.hitFlash > 0) {
        e.hitFlash -= dt;
        e.rig.eyeMat.emissiveIntensity = e.hitFlash > 0 ? 5.0 : 2.8;
      }

      const pos = e.rig.root.position;
      const dist = pos.distanceTo(this.playerPos);
      e.rig.tailGroup.rotation.y = Math.sin(tNow + pos.x) * 0.25;
      e.rig.jawGroup.rotation.x = e.windupTimer > 0 ? 0.72 : 0.42 + Math.sin(tNow) * 0.08;

      if (dist < 13 && !this.bossActive) {
        const yaw = Math.atan2(this.playerPos.x - pos.x, this.playerPos.z - pos.z);
        e.rig.root.rotation.y = this.dampAngle(e.rig.root.rotation.y, yaw, 7, dt);

        if (dist > 2.3 && e.windupTimer <= 0) {
          const gait = tNow * 2.6;
          e.rig.legFL.rotation.x = Math.sin(gait) * 0.45;
          e.rig.legBR.rotation.x = Math.sin(gait) * 0.45;
          e.rig.legFR.rotation.x = -Math.sin(gait) * 0.45;
          e.rig.legBL.rotation.x = -Math.sin(gait) * 0.45;
        }

        if (e.windupTimer > 0) {
          e.windupTimer += dt;
          e.rig.armR.rotation.x = -1.6;
          if (e.windupTimer >= e.windupDuration) {
            e.rig.armR.rotation.x = 0.8;
            if (!e.didHitThisSwing && dist < 2.8) {
              e.didHitThisSwing = true;
              this.resolveIncomingAttack(e.rig.kind === 'buta' ? 20 : 14, true);
            }
            if (e.windupTimer >= e.windupDuration + 0.28) {
              e.windupTimer = 0;
              e.attackTimer = 1.6;
              e.rig.armR.rotation.x = 0;
            }
          }
        } else {
          if (dist > 2.3) {
            const spd = e.rig.kind === 'wraith' ? 4.4 : 3.2;
            pos.x += Math.sin(yaw) * spd * dt;
            pos.z += Math.cos(yaw) * spd * dt;
          } else {
            e.attackTimer -= dt;
            if (e.attackTimer <= 0) {
              e.windupTimer = 0.01;
              e.didHitThisSwing = false;
            }
          }
        }
      }
    }
  }

  private resolveIncomingAttack(damage: number, parryable: boolean) {
    // 1. Parry Check
    if (parryable && this.parryWindowTimer > 0) {
      this.parryWindowTimer = 0;
      this.counterReadyTimer = 2.4;
      this.hitstopTimer = 0.06;
      this.shakeIntensity = 0.24;
      this.focus = Math.min(this.maxFocus, this.focus + 28);
      this.stamina = Math.min(this.maxStamina, this.stamina + 20);
      this.energy = Math.min(this.maxEnergy, this.energy + 30);
      this.awardScore(220, true);
      this.emitParticles(this.playerPos, 26, 0xffd166, 9);
      soundEngine.playParry();
      this.showBanner('PARRY SEMPURNA! +220 Nilai · +30 Energi!');

      if (this.bossActive && this.bossState !== 'dead') {
        this.bossParriedCount++;
        this.damageBoss(18, 38, true);
      }
      return;
    }

    // 2. Dodge I-Frame -> Perfect Dodge Slow-Motion!
    if (this.iframeTimer > 0) {
      if (this.actionState === 'dodge' && !this.perfectDodgeTriggeredThisDodge) {
        this.perfectDodgeTriggeredThisDodge = true;
        const extraSlow = this.progression.unlockedSkills.includes('shadow_2') ? 0.5 : 0;
        const extraFocus = this.progression.unlockedSkills.includes('shadow_2') ? 15 : 0;
        this.slowMoTimer = 1.2 + extraSlow;
        this.stamina = Math.min(this.maxStamina, this.stamina + 35);
        this.energy = Math.min(this.maxEnergy, this.energy + 25);
        this.focus = Math.min(this.maxFocus, this.focus + 25 + extraFocus);
        this.awardScore(150, true);
        this.spawnAfterimage();
        soundEngine.playPerfectDodge();
        this.showBanner('PERFECT DODGE — MATA WAKTU! +150 Nilai · +25 Energi!');
      }
      return;
    }

    // 3. Take Damage (mitigated by Golden Aegis Shield if active)
    let finalDmg = damage * this.getDamageReduction();
    if (this.shieldTimer > 0) {
      finalDmg *= 0.25;
      if (this.bossActive && this.bossState !== 'dead') {
        const reflectPosture = this.progression.unlockedSkills.includes('spirit_4') ? 28 : 16;
        this.bossPosture = Math.min(this.bossMaxPosture, this.bossPosture + reflectPosture);
      }
      this.emitParticles(this.playerPos, 18, 0xffd166, 6.5);
    }
    this.hp = Math.max(0, this.hp - finalDmg);
    this.playerHitFlash = 0.18;
    this.shakeIntensity = Math.max(this.shakeIntensity, this.shieldTimer > 0 ? 0.14 : 0.32);
    if (this.shieldTimer <= 0) {
      this.emitParticles(this.playerPos, 16, 0xef4444, 6);
    }
    soundEngine.playHit(true, false);

    if (this.activeForm !== 'kurma' && this.actionState !== 'ultimate') {
      this.actionState = 'hurt';
      this.actionTimer = 0;
      this.actionDuration = 0.24;
    }

    if (this.hp <= 0) {
      this.phase = 'gameover';
      this.callbacks.onGameEnd('gameover');
    }
  }

  private updateProximityPrompts() {
    for (const c of this.world.collectibles) {
      if (!c.collected && this.playerPos.distanceTo(c.position) < 3.0) {
        this.interactPrompt = `[E] Ambil ${c.title}`;
        return;
      }
    }
    if (this.playerPos.distanceTo(this.world.shrinePosition) < 3.8) {
      this.interactPrompt = '[E] Meditasi di Kuil Cakra (Skill · Craft · Cuaca)';
      return;
    }
    if (this.playerPos.distanceTo(this.world.npcPosition) < 3.4) {
      this.interactPrompt = '[E] Bicara dengan Resi Wening';
      return;
    }
    this.interactPrompt = null;
  }

  private updateCamera(rawDt: number) {
    if (this.lockOnActive && this.bossActive && this.bossState !== 'dead') {
      const targetYaw = Math.atan2(
        this.playerPos.x - this.bossPos.x,
        this.playerPos.z - this.bossPos.z,
      );
      this.camYaw = this.dampAngle(this.camYaw, targetYaw, 6, rawDt);
    }

    const camDist = this.bossActive ? 8.6 : 7.4;
    _camTarget.set(this.playerPos.x, this.playerPos.y + 1.65, this.playerPos.z);
    _camGoal.set(
      this.playerPos.x + Math.sin(this.camYaw) * Math.cos(this.camPitch) * camDist,
      this.playerPos.y + 1.6 + Math.sin(this.camPitch) * camDist,
      this.playerPos.z + Math.cos(this.camYaw) * Math.cos(this.camPitch) * camDist,
    );

    if (this.shakeIntensity > 0.005) {
      _camGoal.x += (Math.random() - 0.5) * this.shakeIntensity;
      _camGoal.y += (Math.random() - 0.5) * this.shakeIntensity;
      this.shakeIntensity = THREE.MathUtils.damp(this.shakeIntensity, 0, 11, rawDt);
    }

    this.camera.position.lerp(_camGoal, 1 - Math.exp(-10 * rawDt));
    this.camera.lookAt(_camTarget);
  }

  private updateAmbientAndParticles(dt: number) {
    // Combat burst particles
    let dirty = false;
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      dirty = true;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        this.particlePositions[i * 3 + 1] = -50;
        continue;
      }
      p.vel.y -= 9.5 * dt;
      p.pos.addScaledVector(p.vel, dt);
      this.particlePositions[i * 3] = p.pos.x;
      this.particlePositions[i * 3 + 1] = p.pos.y;
      this.particlePositions[i * 3 + 2] = p.pos.z;
      const fade = 1 - p.life / p.maxLife;
      this.particleColors[i * 3] = p.color.r * fade;
      this.particleColors[i * 3 + 1] = p.color.g * fade;
      this.particleColors[i * 3 + 2] = p.color.b * fade;
    }
    if (dirty) {
      this.particlePoints.geometry.attributes.position.needsUpdate = true;
      this.particlePoints.geometry.attributes.color.needsUpdate = true;
    }

    // Ambient rain / boss embers only (no hazy mist particles in clear sky)
    const isStorm = this.weather === 'storm' || (this.bossPhase === 2 && this.bossActive);
    const ambMat = this.ambientPoints.material as THREE.PointsMaterial;
    if (isStorm) {
      ambMat.opacity = 0.55;
      ambMat.color.setHex(this.bossPhase === 2 && this.bossActive ? 0xff7b54 : 0xcbd5e1);
      for (let i = 0; i < 160; i++) {
        const idx = i * 3;
        this.ambientPositions[idx + 1] -= 9.5 * dt;
        this.ambientPositions[idx] += Math.sin(performance.now() * 0.001 + i) * 0.4 * dt;
        if (this.ambientPositions[idx + 1] < 0.2) this.ambientPositions[idx + 1] = 14.2;
      }
      this.ambientPoints.geometry.attributes.position.needsUpdate = true;
    } else {
      ambMat.opacity = 0;
    }

    // Shockwaves
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.life += dt;
      const p = Math.min(1, sw.life / sw.maxLife);
      sw.mesh.scale.setScalar(1 + p * sw.maxScale);
      (sw.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.8;
      if (p >= 1) {
        this.scene.remove(sw.mesh);
        sw.mesh.geometry.dispose();
        (sw.mesh.material as THREE.Material).dispose();
        this.shockwaves.splice(i, 1);
      }
    }

    // Afterimages
    for (let i = this.afterimages.length - 1; i >= 0; i--) {
      const ai = this.afterimages[i];
      ai.life -= dt;
      if (ai.life <= 0) {
        this.scene.remove(ai.mesh);
        this.afterimages.splice(i, 1);
      }
    }
  }

  private constrainPosition(pos: THREE.Vector3, maxRadius: number) {
    const dist = Math.hypot(pos.x, pos.z);
    if (dist > maxRadius) {
      const s = maxRadius / dist;
      pos.x *= s;
      pos.z *= s;
    }
    for (const c of this.world.arenaGateColliders) {
      const dx = pos.x - c.x;
      const dz = pos.z - c.z;
      const d = Math.hypot(dx, dz);
      const minD = c.r + 0.55;
      if (d < minD && d > 0.001) {
        pos.x = c.x + (dx / d) * minD;
        pos.z = c.z + (dz / d) * minD;
      }
    }
  }

  private dampAngle(current: number, target: number, lambda: number, dt: number): number {
    let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return current + diff * (1 - Math.exp(-lambda * dt));
  }

  private getBossTelegraphText(): string {
    if (this.bossState === 'staggered') return 'POSTUR HANCUR — SERANG BALAS!';
    if (this.bossState !== 'windup') return '';
    if (this.bossLevel === 2) {
      switch (this.bossAttackKind) {
        case 'slam':
          return 'Hantaman Palu Batu!';
        case 'meteor':
          return 'Lompatan Raksasa Troll!';
        case 'spin':
          return 'Putaran Pisau & Palu!';
        case 'flurry':
          return 'Kombo Belati & Palu!';
        case 'orbs':
          return 'Lemparan Batu Bara!';
        default:
          return 'Tebasan Belati Bergerigi (Parry F)!';
      }
    }
    switch (this.bossAttackKind) {
      case 'slam':
        return 'Hantaman Sabit Langit!';
      case 'meteor':
        return 'Terjangan Meteor Kala!';
      case 'spin':
        return 'Sapuan Putaran Waktu!';
      case 'flurry':
        return 'Kombo Kilat 3 Tebasan!';
      case 'orbs':
        return 'Orb Waktu Terkutuk!';
      default:
        return 'Tebasan Sabit (Parry F)!';
    }
  }

  public pushHudSnapshot() {
    const isLevel2 = this.bossLevel === 2;
    this.callbacks.onHudUpdate({
      hp: Math.round(this.hp),
      maxHp: this.maxHp,
      stamina: Math.round(this.stamina),
      maxStamina: this.maxStamina,
      energy: Math.round(this.energy),
      maxEnergy: this.maxEnergy,
      focus: Math.round(this.focus),
      maxFocus: this.maxFocus,
      score: Math.round(this.score),
      highScore: Math.round(this.progression.highScore),
      comboCount: this.comboCount,
      scoreMultiplier: this.getScoreMultiplier(),
      healsLeft: this.healsLeft,
      maxHeals: this.maxHeals,
      essence: this.progression.essence,
      relicShards: this.quest.relicsFound,
      activeForm: this.activeForm,
      formTimer: Math.max(0, Number(this.formTimer.toFixed(1))),
      formCooldowns: {
        garuda: Math.ceil(this.formCooldowns.garuda),
        kurma: Math.ceil(this.formCooldowns.kurma),
        naga: Math.ceil(this.formCooldowns.naga),
      },
      skillCooldowns: {
        spin: Math.ceil(this.skillCooldowns.spin),
        dash: Math.ceil(this.skillCooldowns.dash),
        shield: Math.ceil(this.skillCooldowns.shield),
      },
      shieldActive: this.shieldTimer > 0,
      shieldTimer: Math.max(0, Number(this.shieldTimer.toFixed(1))),
      parryReadyWindow: this.parryWindowTimer > 0,
      counterReadyWindow: this.counterReadyTimer > 0,
      slowMoActive: this.slowMoTimer > 0,
      lockOnActive: this.lockOnActive,
      comboStep: this.comboStep,
      boss: {
        active: this.bossActive,
        level: this.bossLevel,
        name: isLevel2 ? 'RAKSASA TROLL KALA' : 'NAGA KIRIN KALA',
        title: isLevel2 ? 'Penjaga Palu Batu' : 'Dewa Buas Penjaga Waktu',
        portrait: isLevel2
          ? '/assets/aistudio/images__1__0d1b0073.jfif'
          : '/assets/aistudio/images_da33725a.jfif',
        hp: Math.round(this.bossHp),
        maxHp: this.bossMaxHp,
        posture: Math.round(this.bossPosture),
        maxPosture: this.bossMaxPosture,
        phase: this.bossPhase,
        staggered: this.bossState === 'staggered',
        telegraphText: this.getBossTelegraphText(),
      },
      interactPrompt: this.interactPrompt,
      combatBanner: this.combatBanner,
      quest: { ...this.quest },
      weather: this.weather,
      timeOfDay: this.timeOfDay,
      ngPlusLevel: this.progression.ngPlusLevel,
      endingUnlocked: this.endingUnlocked,
    });
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onWindowBlur);
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('mouseup', this.onMouseUp);

    const dom = this.renderer.domElement;
    dom.removeEventListener('mousedown', this.onMouseDown);
    dom.removeEventListener('touchstart', this.onTouchStart);
    dom.removeEventListener('touchmove', this.onTouchMove);
    dom.removeEventListener('touchend', this.onTouchEnd);
    dom.removeEventListener('touchcancel', this.onTouchEnd);
    dom.removeEventListener('contextmenu', this.onContextMenu);
    dom.removeEventListener('webglcontextlost', this.onContextLost);

    this.textures.dispose();
    this.scene.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      if (m.material) {
        if (Array.isArray(m.material)) m.material.forEach((mm) => mm.dispose());
        else m.material.dispose();
      }
    });
    this.renderer.dispose();
    if (dom.parentNode === this.container) {
      this.container.removeChild(dom);
    }
  }
}
