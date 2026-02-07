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

/**
 * 计算单个单元格的候选数
 */
export function getCandidates(
  board: Board,
  row: number,
  col: number
): Set<number> {
  const candidates = new Set<number>();

  // 如果单元格已有值，不计算候选数
  if (board[row][col].value !== null) {
    return candidates;
  }

  // 转换为 solver 格式
  const solverBoard = board.map(r => r.map(cell => cell.value));

  // 尝试每个数字 1-9
  for (let num = 1; num <= BOARD_SIZE; num++) {
    if (isValid(solverBoard, row, col, num)) {
      candidates.add(num);
    }
  }

  return candidates;
}

/**
 * 为所有空单元格自动填入候选数
 */
export function autoFillNotes(board: Board): Board {
  const newBoard = cloneBoardWithCells(board);

  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (newBoard[row][col].value === null && !newBoard[row][col].isGiven) {
        newBoard[row][col].notes = getCandidates(board, row, col);
      }
    }
  }

  return newBoard;
}

/**
 * 更新笔记：当填入数字后，删除同行、同列、同宫格子中的该候选数
 */
export function updateNotesAfterFill(
  board: Board,
  row: number,
  col: number,
  value: number
): Board {
  const newBoard = cloneBoardWithCells(board);

  // 计算宫格的起始位置
  const boxStartRow = Math.floor(row / 3) * 3;
  const boxStartCol = Math.floor(col / 3) * 3;

  for (let i = 0; i < BOARD_SIZE; i++) {
    // 删除同行格子的候选数
    if (i !== col && newBoard[row][i].value === null) {
      newBoard[row][i].notes.delete(value);
    }

    // 删除同列格子的候选数
    if (i !== row && newBoard[i][col].value === null) {
      newBoard[i][col].notes.delete(value);
    }
  }

  // 删除同宫格子的候选数
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      const r = boxStartRow + i;
      const c = boxStartCol + j;
      if ((r !== row || c !== col) && newBoard[r][c].value === null) {
        newBoard[r][c].notes.delete(value);
      }
    }
  }

  return newBoard;
}
