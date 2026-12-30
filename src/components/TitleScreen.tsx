import React, { useEffect } from 'react';
import { BookOpen, Lock, Play, Volume2, VolumeX } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

interface TitleScreenProps {
  onStartGame: () => void;
  onStartLevel2: () => void;
  level2Unlocked: boolean;
  onOpenGdd: () => void;
  muted: boolean;
  onToggleMute: () => void;
  ngPlusLevel: number;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  onStartGame,
  onStartLevel2,
  level2Unlocked,
  onOpenGdd,
  muted,
  onToggleMute,
  ngPlusLevel,
}) => {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        onStartGame();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onStartGame]);

  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between pointer-events-none bg-gradient-to-b from-[#09090b]/75 via-transparent to-[#09090b]/90 p-6 md:p-10">
      {/* Top Bar: Audio Toggle & Minimal Metadata */}
      <div className="flex items-center justify-between pointer-events-auto">
        <div className="text-xs tracking-wide text-stone-300/90">
          Action RPG Mitologi Timur
          <span className="mx-2 text-amber-400/70">·</span>
          Pertarungan Tongkat & Transformasi
          {ngPlusLevel > 0 && (
            <>
              <span className="mx-2 text-amber-400/70">·</span>
              <span className="text-amber-300 font-medium">Siklus NG+ {ngPlusLevel}</span>
            </>
          )}
        </div>
        <button
          onClick={onToggleMute}
          className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#121216]/90 border border-stone-700/70 text-stone-200 hover:border-amber-400/60 hover:text-amber-200 transition-colors text-xs font-medium whitespace-nowrap cursor-pointer"
          aria-label={muted ? 'Aktifkan Suara' : 'Bisukan Suara'}
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          <span>{muted ? 'Suara Mati' : 'Audio Aktif'}</span>
        </button>
      </div>

      {/* Center-Left Hero Title Lockup over Calm Negative Space */}
      <div className="my-auto max-w-2xl pointer-events-auto">
        {/* Bespoke APK Logo Emblem + SVG Title Lockup */}
        <div className="mb-5 flex items-center gap-4">
          <img
            src="/app-logo.png"
            alt="Logo Astra Kala"
            referrerPolicy="no-referrer"
            className="w-20 h-20 md:w-24 md:h-24 rounded-2xl border-2 border-amber-400/60 shadow-2xl shrink-0"
          />
          <svg
            viewBox="0 0 380 100"
            className="w-full max-w-[360px] h-auto overflow-visible"
            aria-label="Astra Kala: Wasiat Langit"
          >
            <defs>
              <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fde68a" />
                <stop offset="50%" stopColor="#d4a853" />
                <stop offset="100%" stopColor="#926323" />
              </linearGradient>
            </defs>
            <text
              x="0"
              y="52"
              fill="url(#goldGrad)"
              style={{
                fontFamily: 'Cinzel, Georgia, serif',
                fontSize: '42px',
                fontWeight: 700,
                letterSpacing: '0.08em',
              }}
            >
              ASTRA KALA
            </text>
            <line x1="2" y1="64" x2="345" y2="64" stroke="#d4a853" strokeOpacity="0.45" strokeWidth="1" />
            <text
              x="2"
              y="88"
              fill="#e7e5e4"
              style={{
                fontFamily: 'Cinzel, Georgia, serif',
                fontSize: '15px',
                fontWeight: 500,
                letterSpacing: '0.28em',
              }}
            >
              WASIAT LANGIT
            </text>
          </svg>
        </div>

        <p className="text-stone-200/90 text-sm md:text-base leading-relaxed max-w-xl mb-7">
          Hadapi Dewa Waktu yang jatuh di puncak Kuil Paduraksa. Kuasai kombo Tongkat Cakrawala,
          hindar sempurna berkecepatan lambat, tangkis serangan maut, dan bangkitkan tiga wujud
          mitologi purba.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={onStartGame}
            className="flex items-center gap-2.5 px-7 py-3.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold text-sm tracking-wide transition-colors shadow-lg cursor-pointer whitespace-nowrap"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Mulai Pertarungan</span>
          </button>

          <button
            onClick={onStartLevel2}
            disabled={!level2Unlocked}
            title={
              level2Unlocked
                ? 'Langsung tantang Raksasa Troll Kala (Boss Level 2)'
                : 'Terkunci · Kalahkan Naga Kirin Kala (Level 1) terlebih dahulu'
            }
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-lg border font-semibold text-sm transition-colors shadow-lg whitespace-nowrap ${
              level2Unlocked
                ? 'bg-[#1d1912]/95 border-amber-500/60 hover:border-amber-300 text-amber-100 cursor-pointer'
                : 'bg-[#141418]/80 border-stone-700/70 text-stone-400 cursor-not-allowed'
            }`}
          >
            <img
              src="/assets/aistudio/images__1__0d1b0073.jfif"
              alt="Boss Level 2"
              referrerPolicy="no-referrer"
              className={`w-7 h-7 rounded object-cover object-top border bg-white ${
                level2Unlocked ? 'border-amber-400/70' : 'border-stone-600 grayscale opacity-55'
              }`}
            />
            {!level2Unlocked && <Lock className="w-3.5 h-3.5 text-stone-400" />}
            <span>Boss Lv.2</span>
          </button>

          <button
            onClick={onOpenGdd}
            className="flex items-center gap-2.5 px-5 py-3.5 rounded-lg bg-[#141419]/95 border border-amber-500/40 hover:border-amber-400 text-amber-100 font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4 text-amber-400" />
            <span>Arsip GDD</span>
          </button>

          <PWAInstallButton />
        </div>
      </div>

      {/* Single Flat Control-Hint Footer Line */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-stone-800/80 pt-4 text-xs text-stone-400 pointer-events-auto">
        <div>
          WASD Gerak <span className="mx-1.5 text-stone-600">·</span>
          LMB / J Serang Ringan <span className="mx-1.5 text-stone-600">·</span>
          RMB / K Serang Berat <span className="mx-1.5 text-stone-600">·</span>
          C Qi <span className="mx-1.5 text-stone-600">·</span>
          Z Topan <span className="mx-1.5 text-stone-600">·</span>
          X Kilat <span className="mx-1.5 text-stone-600">·</span>
          B Perisai <span className="mx-1.5 text-stone-600">·</span>
          Space Dodge <span className="mx-1.5 text-stone-600">·</span>
          F Parry <span className="mx-1.5 text-stone-600">·</span>
          1-2-3 Transformasi <span className="mx-1.5 text-stone-600">·</span>
          R Ultimate
        </div>
        <div className="text-stone-400">Tekan Enter atau Space untuk memulai</div>
      </div>
    </div>
  );
};
