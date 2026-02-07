// 数独求解器 - 使用回溯法

import { BOARD_SIZE } from './constants';

type SolverBoard = (number | null)[][];

/**
 * 检查在指定位置放置数字是否合法
 */
export function isValid(
  board: SolverBoard,
  row: number,
  col: number,
  num: number
): boolean {
  // 检查行
  for (let x = 0; x < BOARD_SIZE; x++) {
    if (board[row][x] === num) return false;
  }

  // 检查列
  for (let x = 0; x < BOARD_SIZE; x++) {
    if (board[x][col] === num) return false;
  }

  // 检查 3x3 宫格
  const boxRow = Math.floor(row / 3) * 3;
  const boxCol = Math.floor(col / 3) * 3;
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (board[boxRow + i][boxCol + j] === num) return false;
    }
  }

  return true;
}

/**
 * 回溯法求解数独
 * @returns 是否找到解 (修改原数组)
 */
export function solve(board: SolverBoard): boolean {
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (board[row][col] === null) {
        for (let num = 1; num <= BOARD_SIZE; num++) {
          if (isValid(board, row, col, num)) {
            board[row][col] = num;

            if (solve(board)) {
              return true;
            }

            board[row][col] = null; // 回溯
          }
        }
        return false; // 无解
      }
    }
  }
  return true; // 所有格子已填满
}

/**
 * 计数解的数量 (用于验证唯一解)
 * @param limit 计数上限,达到后提前退出
 */
export function countSolutions(board: SolverBoard, limit: number = 2): number {
  let count = 0;

  function backtrack(): boolean {
    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        if (board[row][col] === null) {
          for (let num = 1; num <= BOARD_SIZE; num++) {
            if (isValid(board, row, col, num)) {
              board[row][col] = num;

              if (backtrack()) {
                return true; // 提前退出
              }

              board[row][col] = null;
            }
          }
          return false;
        }
      }
    }
    // 找到一个解
    count++;
    return count >= limit;
  }

  backtrack();
  return count;
}

/**
 * 深拷贝棋盘
 */
export function cloneBoard(board: SolverBoard): SolverBoard {
  return board.map(row => [...row]);
}
