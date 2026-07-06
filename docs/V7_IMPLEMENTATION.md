# v7.0 "나만의 성경앱 출시" 구현 현황

> 기준 문서: `게을러도성경읽기_종합기획서_v7.0.docx` / `CLAUDE.md` v7.0
> 작성일: 2026-07-05

## 아키텍처 방침

현재 코드베이스는 **클라이언트 전용 MVP**(zustand persist + IndexedDB, 백엔드 없음)이다.
v7.0 융합은 "서버 모델과 1:1인 타입·스키마·스토어 구조"로 구현하여,
Supabase 연동 시 스토어 액션만 API 호출로 교체하면 되도록 했다.

- 타입: `types/app.ts` (기획서 8.1절과 동일)
- 검증: `lib/schemas/app.ts` (Zod, 기획서 8.3절)
- DDL: `supabase/migrations/0001_v7_app_builder.sql` (기획서 7.1~7.3절, 연동 시 그대로 적용)

## 스프린트별 상태

| 스프린트 | 상태 | 구현 내용 |
|---|---|---|
| S1 데이터 계층 | ◐ 부분 | 타입/Zod/DDL 완료. DB·API는 서버 연동 대기 — 스토어가 localStorage로 대행 (`stores/useAppBuilderStore.ts`) |
| S2 빌더 캔버스 | ✅ | `BLOCK_REGISTRY` 17종 (`lib/blocks/registry.tsx` + `definitions.ts`), dnd-kit 드래그&드롭 + ↑/↓ 병행 (`components/app-builder/BuilderCanvas.tsx`), 레지스트리 기반 라이브러리 (`BlockLibrary.tsx`), maxInstances 반영 |
| S3 헤더 & 테마 | ✅ | 링크인바이오 헤더 3레이아웃 classic/cover/compact (`components/app-view/HeaderRenderer.tsx`), 헤더 에디터(링크버튼 6개·소셜 ON/OFF·대표말씀), 테마 패널 + 미리보기(내/방문자 시점) |
| S4 출시 & PWA | ◐ 부분 | 발행 스냅샷 파이프라인(검증→public+active만 포함→버전 증가), `/@slug` rewrite (`next.config.ts`), 클라이언트 동적 manifest(이모지→512px PNG 캔버스 렌더, `DynamicManifest.tsx`). ISR/revalidateTag는 서버 연동 시 |
| S5 갤러리 & 리믹스 | ❌ 미착수 | `/gallery` + 템플릿/리믹스는 서버 스냅샷 저장소 필요 — 서버 연동 후 |
| S6 유튜브 소스 | ◐ 부분 | titleParser(+테스트 15개), IFrame 플레이어 래퍼(`lib/youtube/player.ts`), youtube-reading 컨테이너(배속 칩·시청률 90% 판정→`completeReading()` 해금·포인트), SourcePicker(큐레이션+URL 직접 추가). Data API 동기화 크론·서버 검증은 서버 연동 후 |

## 주요 진입점

- 빌더: `/manager` → 첫 번째 탭 "앱 빌더" (`components/app-builder/AppBuilder.tsx`)
- 공개 앱: `/u/[slug]` 또는 `/@slug` — 발행 스냅샷만 렌더, 읽기 선행 잠금은 본인에게만 오버레이
- 신규 컨테이너 추가법: `lib/blocks/definitions.ts`에 정의 1개 + `registry.tsx`에 렌더러 연결 → 빌더/공개앱/기본값/잠금 자동 반영

## MVP 한계 (서버 연동 시 해소)

1. 발행 스냅샷이 브라우저 localStorage에 저장 — 타인 브라우저에서 공개 앱 조회 불가
2. 인증이 목업(비밀번호 미검증) — Supabase Auth 교체 필요
3. 큐레이션 소스의 youtubeId 미기입 (`lib/youtube/curatedSources.ts` TODO) — 운영팀이 실제 재생목록 ID 입력 필요
4. 시청 진도 서버 검증(경과시간 ≥ duration×0.9÷rate) 미적용 — 클라이언트 판정만 존재
5. 방명록이 브라우저 로컬 저장 — social_interactions 테이블 연동 필요

## 다음 단계 권장 순서

1. Supabase 프로젝트 생성 → `0001_v7_app_builder.sql` 적용 → Auth 교체
2. `/api/apps/me` CRUD (기획서 8.2절) + useAppBuilderStore를 React Query mutation으로 전환
3. 발행 API + ISR(`revalidateTag('app:{slug}')`) + 서버 동적 manifest Route Handler
4. YouTube Data API 동기화 크론(`/api/cron/sources-sync`) + 큐레이션 3종 등록
5. `/gallery` + 템플릿 3종 + remix API
