// 数独核心类型定义

export type CellValue = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | null;

export interface Cell {
  value: CellValue;
  isGiven: boolean; // 是否为题目给定
  notes: Set<number>; // 笔记模式下的候选数字
  isError: boolean; // 是否存在错误
}

export type Board = Cell[][];

export enum Difficulty {
  EASY = 'easy',
  MEDIUM = 'medium',
  HARD = 'hard',
}

export interface GameState {
  board: Board;
  solution: number[][]; // 完整解答
  difficulty: Difficulty;
  history: Board[]; // 操作历史
  historyIndex: number; // 当前历史指针
  selectedCell: { row: number; col: number } | null;
  highlightedNumber: number | null; // 高亮的数字（点击右侧按钮时）
  shakingCell: { row: number; col: number } | null; // 显示错误动画的单元格
  noteMode: boolean; // 笔记模式开关
  hintsRemaining: number; // 剩余提示次数
  errorCount: number; // 错误计数
  isComplete: boolean; // 游戏是否完成
}

export type GameAction =
  | { type: 'SET_CELL'; row: number; col: number; value: CellValue }
  | { type: 'TOGGLE_NOTE'; row: number; col: number; note: number }
  | { type: 'UNDO' }
  | { type: 'REDO' }
  | {
      type: 'NEW_GAME';
      puzzle: Board;
      solution: number[][];
      difficulty: Difficulty;
    }
  | { type: 'USE_HINT'; row: number; col: number }
  | { type: 'SELECT_CELL'; row: number; col: number }
  | { type: 'DESELECT_CELL' }
  | { type: 'HIGHLIGHT_NUMBER'; number: number | null }
  | { type: 'CLEAR_SHAKING_CELL' }
  | { type: 'AUTO_FILL_NOTES' }
  | { type: 'TOGGLE_NOTE_MODE' }
  | { type: 'CHECK_ERRORS' }
  | { type: 'CHECK_COMPLETION' };
