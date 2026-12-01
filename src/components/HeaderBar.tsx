import React from 'react';
import { Trophy, Volume2, VolumeX, Settings, HelpCircle, Pause, Play, RotateCcw, Zap } from 'lucide-react';
import { Theme } from '../types';

interface HeaderBarProps {
  score: number;
  highScore: number;
  level: number;
  wordsCleared: number;
  combo: number;
  isPaused: boolean;
  soundEnabled: boolean;
  theme: Theme;
  onTogglePause: () => void;
  onToggleSound: () => void;
  onOpenSettings: () => void;
  onOpenHelp: () => void;
  onOpenStats: () => void;
  onResetGame: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  score,
  highScore,
  level,
  wordsCleared,
  combo,
  isPaused,
  soundEnabled,
  onTogglePause,
  onToggleSound,
  onOpenSettings,
  onOpenHelp,
  onOpenStats,
  onResetGame,
}) => {
  return (
    <header className="w-full bg-slate-900/50 backdrop-blur-md border-b border-slate-800 text-slate-100 px-4 py-2.5 flex flex-col gap-2 shadow-lg">
      {/* Top bar branding and action controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 sm:w-10 sm:h-10 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <span className="text-xl font-black italic text-white">W</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
            WORD<span className="text-indigo-400">TRIS</span>
          </h1>
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-1 sm:gap-1.5">
          <button
            id="header-sound-btn"
            onClick={onToggleSound}
            className="p-2 rounded-xl bg-slate-800/80 border border-slate-700/60 hover:bg-slate-700 active:scale-95 text-slate-300 transition-all min-w-[36px] min-h-[36px] flex items-center justify-center"
            title="Toggle Sound"
            aria-label="Toggle Sound"
          >
            {soundEnabled ? <Volume2 size={16} className="text-indigo-400" /> : <VolumeX size={16} className="text-slate-500" />}
          </button>

          <button
            id="header-pause-btn"
            onClick={onTogglePause}
            className="p-2 rounded-xl bg-slate-800/80 border border-slate-700/60 hover:bg-slate-700 active:scale-95 text-slate-300 transition-all min-w-[36px] min-h-[36px] flex items-center justify-center"
            title={isPaused ? "Resume Game" : "Pause Game"}
            aria-label={isPaused ? "Resume Game" : "Pause Game"}
          >
            {isPaused ? <Play size={16} className="text-amber-400 fill-amber-400" /> : <Pause size={16} className="text-slate-300" />}
          </button>

          <button
            id="header-restart-btn"
            onClick={onResetGame}
            className="p-2 rounded-xl bg-slate-800/80 border border-slate-700/60 hover:bg-slate-700 active:scale-95 text-slate-300 transition-all min-w-[36px] min-h-[36px] flex items-center justify-center"
            title="Restart Game"
            aria-label="Restart Game"
          >
            <RotateCcw size={16} className="text-slate-300" />
          </button>

          <button
            id="header-stats-btn"
            onClick={onOpenStats}
            className="p-2 rounded-xl bg-slate-800/80 border border-slate-700/60 hover:bg-slate-700 active:scale-95 text-amber-400 transition-all min-w-[36px] min-h-[36px] flex items-center justify-center"
            title="Stats & Words Found"
            aria-label="Stats & Words Found"
          >
            <Trophy size={16} />
          </button>

          <button
            id="header-help-btn"
            onClick={onOpenHelp}
            className="p-2 rounded-xl bg-slate-800/80 border border-slate-700/60 hover:bg-slate-700 active:scale-95 text-indigo-400 transition-all min-w-[36px] min-h-[36px] flex items-center justify-center"
            title="How to Play"
            aria-label="How to Play"
          >
            <HelpCircle size={16} />
          </button>

          <button
            id="header-settings-btn"
            onClick={onOpenSettings}
            className="p-2 rounded-xl bg-slate-800/80 border border-slate-700/60 hover:bg-slate-700 active:scale-95 text-slate-300 transition-all min-w-[36px] min-h-[36px] flex items-center justify-center"
            title="Settings"
            aria-label="Settings"
          >
            <Settings size={16} />
          </button>
        </div>
      </div>

      {/* Stats indicators */}
      <div className="grid grid-cols-4 gap-2 text-center">
        <div className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-1.5 flex flex-col justify-center">
          <div className="text-[9px] sm:text-[10px] uppercase tracking-widest text-slate-500 font-bold">Score</div>
          <div className="text-sm sm:text-base font-mono font-bold text-white tracking-tight">{score.toLocaleString()}</div>
        </div>

        <div className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-1.5 flex flex-col justify-center">
          <div className="text-[9px] sm:text-[10px] uppercase tracking-widest text-slate-500 font-bold">High Score</div>
          <div className="text-xs sm:text-sm font-mono font-bold text-amber-400 tracking-tight">{highScore.toLocaleString()}</div>
        </div>

        <div className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-1.5 flex flex-col justify-center">
          <div className="text-[9px] sm:text-[10px] uppercase tracking-widest text-slate-500 font-bold">Level</div>
          <div className="text-xs sm:text-sm font-mono font-bold text-indigo-400">{level < 10 ? `0${level}` : level}</div>
        </div>

        <div className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-1.5 flex flex-col justify-center relative">
          <div className="text-[9px] sm:text-[10px] uppercase tracking-widest text-slate-500 font-bold">Words</div>
          <div className="text-xs sm:text-sm font-mono font-bold text-emerald-400">{wordsCleared}</div>

          {combo > 1 && (
            <div className="absolute -top-2 -right-1 bg-gradient-to-r from-amber-500 to-rose-500 text-white font-black text-[9px] px-1.5 py-0.5 rounded-full shadow-lg animate-bounce flex items-center gap-0.5">
              <Zap size={10} className="fill-white" />
              {combo}x
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
