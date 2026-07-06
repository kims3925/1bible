/**
 * 통계형 컨테이너 렌더러: reading-stats / points / badges
 * 정적 스냅샷과 분리된 개인 상태(로컬 스토어)를 클라이언트에서 덧입힘 (기획서 6.2절)
 */

'use client';

import { useProgressStore, usePointStore, BADGES } from '@/stores';
import { getTotalChapters } from '@/lib/bible/catalog';
import type { BlockRenderProps } from '@/lib/blocks/types';

export function ReadingStatsBlock({ ctx }: BlockRenderProps) {
  const { progressByBook } = useProgressStore();
  const completedChapters = Object.values(progressByBook).reduce(
    (sum, p) => sum + p.completedChapters.length,
    0
  );
  const totalChapters = getTotalChapters();
  const percent = totalChapters > 0 ? (completedChapters / totalChapters) * 100 : 0;

  return (
    <div className="space-y-3">
      <div className="flex items-end justify-between">
        <div>
          <div className="text-2xl font-bold" style={{ color: ctx.theme.accentColor }}>
            {completedChapters}
            <span className="text-sm font-normal opacity-60"> / {totalChapters}장</span>
          </div>
          <div className="text-xs opacity-60">성경 일독 진도</div>
        </div>
        <div className="text-lg font-semibold">{percent.toFixed(1)}%</div>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-black/10">
        <div
          className="h-full rounded-full"
          style={{ width: `${percent}%`, backgroundColor: ctx.theme.accentColor }}
        />
      </div>
      <a href="/progress" className="block text-right text-xs opacity-60 hover:opacity-100">
        자세히 보기 →
      </a>
    </div>
  );
}

export function PointsBlock({ ctx }: BlockRenderProps) {
  const { totalPoints, todayReadingCompleted } = usePointStore();

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between rounded-xl p-4" style={{ backgroundColor: `${ctx.theme.accentColor}10` }}>
        <div>
          <div className="text-xs opacity-60">보유 포인트</div>
          <div className="text-2xl font-bold" style={{ color: ctx.theme.accentColor }}>
            {totalPoints.toLocaleString()}P
          </div>
        </div>
        <div className="text-right text-xs">
          {todayReadingCompleted ? (
            <span className="font-medium text-green-600">✅ 오늘 읽기 완료</span>
          ) : (
            <span className="opacity-60">🔒 오늘 분량을 읽으면
              <br />포인트가 적립돼요</span>
          )}
        </div>
      </div>
      <div className="flex gap-2 text-xs">
        <a href="/shop" className="flex-1 rounded-xl border py-2 text-center opacity-80 hover:opacity-100" style={{ borderColor: `${ctx.theme.accentColor}30` }}>
          포인트 상점
        </a>
        <a href="/together" className="flex-1 rounded-xl border py-2 text-center opacity-80 hover:opacity-100" style={{ borderColor: `${ctx.theme.accentColor}30` }}>
          포인트 걸기 챌린지
        </a>
      </div>
    </div>
  );
}

export function BadgesBlock({ ctx }: BlockRenderProps) {
  const { earnedBadges } = usePointStore();
  const earned = BADGES.filter((b) => earnedBadges.includes(b.id));

  if (earned.length === 0) {
    return (
      <p className="py-4 text-center text-sm opacity-50">
        아직 획득한 배지가 없어요. 꾸준히 읽으면 배지가 쌓여요! 🏅
      </p>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {earned.map((badge) => (
        <div
          key={badge.id}
          title={badge.description}
          className="flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium"
          style={{ borderColor: `${ctx.theme.accentColor}40`, backgroundColor: `${ctx.theme.accentColor}0D` }}
        >
          <span>{badge.icon}</span>
          <span>{badge.name}</span>
        </div>
      ))}
    </div>
  );
}
