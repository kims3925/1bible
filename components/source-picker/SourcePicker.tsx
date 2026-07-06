/**
 * 유튜브 성경 소스 선택기 (youtube-reading 컨테이너 설정 UI)
 * v7.0 5.1절: 큐레이션 라이브러리 + 직접 추가(URL 붙여넣기 → 검사 → 등록)
 */

'use client';

import { useState } from 'react';
import { CURATED_SOURCES } from '@/lib/youtube/curatedSources';
import { extractYouTubeId } from '@/lib/youtube/titleParser';
import { isYouTubeUrl } from '@/lib/schemas/app';
import type { BlockSettingsProps } from '@/lib/blocks/types';

const RATE_OPTIONS = [1.0, 1.25, 1.5, 1.75, 2.0];

export function SourcePicker({ block, onConfigChange }: BlockSettingsProps) {
  const selectedSourceId = (block.config.sourceId as string | null) ?? null;
  const playlistId = (block.config.playlistId as string) || '';
  const maxRate = (block.config.maxRate as number) || 2.0;

  const [url, setUrl] = useState('');
  const [message, setMessage] = useState('');

  const availableCurated = CURATED_SOURCES.filter((s) => s.youtubeId);

  const handleCuratedSelect = (id: string) => {
    const source = CURATED_SOURCES.find((s) => s.id === id);
    if (!source?.youtubeId) return;
    onConfigChange({ sourceId: source.id, playlistId: source.youtubeId, videoId: '' });
    setMessage(`"${source.title}" 소스가 연결되었어요`);
  };

  const handleAddUrl = () => {
    if (!isYouTubeUrl(url)) {
      setMessage('유튜브 URL이 아니에요. 재생목록/영상 링크를 붙여넣어 주세요');
      return;
    }
    const extracted = extractYouTubeId(url);
    if (!extracted) {
      setMessage('URL에서 재생목록/영상 ID를 찾지 못했어요');
      return;
    }
    if (extracted.kind === 'channel') {
      setMessage('채널 동기화는 서버 연동 후 지원돼요. 재생목록 URL을 사용해주세요');
      return;
    }
    onConfigChange({
      sourceId: null,
      playlistId: extracted.kind === 'playlist' ? extracted.id : '',
      videoId: extracted.kind === 'video' ? extracted.id : '',
    });
    setMessage('소스가 등록되었어요. 임베드 재생이 차단된 영상은 자체 TTS로 폴백돼요');
    setUrl('');
  };

  return (
    <div className="space-y-4">
      {/* 큐레이션 라이브러리 */}
      <div>
        <h4 className="mb-2 text-xs font-semibold text-slate-600">큐레이션 소스 (운영팀 검증)</h4>
        {availableCurated.length === 0 ? (
          <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-400">
            큐레이션 소스 준비 중 — 아래에서 직접 추가해주세요
          </p>
        ) : (
          <div className="space-y-1.5">
            {availableCurated.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => handleCuratedSelect(s.id)}
                className={`flex w-full items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-sm transition-all ${
                  selectedSourceId === s.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <span>▶️</span>
                <span className="flex-1">
                  <span className="block font-medium">{s.title}</span>
                  <span className="block text-xs opacity-50">{s.bibleVersion}</span>
                </span>
                {selectedSourceId === s.id && <span className="text-blue-500">✓</span>}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 직접 추가 */}
      <div>
        <h4 className="mb-2 text-xs font-semibold text-slate-600">유튜브에서 직접 찾기</h4>
        <div className="flex gap-2">
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="유튜브 재생목록 URL 붙여넣기"
            className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAddUrl}
            className="rounded-xl bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
          >
            등록
          </button>
        </div>
        {playlistId && (
          <p className="mt-1.5 text-xs text-slate-400">현재 재생목록: {playlistId}</p>
        )}
      </div>

      {/* 배속 상한 */}
      <div>
        <h4 className="mb-2 text-xs font-semibold text-slate-600">배속 상한 (임베드 한계 2.0x)</h4>
        <div className="flex gap-1.5">
          {RATE_OPTIONS.map((rate) => (
            <button
              key={rate}
              type="button"
              onClick={() => onConfigChange({ maxRate: rate })}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium ${
                maxRate === rate ? 'border-blue-500 bg-blue-50 text-blue-700' : 'text-slate-500'
              }`}
            >
              {rate}x
            </button>
          ))}
        </div>
      </div>

      {message && <p className="rounded-lg bg-blue-50 px-3 py-2 text-xs text-blue-700">{message}</p>}

      <p className="text-[10px] leading-relaxed text-slate-400">
        공식 임베드만 사용하며 음원 다운로드·재호스팅은 하지 않아요. 조회수·광고 수익은 원 채널에
        귀속됩니다. 영상에 광고가 표시될 수 있어요.
      </p>
    </div>
  );
}
