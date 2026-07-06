/**
 * 큐레이션 성경 낭독 소스 (운영팀 검증 목록)
 * v7.0 5.1절 — 서버 연동 전 MVP: 상수 목록으로 제공
 *
 * youtubeId는 운영팀이 실제 재생목록/채널 ID로 채워 넣는다.
 * 비어 있는 항목은 SourcePicker에서 "직접 추가" 안내로 노출된다.
 */

import type { BibleSource } from '@/types/app';

export const CURATED_SOURCES: BibleSource[] = [
  {
    id: 'curated-prs-drama',
    kind: 'playlist',
    youtubeId: '', // TODO(운영팀): 공동체성경읽기 드라마바이블 재생목록 ID
    title: '공동체성경읽기 (드라마바이블)',
    bibleVersion: '드라마바이블',
    language: 'ko',
    isCurated: true,
    embeddable: true,
    status: 'active',
  },
  {
    id: 'curated-prs-daily',
    kind: 'channel',
    youtubeId: '', // TODO(운영팀): 공동체성경읽기 채널 ID (1년 통독, 하루 1장)
    title: '공동체성경읽기 1년 통독',
    bibleVersion: '개역개정',
    language: 'ko',
    isCurated: true,
    embeddable: true,
    status: 'active',
  },
  {
    id: 'curated-cgn',
    kind: 'playlist',
    youtubeId: '', // TODO(운영팀): CGN 성경통독 재생목록 ID
    title: 'CGN 성경통독',
    bibleVersion: '개역개정',
    language: 'ko',
    isCurated: true,
    embeddable: true,
    status: 'active',
  },
];
