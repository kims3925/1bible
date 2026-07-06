/**
 * 블록 렌더러/설정 UI 공용 Props 타입
 */

import type { ComponentType } from 'react';
import type { AppContentBlock, AppTheme } from '@/types/app';
import type { BlockDefinitionData } from './definitions';

/** 렌더 컨텍스트 — 정적 스냅샷과 분리된 개인 상태 (기획서 6.2절) */
export interface BlockRenderContext {
  isOwner: boolean;
  hasReadToday: boolean;
  theme: AppTheme;
  slug: string;
  /** 오늘 분량 읽기(시청) 완료 시 호출 — daily_progress 기록 역할 */
  onReadingComplete?: () => void;
}

export interface BlockRenderProps {
  block: AppContentBlock;
  ctx: BlockRenderContext;
}

export interface BlockSettingsProps {
  block: AppContentBlock;
  onConfigChange: (config: Record<string, unknown>) => void;
}

export interface BlockDefinition extends BlockDefinitionData {
  Render: ComponentType<BlockRenderProps>;
  Settings?: ComponentType<BlockSettingsProps>;
}
