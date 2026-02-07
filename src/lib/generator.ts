// 数独题目生成器

import { BOARD_SIZE, DIFFICULTY_HOLES } from './constants';
import { Difficulty, Board, Cell } from './types';
import { isValid, countSolutions, cloneBoard } from './solver';

type SolverBoard = (number | null)[][];

/**
 * 生成完整的数独终盘 (使用回溯法 + 随机化)
 */
export function generateFullBoard(): number[][] {
  const board: SolverBoard = Array.from({ length: BOARD_SIZE }, () =>
    Array(BOARD_SIZE).fill(null)
  );

  // 填充第一行作为随机种子
  const firstRow = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  shuffleArray(firstRow);
  board[0] = firstRow;

  // 回溯法填充剩余格子
  fillBoard(board);

  return board as number[][];
}

/**
 * 回溯法填充棋盘 (带随机化)
 */
function fillBoard(board: SolverBoard): boolean {
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (board[row][col] === null) {
        const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9];
        shuffleArray(numbers); // 随机化尝试顺序

        for (const num of numbers) {
          if (isValid(board, row, col, num)) {
            board[row][col] = num;

            if (fillBoard(board)) {
              return true;
            }

            board[row][col] = null;
          }
        }
        return false;
      }
    }
  }
  return true;
}

/**
 * 挖洞生成题目 (保证唯一解)
 */
export function digHoles(
  solution: number[][],
  difficulty: Difficulty
): SolverBoard {
  const board = cloneBoard(solution);
  const { min, max } = DIFFICULTY_HOLES[difficulty];
  const targetHoles = Math.floor(Math.random() * (max - min + 1)) + min;

  let holesCount = 0;
  const attempts = new Set<string>();

  while (holesCount < targetHoles && attempts.size < BOARD_SIZE * BOARD_SIZE) {
    const row = Math.floor(Math.random() * BOARD_SIZE);
    const col = Math.floor(Math.random() * BOARD_SIZE);
    const key = `${row},${col}`;

    if (attempts.has(key)) continue;
    attempts.add(key);

    if (board[row][col] !== null) {
      const backup = board[row][col];
      board[row][col] = null;

      // 验证唯一解
      const testBoard = cloneBoard(board);
      const solutionCount = countSolutions(testBoard, 2);

      if (solutionCount === 1) {
        holesCount++;
      } else {
        board[row][col] = backup; // 恢复
      }
    }
  }

  return board;
}

/**
 * 生成数独题目 (对外接口)
 */
export function generatePuzzle(difficulty: Difficulty): {
  puzzle: Board;
  solution: number[][];
} {
  const solution = generateFullBoard();
  const puzzleArray = digHoles(solution, difficulty);

  // 转换为 Cell[][] 格式
  const puzzle: Board = puzzleArray.map(row =>
    row.map(
      (value): Cell => ({
        value: value as Cell['value'],
        isGiven: value !== null,
        notes: new Set(),
        isError: false,
      })
    )
  );

  return { puzzle, solution };
}

/**
 * Fisher-Yates 洗牌算法
 */
function shuffleArray<T>(array: T[]): void {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}
