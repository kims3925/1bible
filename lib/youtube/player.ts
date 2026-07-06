/**
 * YouTube IFrame Player API 래퍼 (클라이언트 전용)
 * v7.0 5.4절: 임베드 재생 + 배속(0.25~2.0x) + 진도 폴링
 * 공식 임베드만 사용 — 다운로드·재호스팅 금지 (RMF 준수)
 */

export interface YTPlayerLike {
  loadVideoById: (videoId: string) => void;
  cueVideoById: (videoId: string) => void;
  cuePlaylist: (opts: { list: string; listType: 'playlist' }) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  nextVideo: () => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlaybackRate: () => number;
  setPlaybackRate: (rate: number) => void;
  getAvailablePlaybackRates: () => number[];
  getVideoData: () => { video_id: string; title: string };
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    el: HTMLElement | string,
    opts: {
      videoId?: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (e: { target: YTPlayerLike }) => void;
        onStateChange?: (e: { target: YTPlayerLike; data: number }) => void;
      };
    }
  ) => YTPlayerLike;
  PlayerState: { ENDED: number; PLAYING: number; PAUSED: number };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiPromise: Promise<YTNamespace> | null = null;

/** IFrame API 스크립트 1회 로드 */
export function loadYouTubeAPI(): Promise<YTNamespace> {
  if (apiPromise) return apiPromise;

  apiPromise = new Promise((resolve, reject) => {
    if (typeof window === 'undefined') {
      reject(new Error('YouTube API는 브라우저에서만 사용할 수 있어요'));
      return;
    }
    if (window.YT?.Player) {
      resolve(window.YT);
      return;
    }
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      if (window.YT) resolve(window.YT);
    };
    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.onerror = () => reject(new Error('YouTube IFrame API 로드 실패'));
      document.head.appendChild(tag);
    }
  });
  return apiPromise;
}

export interface CreatePlayerOptions {
  videoId?: string;
  playlistId?: string;
  onReady?: (player: YTPlayerLike) => void;
  onStateChange?: (state: number, player: YTPlayerLike) => void;
}

/** 플레이어 생성 (enablejsapi + origin 지정) */
export async function createYouTubePlayer(
  el: HTMLElement,
  { videoId, playlistId, onReady, onStateChange }: CreatePlayerOptions
): Promise<YTPlayerLike> {
  const YT = await loadYouTubeAPI();
  return new Promise((resolve) => {
    const player = new YT.Player(el, {
      videoId,
      playerVars: {
        enablejsapi: 1,
        origin: window.location.origin,
        rel: 0,
        ...(playlistId ? { listType: 'playlist', list: playlistId } : {}),
      },
      events: {
        onReady: (e) => {
          onReady?.(e.target);
          resolve(e.target);
        },
        onStateChange: (e) => onStateChange?.(e.data, e.target),
      },
    });
    void player;
  });
}

export const YT_STATE = { ENDED: 0, PLAYING: 1, PAUSED: 2 } as const;

/** 시청률 90% 이상 = 해당 장 읽기 완료 (v7.0 진도 판정 기준) */
export const COMPLETION_THRESHOLD = 0.9;

export function isWatchCompleted(watchedSec: number, durationSec: number): boolean {
  if (durationSec <= 0) return false;
  return watchedSec / durationSec >= COMPLETION_THRESHOLD;
}
