/**
 * AppShell — 스냅샷 테마를 CSS 변수로 주입 + 스크롤 시 compact 상단바 (기획서 4.3절)
 */

'use client';

import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import type { AppSnapshot } from '@/types/app';

interface AppShellProps {
  meta: AppSnapshot['meta'];
  children: ReactNode;
}

export function AppShell({ meta, children }: AppShellProps) {
  const [scrolled, setScrolled] = useState(false);
  const { theme } = meta;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 160);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const cssVars = {
    '--app-bg': theme.bgColor,
    '--app-card': theme.cardColor,
    '--app-text': theme.textColor,
    '--app-accent': theme.accentColor,
  } as CSSProperties;

  return (
    <div
      className="min-h-screen"
      style={{
        ...cssVars,
        backgroundColor: theme.bgColor,
        color: theme.textColor,
        fontFamily: theme.fontFamily,
      }}
    >
      {/* 스크롤 시 compact 상단바 — "앱 상단바" 느낌 */}
      <div
        className={`fixed inset-x-0 top-0 z-40 border-b backdrop-blur transition-transform ${
          scrolled ? 'translate-y-0' : '-translate-y-full'
        }`}
        style={{ backgroundColor: `${theme.cardColor}E6`, borderColor: `${theme.accentColor}20` }}
      >
        <div className="mx-auto flex max-w-lg items-center gap-2 px-4 py-2.5">
          <span className="text-lg">{meta.iconType === 'emoji' ? meta.iconValue : '📖'}</span>
          <span className="text-sm font-bold" style={{ color: theme.textColor }}>
            {meta.name}
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-lg px-4 pb-24 pt-6">{children}</div>
    </div>
  );
}
