// Comprehensive curated dictionary of common English 3+ letter words
// Contains high frequency vocabulary, common Scrabble words, nouns, verbs, adjectives.

import { WORDS_3, WORDS_4, WORDS_5, WORDS_6, WORDS_7_PLUS } from './wordList';

let wordSet: Set<string> | null = null;

function getWordSet(): Set<string> {
  if (!wordSet) {
    wordSet = new Set<string>();
    const allLists = [WORDS_3, WORDS_4, WORDS_5, WORDS_6, WORDS_7_PLUS];
    for (const list of allLists) {
      for (const w of list) {
        wordSet.add(w.toUpperCase());
      }
    }
  }
  return wordSet;
}

export function isValidWord(word: string): boolean {
  if (!word || word.length < 3) return false;
  const cleanWord = word.trim().toUpperCase();
  // Handle wildcards if present
  if (cleanWord.includes('*')) {
    return isValidWildcardWord(cleanWord);
  }
  return getWordSet().has(cleanWord);
}

function isValidWildcardWord(pattern: string): boolean {
  // Replace '*' with regex matching A-Z
  const regexStr = '^' + pattern.replace(/\*/g, '[A-Z]') + '$';
  const regex = new RegExp(regexStr);
  const dict = getWordSet();
  for (const word of dict) {
    if (word.length === pattern.length && regex.test(word)) {
      return true;
    }
  }
  return false;
}

// Expands pattern with wildcard to first matching valid word
export function resolveWildcardWord(pattern: string): string | null {
  if (!pattern.includes('*')) {
    return isValidWord(pattern) ? pattern : null;
  }
  const regexStr = '^' + pattern.replace(/\*/g, '[A-Z]') + '$';
  const regex = new RegExp(regexStr);
  const dict = getWordSet();
  for (const word of dict) {
    if (word.length === pattern.length && regex.test(word)) {
      return word;
    }
  }
  return null;
}

// Find all valid sub-words of min length inside a sequence of letters (e.g. "C", "A", "T", "S")
export function findWordsInSequence(letters: { letter: string; x: number; y: number }[], allowReverse: boolean = false): { word: string; cells: { x: number; y: number }[] }[] {
  const matches: { word: string; cells: { x: number; y: number }[] }[] = [];
  const n = letters.length;
  if (n < 3) return matches;

  // L-R check
  for (let start = 0; start <= n - 3; start++) {
    for (let len = 3; len <= Math.min(10, n - start); len++) {
      const slice = letters.slice(start, start + len);
      const str = slice.map((l) => l.letter).join('');
      if (isValidWord(str)) {
        const resolved = resolveWildcardWord(str) || str;
        matches.push({
          word: resolved,
          cells: slice.map((l) => ({ x: l.x, y: l.y })),
        });
      }
    }
  }

  // R-L check if allowed
  if (allowReverse) {
    for (let start = n - 1; start >= 2; start--) {
      for (let len = 3; len <= Math.min(10, start + 1); len++) {
        const slice = letters.slice(start - len + 1, start + 1).reverse();
        const str = slice.map((l) => l.letter).join('');
        if (isValidWord(str)) {
          const resolved = resolveWildcardWord(str) || str;
          matches.push({
            word: resolved,
            cells: slice.map((l) => ({ x: l.x, y: l.y })),
          });
        }
      }
    }
  }

  return matches;
}
