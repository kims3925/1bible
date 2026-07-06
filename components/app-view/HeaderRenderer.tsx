/**
 * 링크인바이오 헤더 렌더러 — layout 스위치 (classic / cover / compact)
 * v7.0 4.2절: 허브링크 FrontPage 패턴 재구현
 */

'use client';

import type { AppHeader, AppTheme } from '@/types/app';

interface HeaderRendererProps {
  header: AppHeader;
  theme: AppTheme;
}

function Avatar({ header, theme, size }: HeaderRendererProps & { size: 'sm' | 'lg' }) {
  const px = size === 'lg' ? 'h-24 w-24 text-3xl' : 'h-14 w-14 text-xl';
  const shape = theme.avatarShape === 'circle' ? 'rounded-full' : 'rounded-2xl';
  return (
    <div
      className={`${px} ${shape} flex items-center justify-center overflow-hidden border-4 font-bold text-white shadow-lg`}
      style={{ borderColor: theme.accentColor }}
    >
      {header.avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={header.avatarUrl} alt={header.displayName} className="h-full w-full object-cover" />
      ) : (
        <div
          className="flex h-full w-full items-center justify-center"
          style={{ background: `linear-gradient(135deg, ${theme.accentColor}, ${theme.bgColor})` }}
        >
          {header.displayName.charAt(0)}
        </div>
      )}
    </div>
  );
}

function SocialButtons({ header, theme }: HeaderRendererProps) {
  const { socialConfig } = header;
  const buttons = [
    socialConfig.like && { icon: '❤️', label: '좋아요' },
    socialConfig.cheer && { icon: '📣', label: '응원' },
    socialConfig.follow && { icon: '➕', label: '팔로우' },
  ].filter(Boolean) as { icon: string; label: string }[];

  if (buttons.length === 0) return null;
  return (
    <div className="flex justify-center gap-2">
      {buttons.map((b) => (
        <button
          key={b.label}
          className="flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium transition-all active:scale-95"
          style={{ borderColor: `${theme.accentColor}40` }}
        >
          <span>{b.icon}</span>
          <span>{b.label}</span>
        </button>
      ))}
    </div>
  );
}

function Verse({ header, theme }: HeaderRendererProps) {
  if (!header.verseText) return null;
  return (
    <blockquote className="mx-auto max-w-xs text-center text-xs italic leading-relaxed opacity-70">
      &ldquo;{header.verseText}&rdquo;
      {header.verseRef && (
        <span className="ml-1 not-italic" style={{ color: theme.accentColor }}>
          ({header.verseRef})
        </span>
      )}
    </blockquote>
  );
}

function LinkButtons({ header, theme, horizontal }: HeaderRendererProps & { horizontal?: boolean }) {
  if (header.linkButtons.length === 0) return null;
  const radius =
    theme.buttonStyle === 'pill' ? 'rounded-full' : theme.buttonStyle === 'square' ? 'rounded-md' : 'rounded-xl';

  return (
    <div className={horizontal ? 'flex flex-wrap justify-center gap-2' : 'space-y-2'}>
      {header.linkButtons.slice(0, 6).map((btn) => (
        <a
          key={btn.id}
          href={btn.url}
          target="_blank"
          rel="noopener noreferrer"
          className={`${radius} flex items-center justify-center gap-2 border px-4 text-sm font-medium transition-all hover:shadow-md active:scale-[0.98] ${
            horizontal ? 'py-1.5 text-xs' : 'w-full py-3'
          }`}
          style={{ borderColor: `${theme.accentColor}30`, backgroundColor: theme.cardColor }}
        >
          {btn.icon && <span>{btn.icon}</span>}
          <span>{btn.label}</span>
        </a>
      ))}
    </div>
  );
}

export function HeaderRenderer({ header, theme }: HeaderRendererProps) {
  if (header.layout === 'cover') {
    return (
      <header className="space-y-4">
        <div className="relative">
          <div
            className="h-32 rounded-2xl bg-cover bg-center"
            style={{
              backgroundImage: header.coverUrl ? `url(${header.coverUrl})` : undefined,
              background: header.coverUrl
                ? undefined
                : `linear-gradient(135deg, ${theme.accentColor}, ${theme.bgColor})`,
            }}
          />
          <div className="absolute -bottom-6 left-4">
            <Avatar header={header} theme={theme} size="lg" />
          </div>
        </div>
        <div className="flex items-start justify-between pl-32 pt-1">
          <div />
          <SocialButtons header={header} theme={theme} />
        </div>
        <div>
          <h1 className="text-xl font-bold">{header.displayName}</h1>
          {header.statusMessage && <p className="mt-0.5 text-sm opacity-70">{header.statusMessage}</p>}
        </div>
        <Verse header={header} theme={theme} />
        <LinkButtons header={header} theme={theme} />
      </header>
    );
  }

  if (header.layout === 'compact') {
    return (
      <header className="space-y-3">
        <div className="flex items-center gap-3">
          <Avatar header={header} theme={theme} size="sm" />
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-lg font-bold">{header.displayName}</h1>
            {header.statusMessage && (
              <p className="truncate text-xs opacity-70">{header.statusMessage}</p>
            )}
          </div>
          <SocialButtons header={header} theme={theme} />
        </div>
        <Verse header={header} theme={theme} />
        <LinkButtons header={header} theme={theme} horizontal />
      </header>
    );
  }

  // classic (기본): 원형 아바타 중앙 + 세로 스택
  return (
    <header className="space-y-4 text-center">
      <div className="flex justify-center">
        <Avatar header={header} theme={theme} size="lg" />
      </div>
      <div>
        <h1 className="text-xl font-bold">{header.displayName}</h1>
        {header.statusMessage && <p className="mt-1 text-sm opacity-70">{header.statusMessage}</p>}
      </div>
      <Verse header={header} theme={theme} />
      <SocialButtons header={header} theme={theme} />
      <LinkButtons header={header} theme={theme} />
    </header>
  );
}
