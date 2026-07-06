/**
 * 헤더 에디터 — 3종 레이아웃 + 대표말씀 + 소셜버튼 ON/OFF + 링크버튼(최대 6)
 * v7.0 4.2절 링크인바이오 헤더
 */

'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { useAppBuilderStore } from '@/stores/useAppBuilderStore';
import { LinkButtonSchema } from '@/lib/schemas/app';
import type { HeaderLayout, LinkButton } from '@/types/app';

const LAYOUTS: { key: HeaderLayout; label: string; description: string }[] = [
  { key: 'classic', label: '클래식', description: '아바타 중앙 + 세로 스택 (기본)' },
  { key: 'cover', label: '커버', description: '커버 이미지 + 아바타 겹침' },
  { key: 'compact', label: '컴팩트', description: '소형 아바타 + 가로 칩' },
];

export function HeaderEditor() {
  const { header, updateHeader } = useAppBuilderStore();
  const [newLabel, setNewLabel] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [linkError, setLinkError] = useState('');

  if (!header) return null;

  const readImageFile = (file: File, onLoad: (dataUrl: string) => void) => {
    const reader = new FileReader();
    reader.onload = () => onLoad(reader.result as string);
    reader.readAsDataURL(file);
  };

  const addLinkButton = () => {
    if (header.linkButtons.length >= 6) return;
    const candidate: LinkButton = {
      id: `hlb-${Date.now()}`,
      label: newLabel.trim(),
      url: newUrl.trim(),
      icon: '🔗',
    };
    const parsed = LinkButtonSchema.safeParse(candidate);
    if (!parsed.success) {
      setLinkError('이름과 올바른 URL(https://...)을 입력해주세요');
      return;
    }
    updateHeader({ linkButtons: [...header.linkButtons, parsed.data] });
    setNewLabel('');
    setNewUrl('');
    setLinkError('');
  };

  return (
    <div className="space-y-5">
      {/* 레이아웃 3종 */}
      <div className="rounded-2xl border bg-white p-5">
        <h3 className="mb-3 text-sm font-semibold text-slate-700">헤더 레이아웃</h3>
        <div className="grid grid-cols-3 gap-2">
          {LAYOUTS.map((l) => (
            <button
              key={l.key}
              onClick={() => updateHeader({ layout: l.key })}
              className={cn(
                'rounded-xl border-2 p-3 text-left transition-all',
                header.layout === l.key ? 'border-blue-500 bg-blue-50' : 'border-slate-100 hover:border-slate-200'
              )}
            >
              <div className="text-xs font-bold text-slate-700">{l.label}</div>
              <div className="mt-0.5 text-[10px] leading-tight text-slate-400">{l.description}</div>
            </button>
          ))}
        </div>
      </div>

      {/* 기본 정보 */}
      <div className="rounded-2xl border bg-white p-5">
        <h3 className="mb-3 text-sm font-semibold text-slate-700">기본 정보</h3>
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs text-slate-500">표시 이름</label>
            <input
              type="text"
              value={header.displayName}
              onChange={(e) => updateHeader({ displayName: e.target.value.slice(0, 30) })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-blue-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-500">상태 메시지 (80자)</label>
            <input
              type="text"
              value={header.statusMessage ?? ''}
              onChange={(e) => updateHeader({ statusMessage: e.target.value.slice(0, 80) })}
              placeholder="예: 매일 새벽 5시, 말씀과 함께"
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-blue-400 focus:outline-none"
            />
          </div>
          <div className="flex gap-3">
            <label className="flex-1 cursor-pointer rounded-xl border border-dashed border-slate-300 px-3 py-2.5 text-center text-xs text-slate-500 hover:bg-slate-50">
              아바타 업로드
              <input type="file" accept="image/*" className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) readImageFile(f, (url) => updateHeader({ avatarUrl: url }));
                }}
              />
            </label>
            {header.layout === 'cover' && (
              <label className="flex-1 cursor-pointer rounded-xl border border-dashed border-slate-300 px-3 py-2.5 text-center text-xs text-slate-500 hover:bg-slate-50">
                커버 업로드
                <input type="file" accept="image/*" className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) readImageFile(f, (url) => updateHeader({ coverUrl: url }));
                  }}
                />
              </label>
            )}
          </div>
        </div>
      </div>

      {/* 대표 말씀 */}
      <div className="rounded-2xl border bg-white p-5">
        <h3 className="mb-3 text-sm font-semibold text-slate-700">대표 말씀</h3>
        <textarea
          value={header.verseText ?? ''}
          onChange={(e) => updateHeader({ verseText: e.target.value.slice(0, 200) })}
          rows={2}
          placeholder="주의 말씀은 내 발에 등이요..."
          className="mb-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-blue-400 focus:outline-none"
        />
        <input
          type="text"
          value={header.verseRef ?? ''}
          onChange={(e) => updateHeader({ verseRef: e.target.value.slice(0, 30) })}
          placeholder="출처 (예: 시 119:105)"
          className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-blue-400 focus:outline-none"
        />
      </div>

      {/* 소셜 버튼 ON/OFF */}
      <div className="rounded-2xl border bg-white p-5">
        <h3 className="mb-3 text-sm font-semibold text-slate-700">소셜 버튼</h3>
        <div className="space-y-2">
          {(
            [
              { key: 'like', label: '❤️ 좋아요' },
              { key: 'cheer', label: '📣 응원댓글' },
              { key: 'follow', label: '➕ 팔로우' },
              { key: 'showCount', label: '🔢 카운트 공개' },
            ] as const
          ).map((item) => (
            <div key={item.key} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-2.5">
              <span className="text-sm text-slate-600">{item.label}</span>
              <button
                onClick={() =>
                  updateHeader({
                    socialConfig: { ...header.socialConfig, [item.key]: !header.socialConfig[item.key] },
                  })
                }
                className={cn('relative h-6 w-11 rounded-full transition-all', header.socialConfig[item.key] ? 'bg-blue-500' : 'bg-slate-300')}
                aria-label={item.label}
              >
                <div className={cn('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all', header.socialConfig[item.key] ? 'left-[22px]' : 'left-0.5')} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 링크 버튼 (최대 6) */}
      <div className="rounded-2xl border bg-white p-5">
        <h3 className="mb-3 text-sm font-semibold text-slate-700">
          링크 버튼 <span className="text-xs font-normal text-slate-400">({header.linkButtons.length}/6)</span>
        </h3>
        {header.linkButtons.length > 0 && (
          <ul className="mb-3 space-y-1.5">
            {header.linkButtons.map((btn) => (
              <li key={btn.id} className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs">
                <span className="flex-1 truncate">
                  <strong>{btn.label}</strong> · {btn.url}
                </span>
                <button
                  onClick={() => updateHeader({ linkButtons: header.linkButtons.filter((x) => x.id !== btn.id) })}
                  className="text-red-400 hover:text-red-600"
                >
                  삭제
                </button>
              </li>
            ))}
          </ul>
        )}
        {header.linkButtons.length < 6 && (
          <div className="space-y-2">
            <input
              type="text" value={newLabel} onChange={(e) => setNewLabel(e.target.value)}
              placeholder="버튼 이름 (예: 우리 교회)"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
            />
            <input
              type="url" value={newUrl} onChange={(e) => setNewUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
            />
            {linkError && <p className="text-xs text-red-500">{linkError}</p>}
            <button
              onClick={addLinkButton}
              className="w-full rounded-xl bg-slate-800 py-2 text-sm font-medium text-white hover:bg-slate-700"
            >
              + 링크 버튼 추가
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
