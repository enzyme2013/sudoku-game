// 数独单元格组件

import { Cell as CellType } from '@/lib/types';

interface CellProps {
  cell: CellType;
  row: number;
  col: number;
  isSelected: boolean;
  isHighlighted: boolean;
  isSameNumber: boolean; // 是否与选中单元格数字相同
  isShaking: boolean; // 是否显示错误动画
  highlightedNumber: number | null; // 高亮的数字（用于候选数高亮）
  onClick: () => void;
}

export default function Cell({
  cell,
  row,
  col,
  isSelected,
  isHighlighted,
  isSameNumber,
  isShaking,
  highlightedNumber,
  onClick,
}: CellProps) {
  const { value, isGiven, notes, isError } = cell;

  // 3x3 宫格边框加粗
  const borderClasses = [
    row % 3 === 0 && row !== 0 ? 'border-t-2' : '',
    col % 3 === 0 && col !== 0 ? 'border-l-2' : '',
    row === 8 ? 'border-b-2' : 'border-b',
    col === 8 ? 'border-r-2' : 'border-r',
  ].join(' ');

  const bgClass = isError
    ? 'bg-red-100'
    : isSelected
      ? 'bg-blue-200'
      : isHighlighted
        ? 'bg-blue-50'
        : 'bg-white hover:bg-gray-50';

  return (
    <button
      onClick={onClick}
      className={`
        w-12 h-12 flex items-center justify-center
        border-gray-400 ${borderClasses} ${bgClass}
        transition-colors cursor-pointer
        ${isGiven ? 'font-bold text-gray-900' : 'text-blue-600'}
        ${isSameNumber ? 'ring-2 ring-inset ring-green-500 rounded-md' : ''}
        ${isShaking ? 'animate-shake bg-red-200' : ''}
      `}
      aria-label={`Cell ${row + 1}, ${col + 1}`}
    >
      {value !== null ? (
        <span className="text-2xl">{value}</span>
      ) : notes.size > 0 ? (
        <div className="grid grid-cols-3 gap-0.5 text-[10px] leading-none">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => {
            const hasNote = notes.has(num);
            const isHighlightedNote = hasNote && highlightedNumber === num;
            return (
              <div
                key={num}
                className={`w-2 h-2 flex items-center justify-center ${
                  isHighlightedNote
                    ? 'text-green-600 font-bold'
                    : hasNote
                      ? 'text-gray-500'
                      : ''
                }`}
              >
                {hasNote ? num : ''}
              </div>
            );
          })}
        </div>
      ) : null}
    </button>
  );
}
