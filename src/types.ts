export type PieceType = 'I' | 'J' | 'L' | 'O' | 'S' | 'T' | 'Z';

export interface Position {
  x: number;
  y: number;
}

export interface BoardCell {
  letter: string;
  points: number;
  color: string;
  pieceType: PieceType;
  isWildcard?: boolean;
  multiplier?: number; // 2x or 3x score multiplier tile
  isHighlight?: boolean;
  isClearing?: boolean;
  id: string; // unique ID for key tracking and animations
}

export type Board = (BoardCell | null)[][];

export interface Tetrimino {
  type: PieceType;
  shape: number[][]; // 0 or 1 matrix
  letters: string[][]; // letters matching shape matrix
  color: string;
  x: number;
  y: number;
  rotation: number;
}

export interface WordMatch {
  word: string;
  score: number;
  cells: Position[]; // positions on board
  direction: 'horizontal' | 'vertical' | 'diagonal';
  isCrosswordIntersection?: boolean;
}

export type GameMode = 'classic' | 'scramble' | 'zen' | 'blitz';

export type Theme = 'cyber' | 'retro' | 'light' | 'pastel' | 'dark';

export interface GameStats {
  score: number;
  highScore: number;
  level: number;
  wordsClearedCount: number;
  longestWord: string;
  bestWordScore: number;
  highestCombo: number;
  linesOrWordsCleared: number;
  foundWords: FoundWordInfo[];
}

export interface FoundWordInfo {
  word: string;
  score: number;
  timestamp: number;
  direction: string;
}

export interface GameSettings {
  soundEnabled: boolean;
  volume: number;
  vibrationEnabled: boolean;
  theme: Theme;
  autoClearWords: boolean; // Auto-clear vs manual selection
  minWordLength: number; // 3 or 4
  allowReverseWords: boolean; // Allow right-to-left or bottom-to-top
  showGhostPiece: boolean;
  touchControlsPosition: 'bottom' | 'sides';
  touchSensitivity: number;
}

export interface PowerUpCounts {
  shuffle: number;
  hint: number;
  clearRow: number;
  wildcardNext: number;
}
