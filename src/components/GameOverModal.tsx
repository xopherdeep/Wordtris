import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Trophy, RotateCcw, Sparkles, Award } from 'lucide-react';

interface GameOverModalProps {
  isOpen: boolean;
  score: number;
  highScore: number;
  isNewHighScore: boolean;
  wordsCleared: number;
  longestWord: string;
  onPlayAgain: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  isOpen,
  score,
  highScore,
  isNewHighScore,
  wordsCleared,
  longestWord,
  onPlayAgain,
}) => {
  useEffect(() => {
    if (isOpen && isNewHighScore) {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch {
        // ignore
      }
    }
  }, [isOpen, isNewHighScore]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl text-white flex flex-col items-center text-center gap-4 animate-scale-up">
        {/* Top Trophy / Badge */}
        <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-rose-500 to-amber-500 flex items-center justify-center shadow-lg animate-bounce">
          <Trophy size={32} className="text-white" />
        </div>

        <div>
          <h2 className="text-2xl font-black tracking-tight text-white">GAME OVER</h2>
          <p className="text-xs text-slate-400 mt-1">
            {isNewHighScore ? '🎉 NEW ALL-TIME HIGH SCORE!' : 'Great effort! Keep practicing!'}
          </p>
        </div>

        {/* Score Card */}
        <div className="w-full bg-slate-800/80 rounded-2xl p-4 border border-slate-700/60 flex flex-col gap-2">
          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-400 font-semibold">Final Score:</span>
            <span className="text-xl font-black text-amber-400">{score.toLocaleString()}</span>
          </div>

          <div className="flex justify-between items-center text-xs pt-2 border-t border-slate-700/50">
            <span className="text-slate-400">High Score:</span>
            <span className="font-bold text-slate-200">{highScore.toLocaleString()}</span>
          </div>

          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-400">Words Cleared:</span>
            <span className="font-bold text-cyan-300">{wordsCleared}</span>
          </div>

          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-400">Longest Word:</span>
            <span className="font-bold text-emerald-300 uppercase">{longestWord || 'N/A'}</span>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={onPlayAgain}
          className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-indigo-500 to-amber-500 text-white font-extrabold text-base hover:opacity-95 active:scale-95 transition-all shadow-xl flex items-center justify-center gap-2 mt-2"
        >
          <RotateCcw size={20} /> Play Again
        </button>
      </div>
    </div>
  );
};
