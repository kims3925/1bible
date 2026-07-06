/**
 * 단순 컨테이너 설정 폼 모음: external-links · namecard
 */

'use client';

import { useState } from 'react';
import type { BlockSettingsProps } from '@/lib/blocks/types';
import type { LinkButton } from '@/types/app';
import { LinkButtonSchema } from '@/lib/schemas/app';

export function ExternalLinksSettings({ block, onConfigChange }: BlockSettingsProps) {
  const links = (block.config.links as LinkButton[] | undefined) ?? [];
  const [label, setLabel] = useState('');
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');

  const addLink = () => {
    const candidate: LinkButton = {
      id: `lnk-${Date.now()}`,
      label: label.trim(),
      url: url.trim(),
      icon: '🔗',
    };
    const parsed = LinkButtonSchema.safeParse(candidate);
    if (!parsed.success) {
      setError('이름과 올바른 URL(https://...)을 입력해주세요');
      return;
    }
    onConfigChange({ links: [...links, parsed.data] });
    setLabel('');
    setUrl('');
    setError('');
  };

  return (
    <div className="space-y-3">
      {links.length > 0 && (
        <ul className="space-y-1.5">
          {links.map((l) => (
            <li key={l.id} className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs">
              <span className="flex-1 truncate">
                <strong>{l.label}</strong> · {l.url}
              </span>
              <button
                type="button"
                onClick={() => onConfigChange({ links: links.filter((x) => x.id !== l.id) })}
                className="text-red-400 hover:text-red-600"
              >
                삭제
              </button>
            </li>
          ))}
        </ul>
      )}
      <input
        type="text"
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        placeholder="링크 이름 (예: 우리 교회)"
        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
      />
      <input
        type="url"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="https://..."
        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
      <button
        type="button"
        onClick={addLink}
        className="w-full rounded-xl bg-slate-800 py-2 text-sm font-medium text-white hover:bg-slate-700"
      >
        + 링크 추가
      </button>
    </div>
  );
}

export function NamecardSettings({ block, onConfigChange }: BlockSettingsProps) {
  const fields = [
    { key: 'role', label: '직분', placeholder: '예: 청년부 리더' },
    { key: 'church', label: '교회', placeholder: '예: OO교회' },
    { key: 'contact', label: '연락처', placeholder: '예: 이메일/카톡ID' },
  ] as const;

  return (
    <div className="space-y-3">
      {fields.map((f) => (
        <div key={f.key}>
          <label className="mb-1 block text-xs font-medium text-slate-600">{f.label}</label>
          <input
            type="text"
            value={(block.config[f.key] as string) || ''}
            onChange={(e) => onConfigChange({ [f.key]: e.target.value.slice(0, 50) })}
            placeholder={f.placeholder}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
          />
        </div>
      ))}
    </div>
  );
}
