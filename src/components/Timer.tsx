// 计时器显示组件

'use client';

interface TimerProps {
  formattedTime: string;
  isRunning: boolean;
}

export default function Timer({ formattedTime, isRunning }: TimerProps) {
  return (
    <div className="flex items-center gap-3 px-6 py-3 bg-white border-2 border-gray-300 rounded-lg">
      <div
        className={`w-3 h-3 rounded-full ${
          isRunning ? 'bg-green-500 animate-pulse' : 'bg-gray-400'
        }`}
      />
      <span className="text-2xl font-mono font-semibold text-gray-800">
        {formattedTime}
      </span>
    </div>
  );
}
