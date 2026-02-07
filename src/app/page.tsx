'use client';

import { useEffect, useState } from 'react';
import { useGame } from '@/hooks/useGame';
import { useTimer } from '@/hooks/useTimer';
import { generatePuzzle } from '@/lib/generator';
import { Difficulty, CellValue } from '@/lib/types';
import Board from '@/components/Board';
import Controls from '@/components/Controls';
import Timer from '@/components/Timer';
import DifficultySelector from '@/components/DifficultySelector';

export default function Home() {
  const { state, dispatch } = useGame();
  const timer = useTimer();
  const [selectedDifficulty, setSelectedDifficulty] = useState(
    Difficulty.MEDIUM
  );
  const [showWinModal, setShowWinModal] = useState(false);

  // 初始化游戏
  const startNewGame = (difficulty: Difficulty) => {
    const { puzzle, solution } = generatePuzzle(difficulty);
    dispatch({
      type: 'NEW_GAME',
      puzzle,
      solution,
      difficulty,
    });
    setSelectedDifficulty(difficulty);
    timer.reset();
    timer.start();
    setShowWinModal(false);
  };

  // 首次加载生成游戏
  useEffect(() => {
    startNewGame(Difficulty.MEDIUM);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 游戏完成时暂停计时器并显示提示
  useEffect(() => {
    if (state.isComplete) {
      timer.pause();
      setShowWinModal(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.isComplete]);

  // 错误动画结束后清除 shakingCell
  useEffect(() => {
    if (state.shakingCell) {
      const timer = setTimeout(() => {
        dispatch({ type: 'CLEAR_SHAKING_CELL' });
      }, 600); // 动画持续时间
      return () => clearTimeout(timer);
    }
  }, [state.shakingCell, dispatch]);

  // 单元格点击处理
  const handleCellClick = (row: number, col: number) => {
    // 如果点击的是已选中的单元格，则取消选中
    if (
      state.selectedCell &&
      state.selectedCell.row === row &&
      state.selectedCell.col === col
    ) {
      dispatch({ type: 'DESELECT_CELL' });
    } else {
      dispatch({ type: 'SELECT_CELL', row, col });
    }
  };

  // 数字输入处理
  const handleNumberInput = (num: CellValue) => {
    if (!state.selectedCell) {
      // 没有选中单元格时，高亮显示该数字
      if (num !== null) {
        dispatch({ type: 'HIGHLIGHT_NUMBER', number: num });
      }
      return;
    }

    const { row, col } = state.selectedCell;

    if (state.noteMode && num !== null) {
      dispatch({ type: 'TOGGLE_NOTE', row, col, note: num });
    } else {
      dispatch({ type: 'SET_CELL', row, col, value: num });
    }
  };

  // 提示功能
  const handleHint = () => {
    if (!state.selectedCell || state.hintsRemaining <= 0) return;

    const { row, col } = state.selectedCell;
    dispatch({ type: 'USE_HINT', row, col });
  };

  // 自动填入笔记
  const handleAutoFillNotes = () => {
    dispatch({ type: 'AUTO_FILL_NOTES' });
  };

  // 统计每个数字在棋盘上出现的次数
  const getNumberCounts = (): Record<number, number> => {
    const counts: Record<number, number> = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
      6: 0,
      7: 0,
      8: 0,
      9: 0,
    };

    state.board.forEach(row => {
      row.forEach(cell => {
        if (cell.value !== null) {
          counts[cell.value]++;
        }
      });
    });

    return counts;
  };

  const numberCounts = getNumberCounts();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="flex flex-col items-center gap-8">
        {/* 标题 & 计时器 */}
        <div className="flex flex-col items-center gap-4">
          <h1 className="text-5xl font-bold text-gray-800">数独游戏</h1>
          <div className="flex gap-4">
            <Timer
              formattedTime={timer.formattedTime}
              isRunning={timer.isRunning}
            />
            {/* 错误计数 */}
            <div className="flex items-center gap-3 px-6 py-3 bg-white border-2 border-gray-300 rounded-lg">
              <span className="text-2xl">❌</span>
              <span className="text-2xl font-mono font-semibold text-gray-800">
                {state.errorCount || 0}
              </span>
            </div>
          </div>
        </div>

        {/* 难度选择 */}
        <DifficultySelector
          selectedDifficulty={selectedDifficulty}
          onSelect={startNewGame}
        />

        {/* 主游戏区域 */}
        <div className="flex gap-8 items-start">
          <Board
            board={state.board}
            selectedCell={state.selectedCell}
            highlightedNumber={state.highlightedNumber}
            shakingCell={state.shakingCell}
            onCellClick={handleCellClick}
            onNumberInput={handleNumberInput}
          />

          <Controls
            noteMode={state.noteMode}
            hintsRemaining={state.hintsRemaining}
            canUndo={state.historyIndex > 0}
            canRedo={state.historyIndex < state.history.length - 1}
            numberCounts={numberCounts}
            onNumberClick={handleNumberInput}
            onToggleNoteMode={() => dispatch({ type: 'TOGGLE_NOTE_MODE' })}
            onAutoFillNotes={handleAutoFillNotes}
            onUndo={() => dispatch({ type: 'UNDO' })}
            onRedo={() => dispatch({ type: 'REDO' })}
            onHint={handleHint}
            onNewGame={() => startNewGame(selectedDifficulty)}
          />
        </div>

        {/* 胜利提示 */}
        {showWinModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-8 max-w-md text-center shadow-2xl">
              <h2 className="text-4xl font-bold text-green-600 mb-4">
                🎉 恭喜完成!
              </h2>
              <p className="text-xl text-gray-700 mb-2">
                用时:{' '}
                <span className="font-semibold">{timer.formattedTime}</span>
              </p>
              <p className="text-lg text-gray-600 mb-2">
                难度:{' '}
                {selectedDifficulty === Difficulty.EASY
                  ? '简单'
                  : selectedDifficulty === Difficulty.MEDIUM
                    ? '中等'
                    : '困难'}
              </p>
              <p className="text-lg text-gray-600 mb-6">
                错误次数:{' '}
                <span className="font-semibold">{state.errorCount}</span>
              </p>
              <button
                onClick={() => startNewGame(selectedDifficulty)}
                className="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
              >
                再来一局
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
