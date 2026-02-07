// 游戏核心状态管理 hook

import { useReducer } from 'react';
import { GameState, GameAction, Difficulty, CellValue } from '@/lib/types';
import { HINTS_PER_DIFFICULTY } from '@/lib/constants';
import {
  cloneBoardWithCells,
  checkBoardErrors,
  isBoardComplete,
} from '@/lib/utils';

const initialState: GameState = {
  board: [],
  solution: [],
  difficulty: Difficulty.MEDIUM,
  history: [],
  historyIndex: -1,
  selectedCell: null,
  noteMode: false,
  hintsRemaining: HINTS_PER_DIFFICULTY[Difficulty.MEDIUM],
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
        noteMode: false,
        hintsRemaining: HINTS_PER_DIFFICULTY[action.difficulty],
        isComplete: false,
      };
    }

    case 'SET_CELL': {
      const { row, col, value } = action;
      if (state.board[row][col].isGiven) return state;

      const newBoard = cloneBoardWithCells(state.board);
      newBoard[row][col].value = value;
      newBoard[row][col].notes.clear(); // 填入数字后清除笔记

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

      const newBoard = cloneBoardWithCells(state.board);
      newBoard[row][col].value = state.solution[row][col] as CellValue;
      newBoard[row][col].notes.clear();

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
      };
    }

    case 'TOGGLE_NOTE_MODE': {
      return {
        ...state,
        noteMode: !state.noteMode,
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
