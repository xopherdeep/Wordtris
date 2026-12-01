import React from 'react';
import { ArrowLeft, ArrowRight, ArrowDown, RotateCw, RotateCcw, ArrowDownToLine, RefreshCw } from 'lucide-react';

interface ControlsOverlayProps {
  onMoveLeft: () => void;
  onMoveRight: () => void;
  onSoftDrop: () => void;
  onHardDrop: () => void;
  onRotateCW: () => void;
  onRotateCCW: () => void;
  onHold: () => void;
  vibrationEnabled?: boolean;
}

export const ControlsOverlay: React.FC<ControlsOverlayProps> = ({
  onMoveLeft,
  onMoveRight,
  onSoftDrop,
  onHardDrop,
  onRotateCW,
  onRotateCCW,
  onHold,
  vibrationEnabled = true,
}) => {
  const triggerHaptic = () => {
    if (vibrationEnabled && typeof window !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(10);
      } catch {
        // ignore
      }
    }
  };

  const handleAction = (action: () => void) => (e: React.SyntheticEvent) => {
    e.preventDefault();
    triggerHaptic();
    action();
  };

  return (
    <div className="w-full max-w-[400px] mx-auto px-3 py-2 flex flex-col gap-2 select-none">
      <div className="grid grid-cols-5 gap-1.5 sm:gap-2 items-center">
        {/* HOLD BUTTON */}
        <button
          id="ctrl-hold-btn"
          onPointerDown={handleAction(onHold)}
          className="h-12 sm:h-14 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 hover:text-white active:bg-slate-700 active:scale-95 flex flex-col items-center justify-center transition-all shadow-md touch-none"
          title="Hold Piece"
        >
          <RefreshCw size={18} />
          <span className="text-[9px] font-bold mt-0.5">HOLD</span>
        </button>

        {/* ROTATE CCW */}
        <button
          id="ctrl-rotate-ccw-btn"
          onPointerDown={handleAction(onRotateCCW)}
          className="h-12 sm:h-14 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 hover:text-white active:bg-slate-700 active:scale-95 flex flex-col items-center justify-center transition-all shadow-md touch-none"
          title="Rotate Left"
        >
          <RotateCcw size={18} />
          <span className="text-[9px] font-bold mt-0.5">ROTL</span>
        </button>

        {/* HARD DROP (SLAM) */}
        <button
          id="ctrl-hard-drop-btn"
          onPointerDown={handleAction(onHardDrop)}
          className="h-12 sm:h-14 rounded-xl bg-indigo-600 border border-indigo-500/80 text-white font-black active:scale-95 flex flex-col items-center justify-center transition-all shadow-lg shadow-indigo-600/30 touch-none"
          title="Hard Drop / Slam"
        >
          <ArrowDownToLine size={20} />
          <span className="text-[9px] font-black mt-0.5 uppercase tracking-wider">DROP</span>
        </button>

        {/* ROTATE CW */}
        <button
          id="ctrl-rotate-cw-btn"
          onPointerDown={handleAction(onRotateCW)}
          className="h-12 sm:h-14 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 hover:text-white active:bg-slate-700 active:scale-95 flex flex-col items-center justify-center transition-all shadow-md touch-none"
          title="Rotate Right"
        >
          <RotateCw size={18} />
          <span className="text-[9px] font-bold mt-0.5">ROTR</span>
        </button>

        {/* SOFT DROP */}
        <button
          id="ctrl-soft-drop-btn"
          onPointerDown={handleAction(onSoftDrop)}
          className="h-12 sm:h-14 rounded-xl bg-slate-800 border border-slate-700 text-emerald-400 hover:text-emerald-300 active:bg-slate-700 active:scale-95 flex flex-col items-center justify-center transition-all shadow-md touch-none"
          title="Soft Drop"
        >
          <ArrowDown size={20} />
          <span className="text-[9px] font-bold mt-0.5">DOWN</span>
        </button>
      </div>

      {/* D-PAD MOVE LEFT & MOVE RIGHT LARGE BUTTONS */}
      <div className="grid grid-cols-2 gap-2">
        <button
          id="ctrl-move-left-btn"
          onPointerDown={handleAction(onMoveLeft)}
          className="h-12 sm:h-14 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 font-bold active:bg-slate-700 active:scale-95 flex items-center justify-center gap-2 transition-all shadow-md touch-none"
        >
          <ArrowLeft size={20} />
          <span className="text-xs tracking-wider">LEFT</span>
        </button>

        <button
          id="ctrl-move-right-btn"
          onPointerDown={handleAction(onMoveRight)}
          className="h-12 sm:h-14 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 font-bold active:bg-slate-700 active:scale-95 flex items-center justify-center gap-2 transition-all shadow-md touch-none"
        >
          <span className="text-xs tracking-wider">RIGHT</span>
          <ArrowRight size={20} />
        </button>
      </div>
    </div>
  );
};
