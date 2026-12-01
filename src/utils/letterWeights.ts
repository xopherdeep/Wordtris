import { PieceType } from '../types';

export const LETTER_POINTS: Record<string, number> = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1,
  J: 8, K: 5, L: 1, M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1,
  S: 1, T: 1, U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10, '*': 0,
};

// Weighted distribution for English words in Scramble/Tetris
// Vowels are boosted so words can be formed frequently!
const WEIGHTED_LETTERS = [
  'A', 'A', 'A', 'A', 'A', 'A', 'A', 'A', 'A',
  'B', 'B',
  'C', 'C', 'C',
  'D', 'D', 'D', 'D',
  'E', 'E', 'E', 'E', 'E', 'E', 'E', 'E', 'E', 'E', 'E', 'E',
  'F', 'F',
  'G', 'G', 'G',
  'H', 'H', 'H',
  'I', 'I', 'I', 'I', 'I', 'I', 'I', 'I',
  'J',
  'K',
  'L', 'L', 'L', 'L',
  'M', 'M', 'M',
  'N', 'N', 'N', 'N', 'N', 'N',
  'O', 'O', 'O', 'O', 'O', 'O', 'O', 'O',
  'P', 'P', 'P',
  'Q',
  'R', 'R', 'R', 'R', 'R', 'R',
  'S', 'S', 'S', 'S', 'S', 'S',
  'T', 'T', 'T', 'T', 'T', 'T',
  'U', 'U', 'U', 'U',
  'V',
  'W', 'W',
  'X',
  'Y', 'Y', 'Y',
  'Z',
];

export function getRandomLetter(): string {
  const index = Math.floor(Math.random() * WEIGHTED_LETTERS.length);
  return WEIGHTED_LETTERS[index];
}

export function generatePieceLetters(shapeMatrix: number[][]): string[][] {
  const result: string[][] = [];
  for (let r = 0; r < shapeMatrix.length; r++) {
    const row: string[] = [];
    for (let c = 0; c < shapeMatrix[r].length; c++) {
      if (shapeMatrix[r][c] === 1) {
        // 4% chance for a wildcard or bonus
        const rand = Math.random();
        if (rand < 0.03) {
          row.push('*'); // Wildcard tile
        } else {
          row.push(getRandomLetter());
        }
      } else {
        row.push('');
      }
    }
    result.push(row);
  }
  return result;
}

export const PIECE_COLORS: Record<PieceType, { bg: string; border: string; glow: string; text: string }> = {
  I: { bg: '#06b6d4', border: '#22d3ee', glow: 'rgba(6, 182, 212, 0.4)', text: '#ffffff' }, // Cyan
  J: { bg: '#2563eb', border: '#60a5fa', glow: 'rgba(37, 99, 235, 0.4)', text: '#ffffff' }, // Blue
  L: { bg: '#ea580c', border: '#fb923c', glow: 'rgba(234, 88, 12, 0.4)', text: '#ffffff' }, // Orange
  O: { bg: '#eab308', border: '#fde047', glow: 'rgba(234, 179, 8, 0.4)', text: '#000000' }, // Yellow
  S: { bg: '#16a34a', border: '#4ade80', glow: 'rgba(22, 163, 74, 0.4)', text: '#ffffff' }, // Green
  T: { bg: '#9333ea', border: '#c084fc', glow: 'rgba(147, 51, 234, 0.4)', text: '#ffffff' }, // Purple
  Z: { bg: '#dc2626', border: '#f87171', glow: 'rgba(220, 38, 38, 0.4)', text: '#ffffff' }, // Red
};
