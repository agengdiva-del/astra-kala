import React, { useState } from 'react';
import {
  Activity,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Droplets,
  Flame,
  Hammer,
  Heart,
  Lock,
  Pause,
  RotateCw,
  Shield,
  Sparkles,
  Swords,
  Trophy,
  Volume2,
  VolumeX,
  Wind,
  Zap,
} from 'lucide-react';
import { HudSnapshot } from '../types/game';

interface GameHudProps {
  hud: HudSnapshot;
  muted: boolean;
  onToggleMute: () => void;
  onOpenShrine: () => void;
  onOpenGdd: () => void;
  onPause: () => void;
  onTransform: (form: 'garuda' | 'kurma' | 'naga') => void;
  onEnergyWave: () => void;
  onWhirlwind: () => void;
  onThunderDash: () => void;
  onAegisShield: () => void;
  onUltimate: () => void;
  onHeal: () => void;
}

export const GameHud: React.FC<GameHudProps> = ({
  hud,
  muted,
  onToggleMute,
  onOpenShrine,
  onOpenGdd,
  onPause,
  onTransform,
  onEnergyWave,
  onWhirlwind,
  onThunderDash,
  onAegisShield,
  onUltimate,
  onHeal,
}) => {
  // Collapsed by default for a wide, unobstructed combat screen
  const [dockCollapsed, setDockCollapsed] = useState(true);

  const hpPct = Math.max(0, Math.min(100, (hud.hp / hud.maxHp) * 100));
  const stamPct = Math.max(0, Math.min(100, (hud.stamina / hud.maxStamina) * 100));
  const energyPct = Math.max(0, Math.min(100, (hud.energy / hud.maxEnergy) * 100));
  const focusPct = Math.max(0, Math.min(100, (hud.focus / hud.maxFocus) * 100));

  const bossHpPct = Math.max(0, Math.min(100, (hud.boss.hp / hud.boss.maxHp) * 100));
  const bossPosturePct = Math.max(
    0,
    Math.min(100, (hud.boss.posture / hud.boss.maxPosture) * 100),
  );

  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-3 md:p-4">
      {/* Top Row: Compact Icon Vitals (Left) | Slim Boss Bar (Center) | Score & Icon Tools (Right) */}
      <div className="flex items-start justify-between gap-3">
        {/* Top-Left: Ultra-Compact Icon Bars + Icon Skill Dock */}
        <div className="flex flex-col gap-1.5 pointer-events-auto">
          <div className="flex items-center gap-2 bg-[#0d0d11]/80 border border-stone-800/90 rounded-lg p-2">
            <div className="relative shrink-0">
              <img
                src="/assets/aistudio/Untitled_0319d218.png"
                alt="Hero"
                referrerPolicy="no-referrer"
                className={`w-10 h-10 rounded-md object-cover object-top border ${
                  hud.activeForm !== 'human' ? 'border-amber-400' : 'border-stone-600/80'
                } bg-stone-900`}
              />
              {hud.comboCount > 1 && (
                <span className="absolute -bottom-1 -right-1 px-1 rounded bg-amber-500 text-stone-950 font-mono-num text-[9px] font-bold leading-tight">
                  ×{hud.scoreMultiplier}
                </span>
              )}
            </div>

            {/* 4 Icon-Driven Resource Bars */}
            <div className="w-36 md:w-40 space-y-1">
              {/* HP */}
              <div className="flex items-center gap-1.5" title={`Sukma (HP): ${hud.hp}/${hud.maxHp}`}>
                <Heart className="w-3 h-3 text-rose-400 shrink-0" />
                <div className="h-2 flex-1 bg-stone-900/90 rounded-sm overflow-hidden border border-stone-800">
                  <div
                    className="h-full bg-gradient-to-r from-red-800 via-red-600 to-rose-400 transition-[width] duration-150"
                    style={{ width: `${hpPct}%` }}
                  />
                </div>
                <span className="font-mono-num text-[9px] text-stone-200 w-7 text-right">
                  {hud.hp}
                </span>
              </div>

              {/* Energy (Chi) */}
              <div className="flex items-center gap-1.5" title={`Energi (Chi): ${hud.energy}/${hud.maxEnergy}`}>
                <Droplets className="w-3 h-3 text-sky-400 shrink-0" />
                <div className="h-1.5 flex-1 bg-stone-900/90 rounded-sm overflow-hidden border border-sky-950">
                  <div
                    className="h-full bg-gradient-to-r from-sky-700 via-cyan-500 to-sky-300 transition-[width] duration-100"
                    style={{ width: `${energyPct}%` }}
                  />
                </div>
                <span className="font-mono-num text-[9px] text-sky-200 w-7 text-right">
                  {hud.energy}
                </span>
              </div>

              {/* Stamina */}
              <div className="flex items-center gap-1.5" title={`Stamina: ${hud.stamina}/${hud.maxStamina}`}>
                <Activity className="w-3 h-3 text-emerald-400 shrink-0" />
                <div className="h-1 flex-1 bg-stone-900/90 rounded-sm overflow-hidden">
                  <div
                    className="h-full bg-emerald-400 transition-[width] duration-100"
                    style={{ width: `${stamPct}%` }}
                  />
                </div>
                <span className="font-mono-num text-[9px] text-stone-400 w-7 text-right">
                  {hud.stamina}
                </span>
              </div>

              {/* Focus / Ultimate */}
              <div className="flex items-center gap-1.5" title={`Fokus Ultimate: ${hud.focus}%`}>
                <Flame className="w-3 h-3 text-amber-400 shrink-0" />
                <div className="h-1 flex-1 bg-stone-900/90 rounded-sm overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-600 to-yellow-300 transition-[width] duration-150"
                    style={{ width: `${focusPct}%` }}
                  />
                </div>
                <span className="font-mono-num text-[9px] text-amber-300 w-7 text-right">
                  {hud.focus}%
                </span>
              </div>
            </div>
          </div>

          {/* Icon-Only Active Skill & Transform Strip */}
          <div className="flex items-center gap-1 flex-wrap">
            {/* Heal [H] */}
            <button
              onClick={onHeal}
              title="Air Suci Tirta [H]"
              aria-label="Air Suci Tirta"
              className="relative w-8 h-8 flex items-center justify-center rounded-md bg-emerald-950/90 border border-emerald-600/70 text-emerald-300 hover:border-emerald-300 transition-colors cursor-pointer"
            >
              <Heart className="w-3.5 h-3.5" />
              <span className="absolute -top-1 -left-1 text-[8px] font-mono-num px-1 rounded bg-stone-950 text-emerald-200 border border-emerald-800/80">
                H
              </span>
              <span className="absolute -bottom-1 -right-1 text-[8px] font-mono-num px-1 rounded bg-emerald-600 text-stone-950 font-bold">
                {hud.healsLeft}
              </span>
            </button>

            {/* Energy Wave [C] */}
            <button
              onClick={onEnergyWave}
              disabled={hud.energy < 35}
              title="Gelombang Energi [C] (35 Energi)"
              aria-label="Gelombang Energi"
              className={`relative w-8 h-8 flex items-center justify-center rounded-md border transition-colors cursor-pointer ${
                hud.energy >= 35
                  ? 'bg-sky-700/90 text-white border-sky-300/80 hover:bg-sky-600'
                  : 'bg-stone-950/80 text-stone-600 border-stone-800 cursor-not-allowed'
              }`}
            >
              <Wind className="w-3.5 h-3.5" />
              <span className="absolute -top-1 -left-1 text-[8px] font-mono-num px-1 rounded bg-stone-950 text-stone-300 border border-stone-700">
                C
              </span>
            </button>

            {/* Whirlwind [Z] */}
            <button
              onClick={onWhirlwind}
              disabled={hud.skillCooldowns.spin > 0 || hud.energy < 20}
              title="Putaran Topan [Z] (25 Energi)"
              aria-label="Putaran Topan"
              className={`relative w-8 h-8 flex items-center justify-center rounded-md border transition-colors cursor-pointer ${
                hud.skillCooldowns.spin === 0 && hud.energy >= 25
                  ? 'bg-cyan-700/90 text-white border-cyan-300/80 hover:bg-cyan-600'
                  : 'bg-stone-950/80 text-stone-500 border-stone-800 cursor-not-allowed'
              }`}
            >
              {hud.skillCooldowns.spin > 0 ? (
                <span className="font-mono-num text-[10px] font-bold">{hud.skillCooldowns.spin}</span>
              ) : (
                <RotateCw className="w-3.5 h-3.5" />
              )}
              <span className="absolute -top-1 -left-1 text-[8px] font-mono-num px-1 rounded bg-stone-950 text-stone-300 border border-stone-700">
                Z
              </span>
            </button>

            {/* Thunder Dash [X] */}
            <button
              onClick={onThunderDash}
              disabled={hud.skillCooldowns.dash > 0 || hud.energy < 24}
              title="Tebasan Kilat [X] (30 Energi)"
              aria-label="Tebasan Kilat"
              className={`relative w-8 h-8 flex items-center justify-center rounded-md border transition-colors cursor-pointer ${
                hud.skillCooldowns.dash === 0 && hud.energy >= 30
                  ? 'bg-yellow-500/90 text-stone-950 border-yellow-200 hover:bg-yellow-400'
                  : 'bg-stone-950/80 text-stone-500 border-stone-800 cursor-not-allowed'
              }`}
            >
              {hud.skillCooldowns.dash > 0 ? (
                <span className="font-mono-num text-[10px] font-bold">{hud.skillCooldowns.dash}</span>
              ) : (
                <Zap className="w-3.5 h-3.5" />
              )}
              <span className="absolute -top-1 -left-1 text-[8px] font-mono-num px-1 rounded bg-stone-950 text-stone-300 border border-stone-700">
                X
              </span>
            </button>

            {/* Golden Aegis Shield [B] */}
            <button
              onClick={onAegisShield}
              disabled={(hud.skillCooldowns.shield > 0 || hud.energy < 32) && !hud.shieldActive}
              title="Perisai Emas [B] (40 Energi)"
              aria-label="Perisai Emas"
              className={`relative w-8 h-8 flex items-center justify-center rounded-md border transition-colors cursor-pointer ${
                hud.shieldActive
                  ? 'bg-amber-400 text-stone-950 border-amber-100'
                  : hud.skillCooldowns.shield === 0 && hud.energy >= 40
                    ? 'bg-amber-700/90 text-amber-50 border-amber-300/80 hover:bg-amber-600'
                    : 'bg-stone-950/80 text-stone-500 border-stone-800 cursor-not-allowed'
              }`}
            >
              {hud.shieldActive ? (
                <span className="font-mono-num text-[9px] font-bold">{Math.ceil(hud.shieldTimer)}</span>
              ) : hud.skillCooldowns.shield > 0 ? (
                <span className="font-mono-num text-[10px] font-bold">{hud.skillCooldowns.shield}</span>
              ) : (
                <Shield className="w-3.5 h-3.5" />
              )}
              <span className="absolute -top-1 -left-1 text-[8px] font-mono-num px-1 rounded bg-stone-950 text-stone-300 border border-stone-700">
                B
              </span>
            </button>

            {/* Ultimate [R] */}
            <button
              onClick={onUltimate}
              disabled={hud.focus < hud.maxFocus}
              title="Ultimate: Gada Langit Runtuh [R]"
              aria-label="Ultimate"
              className={`relative w-8 h-8 flex items-center justify-center rounded-md border transition-colors cursor-pointer ${
                hud.focus >= hud.maxFocus
                  ? 'bg-amber-500 text-stone-950 border-amber-200 hover:bg-amber-400'
                  : 'bg-stone-950/80 text-stone-600 border-stone-800 cursor-not-allowed'
              }`}
            >
              <Swords className="w-3.5 h-3.5" />
              <span className="absolute -top-1 -left-1 text-[8px] font-mono-num px-1 rounded bg-stone-950 text-amber-300 border border-amber-700/70">
                R
              </span>
            </button>
          </div>

          {/* 3 Tiny Transform Icon Buttons */}
          <div className="flex items-center gap-1">
            {(
              [
                { id: 'garuda', key: '1', label: 'Wujud Garuda [1]', icon: Flame, color: 'text-orange-400' },
                { id: 'kurma', key: '2', label: 'Wujud Kurma [2]', icon: Shield, color: 'text-emerald-400' },
                { id: 'naga', key: '3', label: 'Wujud Naga [3]', icon: Sparkles, color: 'text-sky-400' },
              ] as const
            ).map((form) => {
              const Icon = form.icon;
              const cd = hud.formCooldowns[form.id];
              const active = hud.activeForm === form.id;
              return (
                <button
                  key={form.id}
                  onClick={() => onTransform(form.id)}
                  disabled={(cd > 0 || hud.energy < 25) && !active}
                  title={form.label}
                  aria-label={form.label}
                  className={`relative w-8 h-7 flex items-center justify-center rounded-md border transition-colors cursor-pointer ${
                    active
                      ? 'bg-amber-500/30 border-amber-400 text-amber-100'
                      : cd > 0 || hud.energy < 25
                        ? 'bg-stone-950/75 border-stone-800 text-stone-500'
                        : 'bg-[#0d0d11]/85 border-stone-700/80 hover:border-amber-400/70'
                  }`}
                >
                  {active ? (
                    <span className="font-mono-num text-[9px] font-bold text-amber-200">
                      {Math.ceil(hud.formTimer)}
                    </span>
                  ) : cd > 0 ? (
                    <span className="font-mono-num text-[9px]">{cd}</span>
                  ) : (
                    <Icon className={`w-3.5 h-3.5 ${form.color}`} />
                  )}
                  <span className="absolute -top-1 -left-1 text-[8px] font-mono-num px-1 rounded bg-stone-950 text-stone-300 border border-stone-700">
                    {form.key}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Top-Center: Slim Boss Bar with Portrait */}
        {hud.boss.active && (
          <div
            className={`flex-1 max-w-md mx-auto bg-[#0d0d11]/85 rounded-lg px-2.5 py-1.5 flex items-center gap-2.5 border ${
              hud.boss.level === 2 ? 'border-amber-600/80' : 'border-cyan-700/70'
            }`}
          >
            <img
              src={hud.boss.portrait}
              alt={hud.boss.name}
              referrerPolicy="no-referrer"
              className={`w-9 h-9 rounded object-cover object-top bg-stone-950 shrink-0 border ${
                hud.boss.level === 2 ? 'border-amber-400/70' : 'border-cyan-500/60'
              }`}
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <span
                  className={`font-display text-xs font-bold tracking-wide truncate ${
                    hud.boss.level === 2 ? 'text-amber-200' : 'text-cyan-200'
                  }`}
                >
                  LV.{hud.boss.level} · {hud.boss.name}
                </span>
                <span className="text-[10px] font-mono-num text-stone-300 shrink-0 ml-2">
                  F{hud.boss.phase} · {hud.boss.hp}
                </span>
              </div>
              <div className="h-2 w-full bg-stone-950 rounded-sm overflow-hidden border border-stone-800 mb-1">
                <div
                  className={`h-full transition-[width] duration-150 ${
                    hud.boss.phase === 2
                      ? 'bg-gradient-to-r from-red-900 via-red-600 to-orange-500'
                      : hud.boss.level === 2
                        ? 'bg-gradient-to-r from-lime-950 via-amber-600 to-yellow-400'
                        : 'bg-gradient-to-r from-teal-900 via-cyan-500 to-teal-300'
                  }`}
                  style={{ width: `${bossHpPct}%` }}
                />
              </div>
              <div className="flex items-center gap-2">
                <div className="h-1 flex-1 bg-stone-950 rounded-sm overflow-hidden">
                  <div
                    className="h-full bg-amber-400 transition-[width] duration-100"
                    style={{ width: `${bossPosturePct}%` }}
                  />
                </div>
                {hud.boss.telegraphText && (
                  <span className="text-[10px] font-semibold text-red-300 whitespace-nowrap">
                    {hud.boss.telegraphText}
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Top-Right: Compact Score Icon Strip + Icon Utility Buttons */}
        <div className="flex flex-col items-end gap-1.5 pointer-events-auto">
          <div className="flex items-center gap-2.5 bg-[#0d0d11]/80 border border-stone-800/90 rounded-lg px-2.5 py-1.5 text-[11px]">
            <span className="inline-flex items-center gap-1" title="Nilai (Score)">
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span className="font-mono-num font-bold text-amber-200">
                {hud.score.toLocaleString('id-ID')}
              </span>
            </span>
            <span className="text-stone-700">·</span>
            <span className="inline-flex items-center gap-1" title="Sari Sukma (Essence)">
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span className="font-mono-num text-stone-200">{hud.essence}</span>
            </span>
            <span className="text-stone-700">·</span>
            <span
              className="font-mono-num text-cyan-300"
              title={`Prasasti ${hud.relicShards}/3 · Rekor ${hud.highScore.toLocaleString('id-ID')}`}
            >
              {hud.relicShards}/3
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={onOpenShrine}
              title="Skill & Craft [Tab]"
              aria-label="Skill & Craft"
              className="p-1.5 rounded-md bg-[#0d0d11]/85 border border-amber-500/40 hover:border-amber-400 text-amber-200 cursor-pointer"
            >
              <Hammer className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onOpenGdd}
              title="Dokumen Desain Game [G]"
              aria-label="GDD"
              className="p-1.5 rounded-md bg-[#0d0d11]/85 border border-stone-700/80 hover:border-amber-400/60 text-stone-200 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-amber-400" />
            </button>
            <button
              onClick={onToggleMute}
              title={muted ? 'Aktifkan Audio' : 'Bisukan Audio'}
              aria-label="Audio"
              className="p-1.5 rounded-md bg-[#0d0d11]/85 border border-stone-700/80 hover:border-amber-400/60 text-stone-200 cursor-pointer"
            >
              {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={onPause}
              title="Jeda [Esc]"
              aria-label="Jeda"
              className="p-1.5 rounded-md bg-[#0d0d11]/85 border border-stone-700/80 hover:border-amber-400/60 text-stone-200 cursor-pointer"
            >
              <Pause className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Center Transient Combat Banners */}
      <div className="flex flex-col items-center justify-center gap-1.5 my-auto">
        {hud.slowMoActive && (
          <div className="px-3.5 py-1 rounded bg-amber-500/90 text-stone-950 font-display text-[11px] font-bold tracking-widest">
            SLOW MOTION
          </div>
        )}
        {hud.counterReadyWindow && (
          <div className="px-3.5 py-1 rounded bg-red-600/90 text-white font-display text-[11px] font-bold tracking-wider">
            COUNTER [LMB / J]
          </div>
        )}
        {hud.combatBanner && (
          <div className="px-4 py-1.5 rounded-lg bg-[#0d0d11]/85 border border-amber-500/40 text-amber-100 text-xs font-medium text-center max-w-md">
            {hud.combatBanner}
          </div>
        )}
      </div>

      {/* Bottom: Interact Prompt & Collapsed-by-Default Control Toggle */}
      <div className="flex flex-col items-center gap-1.5">
        {hud.interactPrompt && (
          <div className="px-3.5 py-1.5 rounded-lg bg-[#121218]/92 border border-amber-400/70 text-amber-100 text-xs font-medium">
            {hud.interactPrompt}
          </div>
        )}

        <div className="flex flex-col items-center pointer-events-auto">
          <button
            onClick={() => setDockCollapsed((v) => !v)}
            className="flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#0d0d11]/80 border border-stone-800 text-[10px] text-stone-400 hover:text-stone-100 cursor-pointer"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="w-3 h-3" />
                <span>Kontrol</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3 h-3" />
                <span>Tutup</span>
              </>
            )}
          </button>

          {!dockCollapsed && (
            <div className="mt-1 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 px-3 py-1.5 rounded-lg bg-[#0d0d11]/90 border border-stone-800 text-[10px] text-stone-300 max-w-[94vw]">
              <span>WASD Gerak</span>
              <span className="text-stone-600">·</span>
              <span>LMB/J Ringan</span>
              <span className="text-stone-600">·</span>
              <span>RMB/K Berat</span>
              <span className="text-stone-600">·</span>
              <span>C Qi</span>
              <span className="text-stone-600">·</span>
              <span>Z Topan</span>
              <span className="text-stone-600">·</span>
              <span>X Kilat</span>
              <span className="text-stone-600">·</span>
              <span>B Perisai</span>
              <span className="text-stone-600">·</span>
              <span>Space Dodge</span>
              <span className="text-stone-600">·</span>
              <span>F Parry</span>
              <span className="text-stone-600">·</span>
              <span className="inline-flex items-center gap-1">
                <Lock className="w-2.5 h-2.5 text-amber-400" />
                V Kunci
              </span>
              <span className="text-stone-600">·</span>
              <span>E Interaksi</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
