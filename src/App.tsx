import React, { useState, useEffect, useCallback, useRef } from 'react';
import { HeaderBar } from './components/HeaderBar';
import { HoldNextPiece } from './components/HoldNextPiece';
import { TetrisBoard } from './components/TetrisBoard';
import { ControlsOverlay } from './components/ControlsOverlay';
import { SettingsModal } from './components/SettingsModal';
import { StatsModal } from './components/StatsModal';
import { HelpModal } from './components/HelpModal';
import { GameOverModal } from './components/GameOverModal';

import {
  Board,
  GameSettings,
  GameStats,
  Position,
  PowerUpCounts,
  Tetrimino,
  WordMatch,
} from './types';
import {
  BOARD_HEIGHT,
  BOARD_WIDTH,
  applyBoardGravity,
  checkCollision,
  createEmptyBoard,
  createRandomPiece,
  getGhostY,
  lockPieceToBoard,
  rotateLetters,
  rotateMatrix,
} from './utils/tetris';
import { scanBoardForWords, removeMatchedCells } from './utils/wordFinder';
import { sound } from './utils/audio';

const STORAGE_KEY_HIGH_SCORE = 'word_tetris_highscore_v1';
const STORAGE_KEY_SETTINGS = 'word_tetris_settings_v1';

export default function App() {
  // --- Game State ---
  const [board, setBoard] = useState<Board>(() => createEmptyBoard());
  const [activePiece, setActivePiece] = useState<Tetrimino | null>(() => createRandomPiece());
  const [nextPiece, setNextPiece] = useState<Tetrimino>(() => createRandomPiece());
  const [holdPiece, setHoldPiece] = useState<Tetrimino | null>(null);
  const [canHold, setCanHold] = useState<boolean>(true);

  const [score, setScore] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEY_HIGH_SCORE);
      return saved ? parseInt(saved, 10) : 0;
    }
    return 0;
  });

  const [level, setLevel] = useState<number>(1);
  const [wordsClearedCount, setWordsClearedCount] = useState<number>(0);
  const [combo, setCombo] = useState<number>(1);

  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [isNewHighScore, setIsNewHighScore] = useState<boolean>(false);

  // Active word clears animation & Floating Popups
  const [activeWordMatches, setActiveWordMatches] = useState<WordMatch[]>([]);
  const [floatingTexts, setFloatingTexts] = useState<
    { id: string; text: string; x: number; y: number; color: string }[]
  >([]);
  const [hintCells, setHintCells] = useState<Position[]>([]);

  // Powerups
  const [powerUps, setPowerUps] = useState<PowerUpCounts>({
    shuffle: 2,
    hint: 3,
    wildcardNext: 1,
  });

  // Career & Session Stats
  const [stats, setStats] = useState<GameStats>({
    score: 0,
    highScore: 0,
    level: 1,
    wordsClearedCount: 0,
    longestWord: '',
    bestWordScore: 0,
    highestCombo: 1,
    linesOrWordsCleared: 0,
    foundWords: [],
  });

  // Modals
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isStatsOpen, setIsStatsOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  // Settings
  const [settings, setSettings] = useState<GameSettings>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEY_SETTINGS);
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          // fallback
        }
      }
    }
    return {
      soundEnabled: true,
      volume: 0.3,
      vibrationEnabled: true,
      theme: 'cyber',
      autoClearWords: true,
      minWordLength: 3,
      allowReverseWords: true,
      showGhostPiece: true,
      touchControlsPosition: 'bottom',
      touchSensitivity: 1,
    };
  });

  // Sync sound setting
  useEffect(() => {
    sound.setEnabled(settings.soundEnabled);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
    }
  }, [settings]);

  // Sync High Score to localStorage
  useEffect(() => {
    setStats((prev) => ({ ...prev, highScore }));
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY_HIGH_SCORE, highScore.toString());
    }
  }, [highScore]);

  // Ref locks to prevent overlapping game tick loops during async clearing
  const isClearingRef = useRef(false);

  // Add floating text helper
  const addFloatingText = (text: string, x: number, y: number, color: string = '#f59e0b') => {
    const id = `ft_${Date.now()}_${Math.random()}`;
    setFloatingTexts((prev) => [...prev, { id, text, x, y, color }]);
    setTimeout(() => {
      setFloatingTexts((prev) => prev.filter((item) => item.id !== id));
    }, 1200);
  };

  // --- Core Word Check & Cascade Logic ---
  const processWordClears = useCallback(
    async (currentBoard: Board): Promise<Board> => {
      let tempBoard = currentBoard;
      let cascadeCombo = 1;
      let totalPointsEarned = 0;

      while (true) {
        const matches = scanBoardForWords(
          tempBoard,
          settings.minWordLength,
          settings.allowReverseWords
        );

        if (matches.length === 0) break;

        isClearingRef.current = true;
        setActiveWordMatches(matches);

        // Calculate score & stats update
        let iterationScore = 0;
        let bestWordInIteration = '';

        matches.forEach((m) => {
          iterationScore += m.score;
          if (m.word.length > bestWordInIteration.length) {
            bestWordInIteration = m.word;
          }

          // Trigger floating popup over the word center
          if (m.cells.length > 0) {
            const midIndex = Math.floor(m.cells.length / 2);
            const midCell = m.cells[midIndex];
            const isIntersect = m.isCrosswordIntersection;
            const popupText = isIntersect
              ? `+${m.score} ${m.word} CROSSWORD!`
              : `+${m.score} ${m.word}!`;
            addFloatingText(popupText, midCell.x, midCell.y, isIntersect ? '#38bdf8' : '#f59e0b');
          }
        });

        // Apply combo multiplier
        const comboAdjustedScore = iterationScore * cascadeCombo;
        totalPointsEarned += comboAdjustedScore;

        // Play sounds
        const maxLen = Math.max(...matches.map((m) => m.word.length));
        sound.playWordMatch(maxLen);
        if (cascadeCombo > 1) {
          sound.playCombo(cascadeCombo);
        }

        // Delay for glowing visual clear animation
        await new Promise((r) => setTimeout(r, 450));

        // Remove matched cells & Apply gravity
        tempBoard = removeMatchedCells(tempBoard, matches);
        tempBoard = applyBoardGravity(tempBoard);

        // Update stats
        setWordsClearedCount((prev) => prev + matches.length);
        setCombo((prev) => Math.max(prev, cascadeCombo));

        matches.forEach((m) => {
          setStats((prev) => {
            const updatedFound = [
              { word: m.word, score: m.score, timestamp: Date.now(), direction: m.direction },
              ...prev.foundWords,
            ];
            const longest =
              m.word.length > prev.longestWord.length ? m.word : prev.longestWord;
            return {
              ...prev,
              wordsClearedCount: prev.wordsClearedCount + 1,
              longestWord: longest,
              bestWordScore: Math.max(prev.bestWordScore, m.score),
              foundWords: updatedFound,
            };
          });
        });

        setActiveWordMatches([]);
        setBoard(tempBoard);

        // Pause briefly before checking secondary cascade chain
        await new Promise((r) => setTimeout(r, 200));
        cascadeCombo++;
      }

      if (totalPointsEarned > 0) {
        setScore((prevScore) => {
          const newScore = prevScore + totalPointsEarned;
          if (newScore > highScore) {
            setHighScore(newScore);
            setIsNewHighScore(true);
          }
          return newScore;
        });

        // Level up condition: Every 5 words or 3000 points
        setLevel((prevLevel) => {
          const newLevel = Math.floor(totalPointsEarned / 2000) + prevLevel;
          return Math.min(15, newLevel);
        });
      }

      isClearingRef.current = false;
      return tempBoard;
    },
    [settings.minWordLength, settings.allowReverseWords, highScore]
  );

  // --- Lock Piece to Board ---
  const handleLockPiece = useCallback(
    async (pieceToLock: Tetrimino) => {
      sound.playLock();
      let updatedBoard = lockPieceToBoard(pieceToLock, board);
      setBoard(updatedBoard);

      // Process automatic word clears if enabled
      if (settings.autoClearWords) {
        updatedBoard = await processWordClears(updatedBoard);
      }

      // Spawn next piece
      const nextSpawning = nextPiece;
      const newNext = createRandomPiece();

      // Check Game Over condition
      if (checkCollision(nextSpawning, updatedBoard)) {
        setIsGameOver(true);
        sound.playGameOver();
        setActivePiece(null);
        return;
      }

      setActivePiece(nextSpawning);
      setNextPiece(newNext);
      setCanHold(true);
    },
    [board, nextPiece, processWordClears, settings.autoClearWords]
  );

  // --- Piece Movement Actions ---
  const moveLeft = useCallback(() => {
    if (isPaused || isGameOver || !activePiece || isClearingRef.current) return;
    if (!checkCollision(activePiece, board, -1, 0)) {
      setActivePiece((prev) => (prev ? { ...prev, x: prev.x - 1 } : null));
      sound.playMove();
    }
  }, [isPaused, isGameOver, activePiece, board]);

  const moveRight = useCallback(() => {
    if (isPaused || isGameOver || !activePiece || isClearingRef.current) return;
    if (!checkCollision(activePiece, board, 1, 0)) {
      setActivePiece((prev) => (prev ? { ...prev, x: prev.x + 1 } : null));
      sound.playMove();
    }
  }, [isPaused, isGameOver, activePiece, board]);

  const softDrop = useCallback(() => {
    if (isPaused || isGameOver || !activePiece || isClearingRef.current) return;
    if (!checkCollision(activePiece, board, 0, 1)) {
      setActivePiece((prev) => (prev ? { ...prev, y: prev.y + 1 } : null));
      setScore((prev) => prev + 1);
    } else {
      handleLockPiece(activePiece);
    }
  }, [isPaused, isGameOver, activePiece, board, handleLockPiece]);

  const hardDrop = useCallback(() => {
    if (isPaused || isGameOver || !activePiece || isClearingRef.current) return;
    const ghostY = getGhostY(activePiece, board);
    const dropDistance = ghostY - activePiece.y;

    const droppedPiece = { ...activePiece, y: ghostY };
    setScore((prev) => prev + dropDistance * 2);
    handleLockPiece(droppedPiece);
  }, [isPaused, isGameOver, activePiece, board, handleLockPiece]);

  const rotateCW = useCallback(() => {
    if (isPaused || isGameOver || !activePiece || isClearingRef.current) return;
    const rotatedShape = rotateMatrix(activePiece.shape);
    const rotatedLetters = rotateLetters(activePiece.letters);

    // Wall Kicks test offset x: 0, -1, +1, -2, +2
    const kickOffsets = [0, -1, 1, -2, 2];
    for (const offset of kickOffsets) {
      if (!checkCollision(activePiece, board, offset, 0, rotatedShape)) {
        setActivePiece((prev) =>
          prev
            ? {
                ...prev,
                shape: rotatedShape,
                letters: rotatedLetters,
                x: prev.x + offset,
                rotation: (prev.rotation + 1) % 4,
              }
            : null
        );
        sound.playRotate();
        return;
      }
    }
  }, [isPaused, isGameOver, activePiece, board]);

  const rotateCCW = useCallback(() => {
    if (isPaused || isGameOver || !activePiece || isClearingRef.current) return;
    // 3 clockwise rotations = 1 CCW
    let shape = activePiece.shape;
    let letters = activePiece.letters;
    for (let i = 0; i < 3; i++) {
      shape = rotateMatrix(shape);
      letters = rotateLetters(letters);
    }

    const kickOffsets = [0, -1, 1, -2, 2];
    for (const offset of kickOffsets) {
      if (!checkCollision(activePiece, board, offset, 0, shape)) {
        setActivePiece((prev) =>
          prev
            ? {
                ...prev,
                shape,
                letters,
                x: prev.x + offset,
                rotation: (prev.rotation + 3) % 4,
              }
            : null
        );
        sound.playRotate();
        return;
      }
    }
  }, [isPaused, isGameOver, activePiece, board]);

  const holdCurrentPiece = useCallback(() => {
    if (isPaused || isGameOver || !activePiece || !canHold || isClearingRef.current) return;

    sound.playPowerup();
    const currentType = activePiece.type;

    if (!holdPiece) {
      setHoldPiece(createRandomPiece(currentType));
      setActivePiece(nextPiece);
      setNextPiece(createRandomPiece());
    } else {
      const heldType = holdPiece.type;
      setHoldPiece(createRandomPiece(currentType));
      setActivePiece(createRandomPiece(heldType));
    }
    setCanHold(false);
  }, [isPaused, isGameOver, activePiece, canHold, holdPiece, nextPiece]);

  // --- Manual Word Touch Submission ---
  const handleManualWordSubmit = async (word: string, positions: Position[]) => {
    sound.playWordMatch(word.length);

    const match: WordMatch = {
      word,
      score: word.length * 150,
      cells: positions,
      direction: 'horizontal',
    };

    setActiveWordMatches([match]);
    await new Promise((r) => setTimeout(r, 400));

    let updatedBoard = removeMatchedCells(board, [match]);
    updatedBoard = applyBoardGravity(updatedBoard);

    setBoard(updatedBoard);
    setActiveWordMatches([]);
    setScore((prev) => prev + match.score);
    setWordsClearedCount((prev) => prev + 1);

    addFloatingText(`+${match.score} ${word}!`, positions[0].x, positions[0].y, '#38bdf8');
  };

  // --- Power-up Triggers ---
  const usePowerUp = (type: 'shuffle' | 'hint' | 'wildcardNext') => {
    if (powerUps[type] <= 0 || isPaused || isGameOver) return;

    sound.playPowerup();
    setPowerUps((prev) => ({ ...prev, [type]: prev[type] - 1 }));

    if (type === 'shuffle') {
      // Shuffle letters of filled cells on board
      setBoard((prevBoard) => {
        const letters: { letter: string; points: number }[] = [];
        prevBoard.forEach((row) =>
          row.forEach((cell) => {
            if (cell) letters.push({ letter: cell.letter, points: cell.points });
          })
        );

        // Shuffle
        for (let i = letters.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [letters[i], letters[j]] = [letters[j], letters[i]];
        }

        let idx = 0;
        return prevBoard.map((row) =>
          row.map((cell) => {
            if (cell && idx < letters.length) {
              const newCell = {
                ...cell,
                letter: letters[idx].letter,
                points: letters[idx].points,
              };
              idx++;
              return newCell;
            }
            return cell;
          })
        );
      });
    } else if (type === 'hint') {
      // Find hidden word on board and highlight
      const matches = scanBoardForWords(board, settings.minWordLength, true);
      if (matches.length > 0) {
        setHintCells(matches[0].cells);
        addFloatingText(`HINT: ${matches[0].word}`, matches[0].cells[0].x, matches[0].cells[0].y, '#10b981');
        setTimeout(() => setHintCells([]), 2500);
      } else {
        addFloatingText('No words found yet! Drop more letters.', 5, 10, '#f43f5e');
      }
    } else if (type === 'wildcardNext') {
      // Inject wildcard into next piece
      setNextPiece((prev) => {
        const shape = prev.shape;
        const letters = prev.letters.map((row) => [...row]);
        // Replace first letter with '*'
        for (let r = 0; r < shape.length; r++) {
          for (let c = 0; c < shape[r].length; c++) {
            if (shape[r][c] === 1) {
              letters[r][c] = '*';
              return { ...prev, letters };
            }
          }
        }
        return prev;
      });
    }
  };

  // --- Keyboard Control Listeners ---
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isPaused || isGameOver) return;

      switch (e.key) {
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          moveLeft();
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          moveRight();
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          softDrop();
          break;
        case 'ArrowUp':
        case 'w':
        case 'W':
        case 'x':
        case 'X':
          e.preventDefault();
          rotateCW();
          break;
        case 'z':
        case 'Z':
          e.preventDefault();
          rotateCCW();
          break;
        case ' ':
          e.preventDefault();
          hardDrop();
          break;
        case 'c':
        case 'C':
        case 'Shift':
          e.preventDefault();
          holdCurrentPiece();
          break;
        case 'p':
        case 'P':
          setIsPaused((prev) => !prev);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isPaused,
    isGameOver,
    moveLeft,
    moveRight,
    softDrop,
    hardDrop,
    rotateCW,
    rotateCCW,
    holdCurrentPiece,
  ]);

  // --- Game Loop Drop Timer ---
  useEffect(() => {
    if (isPaused || isGameOver || isClearingRef.current) return;

    // Drop speed decreases with level
    const dropSpeed = Math.max(120, 800 - (level - 1) * 65);
    const interval = setInterval(() => {
      softDrop();
    }, dropSpeed);

    return () => clearInterval(interval);
  }, [isPaused, isGameOver, level, softDrop]);

  // --- Restart Game ---
  const handleResetGame = () => {
    setBoard(createEmptyBoard());
    setActivePiece(createRandomPiece());
    setNextPiece(createRandomPiece());
    setHoldPiece(null);
    setCanHold(true);
    setScore(0);
    setLevel(1);
    setWordsClearedCount(0);
    setCombo(1);
    setIsPaused(false);
    setIsGameOver(false);
    setIsNewHighScore(false);
    setActiveWordMatches([]);
    setFloatingTexts([]);
    setPowerUps({ shuffle: 2, hint: 3, wildcardNext: 1 });
  };

  return (
    <div className="w-full h-[100dvh] bg-slate-950 text-slate-100 flex flex-col justify-between overflow-hidden select-none font-sans">
      {/* HEADER */}
      <HeaderBar
        score={score}
        highScore={highScore}
        level={level}
        wordsCleared={wordsClearedCount}
        combo={combo}
        isPaused={isPaused}
        soundEnabled={settings.soundEnabled}
        theme={settings.theme}
        onTogglePause={() => setIsPaused((prev) => !prev)}
        onToggleSound={() =>
          setSettings((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
        }
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenHelp={() => setIsHelpOpen(true)}
        onOpenStats={() => setIsStatsOpen(true)}
        onResetGame={handleResetGame}
      />

      {/* MAIN GAMEPLAY AREA */}
      <main className="flex-1 w-full max-w-lg mx-auto flex items-center justify-center p-2 gap-2 overflow-hidden">
        {/* HOLD / NEXT / POWERUPS SIDEBAR */}
        <HoldNextPiece
          holdPiece={holdPiece}
          nextPiece={nextPiece}
          canHold={canHold}
          powerUps={powerUps}
          onHoldPiece={holdCurrentPiece}
          onUsePowerUp={usePowerUp}
        />

        {/* TETRIS CANVAS BOARD */}
        <TetrisBoard
          board={board}
          activePiece={activePiece}
          showGhostPiece={settings.showGhostPiece}
          activeWordMatches={activeWordMatches}
          hintCells={hintCells}
          floatingTexts={floatingTexts}
          onManualWordSubmit={handleManualWordSubmit}
          isPaused={isPaused}
          isGameOver={isGameOver}
        />
      </main>

      {/* TOUCH CONTROLS OVERLAY FOR MOBILE & DESKTOP */}
      <ControlsOverlay
        onMoveLeft={moveLeft}
        onMoveRight={moveRight}
        onSoftDrop={softDrop}
        onHardDrop={hardDrop}
        onRotateCW={rotateCW}
        onRotateCCW={rotateCCW}
        onHold={holdCurrentPiece}
        vibrationEnabled={settings.vibrationEnabled}
      />

      {/* SLEEK FOOTER */}
      <footer className="h-8 px-4 flex items-center justify-center bg-slate-950 border-t border-slate-800 text-slate-500 text-[10px] font-bold tracking-[0.2em] uppercase shrink-0">
        Classic Mode &bull; Auto-Sync Enabled
      </footer>

      {/* MODALS */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={(newSet) => setSettings((prev) => ({ ...prev, ...newSet }))}
        onResetHighScore={() => {
          setHighScore(0);
          localStorage.removeItem(STORAGE_KEY_HIGH_SCORE);
        }}
      />

      <StatsModal isOpen={isStatsOpen} onClose={() => setIsStatsOpen(false)} stats={stats} />

      <HelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />

      <GameOverModal
        isOpen={isGameOver}
        score={score}
        highScore={highScore}
        isNewHighScore={isNewHighScore}
        wordsCleared={wordsClearedCount}
        longestWord={stats.longestWord}
        onPlayAgain={handleResetGame}
      />
    </div>
  );
}
