/**
 * verse-card 컨테이너 — 직접 고른 말씀 카드
 */

'use client';

import type { BlockRenderProps, BlockSettingsProps } from '@/lib/blocks/types';

export function VerseCardBlock({ block, ctx }: BlockRenderProps) {
  const verseText = (block.config.verseText as string) || '';
  const verseRef = (block.config.verseRef as string) || '';

  if (!verseText) {
    return (
      <p className="py-4 text-center text-sm opacity-50">
        {ctx.isOwner ? '설정(⚙)에서 말씀을 입력해주세요' : '말씀 준비 중'}
      </p>
    );
  }

  return (
    <blockquote
      className="rounded-xl p-5 text-center"
      style={{ backgroundColor: `${ctx.theme.accentColor}10` }}
    >
      <p className="mb-2 text-base font-medium leading-relaxed">&ldquo;{verseText}&rdquo;</p>
      {verseRef && (
        <cite className="text-sm not-italic opacity-60" style={{ color: ctx.theme.accentColor }}>
          — {verseRef}
        </cite>
      )}
    </blockquote>
  );
}

export function VerseCardSettings({ block, onConfigChange }: BlockSettingsProps) {
  return (
    <div className="space-y-3">
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-600">말씀 본문</label>
        <textarea
          value={(block.config.verseText as string) || ''}
          onChange={(e) => onConfigChange({ verseText: e.target.value.slice(0, 200) })}
          rows={3}
          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
          placeholder="주의 말씀은 내 발에 등이요..."
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-600">출처 (예: 시 119:105)</label>
        <input
          type="text"
          value={(block.config.verseRef as string) || ''}
          onChange={(e) => onConfigChange({ verseRef: e.target.value.slice(0, 30) })}
          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
        />
      </div>
    </div>
  );
}
