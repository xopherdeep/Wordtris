import React from 'react';
import { Tetrimino, PowerUpCounts } from '../types';
import { Shuffle, Lightbulb, Sparkles } from 'lucide-react';

interface HoldNextPieceProps {
  holdPiece: Tetrimino | null;
  nextPiece: Tetrimino;
  canHold: boolean;
  powerUps: PowerUpCounts;
  onHoldPiece: () => void;
  onUsePowerUp: (type: 'shuffle' | 'hint' | 'wildcardNext') => void;
}

export const HoldNextPiece: React.FC<HoldNextPieceProps> = ({
  holdPiece,
  nextPiece,
  canHold,
  powerUps,
  onHoldPiece,
  onUsePowerUp,
}) => {
  const renderMiniPiece = (piece: Tetrimino | null) => {
    if (!piece) {
      return (
        <div className="w-16 h-16 flex items-center justify-center text-slate-600 text-xs italic">
          Empty
        </div>
      );
    }

    return (
      <div className="grid gap-0.5" style={{ gridTemplateColumns: `repeat(${piece.shape[0].length}, minmax(0, 1fr))` }}>
        {piece.shape.map((row, r) =>
          row.map((val, c) => {
            const letter = piece.letters[r][c];
            if (val === 1) {
              return (
                <div
                  key={`mini_${r}_${c}`}
                  className="w-4 h-4 sm:w-5 sm:h-5 rounded-xs flex items-center justify-center font-bold text-[10px] text-white shadow-xs border border-white/20"
                  style={{ backgroundColor: piece.color }}
                >
                  {letter}
                </div>
              );
            }
            return <div key={`mini_${r}_${c}`} className="w-4 h-4 sm:w-5 sm:h-5" />;
          })
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-2 min-w-[70px] sm:min-w-[95px]">
      {/* HOLD BOX */}
      <button
        id="hold-piece-card"
        onClick={onHoldPiece}
        disabled={!canHold}
        className={`flex flex-col items-center justify-between p-2 sm:p-3 bg-slate-800/40 rounded-2xl border ${
          canHold
            ? 'border-slate-700/50 hover:border-indigo-500/60 cursor-pointer active:scale-95'
            : 'border-slate-800 opacity-50 cursor-not-allowed'
        } transition-all shadow-md`}
        title="Click or press C / Shift to hold piece"
      >
        <span className="text-[10px] uppercase tracking-[0.15em] text-slate-500 font-black">
          HOLD (C)
        </span>
        <div className="my-1 flex items-center justify-center min-h-[44px]">
          {renderMiniPiece(holdPiece)}
        </div>
      </button>

      {/* NEXT BOX */}
      <div className="flex flex-col items-center justify-between p-2 sm:p-3 bg-slate-800/40 rounded-2xl border border-slate-700/50 shadow-md">
        <span className="text-[10px] uppercase tracking-[0.15em] text-slate-500 font-black">
          NEXT
        </span>
        <div className="my-1 flex items-center justify-center min-h-[44px]">
          {renderMiniPiece(nextPiece)}
        </div>
      </div>

      {/* POWER-UPS BAR */}
      <div className="flex flex-col gap-1.5 mt-1">
        <button
          id="powerup-shuffle-btn"
          onClick={() => onUsePowerUp('shuffle')}
          disabled={powerUps.shuffle <= 0}
          className={`flex items-center justify-between px-2.5 py-1.5 rounded-xl text-[10px] font-bold border ${
            powerUps.shuffle > 0
              ? 'bg-indigo-600/20 border-indigo-500/40 text-indigo-300 hover:bg-indigo-600/40 active:scale-95 cursor-pointer shadow-md'
              : 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed'
          } transition-all`}
          title="Shuffle letters on board"
        >
          <div className="flex items-center gap-1">
            <Shuffle size={12} />
            <span>Shuffle</span>
          </div>
          <span className="px-1.5 py-0.2 rounded-full bg-indigo-950 text-indigo-300 font-mono font-bold">
            {powerUps.shuffle}
          </span>
        </button>

        <button
          id="powerup-hint-btn"
          onClick={() => onUsePowerUp('hint')}
          disabled={powerUps.hint <= 0}
          className={`flex items-center justify-between px-2.5 py-1.5 rounded-xl text-[10px] font-bold border ${
            powerUps.hint > 0
              ? 'bg-amber-600/20 border-amber-500/40 text-amber-300 hover:bg-amber-600/40 active:scale-95 cursor-pointer shadow-md'
              : 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed'
          } transition-all`}
          title="Highlight hidden word on board"
        >
          <div className="flex items-center gap-1">
            <Lightbulb size={12} />
            <span>Hint</span>
          </div>
          <span className="px-1.5 py-0.2 rounded-full bg-amber-950 text-amber-300 font-mono font-bold">
            {powerUps.hint}
          </span>
        </button>

        <button
          id="powerup-wildcard-btn"
          onClick={() => onUsePowerUp('wildcardNext')}
          disabled={powerUps.wildcardNext <= 0}
          className={`flex items-center justify-between px-2.5 py-1.5 rounded-xl text-[10px] font-bold border ${
            powerUps.wildcardNext > 0
              ? 'bg-emerald-600/20 border-emerald-500/40 text-emerald-300 hover:bg-emerald-600/40 active:scale-95 cursor-pointer shadow-md'
              : 'bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed'
          } transition-all`}
          title="Spawn wildcard tile in next piece"
        >
          <div className="flex items-center gap-1">
            <Sparkles size={12} />
            <span>Wildcard</span>
          </div>
          <span className="px-1.5 py-0.2 rounded-full bg-emerald-950 text-emerald-300 font-mono font-bold">
            {powerUps.wildcardNext}
          </span>
        </button>
      </div>
    </div>
  );
};
