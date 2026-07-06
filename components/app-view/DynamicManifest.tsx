/**
 * PWA 동적 manifest 주입 — "내 앱 이름/아이콘으로 홈 화면 설치" (기획서 10.3절)
 * MVP: 클라이언트에서 이모지 아이콘을 512px PNG로 렌더 후 blob manifest 주입.
 * 서버 연동 시 app/u/[slug]/manifest.ts Route Handler로 대체된다.
 */

'use client';

import { useEffect } from 'react';
import type { AppSnapshot } from '@/types/app';

function emojiToPngDataUrl(emoji: string, size = 512, bg = '#FFFFFF'): string | null {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);
    ctx.font = `${Math.floor(size * 0.62)}px serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(emoji, size / 2, size / 2 + size * 0.04);
    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

export function DynamicManifest({ meta }: { meta: AppSnapshot['meta'] }) {
  useEffect(() => {
    const iconUrl =
      meta.iconType === 'emoji'
        ? emojiToPngDataUrl(meta.iconValue, 512, meta.theme.cardColor)
        : meta.iconValue;

    const manifest = {
      name: meta.name,
      short_name: meta.name.slice(0, 12),
      start_url: `/u/${meta.slug}?source=pwa`,
      display: 'standalone',
      theme_color: meta.theme.accentColor,
      background_color: meta.theme.bgColor,
      icons: iconUrl
        ? [{ src: iconUrl, sizes: '512x512', type: 'image/png', purpose: 'any' }]
        : [],
    };

    const blob = new Blob([JSON.stringify(manifest)], { type: 'application/manifest+json' });
    const url = URL.createObjectURL(blob);

    // 기존 manifest 링크 교체 (이 앱의 이름/아이콘으로 설치되도록)
    const existing = document.querySelectorAll('link[rel="manifest"]');
    const previous: { el: HTMLLinkElement; href: string }[] = [];
    existing.forEach((el) => {
      const link = el as HTMLLinkElement;
      previous.push({ el: link, href: link.href });
      link.remove();
    });

    const link = document.createElement('link');
    link.rel = 'manifest';
    link.href = url;
    document.head.appendChild(link);

    return () => {
      link.remove();
      URL.revokeObjectURL(url);
      previous.forEach(({ el }) => document.head.appendChild(el));
    };
  }, [meta]);

  return null;
}
