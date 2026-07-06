/**
 * 컨테이너 공통 셸 — 제목바 · 펼치기/접기 · 공유 · 나만보기 배지
 * blockTheme은 여기서 CSS 변수를 재정의(오버라이드)한다 (기획서 10.4절)
 */

'use client';

import { useState, type ReactNode } from 'react';
import { BLOCK_DEFINITIONS } from '@/lib/blocks/definitions';
import type { AppContentBlock, AppTheme } from '@/types/app';

interface BlockShellProps {
  block: AppContentBlock;
  theme: AppTheme;
  isOwner: boolean;
  children: ReactNode;
}

export function BlockShell({ block, theme, isOwner, children }: BlockShellProps) {
  const [expanded, setExpanded] = useState(block.isExpanded);
  const def = BLOCK_DEFINITIONS[block.type];
  const cardColor = block.blockTheme?.cardColor ?? theme.cardColor;
  const textColor = block.blockTheme?.textColor ?? theme.textColor;
  const accentColor = block.blockTheme?.accentColor ?? theme.accentColor;

  const handleShare = async () => {
    const shareData = {
      title: block.title,
      text: `${block.title} — 게을러도 성경읽기`,
      url: typeof window !== 'undefined' ? window.location.href : '',
    };
    try {
      if (navigator.share) await navigator.share(shareData);
      else await navigator.clipboard.writeText(shareData.url);
    } catch {
      /* 사용자 취소 */
    }
  };

  return (
    <section
      className="rounded-2xl border p-4 shadow-sm"
      style={{
        backgroundColor: cardColor,
        color: textColor,
        borderColor: `${accentColor}20`,
      }}
    >
      <header className="flex items-center gap-2">
        <span className="text-base">{def?.icon ?? '▫️'}</span>
        <h3 className="flex-1 text-sm font-bold">{block.title}</h3>
        {isOwner && block.visibility === 'private' && (
          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-600">
            나만보기
          </span>
        )}
        <button
          onClick={handleShare}
          aria-label="공유하기"
          className="rounded-lg p-1.5 opacity-40 transition-opacity hover:opacity-100"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
          </svg>
        </button>
        <button
          onClick={() => setExpanded((v) => !v)}
          aria-label={expanded ? '접기' : '펼치기'}
          className="rounded-lg p-1.5 opacity-40 transition-opacity hover:opacity-100"
        >
          <svg
            className={`h-4 w-4 transition-transform ${expanded ? 'rotate-180' : ''}`}
            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </header>

      {expanded && <div className="mt-3">{children}</div>}
    </section>
  );
}
