// 数独棋盘组件

'use client';

import { useEffect } from 'react';
import { Board as BoardType, CellValue } from '@/lib/types';
import Cell from './Cell';

interface BoardProps {
  board: BoardType;
  selectedCell: { row: number; col: number } | null;
  highlightedNumber: number | null; // 高亮的数字（点击右侧按钮时）
  shakingCell: { row: number; col: number } | null; // 显示错误动画的单元格
  onCellClick: (row: number, col: number) => void;
  onNumberInput: (num: CellValue) => void;
}

export default function Board({
  board,
  selectedCell,
  highlightedNumber,
  shakingCell,
  onCellClick,
  onNumberInput,
}: BoardProps) {
  // 键盘事件监听
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedCell) return;

      // 数字键 1-9
      if (e.key >= '1' && e.key <= '9') {
        onNumberInput(parseInt(e.key) as CellValue);
      }
      // Backspace / Delete 删除
      else if (e.key === 'Backspace' || e.key === 'Delete') {
        onNumberInput(null);
      }
      // 方向键移动
      else if (
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)
      ) {
        e.preventDefault();
        let { row, col } = selectedCell;

        if (e.key === 'ArrowUp' && row > 0) row--;
        else if (e.key === 'ArrowDown' && row < 8) row++;
        else if (e.key === 'ArrowLeft' && col > 0) col--;
        else if (e.key === 'ArrowRight' && col < 8) col++;

        onCellClick(row, col);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedCell, onNumberInput, onCellClick]);

  if (board.length === 0) return null;

  // 计算高亮单元格
  const highlightedCells = new Set<string>();
  const sameNumberCells = new Set<string>();

  // 确定要高亮的数字（选中单元格的数字 或 右侧按钮点击的数字）
  let numberToHighlight: number | null = null;

  if (selectedCell) {
    const selectedValue = board[selectedCell.row][selectedCell.col].value;
    numberToHighlight = selectedValue;

    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 9; j++) {
        // 同行、同列高亮
        if (i === selectedCell.row || j === selectedCell.col) {
          highlightedCells.add(`${i},${j}`);
        }
      }
    }
  } else if (highlightedNumber !== null) {
    // 没有选中单元格但点击了右侧数字按钮
    numberToHighlight = highlightedNumber;
  }

  // 标记所有相同数字的单元格（绿色边框）
  if (numberToHighlight !== null) {
    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 9; j++) {
        if (board[i][j].value === numberToHighlight) {
          sameNumberCells.add(`${i},${j}`);
        }
      }
    }
  }

  return (
    <div className="inline-block border-2 border-gray-800 bg-white">
      {board.map((row, rowIndex) => (
        <div key={rowIndex} className="flex">
          {row.map((cell, colIndex) => (
            <Cell
              key={`${rowIndex}-${colIndex}`}
              cell={cell}
              row={rowIndex}
              col={colIndex}
              isSelected={
                selectedCell?.row === rowIndex && selectedCell?.col === colIndex
              }
              isHighlighted={highlightedCells.has(`${rowIndex},${colIndex}`)}
              isSameNumber={sameNumberCells.has(`${rowIndex},${colIndex}`)}
              isShaking={
                shakingCell?.row === rowIndex && shakingCell?.col === colIndex
              }
              highlightedNumber={numberToHighlight}
              onClick={() => onCellClick(rowIndex, colIndex)}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
