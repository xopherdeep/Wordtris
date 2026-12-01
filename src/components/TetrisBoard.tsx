import React, { useState, useRef, useEffect } from 'react';
import { Board, Position, Tetrimino, WordMatch } from '../types';
import { BOARD_HEIGHT, BOARD_WIDTH, getGhostY } from '../utils/tetris';
import { isValidWord } from '../data/dictionary';
import { Sparkles } from 'lucide-react';

interface TetrisBoardProps {
  board: Board;
  activePiece: Tetrimino | null;
  showGhostPiece: boolean;
  activeWordMatches: WordMatch[];
  hintCells: Position[];
  floatingTexts: { id: string; text: string; x: number; y: number; color: string }[];
  onManualWordSubmit?: (word: string, positions: Position[]) => void;
  isPaused: boolean;
  isGameOver: boolean;
}

export const TetrisBoard: React.FC<TetrisBoardProps> = ({
  board,
  activePiece,
  showGhostPiece,
  activeWordMatches,
  hintCells,
  floatingTexts,
  onManualWordSubmit,
  isPaused,
  isGameOver,
}) => {
  const [selectedPath, setSelectedPath] = useState<Position[]>([]);
  const [isSelecting, setIsSelecting] = useState(false);
  const boardRef = useRef<HTMLDivElement>(null);

  // Ghost piece calculation
  const ghostY = activePiece ? getGhostY(activePiece, board) : 0;

  // Active clearing positions set
  const clearingCellKeys = new Set<string>();
  activeWordMatches.forEach((match) => {
    match.cells.forEach((c) => clearingCellKeys.add(`${c.x},${c.y}`));
  });

  const hintCellKeys = new Set<string>();
  hintCells.forEach((c) => hintCellKeys.add(`${c.x},${c.y}`));

  const selectedCellKeys = new Set<string>();
  selectedPath.forEach((c) => selectedCellKeys.add(`${c.x},${c.y}`));

  // Manual word spelling via touch/mouse selection
  const handleCellPointerDown = (x: number, y: number) => {
    if (isPaused || isGameOver || !board[y][x]) return;
    setIsSelecting(true);
    setSelectedPath([{ x, y }]);
  };

  const handleCellPointerEnter = (x: number, y: number) => {
    if (!isSelecting || !board[y][x]) return;
    const last = selectedPath[selectedPath.length - 1];
    if (!last) return;

    // Must be adjacent (horizontal or vertical) and not already in path
    const isAdjacent = Math.abs(last.x - x) + Math.abs(last.y - y) === 1;
    const exists = selectedPath.some((p) => p.x === x && p.y === y);

    if (isAdjacent && !exists) {
      setSelectedPath((prev) => [...prev, { x, y }]);
    }
  };

  const handlePointerUp = () => {
    if (!isSelecting) return;
    setIsSelecting(false);

    if (selectedPath.length >= 3) {
      const spelledWord = selectedPath
        .map((p) => board[p.y][p.x]?.letter || '')
        .join('');

      if (isValidWord(spelledWord) && onManualWordSubmit) {
        onManualWordSubmit(spelledWord, selectedPath);
      }
    }
    setSelectedPath([]);
  };

  useEffect(() => {
    const onGlobalUp = () => handlePointerUp();
    window.addEventListener('pointerup', onGlobalUp);
    return () => window.removeEventListener('pointerup', onGlobalUp);
  }, [isSelecting, selectedPath]);

  // Current selected word string preview
  const currentSelectedWord = selectedPath
    .map((p) => board[p.y][p.x]?.letter || '')
    .join('');

  return (
    <div className="relative flex flex-col items-center justify-center w-full max-w-[360px] sm:max-w-[380px] h-full mx-auto select-none">
      {/* MANUAL SELECTION FLOATING PREVIEW */}
      {selectedPath.length > 0 && (
        <div className="absolute -top-7 z-30 px-3 py-1 rounded-full bg-slate-900 border border-cyan-500 text-cyan-300 font-black text-sm shadow-xl flex items-center gap-1.5 animate-pulse">
          <Sparkles size={14} className="text-amber-400" />
          <span>{currentSelectedWord}</span>
          <span className="text-[10px] text-slate-400 font-normal">
            ({isValidWord(currentSelectedWord) ? 'VALID!' : '...'})
          </span>
        </div>
      )}

      {/* FLOATING SCORE POPUPS */}
      <div className="absolute inset-0 pointer-events-none z-40 overflow-hidden">
        {floatingTexts.map((ft) => (
          <div
            key={ft.id}
            className="absolute font-black text-sm sm:text-base tracking-wider drop-shadow-lg animate-float-up"
            style={{
              left: `${(ft.x / BOARD_WIDTH) * 100}%`,
              top: `${(ft.y / BOARD_HEIGHT) * 100}%`,
              color: ft.color,
            }}
          >
            {ft.text}
          </div>
        ))}
      </div>

      {/* GAME BOARD GRID CONTAINER */}
      <div
        ref={boardRef}
        id="tetris-game-board"
        className="relative w-full aspect-[1/2] bg-slate-950 border-4 border-slate-800 rounded-xl shadow-2xl overflow-hidden p-1 grid gap-1 bg-[radial-gradient(#1e293b_1px,transparent_1px)] bg-[size:24px_24px]"
        style={{
          gridTemplateColumns: `repeat(${BOARD_WIDTH}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${BOARD_HEIGHT}, minmax(0, 1fr))`,
        }}
      >
        {/* Soft top fade gradient */}
        <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-slate-950/80 to-transparent pointer-events-none z-10" />

        {/* Render Grid Cells */}
        {Array.from({ length: BOARD_HEIGHT }).map((_, y) =>
          Array.from({ length: BOARD_WIDTH }).map((_, x) => {
            const cell = board[y][x];
            const isClearing = clearingCellKeys.has(`${x},${y}`);
            const isHinted = hintCellKeys.has(`${x},${y}`);
            const isSelected = selectedCellKeys.has(`${x},${y}`);

            // Check if active piece occupies this cell
            let activeLetter = '';
            let activeColor = '';
            let isActiveCell = false;

            if (activePiece) {
              const relX = x - activePiece.x;
              const relY = y - activePiece.y;
              if (
                relY >= 0 &&
                relY < activePiece.shape.length &&
                relX >= 0 &&
                relX < activePiece.shape[relY].length &&
                activePiece.shape[relY][relX] === 1
              ) {
                isActiveCell = true;
                activeLetter = activePiece.letters[relY][relX];
                activeColor = activePiece.color;
              }
            }

            // Check ghost piece cell
            let isGhostCell = false;
            let ghostLetter = '';
            if (showGhostPiece && activePiece && !isActiveCell) {
              const relX = x - activePiece.x;
              const relY = y - ghostY;
              if (
                relY >= 0 &&
                relY < activePiece.shape.length &&
                relX >= 0 &&
                relX < activePiece.shape[relY].length &&
                activePiece.shape[relY][relX] === 1
              ) {
                isGhostCell = true;
                ghostLetter = activePiece.letters[relY][relX];
              }
            }

            return (
              <div
                key={`cell_${y}_${x}`}
                onPointerDown={() => handleCellPointerDown(x, y)}
                onPointerEnter={() => handleCellPointerEnter(x, y)}
                className={`relative rounded sm:rounded-md flex items-center justify-center transition-all duration-150 ${
                  cell
                    ? 'shadow-inner border border-white/20 font-bold text-white text-xs sm:text-sm shadow-black/30'
                    : isActiveCell
                    ? 'shadow-lg shadow-indigo-500/20 border border-white/40 font-black text-white text-xs sm:text-sm z-10 scale-[1.02]'
                    : isGhostCell
                    ? 'border border-dashed border-indigo-400/40 text-indigo-200/50 text-[10px] sm:text-xs bg-indigo-950/20'
                    : 'bg-slate-900/30 border border-slate-800/30'
                } ${
                  isClearing
                    ? 'animate-pulse ring-2 ring-emerald-400 scale-105 z-20 bg-emerald-500 text-white font-black'
                    : isHinted
                    ? 'ring-2 ring-indigo-400 animate-bounce z-20'
                    : isSelected
                    ? 'ring-2 ring-indigo-400 bg-indigo-600 text-white z-20'
                    : ''
                }`}
                style={{
                  backgroundColor: cell
                    ? isClearing
                      ? '#f59e0b'
                      : cell.color
                    : isActiveCell
                    ? activeColor
                    : undefined,
                }}
              >
                {/* Letter Display */}
                {cell ? (
                  <div className="relative w-full h-full flex items-center justify-center">
                    <span className="drop-shadow-xs">{cell.letter}</span>
                    {/* Scrabble point value tag */}
                    {cell.points > 0 && !cell.isWildcard && (
                      <span className="absolute bottom-0.5 right-0.5 text-[8px] sm:text-[9px] font-semibold text-white/80 leading-none">
                        {cell.points}
                      </span>
                    )}
                  </div>
                ) : isActiveCell ? (
                  <span className="drop-shadow-xs">{activeLetter}</span>
                ) : isGhostCell ? (
                  <span>{ghostLetter}</span>
                ) : null}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
