/**
 * 앱 빌더 — 컨테이너 캔버스 + 라이브러리 + 헤더 에디터 + 테마 + 출시 (기획서 4.1절)
 */

'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { useAuthStore, usePointStore } from '@/stores';
import { useAppBuilderStore } from '@/stores/useAppBuilderStore';
import { AppView } from '@/components/app-view';
import { BuilderCanvas } from './BuilderCanvas';
import { BlockLibrary } from './BlockLibrary';
import { HeaderEditor } from './HeaderEditor';
import { ThemePanel } from './ThemePanel';
import { PublishDialog } from './PublishDialog';
import { BlockSettingsSheet } from './BlockSettingsSheet';

type BuilderTab = 'canvas' | 'header' | 'theme';

const TABS: { key: BuilderTab; label: string }[] = [
  { key: 'canvas', label: '🧩 컨테이너' },
  { key: 'header', label: '▣ 헤더' },
  { key: 'theme', label: '🎨 테마' },
];

export function AppBuilder() {
  const { user } = useAuthStore();
  const { app, header, blocks, initDraft } = useAppBuilderStore();
  const { isFeatureUnlocked } = usePointStore();

  const [tab, setTab] = useState<BuilderTab>('canvas');
  const [settingsBlockId, setSettingsBlockId] = useState<string | null>(null);
  const [showPublish, setShowPublish] = useState(false);
  const [preview, setPreview] = useState<null | 'owner' | 'visitor'>(null);

  // 최초 진입 시 초안 생성 (v6.0 프로필/테마 승계)
  useEffect(() => {
    if (user && !app) {
      initDraft({
        userId: user.id,
        username: user.username,
        displayName: user.displayName,
        avatarUrl: user.avatarUrl,
        statusMessage: user.bio || undefined,
        theme: { ...user.theme, avatarShape: user.theme.avatarShape === 'circle' ? 'circle' : 'rounded' },
      });
    }
  }, [user, app, initDraft]);

  if (!app || !header) {
    return <div className="py-16 text-center text-sm text-slate-400">앱 초안을 준비하고 있어요...</div>;
  }

  return (
    <div className="space-y-5">
      {/* 상단 바 */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-xl font-bold text-slate-800">
            {app.iconType === 'emoji' ? app.iconValue : '📖'} {app.name}
          </h2>
          <p className="text-xs text-slate-400">
            {app.status === 'published' ? `출시됨 · v${app.currentVersion}` : '초안 (미출시)'} · 자동저장
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            onClick={() => setPreview('owner')}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            미리보기
          </button>
          <button
            onClick={() => setShowPublish(true)}
            className="rounded-xl bg-blue-500 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-500/25 hover:bg-blue-400"
          >
            🚀 출시하기
          </button>
        </div>
      </div>

      {/* 탭 */}
      <div className="flex gap-1 rounded-xl bg-slate-100 p-1">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              'flex-1 rounded-lg py-2 text-sm font-medium transition-all',
              tab === t.key ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'canvas' && (
        <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
          <div>
            <BuilderCanvas onOpenSettings={setSettingsBlockId} />
          </div>
          <div className="rounded-2xl border bg-slate-50/50 p-4">
            <h3 className="mb-3 text-sm font-semibold text-slate-600">+ 컨테이너 추가</h3>
            <BlockLibrary />
          </div>
        </div>
      )}
      {tab === 'header' && <HeaderEditor />}
      {tab === 'theme' && <ThemePanel />}

      {/* 미리보기 오버레이 */}
      {preview && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80">
          <div className="sticky top-0 z-10 flex items-center justify-between bg-black/60 px-4 py-3 backdrop-blur">
            <div className="flex gap-1 rounded-lg bg-white/10 p-0.5">
              <button
                onClick={() => setPreview('owner')}
                className={cn('rounded-md px-3 py-1.5 text-xs font-medium', preview === 'owner' ? 'bg-white text-slate-800' : 'text-white/70')}
              >
                내 시점
              </button>
              <button
                onClick={() => setPreview('visitor')}
                className={cn('rounded-md px-3 py-1.5 text-xs font-medium', preview === 'visitor' ? 'bg-white text-slate-800' : 'text-white/70')}
              >
                방문자 시점
              </button>
            </div>
            <button onClick={() => setPreview(null)} className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white">
              ✕ 닫기
            </button>
          </div>
          <div className="mx-auto my-4 max-w-lg overflow-hidden rounded-2xl">
            <AppView
              meta={{ slug: app.slug, name: app.name, iconType: app.iconType, iconValue: app.iconValue, theme: app.theme }}
              header={header}
              blocks={blocks}
              ctx={{ isOwner: preview === 'owner', hasReadToday: isFeatureUnlocked() }}
            />
          </div>
        </div>
      )}

      {showPublish && <PublishDialog onClose={() => setShowPublish(false)} />}
      <BlockSettingsSheet blockId={settingsBlockId} onClose={() => setSettingsBlockId(null)} />
    </div>
  );
}
