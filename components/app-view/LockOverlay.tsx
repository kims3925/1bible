/**
 * 읽기 선행 잠금 오버레이 — "오늘 5분만 읽으면 열려요!"
 */

'use client';

export function LockOverlay({ accentColor }: { accentColor: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed py-8 text-center"
      style={{ borderColor: `${accentColor}30` }}
    >
      <span className="text-2xl">🔒</span>
      <p className="text-sm font-medium">오늘 5분만 읽으면 열려요!</p>
      <a
        href="/plan"
        className="mt-1 rounded-full px-4 py-2 text-xs font-bold text-white active:scale-95"
        style={{ backgroundColor: accentColor }}
      >
        바로 읽으러 가기 →
      </a>
    </div>
  );
}
