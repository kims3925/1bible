/**
 * 출시 다이얼로그 — 앱 이름·아이콘·slug 확인 → 발행 (기획서 4.1절, 10.2절)
 */

'use client';

import { useState } from 'react';
import { useAppBuilderStore } from '@/stores/useAppBuilderStore';
import { SlugSchema } from '@/lib/schemas/app';

const ICON_EMOJIS = ['📖', '✝️', '🕊️', '🌅', '🔥', '💖', '🌿', '⭐', '🙏', '🎵', '☀️', '🌙'];

export function PublishDialog({ onClose }: { onClose: () => void }) {
  const { app, updateAppMeta, publish } = useAppBuilderStore();
  const [error, setError] = useState('');
  const [publishedUrl, setPublishedUrl] = useState('');
  const [copied, setCopied] = useState(false);

  if (!app) return null;

  const handlePublish = () => {
    const slugCheck = SlugSchema.safeParse(app.slug);
    if (!slugCheck.success) {
      setError(slugCheck.error.issues[0]?.message ?? '앱 주소를 확인해주세요');
      return;
    }
    const result = publish();
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setPublishedUrl(result.url);
    setError('');
  };

  const fullUrl = publishedUrl
    ? `${typeof window !== 'undefined' ? window.location.origin : ''}${publishedUrl}`
    : '';

  const handleCopy = async () => {
    await navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({ title: `${app.name} — 게을러도 성경읽기`, url: fullUrl }).catch(() => {});
    } else {
      handleCopy();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        {publishedUrl ? (
          /* 출시 완료 */
          <div className="text-center">
            <div className="mb-3 text-5xl">🎉</div>
            <h3 className="mb-1 text-xl font-bold text-slate-800">앱 출시 완료!</h3>
            <p className="mb-4 text-sm text-slate-500">v{app.currentVersion} · 나만의 성경앱이 세상에 나왔어요</p>
            <p className="mb-5 break-all rounded-lg bg-slate-50 px-4 py-2.5 text-sm font-medium text-blue-600">{fullUrl}</p>
            <div className="space-y-2">
              <button onClick={() => window.open(publishedUrl, '_blank')} className="w-full rounded-xl bg-blue-500 py-3 text-sm font-bold text-white hover:bg-blue-400">
                내 앱 보기
              </button>
              <button onClick={handleCopy} className="w-full rounded-xl border py-3 text-sm font-medium text-slate-700 hover:bg-slate-50">
                {copied ? '✅ 복사됨!' : '링크 복사'}
              </button>
              <button onClick={handleShare} className="w-full rounded-xl border py-3 text-sm font-medium text-slate-700 hover:bg-slate-50">
                SNS 공유
              </button>
              <button onClick={onClose} className="w-full py-2 text-sm text-slate-400 hover:text-slate-600">닫기</button>
            </div>
          </div>
        ) : (
          /* 출시 전 확인 */
          <div>
            <h3 className="mb-4 text-lg font-bold text-slate-800">🚀 앱 출시하기</h3>
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">앱 이름</label>
                <input
                  type="text"
                  value={app.name}
                  onChange={(e) => updateAppMeta({ name: e.target.value.slice(0, 30) })}
                  placeholder="예: 상국이의 새벽묵상"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-blue-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">앱 아이콘</label>
                <div className="flex flex-wrap gap-1.5">
                  {ICON_EMOJIS.map((emoji) => (
                    <button
                      key={emoji}
                      onClick={() => updateAppMeta({ iconType: 'emoji', iconValue: emoji })}
                      className={`flex h-10 w-10 items-center justify-center rounded-xl border text-lg ${
                        app.iconValue === emoji ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">앱 주소</label>
                <div className="flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
                  <span className="text-slate-400">lazybible.com/@</span>
                  <input
                    type="text"
                    value={app.slug}
                    onChange={(e) => updateAppMeta({ slug: e.target.value.toLowerCase() })}
                    className="min-w-0 flex-1 focus:outline-none"
                  />
                </div>
              </div>
              {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">{error}</p>}
              <p className="text-[10px] leading-relaxed text-slate-400">
                출시하면 현재 초안이 불변 스냅샷으로 발행되고, 공개 앱은 항상 최신 스냅샷만 보여줘요.
                이후 편집은 다시 출시하기 전까지 공개 앱에 반영되지 않아요.
              </p>
              <div className="flex gap-2">
                <button onClick={onClose} className="flex-1 rounded-xl border py-3 text-sm font-medium text-slate-600 hover:bg-slate-50">취소</button>
                <button onClick={handlePublish} className="flex-[2] rounded-xl bg-blue-500 py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/25 hover:bg-blue-400">
                  🚀 출시하기
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
