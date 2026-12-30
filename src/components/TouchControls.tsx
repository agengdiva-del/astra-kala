import React, { useEffect, useRef, useState } from 'react';
import { Footprints, Hand, Lock, Shield, Sword, Swords } from 'lucide-react';

interface TouchControlsProps {
  onMove: (right: number, forward: number) => void;
  onLightAttack: () => void;
  onHeavyAttack: () => void;
  onDodge: () => void;
  onParry: () => void;
  onLockOn: () => void;
  onInteract: () => void;
  lockOnActive: boolean;
  hasInteractPrompt: boolean;
}

export const TouchControls: React.FC<TouchControlsProps> = ({
  onMove,
  onLightAttack,
  onHeavyAttack,
  onDodge,
  onParry,
  onLockOn,
  onInteract,
  lockOnActive,
  hasInteractPrompt,
}) => {
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const padRef = useRef<HTMLDivElement | null>(null);
  const touchIdRef = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const check = () => {
      const coarse = window.matchMedia?.('(pointer: coarse)').matches;
      setIsTouchDevice(Boolean(coarse || navigator.maxTouchPoints > 0 || window.innerWidth < 820));
    };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  if (!isTouchDevice) return null;

  const updateStick = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setKnob({ x: dx, y: dy });
    onMove(dx / maxR, -dy / maxR);
  };

  const resetStick = () => {
    touchIdRef.current = null;
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  };

  return (
    <div className="fixed inset-x-0 bottom-0 z-10 pointer-events-none flex items-end justify-between px-4 pb-5">
      {/* Left Virtual Thumbstick */}
      <div
        ref={padRef}
        className="relative w-28 h-28 rounded-full bg-black/35 border border-white/20 pointer-events-auto touch-none flex items-center justify-center"
        onTouchStart={(e) => {
          const t = e.changedTouches[0];
          if (!t) return;
          touchIdRef.current = t.identifier;
          updateStick(t.clientX, t.clientY);
        }}
        onTouchMove={(e) => {
          const id = touchIdRef.current;
          if (id === null) return;
          for (let i = 0; i < e.changedTouches.length; i++) {
            const t = e.changedTouches[i];
            if (t.identifier === id) {
              updateStick(t.clientX, t.clientY);
              break;
            }
          }
        }}
        onTouchEnd={resetStick}
        onTouchCancel={resetStick}
      >
        <div
          className="w-11 h-11 rounded-full bg-amber-400/75 border border-amber-200/80 shadow-lg"
          style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
        />
      </div>

      {/* Right Compact Action Pad */}
      <div className="relative flex flex-col items-end gap-2 pointer-events-auto touch-none">
        <div className="flex items-center gap-2">
          {hasInteractPrompt && (
            <button
              onTouchStart={(e) => {
                e.preventDefault();
                onInteract();
              }}
              aria-label="Interaksi"
              className="w-11 h-11 rounded-full bg-amber-500/90 border border-amber-200 text-stone-950 flex items-center justify-center active:scale-95"
            >
              <Hand className="w-5 h-5" />
            </button>
          )}
          <button
            onTouchStart={(e) => {
              e.preventDefault();
              onLockOn();
            }}
            aria-label="Kunci Target"
            className={`w-10 h-10 rounded-full border flex items-center justify-center active:scale-95 ${
              lockOnActive
                ? 'bg-amber-500/85 border-amber-200 text-stone-950'
                : 'bg-black/45 border-white/25 text-stone-200'
            }`}
          >
            <Lock className="w-4 h-4" />
          </button>
          <button
            onTouchStart={(e) => {
              e.preventDefault();
              onParry();
            }}
            aria-label="Parry"
            className="w-11 h-11 rounded-full bg-cyan-900/75 border border-cyan-300/60 text-cyan-100 flex items-center justify-center active:scale-95"
          >
            <Shield className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onTouchStart={(e) => {
              e.preventDefault();
              onDodge();
            }}
            aria-label="Dodge"
            className="w-12 h-12 rounded-full bg-emerald-900/75 border border-emerald-300/60 text-emerald-100 flex items-center justify-center active:scale-95"
          >
            <Footprints className="w-5 h-5" />
          </button>
          <button
            onTouchStart={(e) => {
              e.preventDefault();
              onHeavyAttack();
            }}
            aria-label="Serang Berat"
            className="w-12 h-12 rounded-full bg-orange-800/80 border border-amber-300/70 text-amber-100 flex items-center justify-center active:scale-95"
          >
            <Swords className="w-5 h-5" />
          </button>
          <button
            onTouchStart={(e) => {
              e.preventDefault();
              onLightAttack();
            }}
            aria-label="Serang Ringan"
            className="w-14 h-14 rounded-full bg-amber-500/85 border-2 border-amber-200 text-stone-950 flex items-center justify-center shadow-lg active:scale-95"
          >
            <Sword className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
};
