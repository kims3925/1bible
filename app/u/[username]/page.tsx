/**
 * 공개 개인 앱 — lazybible.com/@{slug} (rewrite → /u/{slug})
 * v7.0 4.3절: 발행 스냅샷만 렌더. 초안 편집은 여기에 새어나가지 않는다.
 * 잠금/해금(읽기 선행)은 클라이언트 개인 상태로 덧입힘 (정적/개인 상태 분리).
 *
 * MVP: 스냅샷을 로컬 발행 저장소(useAppBuilderStore.publications)에서 조회.
 * 서버 연동 시 ISR + GET /api/apps/[slug] (최신 app_publications)로 대체.
 */

'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { AppView } from '@/components/app-view';
import { DynamicManifest } from '@/components/app-view/DynamicManifest';
import { useAuthStore, usePointStore } from '@/stores';
import { useAppBuilderStore } from '@/stores/useAppBuilderStore';

export default function PublicAppPage() {
  const params = useParams();
  const slug = ((params.username as string) || '').toLowerCase();

  const { user } = useAuthStore();
  const { app, getSnapshot } = useAppBuilderStore();
  const { isFeatureUnlocked, completeReading } = usePointStore();

  // zustand persist 하이드레이션 대기
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  if (!hydrated) return null;

  const snapshot = getSnapshot(slug);
  const isOwner = app?.slug === slug || user?.username?.toLowerCase() === slug;

  // 본인 앱인데 아직 미출시
  if (!snapshot && isOwner) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="text-center">
          <div className="mb-4 text-5xl">🚀</div>
          <h2 className="mb-2 text-xl font-bold text-slate-800">아직 출시되지 않았어요</h2>
          <p className="mb-6 text-sm text-slate-500">앱 빌더에서 나만의 성경앱을 만들고 출시해보세요</p>
          <a href="/manager" className="inline-block rounded-xl bg-blue-500 px-6 py-3 text-sm font-bold text-white hover:bg-blue-400">
            앱 빌더로 이동
          </a>
        </div>
      </div>
    );
  }

  // 존재하지 않는 앱
  if (!snapshot) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="text-center">
          <div className="mb-4 text-5xl">😕</div>
          <h2 className="mb-2 text-xl font-bold text-slate-800">앱을 찾을 수 없어요</h2>
          <p className="mb-6 text-sm text-slate-500">@{slug} 님의 성경앱이 아직 출시되지 않았어요</p>
          <a href="/landing" className="inline-block rounded-xl bg-blue-500 px-6 py-3 text-sm font-bold text-white hover:bg-blue-400">
            나도 성경앱 만들기
          </a>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* 이 앱의 이름/아이콘으로 홈 화면 설치 */}
      <DynamicManifest meta={snapshot.meta} />
      <AppView
        meta={snapshot.meta}
        header={snapshot.header}
        blocks={snapshot.blocks}
        ctx={{
          isOwner,
          hasReadToday: isFeatureUnlocked(),
          // 유튜브 시청 90% → daily_progress 기록 → 해금·포인트 (기존 구조 그대로)
          onReadingComplete: isOwner ? completeReading : undefined,
        }}
        showVisitorCta
      />
    </>
  );
}
