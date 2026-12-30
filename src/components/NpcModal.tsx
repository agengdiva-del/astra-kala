import React from 'react';
import { Award, ScrollText, X } from 'lucide-react';
import { HERMIT_DIALOGUES } from '../data/progressionData';
import { NpcQuestState } from '../types/game';

interface NpcModalProps {
  quest: NpcQuestState;
  collectibleNotice: { title: string; lore: string } | null;
  onClaimQuest: () => void;
  onClose: () => void;
}

export const NpcModal: React.FC<NpcModalProps> = ({
  quest,
  collectibleNotice,
  onClaimQuest,
  onClose,
}) => {
  if (collectibleNotice) {
    return (
      <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/75 p-4">
        <div className="w-full max-w-lg bg-[#121218] border border-amber-500/50 rounded-xl p-6 shadow-2xl">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-amber-300">
              <ScrollText className="w-5 h-5" />
              <span className="font-display text-base font-bold">Prasasti Purba Ditemukan</span>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded bg-stone-900 text-stone-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <h3 className="font-display text-lg font-bold text-stone-100 mb-2">
            {collectibleNotice.title}
          </h3>
          <p className="text-sm text-stone-300 leading-relaxed mb-5">{collectibleNotice.lore}</p>
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold text-sm cursor-pointer"
          >
            Simpan ke Catatan Pusaka
          </button>
        </div>
      </div>
    );
  }

  const lines = quest.bossDefeated
    ? HERMIT_DIALOGUES.victory
    : quest.talkedToHermit
      ? HERMIT_DIALOGUES.progress
      : HERMIT_DIALOGUES.intro;

  const canClaim = !quest.questClaimed && quest.spiritsDefeated >= quest.spiritsRequired;

  return (
    <div className="fixed inset-0 z-30 flex items-end md:items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-2xl bg-[#111116] border border-amber-500/40 rounded-xl p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h3 className="font-display text-lg font-bold text-amber-200">
              Resi Wening · Penjaga Pelataran Paduraksa
            </h3>
            <p className="text-xs text-stone-400">
              Misi Pemurnian Pelataran: Kalahkan Roh/Buta ({Math.min(quest.spiritsDefeated, quest.spiritsRequired)}/{quest.spiritsRequired})
              <span className="mx-2 text-stone-600">·</span>
              Prasasti ({quest.relicsFound}/{quest.relicsTotal})
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded bg-stone-900 text-stone-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3 mb-6">
          {lines.map((line, i) => (
            <p key={i} className="text-sm text-stone-200 leading-relaxed">
              &ldquo;{line}&rdquo;
            </p>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3">
          {canClaim && (
            <button
              onClick={onClaimQuest}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-semibold text-xs cursor-pointer"
            >
              <Award className="w-4 h-4" />
              <span>Klaim Hadiah Misi (+280 Sari Sukma)</span>
            </button>
          )}
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold text-xs cursor-pointer"
          >
            Tutup Percakapan
          </button>
        </div>
      </div>
    </div>
  );
};
