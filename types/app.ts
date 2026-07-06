/**
 * v7.0 "나만의 성경앱 출시" 핵심 타입
 * 종합기획서 v7.0 8.1절 — 서버(Supabase) 연동 시 그대로 사용하는 단일 타입 소스
 */

export type HeaderLayout = 'classic' | 'cover' | 'compact';
export type BlockVisibility = 'public' | 'private';
export type AppStatus = 'draft' | 'published';

export interface AppTheme {
  bgColor: string;
  cardColor: string;
  textColor: string;
  accentColor: string;
  buttonStyle: 'rounded' | 'square' | 'pill';
  fontFamily: string;
  avatarShape: 'circle' | 'rounded';
}

export interface LinkButton {
  id: string;
  label: string;
  url: string;
  icon?: string;
}

export interface SocialConfig {
  like: boolean;
  cheer: boolean;
  follow: boolean;
  showCount: boolean;
}

export interface AppHeader {
  layout: HeaderLayout;
  displayName: string;
  statusMessage?: string;
  avatarUrl?: string;
  coverUrl?: string;
  verseText?: string;
  verseRef?: string;
  socialConfig: SocialConfig;
  linkButtons: LinkButton[];
  theme?: Partial<AppTheme>;
}

export interface AppContentBlock {
  id: string;
  type: string; // BLOCK_REGISTRY 타입 키
  title: string;
  config: Record<string, unknown>;
  sortOrder: number;
  isExpanded: boolean;
  visibility: BlockVisibility;
  isActive: boolean;
  requiresReading: boolean;
  blockTheme?: Partial<AppTheme>;
}

export interface UserApp {
  id: string;
  slug: string;
  name: string;
  iconType: 'emoji' | 'image';
  iconValue: string;
  theme: AppTheme;
  status: AppStatus;
  currentVersion: number;
}

/** 발행 스냅샷 = 공개 앱이 렌더하는 유일한 데이터 (public + active 컨테이너만 포함) */
export interface AppSnapshot {
  meta: Pick<UserApp, 'slug' | 'name' | 'iconType' | 'iconValue' | 'theme'>;
  header: AppHeader;
  blocks: AppContentBlock[];
  version: number;
  publishedAt: string;
}

// ============================================
// 유튜브 성경 소스 (v7.0 5장)
// ============================================

export interface BibleSource {
  id: string;
  kind: 'channel' | 'playlist';
  youtubeId: string;
  title: string;
  thumbnailUrl?: string;
  language?: string;
  bibleVersion?: string;
  isCurated: boolean;
  embeddable: boolean;
  status: 'active' | 'broken';
}

export interface SourceVideo {
  videoId: string;
  title: string;
  durationSec: number;
  book?: string;
  chapter?: number;
  embeddable: boolean;
}

/** 제목 파서 결과 (lib/youtube/titleParser.ts) */
export interface ParsedVideoTitle {
  bookId: string; // catalog book id (gen, exo, ...)
  bookName: string; // 창세기
  chapterStart: number;
  chapterEnd: number; // 단일 장이면 start와 동일
}

/** 시청 진도 보고 단위 */
export interface VideoProgressReport {
  videoId: string;
  watchedSec: number;
  durationSec: number;
  rate: number;
  completed: boolean; // 시청률 90% 이상
}

export const DEFAULT_APP_THEME: AppTheme = {
  bgColor: '#F8FAFC',
  cardColor: '#FFFFFF',
  textColor: '#1E293B',
  accentColor: '#2E75B6',
  buttonStyle: 'rounded',
  fontFamily: 'Pretendard',
  avatarShape: 'circle',
};

export const DEFAULT_SOCIAL_CONFIG: SocialConfig = {
  like: true,
  cheer: true,
  follow: true,
  showCount: true,
};
