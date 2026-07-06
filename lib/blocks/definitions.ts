/**
 * 컨테이너 카탈로그 정의 (데이터 전용 — 컴포넌트 없음)
 * v7.0 3.2절 컨테이너 카탈로그의 단일 진실 공급원.
 * 렌더러/설정 UI 연결은 lib/blocks/registry.tsx 참조.
 */

import type { BlockVisibility } from '@/types/app';

export interface BlockDefinitionData {
  type: string;
  label: string;
  icon: string;
  category: string;
  defaultTitle: string;
  defaultConfig: Record<string, unknown>;
  defaultVisibility: BlockVisibility;
  defaultExpanded: boolean;
  requiresReading: boolean; // 읽기 선행 잠금 대상
  maxInstances: number;
}

export const BLOCK_DEFINITIONS: Record<string, BlockDefinitionData> = {
  'youtube-reading': {
    type: 'youtube-reading', label: '유튜브 성경 낭독', icon: '▶️', category: '읽기',
    defaultTitle: '오늘의 성경 듣기',
    defaultConfig: {
      sourceId: null,        // bible_sources FK (null → 앱 기본 소스)
      playlistId: '',        // MVP: 재생목록 ID 직접 저장
      maxRate: 2.0,          // 임베드 배속 상한
      autoQueue: true,       // 오늘 분량 연속 재생
      showChannelLink: true, // RMF: 채널 브랜딩 항상 노출
    },
    defaultVisibility: 'public', defaultExpanded: true,
    requiresReading: false, maxInstances: 3,
  },
  'bible-reading': {
    type: 'bible-reading', label: '자체 TTS 성경읽기', icon: '📖', category: '읽기',
    defaultTitle: '오늘의 성경읽기',
    defaultConfig: {},
    defaultVisibility: 'public', defaultExpanded: false,
    requiresReading: false, maxInstances: 1,
  },
  'reading-stats': {
    type: 'reading-stats', label: '진도/스트릭', icon: '📊', category: '읽기',
    defaultTitle: '나의 진도',
    defaultConfig: {},
    defaultVisibility: 'public', defaultExpanded: true,
    requiresReading: false, maxInstances: 1,
  },
  meditation: {
    type: 'meditation', label: '묵상 노트', icon: '📝', category: '묵상',
    defaultTitle: '오늘의 묵상',
    defaultConfig: {},
    defaultVisibility: 'private', defaultExpanded: true,
    requiresReading: true, maxInstances: 1,
  },
  assessment: {
    type: 'assessment', label: '검사/체크리스트', icon: '🧭', category: '검사',
    defaultTitle: '검사/체크리스트',
    defaultConfig: {},
    defaultVisibility: 'public', defaultExpanded: true,
    requiresReading: true, maxInstances: 1,
  },
  games: {
    type: 'games', label: '성경 게임존', icon: '🎮', category: '게임',
    defaultTitle: '성경 게임존',
    defaultConfig: {},
    defaultVisibility: 'public', defaultExpanded: false,
    requiresReading: true, maxInstances: 1,
  },
  points: {
    type: 'points', label: '포인트 현황', icon: '⭐', category: '포인트',
    defaultTitle: '포인트 & 챌린지',
    defaultConfig: {},
    defaultVisibility: 'private', defaultExpanded: true,
    requiresReading: true, maxInstances: 1,
  },
  shop: {
    type: 'shop', label: '포인트 상점', icon: '🛍️', category: '상점',
    defaultTitle: '포인트 상점',
    defaultConfig: {},
    defaultVisibility: 'private', defaultExpanded: false,
    requiresReading: true, maxInstances: 1,
  },
  together: {
    type: 'together', label: '함께읽기', icon: '🤝', category: '함께',
    defaultTitle: '함께읽기',
    defaultConfig: {},
    defaultVisibility: 'public', defaultExpanded: true,
    requiresReading: false, maxInstances: 1,
  },
  guestbook: {
    type: 'guestbook', label: '응원 방명록', icon: '💌', category: '소셜',
    defaultTitle: '응원 방명록',
    defaultConfig: { messages: [] },
    defaultVisibility: 'public', defaultExpanded: true,
    requiresReading: false, maxInstances: 1, // 보내기만 읽기 선행 잠금 (렌더러에서 처리)
  },
  'internal-links': {
    type: 'internal-links', label: '내부 콘텐츠 링크', icon: '🧩', category: '링크',
    defaultTitle: '내 콘텐츠',
    defaultConfig: {},
    defaultVisibility: 'public', defaultExpanded: true,
    requiresReading: false, maxInstances: 1,
  },
  'external-links': {
    type: 'external-links', label: '외부 링크', icon: '🔗', category: '링크',
    defaultTitle: '링크',
    defaultConfig: { links: [] },
    defaultVisibility: 'public', defaultExpanded: true,
    requiresReading: false, maxInstances: 1,
  },
  survey: {
    type: 'survey', label: '설문조사형 AI 콘텐츠', icon: '🗳️', category: '커스텀',
    defaultTitle: '나의 설문',
    defaultConfig: { questions: [] },
    defaultVisibility: 'private', defaultExpanded: true,
    requiresReading: false, maxInstances: 5,
  },
  'verse-card': {
    type: 'verse-card', label: '말씀 카드', icon: '🃏', category: '커스텀',
    defaultTitle: '오늘 나에게 주신 말씀',
    defaultConfig: { verseText: '주의 말씀은 내 발에 등이요 내 길에 빛이니이다', verseRef: '시 119:105' },
    defaultVisibility: 'public', defaultExpanded: true,
    requiresReading: false, maxInstances: 10,
  },
  music: {
    type: 'music', label: 'EL MUSIC', icon: '🎵', category: '커스텀',
    defaultTitle: 'EL MUSIC 플레이리스트',
    defaultConfig: { tracks: [] },
    defaultVisibility: 'public', defaultExpanded: false,
    requiresReading: false, maxInstances: 1,
  },
  badges: {
    type: 'badges', label: '배지 진열장', icon: '🏅', category: '프로필',
    defaultTitle: '나의 배지',
    defaultConfig: {},
    defaultVisibility: 'public', defaultExpanded: true,
    requiresReading: false, maxInstances: 1,
  },
  namecard: {
    type: 'namecard', label: '명함', icon: '💳', category: '프로필',
    defaultTitle: '명함',
    defaultConfig: { role: '', church: '', contact: '' },
    defaultVisibility: 'private', defaultExpanded: false,
    requiresReading: false, maxInstances: 1,
  },
};

/** 새 앱 초안의 기본 컨테이너 구성 (기본형 템플릿) */
export const DEFAULT_BLOCK_TYPES: string[] = [
  'youtube-reading',
  'reading-stats',
  'verse-card',
  'meditation',
  'assessment',
  'games',
  'points',
  'guestbook',
  'external-links',
];
