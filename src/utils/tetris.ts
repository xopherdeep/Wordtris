import { Board, BoardCell, PieceType, Position, Tetrimino } from '../types';
import { generatePieceLetters, LETTER_POINTS, PIECE_COLORS } from './letterWeights';

export const BOARD_WIDTH = 10;
export const BOARD_HEIGHT = 20;

// Tetrimino shapes matrix
export const TETRIMINOS: Record<PieceType, number[][]> = {
  I: [
    [0, 0, 0, 0],
    [1, 1, 1, 1],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  J: [
    [1, 0, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  L: [
    [0, 0, 1],
    [1, 1, 1],
    [0, 0, 0],
  ],
  O: [
    [1, 1],
    [1, 1],
  ],
  S: [
    [0, 1, 1],
    [1, 1, 0],
    [0, 0, 0],
  ],
  T: [
    [0, 1, 0],
    [1, 1, 1],
    [0, 0, 0],
  ],
  Z: [
    [1, 1, 0],
    [0, 1, 1],
    [0, 0, 0],
  ],
};

export function createEmptyBoard(width: number = BOARD_WIDTH, height: number = BOARD_HEIGHT): Board {
  return Array.from({ length: height }, () => Array(width).fill(null));
}

class SevenBagRandomizer {
  private bag: PieceType[] = [];

  public next(): PieceType {
    if (this.bag.length === 0) {
      const types: PieceType[] = ['I', 'J', 'L', 'O', 'S', 'T', 'Z'];
      // Shuffle array
      for (let i = types.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [types[i], types[j]] = [types[j], types[i]];
      }
      this.bag = types;
    }
    return this.bag.pop()!;
  }
}

const bagRandomizer = new SevenBagRandomizer();

export function createRandomPiece(specifiedType?: PieceType): Tetrimino {
  const type = specifiedType || bagRandomizer.next();
  const shape = TETRIMINOS[type];
  const letters = generatePieceLetters(shape);
  const color = PIECE_COLORS[type].bg;

  return {
    type,
    shape,
    letters,
    color,
    x: Math.floor((BOARD_WIDTH - shape[0].length) / 2),
    y: 0,
    rotation: 0,
  };
}

export function rotateMatrix(matrix: number[][]): number[][] {
  const N = matrix.length;
  const result: number[][] = Array.from({ length: N }, () => Array(N).fill(0));
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      result[c][N - 1 - r] = matrix[r][c];
    }
  }
  return result;
}

export function rotateLetters(matrix: string[][]): string[][] {
  const N = matrix.length;
  const result: string[][] = Array.from({ length: N }, () => Array(N).fill(''));
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      result[c][N - 1 - r] = matrix[r][c];
    }
  }
  return result;
}

export function checkCollision(
  piece: Tetrimino,
  board: Board,
  offsetX: number = 0,
  offsetY: number = 0,
  testShape?: number[][]
): boolean {
  const shape = testShape || piece.shape;
  const targetX = piece.x + offsetX;
  const targetY = piece.y + offsetY;

  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (shape[r][c] !== 0) {
        const boardX = targetX + c;
        const boardY = targetY + r;

        // Check boundaries
        if (boardX < 0 || boardX >= BOARD_WIDTH || boardY >= BOARD_HEIGHT) {
          return true;
        }

        // Check board occupancy (only if boardY >= 0, above top is allowed while spawning)
        if (boardY >= 0 && board[boardY][boardX] !== null) {
          return true;
        }
      }
    }
  }

  return false;
}

export function getGhostY(piece: Tetrimino, board: Board): number {
  let offsetY = 0;
  while (!checkCollision(piece, board, 0, offsetY + 1)) {
    offsetY++;
  }
  return piece.y + offsetY;
}

export function lockPieceToBoard(piece: Tetrimino, board: Board): Board {
  const newBoard = board.map((row) => [...row]);

  for (let r = 0; r < piece.shape.length; r++) {
    for (let c = 0; c < piece.shape[r].length; c++) {
      if (piece.shape[r][c] === 1) {
        const boardX = piece.x + c;
        const boardY = piece.y + r;

        if (boardY >= 0 && boardY < BOARD_HEIGHT && boardX >= 0 && boardX < BOARD_WIDTH) {
          const letter = piece.letters[r][c] || 'A';
          const points = LETTER_POINTS[letter] || 1;

          const cell: BoardCell = {
            letter,
            points,
            color: piece.color,
            pieceType: piece.type,
            isWildcard: letter === '*',
            id: `cell_${boardY}_${boardX}_${Math.random().toString(36).substring(2, 7)}`,
          };

          newBoard[boardY][boardX] = cell;
        }
      }
    }
  }

  return newBoard;
}

// Applies gravity so floating blocks drop down into empty spaces below
export function applyBoardGravity(board: Board): Board {
  const height = board.length;
  const width = board[0].length;
  const newBoard = createEmptyBoard(width, height);

  for (let c = 0; c < width; c++) {
    let writeRow = height - 1;
    for (let r = height - 1; r >= 0; r--) {
      if (board[r][c] !== null) {
        newBoard[writeRow][c] = board[r][c];
        writeRow--;
      }
    }
  }

  return newBoard;
}
