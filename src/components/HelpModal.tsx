import React from 'react';
import { X, Sparkles, Grid, ArrowDownToLine, Zap, Flame } from 'lucide-react';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl text-white flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-amber-300 flex items-center gap-2">
            How to Play Word Tetris
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-all"
          >
            <X size={18} />
          </button>
        </div>

        {/* Concept 1: Tetris + Word Scramble */}
        <div className="flex items-start gap-3 bg-slate-800/60 p-3 rounded-2xl border border-slate-700/50">
          <div className="p-2 bg-cyan-950 text-cyan-400 rounded-xl border border-cyan-800/60 mt-0.5">
            <Grid size={20} />
          </div>
          <div className="flex flex-col gap-1">
            <h3 className="font-bold text-sm text-cyan-300">Falling Letter Tetriminos</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Standard Tetris shapes fall from the top, but each block contains an English letter. Move, rotate, and drop pieces to land them on the board.
            </p>
          </div>
        </div>

        {/* Concept 2: Crossword & Word Clearing */}
        <div className="flex items-start gap-3 bg-slate-800/60 p-3 rounded-2xl border border-slate-700/50">
          <div className="p-2 bg-amber-950 text-amber-400 rounded-xl border border-amber-800/60 mt-0.5">
            <Sparkles size={20} />
          </div>
          <div className="flex flex-col gap-1">
            <h3 className="font-bold text-sm text-amber-300">Crossword Word Clears</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Pieces are cleared when you form valid 3+ letter words horizontally or vertically! When a horizontal word and vertical word intersect at a shared letter, you earn a <strong className="text-amber-400">+500 Crossword Bonus</strong>!
            </p>
          </div>
        </div>

        {/* Concept 3: Gravity & Chain Combos */}
        <div className="flex items-start gap-3 bg-slate-800/60 p-3 rounded-2xl border border-slate-700/50">
          <div className="p-2 bg-rose-950 text-rose-400 rounded-xl border border-rose-800/60 mt-0.5">
            <Flame size={20} />
          </div>
          <div className="flex flex-col gap-1">
            <h3 className="font-bold text-sm text-rose-300">Cascade Gravity & Combos</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              When words clear, remaining blocks above fall down due to gravity. If they form new words, you trigger high-scoring <strong className="text-rose-400">Combo Multipliers</strong>!
            </p>
          </div>
        </div>

        {/* Controls Guide */}
        <div className="flex flex-col gap-2 pt-2 border-t border-slate-800">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Zap size={14} className="text-indigo-400" /> Controls Reference
          </h3>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2 rounded-xl bg-slate-950 border border-slate-800 flex justify-between">
              <span className="text-slate-400">Move:</span>
              <span className="font-bold text-slate-200">← / → or Touch</span>
            </div>
            <div className="p-2 rounded-xl bg-slate-950 border border-slate-800 flex justify-between">
              <span className="text-slate-400">Rotate:</span>
              <span className="font-bold text-slate-200">↑ / Z / X</span>
            </div>
            <div className="p-2 rounded-xl bg-slate-950 border border-slate-800 flex justify-between">
              <span className="text-slate-400">Soft Drop:</span>
              <span className="font-bold text-slate-200">↓ Arrow</span>
            </div>
            <div className="p-2 rounded-xl bg-slate-950 border border-slate-800 flex justify-between">
              <span className="text-slate-400">Hard Drop:</span>
              <span className="font-bold text-slate-200">Spacebar</span>
            </div>
            <div className="p-2 rounded-xl bg-slate-950 border border-slate-800 flex justify-between col-span-2">
              <span className="text-slate-400">Hold Piece:</span>
              <span className="font-bold text-slate-200">C or Shift Key</span>
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-indigo-500 text-white font-extrabold text-sm hover:opacity-90 active:scale-98 transition-all shadow-lg mt-2"
        >
          Got It, Let's Play!
        </button>
      </div>
    </div>
  );
};
