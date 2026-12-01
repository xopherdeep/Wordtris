import React from 'react';
import { X, Trophy, Flame, Zap, Award, BookOpen } from 'lucide-react';
import { GameStats } from '../types';

interface StatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  stats: GameStats;
}

export const StatsModal: React.FC<StatsModalProps> = ({ isOpen, onClose, stats }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl text-white flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-rose-400 flex items-center gap-2">
            <Trophy size={20} className="text-amber-400" /> Career & Session Stats
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-all"
          >
            <X size={18} />
          </button>
        </div>

        {/* Highlight Stats Grid */}
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-slate-800/80 rounded-2xl p-3 border border-slate-700/60 flex flex-col items-center">
            <Trophy size={20} className="text-amber-400 mb-1" />
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">All-Time High</span>
            <span className="text-lg font-black text-amber-400">{stats.highScore.toLocaleString()}</span>
          </div>

          <div className="bg-slate-800/80 rounded-2xl p-3 border border-slate-700/60 flex flex-col items-center">
            <Flame size={20} className="text-rose-400 mb-1" />
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Words</span>
            <span className="text-lg font-black text-rose-300">{stats.wordsClearedCount}</span>
          </div>

          <div className="bg-slate-800/80 rounded-2xl p-3 border border-slate-700/60 flex flex-col items-center">
            <Award size={20} className="text-cyan-400 mb-1" />
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Longest Word</span>
            <span className="text-sm font-extrabold text-cyan-300 uppercase">{stats.longestWord || 'N/A'}</span>
          </div>

          <div className="bg-slate-800/80 rounded-2xl p-3 border border-slate-700/60 flex flex-col items-center">
            <Zap size={20} className="text-emerald-400 mb-1" />
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Highest Combo</span>
            <span className="text-lg font-black text-emerald-400">{stats.highestCombo}x</span>
          </div>
        </div>

        {/* Found Words Log */}
        <div className="flex flex-col gap-2 pt-2 border-t border-slate-800">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <BookOpen size={14} className="text-indigo-400" /> Words Cleared in Current Game ({stats.foundWords.length})
          </h3>

          {stats.foundWords.length === 0 ? (
            <div className="p-4 text-center text-xs text-slate-500 italic bg-slate-950/40 rounded-xl border border-slate-800">
              No words cleared yet! Align letter blocks to clear words.
            </div>
          ) : (
            <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto pr-1">
              {stats.foundWords.map((fw, idx) => (
                <div
                  key={`fw_${idx}_${fw.timestamp}`}
                  className="flex items-center justify-between p-2 rounded-xl bg-slate-800/60 border border-slate-700/50 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-black text-white uppercase tracking-wider">{fw.word}</span>
                    <span className="text-[10px] text-slate-400 capitalize px-1.5 py-0.5 rounded-full bg-slate-900 border border-slate-700">
                      {fw.direction}
                    </span>
                  </div>
                  <span className="font-extrabold text-amber-400">+{fw.score} pts</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
