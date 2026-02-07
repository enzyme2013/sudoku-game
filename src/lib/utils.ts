// 工具函数

import { Board } from './types';
import { BOARD_SIZE } from './constants';
import { isValid } from './solver';

/**
 * 深拷贝 Board
 */
export function cloneBoardWithCells(board: Board): Board {
  return board.map(row =>
    row.map(cell => ({
      ...cell,
      notes: new Set(cell.notes),
    }))
  );
}

/**
 * 检查棋盘错误
 */
export function checkBoardErrors(board: Board): Board {
  const newBoard = cloneBoardWithCells(board);

  // 转换为 solver 格式进行检查
  const solverBoard = board.map(row => row.map(cell => cell.value));

  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      const value = board[row][col].value;
      if (value !== null && !board[row][col].isGiven) {
        // 临时移除当前值,检查是否合法
        const temp = solverBoard[row][col];
        solverBoard[row][col] = null;
        const valid = isValid(solverBoard, row, col, value);
        solverBoard[row][col] = temp;

        newBoard[row][col].isError = !valid;
      }
    }
  }

  return newBoard;
}

/**
 * 检查游戏是否完成
 */
export function isBoardComplete(board: Board, solution: number[][]): boolean {
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (
        board[row][col].value === null ||
        board[row][col].value !== solution[row][col]
      ) {
        return false;
      }
    }
  }
  return true;
}
