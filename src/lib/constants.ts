// 数独游戏常量配置

import { Difficulty } from './types';

// 不同难度的挖洞数量范围
export const DIFFICULTY_HOLES: Record<
  Difficulty,
  { min: number; max: number }
> = {
  [Difficulty.EASY]: { min: 30, max: 35 },
  [Difficulty.MEDIUM]: { min: 36, max: 45 },
  [Difficulty.HARD]: { min: 46, max: 55 },
};

// 提示次数限制
export const HINTS_PER_DIFFICULTY: Record<Difficulty, number> = {
  [Difficulty.EASY]: 5,
  [Difficulty.MEDIUM]: 3,
  [Difficulty.HARD]: 1,
};

// 棋盘尺寸
export const BOARD_SIZE = 9;
export const BOX_SIZE = 3;
