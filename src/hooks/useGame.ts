// 游戏核心状态管理 hook

import { useReducer } from 'react';
import { GameState, GameAction, Difficulty, CellValue } from '@/lib/types';
import { HINTS_PER_DIFFICULTY } from '@/lib/constants';
import {
  cloneBoardWithCells,
  checkBoardErrors,
  isBoardComplete,
  autoFillNotes,
  updateNotesAfterFill,
} from '@/lib/utils';

const initialState: GameState = {
  board: [],
  solution: [],
  difficulty: Difficulty.MEDIUM,
  history: [],
  historyIndex: -1,
  selectedCell: null,
  highlightedNumber: null,
  shakingCell: null,
  noteMode: false,
  hintsRemaining: HINTS_PER_DIFFICULTY[Difficulty.MEDIUM],
  errorCount: 0,
  isComplete: false,
};

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'NEW_GAME': {
      return {
        ...state,
        board: action.puzzle,
        solution: action.solution,
        difficulty: action.difficulty,
        history: [action.puzzle],
        historyIndex: 0,
        selectedCell: null,
        highlightedNumber: null,
        shakingCell: null,
        noteMode: false,
        hintsRemaining: HINTS_PER_DIFFICULTY[action.difficulty],
        errorCount: 0,
        isComplete: false,
      };
    }

    case 'SET_CELL': {
      const { row, col, value } = action;
      if (state.board[row][col].isGiven) return state;

      // 检测错误：填入数字且与正确答案不匹配
      const isError = value !== null && value !== state.solution[row][col];
      let newErrorCount = state.errorCount || 0;

      if (isError) {
        // 错误情况：增加计数，触发动画，不保存数字
        newErrorCount++;
        return {
          ...state,
          shakingCell: { row, col },
          errorCount: newErrorCount,
        };
      }

      // 正确情况：保存数字
      let newBoard = cloneBoardWithCells(state.board);
      newBoard[row][col].value = value;
      newBoard[row][col].notes.clear(); // 填入数字后清除笔记

      // 如果填入数字（非删除），自动更新相关格子的候选数
      if (value !== null) {
        newBoard = updateNotesAfterFill(newBoard, row, col, value);
      }

      const boardWithErrors = checkBoardErrors(newBoard);
      const isComplete = isBoardComplete(boardWithErrors, state.solution);

      // 添加到历史记录
      const newHistory = state.history.slice(0, state.historyIndex + 1);
      newHistory.push(boardWithErrors);

      return {
        ...state,
        board: boardWithErrors,
        history: newHistory,
        historyIndex: newHistory.length - 1,
        shakingCell: null,
        isComplete,
      };
    }

    case 'TOGGLE_NOTE': {
      const { row, col, note } = action;
      if (state.board[row][col].isGiven || state.board[row][col].value !== null)
        return state;

      const newBoard = cloneBoardWithCells(state.board);
      const notes = newBoard[row][col].notes;

      if (notes.has(note)) {
        notes.delete(note);
      } else {
        notes.add(note);
      }

      // 笔记修改不计入历史记录 (可选策略)
      return {
        ...state,
        board: newBoard,
      };
    }

    case 'UNDO': {
      if (state.historyIndex > 0) {
        const newIndex = state.historyIndex - 1;
        return {
          ...state,
          board: cloneBoardWithCells(state.history[newIndex]),
          historyIndex: newIndex,
          isComplete: false,
        };
      }
      return state;
    }

    case 'REDO': {
      if (state.historyIndex < state.history.length - 1) {
        const newIndex = state.historyIndex + 1;
        const newBoard = state.history[newIndex];
        return {
          ...state,
          board: cloneBoardWithCells(newBoard),
          historyIndex: newIndex,
          isComplete: isBoardComplete(newBoard, state.solution),
        };
      }
      return state;
    }

    case 'USE_HINT': {
      if (state.hintsRemaining <= 0) return state;

      const { row, col } = action;
      if (state.board[row][col].isGiven || state.board[row][col].value !== null)
        return state;

      let newBoard = cloneBoardWithCells(state.board);
      const hintValue = state.solution[row][col] as CellValue;
      newBoard[row][col].value = hintValue;
      newBoard[row][col].notes.clear();

      // 自动更新相关格子的候选数
      newBoard = updateNotesAfterFill(newBoard, row, col, hintValue as number);

      const boardWithErrors = checkBoardErrors(newBoard);
      const isComplete = isBoardComplete(boardWithErrors, state.solution);

      const newHistory = state.history.slice(0, state.historyIndex + 1);
      newHistory.push(boardWithErrors);

      return {
        ...state,
        board: boardWithErrors,
        history: newHistory,
        historyIndex: newHistory.length - 1,
        hintsRemaining: state.hintsRemaining - 1,
        isComplete,
      };
    }

    case 'SELECT_CELL': {
      return {
        ...state,
        selectedCell: { row: action.row, col: action.col },
        highlightedNumber: null, // 选中单元格时清除数字高亮
      };
    }

    case 'DESELECT_CELL': {
      return {
        ...state,
        selectedCell: null,
        highlightedNumber: null,
      };
    }

    case 'HIGHLIGHT_NUMBER': {
      return {
        ...state,
        highlightedNumber: action.number,
      };
    }

    case 'CLEAR_SHAKING_CELL': {
      return {
        ...state,
        shakingCell: null,
      };
    }

    case 'TOGGLE_NOTE_MODE': {
      return {
        ...state,
        noteMode: !state.noteMode,
      };
    }

    case 'AUTO_FILL_NOTES': {
      return {
        ...state,
        board: autoFillNotes(state.board),
      };
    }

    case 'CHECK_ERRORS': {
      return {
        ...state,
        board: checkBoardErrors(state.board),
      };
    }

    case 'CHECK_COMPLETION': {
      return {
        ...state,
        isComplete: isBoardComplete(state.board, state.solution),
      };
    }

    default:
      return state;
  }
}

export function useGame() {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  return { state, dispatch };
}
