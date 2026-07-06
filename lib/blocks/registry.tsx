/**
 * 컨테이너 레지스트리 — 단일 진실 공급원 (기획서 9.2절)
 * 신규 컨테이너는 definitions.ts에 데이터 1개 + 여기서 렌더러 1개만 연결하면
 * 빌더 라이브러리 · 공개 앱 렌더러 · 기본값 · 잠금 정책에 자동 반영된다.
 */

import { BLOCK_DEFINITIONS } from './definitions';
import type { BlockDefinition } from './types';

import { YouTubeReadingBlock } from '@/components/app-view/blocks/YouTubeReadingBlock';
import { VerseCardBlock, VerseCardSettings } from '@/components/app-view/blocks/VerseCardBlock';
import { GuestbookBlock } from '@/components/app-view/blocks/GuestbookBlock';
import { SurveyBlock, SurveySettings } from '@/components/app-view/blocks/SurveyBlock';
import {
  ReadingStatsBlock,
  PointsBlock,
  BadgesBlock,
} from '@/components/app-view/blocks/StatsBlocks';
import {
  BibleReadingBlock,
  MeditationBlock,
  AssessmentBlock,
  GamesBlock,
  ShopBlock,
  TogetherBlock,
  InternalLinksBlock,
  ExternalLinksBlock,
  MusicBlock,
  NamecardBlock,
} from '@/components/app-view/blocks/LinkOutBlocks';
import {
  ExternalLinksSettings,
  NamecardSettings,
} from '@/components/app-view/blocks/SettingsForms';
import { SourcePicker } from '@/components/source-picker/SourcePicker';

const RENDERERS: Record<string, Pick<BlockDefinition, 'Render' | 'Settings'>> = {
  'youtube-reading': { Render: YouTubeReadingBlock, Settings: SourcePicker },
  'bible-reading': { Render: BibleReadingBlock },
  'reading-stats': { Render: ReadingStatsBlock },
  meditation: { Render: MeditationBlock },
  assessment: { Render: AssessmentBlock },
  games: { Render: GamesBlock },
  points: { Render: PointsBlock },
  shop: { Render: ShopBlock },
  together: { Render: TogetherBlock },
  guestbook: { Render: GuestbookBlock },
  'internal-links': { Render: InternalLinksBlock },
  'external-links': { Render: ExternalLinksBlock, Settings: ExternalLinksSettings },
  survey: { Render: SurveyBlock, Settings: SurveySettings },
  'verse-card': { Render: VerseCardBlock, Settings: VerseCardSettings },
  music: { Render: MusicBlock },
  badges: { Render: BadgesBlock },
  namecard: { Render: NamecardBlock, Settings: NamecardSettings },
};

export const BLOCK_REGISTRY: Record<string, BlockDefinition> = Object.fromEntries(
  Object.entries(BLOCK_DEFINITIONS)
    .filter(([type]) => RENDERERS[type])
    .map(([type, def]) => [type, { ...def, ...RENDERERS[type] }])
);

/** 빌더 라이브러리용 카테고리 그룹 */
export function getBlocksByCategory(): Record<string, BlockDefinition[]> {
  const grouped: Record<string, BlockDefinition[]> = {};
  for (const def of Object.values(BLOCK_REGISTRY)) {
    (grouped[def.category] ??= []).push(def);
  }
  return grouped;
}
