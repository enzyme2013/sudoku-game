// 游戏控制面板组件

'use client';

import { CellValue } from '@/lib/types';

interface ControlsProps {
  noteMode: boolean;
  hintsRemaining: number;
  canUndo: boolean;
  canRedo: boolean;
  numberCounts: Record<number, number>; // 每个数字在棋盘上的出现次数
  onNumberClick: (num: CellValue) => void;
  onToggleNoteMode: () => void;
  onAutoFillNotes: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onHint: () => void;
  onNewGame: () => void;
}

export default function Controls({
  noteMode,
  hintsRemaining,
  canUndo,
  canRedo,
  numberCounts,
  onNumberClick,
  onToggleNoteMode,
  onAutoFillNotes,
  onUndo,
  onRedo,
  onHint,
  onNewGame,
}: ControlsProps) {
  const numbers: CellValue[] = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  return (
    <div className="flex flex-col gap-4">
      {/* 数字键盘 */}
      <div className="grid grid-cols-3 gap-2">
        {numbers.map(num => {
          const isFilled = numberCounts[num] >= 9;
          return (
            <button
              key={num}
              onClick={() => onNumberClick(num)}
              disabled={isFilled}
              className={`w-16 h-16 text-2xl font-semibold rounded-lg transition-colors ${
                isFilled
                  ? 'bg-gray-200 text-gray-400 border-2 border-gray-300 cursor-not-allowed'
                  : 'bg-white border-2 border-gray-300 hover:bg-blue-50 hover:border-blue-400'
              }`}
            >
              {num}
            </button>
          );
        })}
      </div>

      {/* 删除按钮 */}
      <button
        onClick={() => onNumberClick(null)}
        className="w-full h-12 text-lg font-semibold bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
      >
        删除
      </button>

      {/* 功能按钮 */}
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={onToggleNoteMode}
          className={`h-12 rounded-lg font-medium transition-colors ${
            noteMode
              ? 'bg-green-500 text-white hover:bg-green-600'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          {noteMode ? '✓ 笔记模式' : '笔记模式'}
        </button>

        <button
          onClick={onHint}
          disabled={hintsRemaining <= 0}
          className="h-12 bg-yellow-500 text-white rounded-lg font-medium hover:bg-yellow-600 disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed transition-colors"
        >
          提示 ({hintsRemaining})
        </button>
      </div>

      {/* 自动填入笔记 */}
      <button
        onClick={onAutoFillNotes}
        className="w-full h-12 bg-indigo-500 text-white rounded-lg font-medium hover:bg-indigo-600 transition-colors"
      >
        ✏️ 自动填入笔记
      </button>

      {/* 撤销/重做 */}
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={onUndo}
          disabled={!canUndo}
          className="h-12 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed transition-colors"
        >
          ↶ 撤销
        </button>

        <button
          onClick={onRedo}
          disabled={!canRedo}
          className="h-12 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed transition-colors"
        >
          ↷ 重做
        </button>
      </div>

      {/* 新游戏 */}
      <button
        onClick={onNewGame}
        className="w-full h-12 bg-purple-500 text-white rounded-lg font-medium hover:bg-purple-600 transition-colors"
      >
        新游戏
      </button>
    </div>
  );
}
