/**
 * AppView — 헤더 + 컨테이너 목록 렌더 (공개 앱 · 빌더 미리보기 공용)
 */

'use client';

import { AppShell } from './AppShell';
import { HeaderRenderer } from './HeaderRenderer';
import { BlockRenderer } from './BlockRenderer';
import type { BlockRenderContext } from '@/lib/blocks/types';
import type { AppContentBlock, AppHeader, AppSnapshot } from '@/types/app';

interface AppViewProps {
  meta: AppSnapshot['meta'];
  header: AppHeader;
  blocks: AppContentBlock[];
  ctx: Omit<BlockRenderContext, 'theme' | 'slug'>;
  /** 방문자 하단 CTA 노출 여부 */
  showVisitorCta?: boolean;
}

export function AppView({ meta, header, blocks, ctx, showVisitorCta }: AppViewProps) {
  const fullCtx: BlockRenderContext = { ...ctx, theme: meta.theme, slug: meta.slug };
  const visible = blocks
    .filter((b) => b.isActive && (ctx.isOwner || b.visibility === 'public'))
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <AppShell meta={meta}>
      <div className="mb-6">
        <HeaderRenderer header={header} theme={meta.theme} />
      </div>

      <div className="space-y-3">
        {visible.map((block) => (
          <BlockRenderer key={block.id} block={block} ctx={fullCtx} />
        ))}
      </div>

      {showVisitorCta && !ctx.isOwner && (
        <div className="fixed inset-x-0 bottom-0 z-40 p-4">
          <a
            href="/auth"
            className="mx-auto flex max-w-lg items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold text-white shadow-xl active:scale-[0.98]"
            style={{ backgroundColor: meta.theme.accentColor }}
          >
            ✨ 나도 내 성경앱 만들기
          </a>
        </div>
      )}
    </AppShell>
  );
}
