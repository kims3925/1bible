/**
 * 테마 패널 — 전역 테마 프리셋 + 커스텀 색상 (기획서 10.4절)
 */

'use client';

import { cn } from '@/lib/utils';
import { useAppBuilderStore } from '@/stores/useAppBuilderStore';

const PRESET_THEMES = [
  { id: 'light', label: '라이트', bg: '#F8FAFC', card: '#FFFFFF', text: '#1E293B', accent: '#2E75B6' },
  { id: 'dawn-gold', label: '새벽기도 골드', bg: '#1C1917', card: '#292524', text: '#FDE68A', accent: '#F59E0B' },
  { id: 'midnight', label: '미드나잇', bg: '#0F0F23', card: '#1A1A2E', text: '#E2E8F0', accent: '#6C5CE7' },
  { id: 'ocean', label: '갈릴리 바다', bg: '#0A192F', card: '#112240', text: '#CCD6F6', accent: '#64FFDA' },
  { id: 'sunset', label: '선셋', bg: '#1A0A2E', card: '#2D1B4E', text: '#E2D1F9', accent: '#FF6B6B' },
  { id: 'forest', label: '포레스트', bg: '#0B1D0E', card: '#1A2F1D', text: '#D1E7D4', accent: '#00B894' },
  { id: 'rose', label: '로즈', bg: '#2B0A1E', card: '#3D1530', text: '#F5D1E8', accent: '#FD79A8' },
  { id: 'warm', label: '웜톤', bg: '#FFF8F0', card: '#FFFFFF', text: '#3D2C1E', accent: '#D4956A' },
];

export function ThemePanel() {
  const { app, updateTheme } = useAppBuilderStore();
  if (!app) return null;
  const { theme } = app;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border bg-white p-5">
        <h3 className="mb-3 text-sm font-semibold text-slate-700">테마 프리셋</h3>
        <div className="grid grid-cols-4 gap-2">
          {PRESET_THEMES.map((p) => (
            <button
              key={p.id}
              onClick={() =>
                updateTheme({ bgColor: p.bg, cardColor: p.card, textColor: p.text, accentColor: p.accent })
              }
              className={cn(
                'rounded-xl border-2 p-2 transition-all',
                theme.bgColor === p.bg && theme.accentColor === p.accent
                  ? 'border-blue-500 shadow-md'
                  : 'border-transparent hover:border-slate-200'
              )}
            >
              <div className="mb-1.5 h-10 rounded-lg" style={{ background: `linear-gradient(135deg, ${p.bg}, ${p.accent})` }} />
              <div className="text-[10px] font-medium leading-tight text-slate-600">{p.label}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border bg-white p-5">
        <h3 className="mb-3 text-sm font-semibold text-slate-700">커스텀</h3>
        <div className="flex flex-wrap items-end gap-4">
          {(
            [
              { key: 'accentColor', label: '강조' },
              { key: 'bgColor', label: '배경' },
              { key: 'cardColor', label: '카드' },
              { key: 'textColor', label: '글자' },
            ] as const
          ).map((c) => (
            <div key={c.key}>
              <label className="mb-1 block text-xs text-slate-500">{c.label}</label>
              <input
                type="color"
                value={theme[c.key]}
                onChange={(e) => updateTheme({ [c.key]: e.target.value })}
                className="h-10 w-12 cursor-pointer rounded-lg border"
              />
            </div>
          ))}
          <div>
            <label className="mb-1 block text-xs text-slate-500">버튼 스타일</label>
            <div className="flex gap-1">
              {(['rounded', 'square', 'pill'] as const).map((style) => (
                <button
                  key={style}
                  onClick={() => updateTheme({ buttonStyle: style })}
                  className={cn(
                    'border px-2.5 py-1.5 text-xs',
                    style === 'rounded' && 'rounded-lg',
                    style === 'square' && 'rounded-sm',
                    style === 'pill' && 'rounded-full',
                    theme.buttonStyle === style ? 'border-blue-500 bg-blue-50 text-blue-700' : 'text-slate-500'
                  )}
                >
                  {style === 'rounded' ? '둥근' : style === 'square' ? '각진' : '필'}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-500">아바타</label>
            <div className="flex gap-1">
              {(['circle', 'rounded'] as const).map((shape) => (
                <button
                  key={shape}
                  onClick={() => updateTheme({ avatarShape: shape })}
                  className={cn(
                    'rounded-lg border px-2.5 py-1.5 text-xs',
                    theme.avatarShape === shape ? 'border-blue-500 bg-blue-50 text-blue-700' : 'text-slate-500'
                  )}
                >
                  {shape === 'circle' ? '원형' : '라운드'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
