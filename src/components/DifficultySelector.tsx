// 难度选择组件

'use client';

import { Difficulty } from '@/lib/types';

interface DifficultySelectorProps {
  selectedDifficulty: Difficulty;
  onSelect: (difficulty: Difficulty) => void;
}

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  [Difficulty.EASY]: '简单',
  [Difficulty.MEDIUM]: '中等',
  [Difficulty.HARD]: '困难',
};

export default function DifficultySelector({
  selectedDifficulty,
  onSelect,
}: DifficultySelectorProps) {
  const difficulties = Object.values(Difficulty);

  return (
    <div className="flex gap-3">
      {difficulties.map(difficulty => (
        <button
          key={difficulty}
          onClick={() => onSelect(difficulty)}
          className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
            selectedDifficulty === difficulty
              ? 'bg-blue-600 text-white'
              : 'bg-white text-gray-700 border-2 border-gray-300 hover:border-blue-400 hover:bg-blue-50'
          }`}
        >
          {DIFFICULTY_LABELS[difficulty]}
        </button>
      ))}
    </div>
  );
}
