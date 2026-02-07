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

  // 单元格点击处理
  const handleCellClick = (row: number, col: number) => {
    dispatch({ type: 'SELECT_CELL', row, col });
  };

  // 数字输入处理
  const handleNumberInput = (num: CellValue) => {
    if (!state.selectedCell) return;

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="flex flex-col items-center gap-8">
        {/* 标题 & 计时器 */}
        <div className="flex flex-col items-center gap-4">
          <h1 className="text-5xl font-bold text-gray-800">数独游戏</h1>
          <Timer
            formattedTime={timer.formattedTime}
            isRunning={timer.isRunning}
          />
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
            onCellClick={handleCellClick}
            onNumberInput={handleNumberInput}
          />

          <Controls
            noteMode={state.noteMode}
            hintsRemaining={state.hintsRemaining}
            canUndo={state.historyIndex > 0}
            canRedo={state.historyIndex < state.history.length - 1}
            onNumberClick={handleNumberInput}
            onToggleNoteMode={() => dispatch({ type: 'TOGGLE_NOTE_MODE' })}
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
              <p className="text-lg text-gray-600 mb-6">
                难度:{' '}
                {selectedDifficulty === Difficulty.EASY
                  ? '简单'
                  : selectedDifficulty === Difficulty.MEDIUM
                    ? '中等'
                    : '困难'}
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
