import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GameHud } from './components/GameHud';
import { GddCodexModal } from './components/GddCodexModal';
import { NpcModal } from './components/NpcModal';
import { PauseEndModal } from './components/PauseEndModal';
import { ShrineModal } from './components/ShrineModal';
import { TitleScreen } from './components/TitleScreen';
import { TouchControls } from './components/TouchControls';
import { SKILL_NODES } from './data/progressionData';
import { soundEngine } from './engine/audio';
import { GameEngine } from './engine/GameEngine';
import {
  EquipmentRecipe,
  GamePhase,
  HudSnapshot,
  PlayerProgression,
  TimeOfDay,
  WeatherMode,
} from './types/game';

const STORAGE_KEY = 'astra_kala_progression_v1';

const INITIAL_PROGRESSION: PlayerProgression = {
  unlockedSkills: [],
  equippedWeaponId: 'wpn_bamboo',
  equippedArmorId: 'arm_traveler',
  equippedRelicId: 'rel_none',
  ownedEquipmentIds: ['wpn_bamboo', 'arm_traveler', 'rel_none'],
  essence: 180,
  relicShards: 0,
  ngPlusLevel: 0,
  highScore: 0,
  level2Unlocked: false,
};

function loadProgression(): PlayerProgression {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_PROGRESSION;
    return { ...INITIAL_PROGRESSION, ...JSON.parse(raw) };
  } catch {
    return INITIAL_PROGRESSION;
  }
}

