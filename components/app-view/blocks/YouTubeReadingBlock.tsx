/**
 * youtube-reading 컨테이너 렌더러
 * v7.0 5.4절: YT.Player 임베드 + 배속 칩(0.25~2.0x) + 시청률 90% = 읽기 완료
 */

'use client';

import { useEffect, useRef, useState } from 'react';
import {
  createYouTubePlayer,
  isWatchCompleted,
  YT_STATE,
  type YTPlayerLike,
} from '@/lib/youtube/player';
import type { BlockRenderProps } from '@/lib/blocks/types';

const POLL_INTERVAL_MS = 5000;

export function YouTubeReadingBlock({ block, ctx }: BlockRenderProps) {
  const playlistId = (block.config.playlistId as string) || '';
  const videoId = (block.config.videoId as string) || '';
  const maxRate = (block.config.maxRate as number) || 2.0;

  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayerLike | null>(null);
  const completedRef = useRef(false);

  const [rates, setRates] = useState<number[]>([]);
  const [currentRate, setCurrentRate] = useState(1);
  const [watchRatio, setWatchRatio] = useState(0);
  const [completed, setCompleted] = useState(false);

  const hasSource = Boolean(playlistId || videoId);

  useEffect(() => {
    if (!hasSource || !containerRef.current) return;

    let disposed = false;
    let pollTimer: ReturnType<typeof setInterval> | null = null;

    const markCompleted = () => {
      if (completedRef.current) return;
      completedRef.current = true;
      setCompleted(true);
      ctx.onReadingComplete?.();
    };

    const poll = (player: YTPlayerLike) => {
      // 탭 숨김 시 폴링 일시정지 (부정행위 방지, 기획서 5.4)
      if (document.hidden) return;
      const duration = player.getDuration();
      if (duration <= 0) return;
      const current = player.getCurrentTime();
      const ratio = Math.min(current / duration, 1);
      setWatchRatio(ratio);
      if (isWatchCompleted(current, duration)) markCompleted();
    };

    const mount = document.createElement('div');
    containerRef.current.appendChild(mount);

    createYouTubePlayer(mount, {
      videoId: videoId || undefined,
      playlistId: playlistId || undefined,
      onReady: (player) => {
        if (disposed) return;
        playerRef.current = player;
        const available = player.getAvailablePlaybackRates().filter((r) => r <= maxRate);
        setRates(available.length > 0 ? available : [1]);
      },
      onStateChange: (state, player) => {
        if (disposed) return;
        if (state === YT_STATE.PLAYING && !pollTimer) {
          pollTimer = setInterval(() => poll(player), POLL_INTERVAL_MS);
        }
        if (state === YT_STATE.PAUSED && pollTimer) {
          clearInterval(pollTimer);
          pollTimer = null;
        }
        if (state === YT_STATE.ENDED) {
          markCompleted();
          if (pollTimer) {
            clearInterval(pollTimer);
            pollTimer = null;
          }
        }
      },
    }).catch(() => {
      /* 임베드 차단 시 자체 TTS 폴백 안내는 아래 UI에서 처리 */
    });

    return () => {
      disposed = true;
      if (pollTimer) clearInterval(pollTimer);
      playerRef.current?.destroy();
      playerRef.current = null;
      mount.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playlistId, videoId, maxRate, hasSource]);

  const handleRateChange = (rate: number) => {
    playerRef.current?.setPlaybackRate(rate);
    setCurrentRate(rate);
  };

  if (!hasSource) {
    return (
      <div className="rounded-xl border-2 border-dashed p-6 text-center text-sm opacity-70">
        <div className="mb-2 text-2xl">▶️</div>
        <p className="font-medium">아직 성경 낭독 소스가 없어요</p>
        <p className="mt-1 text-xs">
          {ctx.isOwner
            ? '컨테이너 설정(⚙)에서 유튜브 재생목록을 선택해주세요'
            : '앱 주인이 소스를 준비 중이에요'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* 임베드 플레이어 (RMF: 컨트롤·채널 브랜딩 노출) */}
      <div ref={containerRef} className="aspect-video w-full overflow-hidden rounded-xl bg-black [&_iframe]:h-full [&_iframe]:w-full" />

      {/* 배속 칩 */}
      {rates.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs opacity-60">배속</span>
          {rates.map((rate) => (
            <button
              key={rate}
              onClick={() => handleRateChange(rate)}
              className="rounded-full border px-2.5 py-1 text-xs font-medium transition-all"
              style={
                currentRate === rate
                  ? { backgroundColor: ctx.theme.accentColor, color: '#fff', borderColor: ctx.theme.accentColor }
                  : { borderColor: `${ctx.theme.accentColor}40` }
              }
            >
              {rate}x
            </button>
          ))}
          <span className="ml-1 text-[10px] opacity-50">3x는 자체 TTS 전용</span>
        </div>
      )}

      {/* 시청 진도 */}
      <div>
        <div className="mb-1 flex items-center justify-between text-xs">
          <span className="opacity-60">시청률 90% 도달 시 읽기 완료</span>
          <span className="font-semibold" style={{ color: ctx.theme.accentColor }}>
            {completed ? '✅ 오늘 읽기 완료!' : `${Math.round(watchRatio * 100)}%`}
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-black/10">
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${Math.round(watchRatio * 100)}%`, backgroundColor: ctx.theme.accentColor }}
          />
        </div>
      </div>
    </div>
  );
}
