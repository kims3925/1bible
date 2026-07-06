/**
 * 레지스트리 → 타입별 컨테이너 렌더러 (기획서 9.2절)
 * 미등록 타입은 조용히 스킵(하위 호환). 읽기 선행 잠금은 본인에게만 적용.
 */

'use client';

import { BLOCK_REGISTRY } from '@/lib/blocks/registry';
import { BlockShell } from './BlockShell';
import { LockOverlay } from './LockOverlay';
import type { BlockRenderContext } from '@/lib/blocks/types';
import type { AppContentBlock } from '@/types/app';

interface BlockRendererProps {
  block: AppContentBlock;
  ctx: BlockRenderContext;
}

export function BlockRenderer({ block, ctx }: BlockRendererProps) {
  const def = BLOCK_REGISTRY[block.type];
  if (!def || !block.isActive) return null;

  const locked = block.requiresReading && ctx.isOwner && !ctx.hasReadToday;
  const accentColor = block.blockTheme?.accentColor ?? ctx.theme.accentColor;

  return (
    <BlockShell block={block} theme={ctx.theme} isOwner={ctx.isOwner}>
      {locked ? <LockOverlay accentColor={accentColor} /> : <def.Render block={block} ctx={ctx} />}
    </BlockShell>
  );
}