const DEFAULT_HUD: HudSnapshot = {
  hp: 120,
  maxHp: 120,
  stamina: 100,
  maxStamina: 100,
  energy: 100,
  maxEnergy: 100,
  focus: 0,
  maxFocus: 100,
  score: 0,
  highScore: 0,
  comboCount: 0,
  scoreMultiplier: 1,
  healsLeft: 3,
  maxHeals: 3,
  essence: 180,
  relicShards: 0,
  activeForm: 'human',
  formTimer: 0,
  formCooldowns: { garuda: 0, kurma: 0, naga: 0 },
  skillCooldowns: { spin: 0, dash: 0, shield: 0 },
  shieldActive: false,
  shieldTimer: 0,
  parryReadyWindow: false,
  counterReadyWindow: false,
  slowMoActive: false,
  lockOnActive: false,
  comboStep: 0,
  boss: {
    active: false,
    level: 1,
    name: 'NAGA KIRIN KALA',
    title: 'Dewa Waktu yang Terbuang',
    portrait: '/assets/aistudio/images_da33725a.jfif',
    hp: 950,
    maxHp: 950,
    posture: 0,
    maxPosture: 120,
    phase: 1,
    staggered: false,
    telegraphText: '',
  },
  interactPrompt: null,
  combatBanner: null,
  quest: {
    talkedToHermit: false,
    spiritsDefeated: 0,
    spiritsRequired: 3,
    relicsFound: 0,
    relicsTotal: 3,
    bossDefeated: false,
    questClaimed: false,
  },
  weather: 'clear',
  timeOfDay: 'dusk',
  ngPlusLevel: 0,
  endingUnlocked: null,
};

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);

  const [phase, setPhase] = useState<GamePhase>('title');
  const [hud, setHud] = useState<HudSnapshot>(DEFAULT_HUD);
  const [progression, setProgression] = useState<PlayerProgression>(loadProgression);
  const [muted, setMuted] = useState(false);

  const [shrineOpen, setShrineOpen] = useState(false);
  const [gddOpen, setGddOpen] = useState(false);
  const [npcOpen, setNpcOpen] = useState(false);
  const [collectibleNotice, setCollectibleNotice] = useState<{
    title: string;
    lore: string;
  } | null>(null);

  // Persist progression
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progression));
    } catch {
      // Ignore storage quota issues
    }
    engineRef.current?.syncProgression(progression);
  }, [progression]);

  // Pause engine simulation whenever a modal overlay is open
  useEffect(() => {
    const anyModal = shrineOpen || gddOpen || npcOpen || Boolean(collectibleNotice);
    engineRef.current?.setModalPause(anyModal || phase !== 'playing');
  }, [shrineOpen, gddOpen, npcOpen, collectibleNotice, phase]);

  // Mount Three.js engine once
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const engine = new GameEngine(mount, {
      onHudUpdate: (snapshot) => {
        setHud(snapshot);
        setProgression((prev) =>
          prev.essence !== snapshot.essence || snapshot.highScore > prev.highScore
            ? {
                ...prev,
                essence: snapshot.essence,
                highScore: Math.max(prev.highScore, snapshot.highScore),
              }
            : prev,
        );
      },
      onOpenShrine: () => setShrineOpen(true),
      onOpenNpcDialogue: () => {
        engine.markHermitTalked();
        setNpcOpen(true);
      },
      onCollectiblePicked: (title, lore) => {
        setProgression((prev) => ({
          ...prev,
          essence: prev.essence + 120,
          relicShards: prev.relicShards + 1,
        }));
        setCollectibleNotice({ title, lore });
      },
      onGameEnd: (result) => {
        setPhase(result);
      },
      onLevel2Unlocked: () => {
        setProgression((prev) =>
          prev.level2Unlocked ? prev : { ...prev, level2Unlocked: true },
        );
      },
    });

    engine.syncProgression(progression);
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Global keyboard shortcuts for Escape / Tab / G
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        if (gddOpen) setGddOpen(false);
        else if (shrineOpen) setShrineOpen(false);
        else if (npcOpen) setNpcOpen(false);
        else if (collectibleNotice) setCollectibleNotice(null);
        else if (phase === 'playing') {
          engineRef.current?.setPhase('paused');
          setPhase('paused');
        } else if (phase === 'paused') {
          engineRef.current?.setPhase('playing');
          setPhase('playing');
        }
      } else if (e.code === 'Tab' && phase === 'playing') {
        e.preventDefault();
        setShrineOpen((v) => !v);
      } else if (e.code === 'KeyG' && (phase === 'playing' || phase === 'title')) {
        setGddOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, gddOpen, shrineOpen, npcOpen, collectibleNotice]);

  const handleToggleMute = useCallback(() => {
    const next = !muted;
    soundEngine.setMuted(next);
    setMuted(next);
  }, [muted]);

  const handleStartGame = useCallback(() => {
    setGddOpen(false);
    setShrineOpen(false);
    setNpcOpen(false);
    setPhase('playing');
    engineRef.current?.startNewGame(false, 1);
  }, []);

  const handleStartLevel2 = useCallback(() => {
    if (!progression.level2Unlocked) return;
    setGddOpen(false);
    setShrineOpen(false);
    setNpcOpen(false);
    setPhase('playing');
    engineRef.current?.startNewGame(false, 2);
  }, [progression.level2Unlocked]);

  const handleStartNgPlus = useCallback(() => {
    setProgression((prev) => ({
      ...prev,
      ngPlusLevel: prev.ngPlusLevel + 1,
    }));
    setPhase('playing');
    engineRef.current?.startNewGame(true);
  }, []);

  const handleRevive = useCallback(() => {
    setPhase('playing');
    engineRef.current?.reviveAtShrine();
  }, []);

  const handleReturnTitle = useCallback(() => {
    setShrineOpen(false);
    setNpcOpen(false);
    setPhase('title');
    engineRef.current?.setPhase('title');
  }, []);

  const handleUnlockSkill = useCallback((skillId: string, cost: number) => {
    setProgression((prev) => {
      if (prev.unlockedSkills.includes(skillId) || prev.essence < cost) return prev;
      soundEngine.playPentatonicChime(4);
      return {
        ...prev,
        essence: prev.essence - cost,
        unlockedSkills: [...prev.unlockedSkills, skillId],
      };
    });
  }, []);

  const handleRespecSkills = useCallback(() => {
    setProgression((prev) => {
      const refunded = prev.unlockedSkills.reduce((acc, id) => {
        const node = SKILL_NODES.find((s) => s.id === id);
        return acc + (node?.cost || 0);
      }, 0);
      soundEngine.playPentatonicChime(2);
      return {
        ...prev,
        essence: prev.essence + refunded,
        unlockedSkills: [],
      };
    });
  }, []);

  const handleCraftOrEquip = useCallback(
    (item: EquipmentRecipe) => {
      setProgression((prev) => {
        const owned = prev.ownedEquipmentIds.includes(item.id);
        let nextEssence = prev.essence;
        let nextOwned = prev.ownedEquipmentIds;

        if (!owned) {
          if (prev.essence < item.essenceCost || hud.relicShards < item.relicCost) {
            return prev;
          }
          nextEssence -= item.essenceCost;
          nextOwned = [...prev.ownedEquipmentIds, item.id];
          soundEngine.playParry();
        } else {
          soundEngine.playPentatonicChime(1);
        }

        return {
          ...prev,
          essence: nextEssence,
          ownedEquipmentIds: nextOwned,
          equippedWeaponId: item.slot === 'weapon' ? item.id : prev.equippedWeaponId,
          equippedArmorId: item.slot === 'armor' ? item.id : prev.equippedArmorId,
          equippedRelicId: item.slot === 'relic' ? item.id : prev.equippedRelicId,
        };
      });
    },
    [hud.relicShards],
  );

  const handleChangeAtmosphere = useCallback((weather: WeatherMode, timeOfDay: TimeOfDay) => {
    engineRef.current?.setWeatherAndTime(weather, timeOfDay);
  }, []);

  const handleClaimQuest = useCallback(() => {
    const reward = engineRef.current?.claimQuestReward() || 0;
    if (reward > 0) {
      soundEngine.playPentatonicChime(5);
      setProgression((prev) => ({ ...prev, essence: prev.essence + reward }));
    }
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#09090b]">
      {/* Isolated WebGL Viewport Container */}
      <div ref={canvasMountRef} className="absolute inset-0 w-full h-full" />

      {/* Title Screen */}
      {phase === 'title' && (
        <TitleScreen
          onStartGame={handleStartGame}
          onStartLevel2={handleStartLevel2}
          level2Unlocked={Boolean(progression.level2Unlocked)}
          onOpenGdd={() => setGddOpen(true)}
          muted={muted}
          onToggleMute={handleToggleMute}
          ngPlusLevel={progression.ngPlusLevel}
        />
      )}

      {/* Active Gameplay HUD */}
      {phase === 'playing' && (
        <GameHud
          hud={hud}
          muted={muted}
          onToggleMute={handleToggleMute}
          onOpenShrine={() => setShrineOpen(true)}
          onOpenGdd={() => setGddOpen(true)}
          onPause={() => {
            engineRef.current?.setPhase('paused');
            setPhase('paused');
          }}
          onTransform={(form) => engineRef.current?.triggerTransformation(form)}
          onUltimate={() => engineRef.current?.triggerUltimate()}
          onEnergyWave={() => engineRef.current?.triggerEnergyWave()}
          onWhirlwind={() => engineRef.current?.triggerWhirlwind()}
          onThunderDash={() => engineRef.current?.triggerThunderDash()}
          onAegisShield={() => engineRef.current?.triggerAegisShield()}
          onHeal={() => engineRef.current?.triggerHeal()}
        />
      )}

      {/* Mobile / Android APK Touch Controls (auto-shown on touch devices) */}
      {phase === 'playing' && !shrineOpen && !gddOpen && !npcOpen && !collectibleNotice && (
        <TouchControls
          onMove={(r, f) => engineRef.current?.setVirtualMove(r, f)}
          onLightAttack={() => engineRef.current?.triggerLightAttack()}
          onHeavyAttack={() => engineRef.current?.triggerHeavyAttack()}
          onDodge={() => engineRef.current?.triggerDodge()}
          onParry={() => engineRef.current?.triggerParry()}
          onLockOn={() => engineRef.current?.toggleLockOn()}
          onInteract={() => engineRef.current?.triggerInteract()}
          lockOnActive={hud.lockOnActive}
          hasInteractPrompt={Boolean(hud.interactPrompt)}
        />
      )}

      {/* Kuil Cakra Modal (Skill Tree, Crafting, Weather/Time) */}
      {shrineOpen && (
        <ShrineModal
          progression={progression}
          relicShardsFound={hud.relicShards}
          weather={hud.weather}
          timeOfDay={hud.timeOfDay}
          onUnlockSkill={handleUnlockSkill}
          onRespecSkills={handleRespecSkills}
          onCraftOrEquip={handleCraftOrEquip}
          onChangeAtmosphere={handleChangeAtmosphere}
          onRestHeal={() => engineRef.current?.restAtShrine()}
          onClose={() => setShrineOpen(false)}
        />
      )}

      {/* NPC & Collectible Discovery Modal */}
      {(npcOpen || collectibleNotice) && (
        <NpcModal
          quest={hud.quest}
          collectibleNotice={collectibleNotice}
          onClaimQuest={handleClaimQuest}
          onClose={() => {
            setNpcOpen(false);
            setCollectibleNotice(null);
          }}
        />
      )}

      {/* Pause / Victory / Game Over Modal */}
      {(phase === 'paused' || phase === 'victory' || phase === 'gameover') && (
        <PauseEndModal
          phase={phase}
          endingUnlocked={hud.endingUnlocked}
          ngPlusLevel={progression.ngPlusLevel}
          score={hud.score}
          highScore={Math.max(hud.highScore, progression.highScore)}
          onResume={() => {
            engineRef.current?.setPhase('playing');
            setPhase('playing');
          }}
          onReviveAtShrine={handleRevive}
          onStartNgPlus={handleStartNgPlus}
          onOpenGdd={() => setGddOpen(true)}
          onReturnTitle={handleReturnTitle}
        />
      )}

      {/* Complete 9-Part AAA GDD Codex */}
      {gddOpen && <GddCodexModal onClose={() => setGddOpen(false)} />}
    </div>
  );
}
