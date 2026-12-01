import { Board, Position, WordMatch } from '../types';
import { findWordsInSequence } from '../data/dictionary';
import { BOARD_HEIGHT, BOARD_WIDTH } from './tetris';

export function scanBoardForWords(
  board: Board,
  minWordLength: number = 3,
  allowReverse: boolean = false
): WordMatch[] {
  const matches: WordMatch[] = [];

  // 1. Scan Horizontal Rows (y: 0 to BOARD_HEIGHT - 1)
  for (let y = 0; y < BOARD_HEIGHT; y++) {
    const rowLetters: { letter: string; x: number; y: number }[] = [];
    for (let x = 0; x < BOARD_WIDTH; x++) {
      const cell = board[y][x];
      if (cell) {
        rowLetters.push({ letter: cell.letter, x, y });
      } else {
        // Run check on contiguous segment
        if (rowLetters.length >= minWordLength) {
          const found = findWordsInSequence(rowLetters, allowReverse);
          found.forEach((f) => {
            if (f.word.length >= minWordLength) {
              matches.push({
                word: f.word,
                score: 0, // calculate later
                cells: f.cells,
                direction: 'horizontal',
              });
            }
          });
        }
        rowLetters.length = 0;
      }
    }
    if (rowLetters.length >= minWordLength) {
      const found = findWordsInSequence(rowLetters, allowReverse);
      found.forEach((f) => {
        if (f.word.length >= minWordLength) {
          matches.push({
            word: f.word,
            score: 0,
            cells: f.cells,
            direction: 'horizontal',
          });
        }
      });
    }
  }

  // 2. Scan Vertical Columns (x: 0 to BOARD_WIDTH - 1)
  for (let x = 0; x < BOARD_WIDTH; x++) {
    const colLetters: { letter: string; x: number; y: number }[] = [];
    for (let y = 0; y < BOARD_HEIGHT; y++) {
      const cell = board[y][x];
      if (cell) {
        colLetters.push({ letter: cell.letter, x, y });
      } else {
        if (colLetters.length >= minWordLength) {
          const found = findWordsInSequence(colLetters, allowReverse);
          found.forEach((f) => {
            if (f.word.length >= minWordLength) {
              matches.push({
                word: f.word,
                score: 0,
                cells: f.cells,
                direction: 'vertical',
              });
            }
          });
        }
        colLetters.length = 0;
      }
    }
    if (colLetters.length >= minWordLength) {
      const found = findWordsInSequence(colLetters, allowReverse);
      found.forEach((f) => {
        if (f.word.length >= minWordLength) {
          matches.push({
            word: f.word,
            score: 0,
            cells: f.cells,
            direction: 'vertical',
          });
        }
      });
    }
  }

  // Filter out sub-words if a larger word covers the same cells in the same direction
  const filteredMatches = filterDeduplicatedMatches(matches);

  // Identify Crossword Intersections & Calculate Scores
  return calculateMatchScores(filteredMatches, board);
}

function filterDeduplicatedMatches(matches: WordMatch[]): WordMatch[] {
  // If "CATS" and "CAT" are found along the same line, keep "CATS"
  const result: WordMatch[] = [];

  for (let i = 0; i < matches.length; i++) {
    const m1 = matches[i];
    let isSubword = false;

    for (let j = 0; j < matches.length; j++) {
      if (i === j) continue;
      const m2 = matches[j];

      if (m1.direction === m2.direction && m2.cells.length > m1.cells.length) {
        // Check if all cells of m1 are contained in m2
        const m2CellKeys = new Set(m2.cells.map((c) => `${c.x},${c.y}`));
        const allIn = m1.cells.every((c) => m2CellKeys.has(`${c.x},${c.y}`));
        if (allIn) {
          isSubword = true;
          break;
        }
      }
    }

    if (!isSubword) {
      result.push(m1);
    }
  }

  return result;
}

function calculateMatchScores(matches: WordMatch[], board: Board): WordMatch[] {
  // Count cell occurrences across all matches to detect crossword intersections!
  const cellUsageCount = new Map<string, number>();

  matches.forEach((m) => {
    m.cells.forEach((c) => {
      const key = `${c.x},${c.y}`;
      cellUsageCount.set(key, (cellUsageCount.get(key) || 0) + 1);
    });
  });

  return matches.map((m) => {
    let letterScoreSum = 0;
    let hasIntersection = false;

    m.cells.forEach((c) => {
      const cell = board[c.y][c.x];
      if (cell) {
        letterScoreSum += cell.points;
      }
      const key = `${c.x},${c.y}`;
      if ((cellUsageCount.get(key) || 0) > 1) {
        hasIntersection = true;
      }
    });

    // Length Multipliers
    let lengthMultiplier = 3;
    if (m.word.length === 4) lengthMultiplier = 5;
    else if (m.word.length === 5) lengthMultiplier = 8;
    else if (m.word.length === 6) lengthMultiplier = 12;
    else if (m.word.length >= 7) lengthMultiplier = 20;

    let finalScore = letterScoreSum * lengthMultiplier * 10;
    if (hasIntersection) {
      finalScore += 500; // Crossword Intersection Bonus!
    }

    return {
      ...m,
      score: finalScore,
      isCrosswordIntersection: hasIntersection,
    };
  });
}

// Clears all cells included in matches from the board
export function removeMatchedCells(board: Board, matches: WordMatch[]): Board {
  const newBoard = board.map((row) => [...row]);
  const cellsToRemove = new Set<string>();

  matches.forEach((m) => {
    m.cells.forEach((c) => {
      cellsToRemove.add(`${c.x},${c.y}`);
    });
  });

  cellsToRemove.forEach((key) => {
    const [x, y] = key.split(',').map(Number);
    if (y >= 0 && y < BOARD_HEIGHT && x >= 0 && x < BOARD_WIDTH) {
      newBoard[y][x] = null;
    }
  });

  return newBoard;
}
