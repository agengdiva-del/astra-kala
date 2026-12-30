import React from 'react';
import { BookOpen, Play, RotateCcw, Sparkles } from 'lucide-react';
import { GamePhase } from '../types/game';

interface PauseEndModalProps {
  phase: Extract<GamePhase, 'paused' | 'victory' | 'gameover'>;
  endingUnlocked: string | null;
  ngPlusLevel: number;
  score: number;
  highScore: number;
  onResume: () => void;
  onReviveAtShrine: () => void;
  onStartNgPlus: () => void;
  onOpenGdd: () => void;
  onReturnTitle: () => void;
}

export const PauseEndModal: React.FC<PauseEndModalProps> = ({
  phase,
  endingUnlocked,
  ngPlusLevel,
  score,
  highScore,
  onResume,
  onReviveAtShrine,
  onStartNgPlus,
  onOpenGdd,
  onReturnTitle,
}) => {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/80 p-4">
      <div className="w-full max-w-md bg-[#111116] border border-amber-500/40 rounded-xl p-7 text-center shadow-2xl">
        {phase === 'paused' && (
          <>
            <h2 className="font-display text-2xl font-bold text-amber-200 mb-2">
              Pertarungan Dijeda
            </h2>
            <p className="text-xs text-stone-400 mb-6">
              Nilai saat ini: <span className="font-mono-num text-amber-300 font-semibold">{score.toLocaleString('id-ID')}</span>
              <span className="mx-2 text-stone-600">·</span>
              Rekor: <span className="font-mono-num text-stone-200">{highScore.toLocaleString('id-ID')}</span>
            </p>
            <div className="space-y-2.5">
              <button
                onClick={onResume}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold text-sm cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Lanjutkan Pertarungan</span>
              </button>
              <button
                onClick={onOpenGdd}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-stone-900 border border-stone-700 hover:border-amber-400/60 text-stone-200 text-xs font-medium cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-amber-400" />
                <span>Buka Dokumen GDD Lengkap</span>
              </button>
              <button
                onClick={onReturnTitle}
                className="w-full py-2.5 rounded-lg bg-stone-950 border border-stone-800 hover:border-stone-600 text-stone-400 text-xs cursor-pointer"
              >
                Kembali ke Layar Judul
              </button>
            </div>
          </>
        )}

        {phase === 'gameover' && (
          <>
            <h2 className="font-display text-3xl font-bold text-red-400 mb-2">
              SUKMA GUGUR
            </h2>
            <div className="flex items-center justify-center gap-4 text-xs text-stone-300 mb-4 font-mono-num">
              <span>Nilai Akhir: <strong className="text-amber-300">{score.toLocaleString('id-ID')}</strong></span>
              <span className="text-stone-600">·</span>
              <span>Rekor: <strong className="text-stone-100">{highScore.toLocaleString('id-ID')}</strong></span>
            </div>
            <p className="text-sm text-stone-300 leading-relaxed mb-6">
              Cakra Waktu memudar sesaat. Bangkit kembali di Kuil Cakra dengan seluruh progresi
              Skill dan Perlengkapan Anda tetap terjaga.
            </p>
            <div className="space-y-2.5">
              <button
                onClick={onReviveAtShrine}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold text-sm cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Bangkit di Kuil Cakra</span>
              </button>
              <button
                onClick={onReturnTitle}
                className="w-full py-2.5 rounded-lg bg-stone-950 border border-stone-800 text-stone-400 text-xs cursor-pointer"
              >
                Kembali ke Layar Judul
              </button>
            </div>
          </>
        )}

        {phase === 'victory' && (
          <>
            <div className="inline-flex items-center gap-1.5 text-amber-300 text-xs font-medium mb-2">
              <Sparkles className="w-4 h-4" />
              <span>SEMUA BOSS (LV.1 &amp; LV.2) DITAKLUKKAN</span>
            </div>
            <h2 className="font-display text-2xl font-bold text-amber-100 mb-2">
              {endingUnlocked || 'Takdir Selesai'}
            </h2>
            <div className="flex items-center justify-center gap-4 text-xs text-stone-300 mb-4 font-mono-num">
              <span>Nilai Akhir: <strong className="text-amber-300">{score.toLocaleString('id-ID')}</strong></span>
              <span className="text-stone-600">·</span>
              <span>Rekor: <strong className="text-cyan-300">{highScore.toLocaleString('id-ID')}</strong></span>
            </div>
            <p className="text-xs text-stone-300 leading-relaxed mb-6">
              Anda telah menaklukkan Naga Kirin Kala dan Raksasa Troll Kala serta menuliskan babak baru semesta. Lanjutkan ke{' '}
              <span className="text-amber-300 font-semibold">New Game Plus (Siklus {ngPlusLevel + 1})</span>{' '}
              dengan musuh lebih kuat serta seluruh Skill &amp; Senjata tetap terbawa!
            </p>
            <div className="space-y-2.5">
              <button
                onClick={onStartNgPlus}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold text-sm cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Mulai New Game Plus (Siklus {ngPlusLevel + 1})</span>
              </button>
              <button
                onClick={onOpenGdd}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-stone-900 border border-stone-700 hover:border-amber-400/60 text-stone-200 text-xs font-medium cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-amber-400" />
                <span>Lihat Dokumen Desain &amp; Lore Lengkap</span>
              </button>
              <button
                onClick={onReturnTitle}
                className="w-full py-2.5 rounded-lg bg-stone-950 border border-stone-800 text-stone-400 text-xs cursor-pointer"
              >
                Kembali ke Layar Judul
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
