import React from 'react';
import { X, Volume2, VolumeX, Smartphone, Palette, Shield, Trash2, Check } from 'lucide-react';
import { GameSettings, Theme } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: GameSettings;
  onUpdateSettings: (newSettings: Partial<GameSettings>) => void;
  onResetHighScore: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onResetHighScore,
}) => {
  if (!isOpen) return null;

  const themes: { id: Theme; name: string; color: string }[] = [
    { id: 'cyber', name: 'Cyberpunk', color: 'bg-cyan-500' },
    { id: 'retro', name: 'Retro Arcade', color: 'bg-amber-500' },
    { id: 'light', name: 'Clean Light', color: 'bg-slate-200 text-slate-900' },
    { id: 'pastel', name: 'Pastel Scrabble', color: 'bg-rose-400' },
    { id: 'dark', name: 'Dark Minimal', color: 'bg-slate-800' },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl text-white flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-400 flex items-center gap-2">
            Game Settings
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-all"
          >
            <X size={18} />
          </button>
        </div>

        {/* Theme Picker */}
        <div className="flex flex-col gap-2">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Palette size={14} className="text-cyan-400" /> Visual Theme
          </label>
          <div className="grid grid-cols-2 gap-2">
            {themes.map((t) => (
              <button
                key={t.id}
                onClick={() => onUpdateSettings({ theme: t.id })}
                className={`p-2.5 rounded-xl border flex items-center justify-between transition-all text-xs font-bold ${
                  settings.theme === t.id
                    ? 'border-cyan-400 bg-cyan-950/40 text-cyan-200'
                    : 'border-slate-800 bg-slate-800/60 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className={`w-3 h-3 rounded-full ${t.color}`} />
                  <span>{t.name}</span>
                </div>
                {settings.theme === t.id && <Check size={14} className="text-cyan-400" />}
              </button>
            ))}
          </div>
        </div>

        {/* Audio Controls */}
        <div className="flex flex-col gap-2 pt-2 border-t border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              {settings.soundEnabled ? <Volume2 size={16} className="text-cyan-400" /> : <VolumeX size={16} className="text-slate-500" />}
              Sound Effects
            </span>
            <input
              type="checkbox"
              checked={settings.soundEnabled}
              onChange={(e) => onUpdateSettings({ soundEnabled: e.target.checked })}
              className="w-5 h-5 accent-cyan-500 rounded cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <Smartphone size={16} className="text-indigo-400" /> Mobile Haptic Vibration
            </span>
            <input
              type="checkbox"
              checked={settings.vibrationEnabled}
              onChange={(e) => onUpdateSettings({ vibrationEnabled: e.target.checked })}
              className="w-5 h-5 accent-cyan-500 rounded cursor-pointer"
            />
          </div>
        </div>

        {/* Game Rules & Crossword Settings */}
        <div className="flex flex-col gap-2 pt-2 border-t border-slate-800">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Shield size={14} className="text-amber-400" /> Word Clearing Rules
          </label>

          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300">Auto-Clear Formed Words</span>
            <input
              type="checkbox"
              checked={settings.autoClearWords}
              onChange={(e) => onUpdateSettings({ autoClearWords: e.target.checked })}
              className="w-5 h-5 accent-cyan-500 rounded cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300">Allow Reverse Words (R-to-L / B-to-T)</span>
            <input
              type="checkbox"
              checked={settings.allowReverseWords}
              onChange={(e) => onUpdateSettings({ allowReverseWords: e.target.checked })}
              className="w-5 h-5 accent-cyan-500 rounded cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300">Show Ghost Drop Piece</span>
            <input
              type="checkbox"
              checked={settings.showGhostPiece}
              onChange={(e) => onUpdateSettings({ showGhostPiece: e.target.checked })}
              className="w-5 h-5 accent-cyan-500 rounded cursor-pointer"
            />
          </div>
        </div>

        {/* Reset Actions */}
        <div className="pt-3 border-t border-slate-800 flex justify-end">
          <button
            onClick={() => {
              if (confirm('Are you sure you want to reset your high score and word history?')) {
                onResetHighScore();
              }
            }}
            className="px-3 py-1.5 rounded-xl bg-rose-950/60 border border-rose-800/80 text-rose-300 hover:bg-rose-900/80 text-xs font-bold flex items-center gap-1.5 transition-all"
          >
            <Trash2 size={14} /> Reset High Score
          </button>
        </div>
      </div>
    </div>
  );
};
