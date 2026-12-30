import React, { useState } from 'react';
import { CloudFog, Hammer, RotateCcw, Sparkles, Sun, X } from 'lucide-react';
import { EQUIPMENT_RECIPES, SKILL_NODES } from '../data/progressionData';
import {
  EquipmentRecipe,
  PlayerProgression,
  SkillBranch,
  TimeOfDay,
  WeatherMode,
} from '../types/game';

interface ShrineModalProps {
  progression: PlayerProgression;
  relicShardsFound: number;
  weather: WeatherMode;
  timeOfDay: TimeOfDay;
  onUnlockSkill: (skillId: string, cost: number) => void;
  onRespecSkills: () => void;
  onCraftOrEquip: (item: EquipmentRecipe) => void;
  onChangeAtmosphere: (weather: WeatherMode, time: TimeOfDay) => void;
  onRestHeal: () => void;
  onClose: () => void;
}

const BRANCH_LABELS: Record<SkillBranch, string> = {
  staff: 'Jalan Tongkat',
  shadow: 'Langkah Bayangan',
  spirit: 'Wujud Sukma',
  magic: 'Mantra Purba',
};

export const ShrineModal: React.FC<ShrineModalProps> = ({
  progression,
  relicShardsFound,
  weather,
  timeOfDay,
  onUnlockSkill,
  onRespecSkills,
  onCraftOrEquip,
  onChangeAtmosphere,
  onRestHeal,
  onClose,
}) => {
  const [tab, setTab] = useState<'skills' | 'craft' | 'world'>('skills');

  const isEquipped = (item: EquipmentRecipe) =>
    progression.equippedWeaponId === item.id ||
    progression.equippedArmorId === item.id ||
    progression.equippedRelicId === item.id;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/80 p-4 md:p-8">
      <div className="w-full max-w-5xl max-h-[90vh] flex flex-col bg-[#111116] border border-amber-500/35 rounded-xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-b border-stone-800 bg-[#15151c]">
          <div>
            <h2 className="font-display text-lg md:text-xl font-bold text-amber-200">
              Kuil Cakra · Meditasi &amp; Penempaan
            </h2>
            <p className="text-xs text-stone-400 mt-0.5">
              Sari Sukma:{' '}
              <span className="font-mono-num font-semibold text-amber-300">
                {progression.essence}
              </span>
              <span className="mx-2 text-stone-600">·</span>
              Prasasti Purba:{' '}
              <span className="font-mono-num font-semibold text-amber-300">
                {relicShardsFound}/3
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onRestHeal}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-950 border border-emerald-600/60 hover:border-emerald-400 text-emerald-100 text-xs font-medium cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Pulihkan HP &amp; Tirta</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-stone-900 border border-stone-700 hover:border-stone-500 text-stone-300 cursor-pointer"
              aria-label="Tutup Kuil"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 px-6 py-3 border-b border-stone-800/80 bg-[#121218]">
          <button
            onClick={() => setTab('skills')}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              tab === 'skills'
                ? 'bg-amber-500 text-stone-950 font-semibold'
                : 'bg-stone-900 text-stone-300 hover:text-white'
            }`}
          >
            Pohon Keahlian (Skill Tree)
          </button>
          <button
            onClick={() => setTab('craft')}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              tab === 'craft'
                ? 'bg-amber-500 text-stone-950 font-semibold'
                : 'bg-stone-900 text-stone-300 hover:text-white'
            }`}
          >
            Penempaan &amp; Perlengkapan
          </button>
          <button
            onClick={() => setTab('world')}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              tab === 'world'
                ? 'bg-amber-500 text-stone-950 font-semibold'
                : 'bg-stone-900 text-stone-300 hover:text-white'
            }`}
          >
            Cuaca &amp; Siklus Waktu
          </button>

          {tab === 'skills' && progression.unlockedSkills.length > 0 && (
            <button
              onClick={onRespecSkills}
              className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-900 border border-stone-700 hover:border-amber-400/60 text-stone-300 text-xs cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Poin (Gratis)</span>
            </button>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
          {tab === 'skills' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {(['staff', 'shadow', 'spirit', 'magic'] as SkillBranch[]).map((branch) => {
                const nodes = SKILL_NODES.filter((n) => n.branch === branch);
                return (
                  <div
                    key={branch}
                    className="flex flex-col gap-3 bg-[#16161d] border border-stone-800 rounded-lg p-4"
                  >
                    <h3 className="font-display text-sm font-bold text-amber-300 border-b border-stone-800 pb-2">
                      {BRANCH_LABELS[branch]}
                    </h3>
                    {nodes.map((node) => {
                      const unlocked = progression.unlockedSkills.includes(node.id);
                      const prereqMet =
                        !node.requires || progression.unlockedSkills.includes(node.requires);
                      const canAfford = progression.essence >= node.cost;
                      return (
                        <div
                          key={node.id}
                          className={`p-3 rounded-lg border transition-colors ${
                            unlocked
                              ? 'bg-amber-950/35 border-amber-500/60'
                              : prereqMet
                                ? 'bg-stone-900/90 border-stone-700/80'
                                : 'bg-stone-950/60 border-stone-800/70 opacity-60'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-xs font-semibold text-stone-100">
                              {node.name}
                            </span>
                            <span className="text-[11px] font-mono-num text-amber-300">
                              Tier {node.tier}
                            </span>
                          </div>
                          <p className="text-[11px] text-stone-400 leading-relaxed mb-2">
                            {node.description}
                          </p>
                          <div className="text-[11px] text-emerald-300 font-medium mb-2.5">
                            {node.effectLabel}
                          </div>
                          {unlocked ? (
                            <div className="text-[11px] font-semibold text-amber-300">
                              Sudah Dikuasai
                            </div>
                          ) : (
                            <button
                              onClick={() => onUnlockSkill(node.id, node.cost)}
                              disabled={!prereqMet || !canAfford}
                              className={`w-full py-1.5 rounded text-xs font-medium transition-colors cursor-pointer ${
                                prereqMet && canAfford
                                  ? 'bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold'
                                  : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                              }`}
                            >
                              Buka ({node.cost} Sukma)
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'craft' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {EQUIPMENT_RECIPES.map((item) => {
                const owned = progression.ownedEquipmentIds.includes(item.id);
                const equipped = isEquipped(item);
                const canCraft =
                  progression.essence >= item.essenceCost &&
                  relicShardsFound >= item.relicCost;

                return (
                  <div
                    key={item.id}
                    className={`flex flex-col justify-between p-4 rounded-lg border ${
                      equipped
                        ? 'bg-amber-950/30 border-amber-500/70'
                        : 'bg-[#16161d] border-stone-800'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-[11px] text-amber-400 font-medium uppercase">
                          {item.slot === 'weapon'
                            ? 'Senjata'
                            : item.slot === 'armor'
                              ? 'Zirah'
                              : 'Pusaka'}
                        </span>
                        <span className="text-[11px] font-mono-num text-stone-400">
                          Tier {item.tier}
                        </span>
                      </div>
                      <h4 className="font-display text-sm font-bold text-stone-100 mb-1.5">
                        {item.name}
                      </h4>
                      <p className="text-xs text-stone-400 leading-relaxed mb-3">
                        {item.description}
                      </p>
                      <div className="text-[11px] font-mono-num text-emerald-300 space-y-0.5 mb-4">
                        {item.attackBonus > 0 && <div>+{item.attackBonus} Serangan</div>}
                        {item.defenseBonus > 0 && <div>+{item.defenseBonus} Pertahanan &amp; HP</div>}
                        {item.staminaBonus > 0 && <div>+{item.staminaBonus} Max Stamina</div>}
                      </div>
                    </div>

                    {equipped ? (
                      <div className="py-2 text-center rounded bg-amber-500/20 border border-amber-500/40 text-amber-200 text-xs font-semibold">
                        Sedang Dipakai
                      </div>
                    ) : owned ? (
                      <button
                        onClick={() => onCraftOrEquip(item)}
                        className="w-full py-2 rounded bg-stone-800 hover:bg-stone-700 text-stone-100 text-xs font-medium cursor-pointer"
                      >
                        Pasang Perlengkapan
                      </button>
                    ) : (
                      <button
                        onClick={() => onCraftOrEquip(item)}
                        disabled={!canCraft}
                        className={`w-full flex items-center justify-center gap-1.5 py-2 rounded text-xs font-medium cursor-pointer ${
                          canCraft
                            ? 'bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold'
                            : 'bg-stone-800 text-stone-500 cursor-not-allowed'
                        }`}
                      >
                        <Hammer className="w-3.5 h-3.5" />
                        <span>
                          Tempa ({item.essenceCost} Sukma · {item.relicCost} Prasasti)
                        </span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'world' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl">
              <div className="bg-[#16161d] border border-stone-800 rounded-lg p-5">
                <div className="flex items-center gap-2 text-amber-300 font-display text-sm font-bold mb-3">
                  <CloudFog className="w-4 h-4" />
                  <span>Cuaca Dinamis Gunung Mahameru</span>
                </div>
                <div className="space-y-2">
                  {(
                    [
                      { id: 'mist', label: 'Kabut Tebal Purba (Default)' },
                      { id: 'clear', label: 'Langit Cerah Bening' },
                      { id: 'storm', label: 'Badai Hujan Abu & Angin' },
                    ] as const
                  ).map((w) => (
                    <button
                      key={w.id}
                      onClick={() => onChangeAtmosphere(w.id, timeOfDay)}
                      className={`w-full text-left px-4 py-2.5 rounded-lg border text-xs font-medium cursor-pointer ${
                        weather === w.id
                          ? 'bg-amber-500/20 border-amber-400 text-amber-100'
                          : 'bg-stone-900 border-stone-800 text-stone-300 hover:border-stone-600'
                      }`}
                    >
                      {w.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-[#16161d] border border-stone-800 rounded-lg p-5">
                <div className="flex items-center gap-2 text-amber-300 font-display text-sm font-bold mb-3">
                  <Sun className="w-4 h-4" />
                  <span>Siklus Siang &amp; Malam</span>
                </div>
                <div className="space-y-2">
                  {(
                    [
                      { id: 'dawn', label: 'Fajar Keemasan' },
                      { id: 'dusk', label: 'Senja Mistis (Default)' },
                      { id: 'night', label: 'Malam Bulan Sunyi' },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      onClick={() => onChangeAtmosphere(weather, t.id)}
                      className={`w-full text-left px-4 py-2.5 rounded-lg border text-xs font-medium cursor-pointer ${
                        timeOfDay === t.id
                          ? 'bg-amber-500/20 border-amber-400 text-amber-100'
                          : 'bg-stone-900 border-stone-800 text-stone-300 hover:border-stone-600'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
