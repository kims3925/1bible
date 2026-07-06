/**
 * guestbook 컨테이너 — 응원 방명록
 * 읽기 선행 구조: 받기는 항상 가능, 보내기는 오늘 읽기 완료 후 (v6.0 원칙 유지)
 * MVP: 브라우저 로컬 저장 (서버 연동 시 social_interactions로 대체)
 */

'use client';

import { useEffect, useState } from 'react';

import type { BlockRenderProps } from '@/lib/blocks/types';

interface GuestbookMessage {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

const storageKey = (slug: string) => `lazy-bible-guestbook-${slug}`;

export function GuestbookBlock({ ctx }: BlockRenderProps) {
  const [messages, setMessages] = useState<GuestbookMessage[]>([]);
  const [text, setText] = useState('');

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey(ctx.slug));
      if (raw) setMessages(JSON.parse(raw) as GuestbookMessage[]);
    } catch {
      /* 손상된 데이터는 무시 */
    }
  }, [ctx.slug]);

  const canSend = ctx.hasReadToday;

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed || !canSend) return;
    const next: GuestbookMessage[] = [
      {
        id: `gb-${Date.now()}`,
        author: ctx.isOwner ? '앱 주인' : '방문자',
        text: trimmed.slice(0, 100),
        createdAt: new Date().toISOString(),
      },
      ...messages,
    ].slice(0, 50);
    setMessages(next);
    setText('');
    localStorage.setItem(storageKey(ctx.slug), JSON.stringify(next));
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          disabled={!canSend}
          placeholder={canSend ? '따뜻한 응원 한마디 (+5P)' : '오늘 분량을 읽으면 응원을 보낼 수 있어요 🔒'}
          className="flex-1 rounded-xl border px-3 py-2.5 text-sm focus:outline-none disabled:opacity-50"
          style={{ borderColor: `${ctx.theme.accentColor}30` }}
        />
        <button
          onClick={handleSend}
          disabled={!canSend || !text.trim()}
          className="rounded-xl px-4 py-2.5 text-sm font-medium text-white disabled:opacity-40"
          style={{ backgroundColor: ctx.theme.accentColor }}
        >
          보내기
        </button>
      </div>

      {messages.length === 0 ? (
        <p className="py-4 text-center text-sm opacity-50">첫 번째 응원을 남겨보세요 💌</p>
      ) : (
        <ul className="space-y-2">
          {messages.slice(0, 5).map((m) => (
            <li
              key={m.id}
              className="rounded-xl px-3 py-2.5 text-sm"
              style={{ backgroundColor: `${ctx.theme.accentColor}0D` }}
            >
              <span className="mr-2 text-xs font-semibold opacity-60">{m.author}</span>
              {m.text}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
