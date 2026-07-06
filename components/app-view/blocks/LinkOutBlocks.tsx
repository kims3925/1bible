/**
 * 링크아웃/단순 컨테이너 렌더러 모음
 * bible-reading · meditation · assessment · games · shop · together
 * internal-links · external-links · music · namecard · survey
 */

'use client';

import type { BlockRenderProps } from '@/lib/blocks/types';
import type { LinkButton } from '@/types/app';

interface LinkItem {
  icon: string;
  label: string;
  description?: string;
  href: string;
  external?: boolean;
}

function LinkList({ items, ctx }: { items: LinkItem[]; ctx: BlockRenderProps['ctx'] }) {
  return (
    <div className="space-y-2">
      {items.map((item) => (
        <a
          key={item.href + item.label}
          href={item.href}
          target={item.external ? '_blank' : undefined}
          rel={item.external ? 'noopener noreferrer' : undefined}
          className="flex items-center gap-3 rounded-xl border p-3 transition-all hover:shadow-sm active:scale-[0.99]"
          style={{ borderColor: `${ctx.theme.accentColor}25`, backgroundColor: ctx.theme.cardColor }}
        >
          <span
            className="flex h-9 w-9 items-center justify-center rounded-lg text-base"
            style={{ backgroundColor: `${ctx.theme.accentColor}12` }}
          >
            {item.icon}
          </span>
          <span className="flex-1">
            <span className="block text-sm font-medium">{item.label}</span>
            {item.description && <span className="block text-xs opacity-50">{item.description}</span>}
          </span>
          <span className="text-xs opacity-40">→</span>
        </a>
      ))}
    </div>
  );
}

export function BibleReadingBlock({ ctx }: BlockRenderProps) {
  return (
    <LinkList
      ctx={ctx}
      items={[
        { icon: '📅', label: '오늘의 분량', description: '플랜 기반 오늘 읽을 본문', href: '/plan' },
        { icon: '🎧', label: '듣기 세션', description: '자체 TTS · 3x 배속(프리미엄)', href: '/session' },
        { icon: '📖', label: '365 통독', description: '1년 일독 플랜', href: '/365' },
      ]}
    />
  );
}

export function MeditationBlock({ ctx }: BlockRenderProps) {
  return (
    <LinkList
      ctx={ctx}
      items={[
        { icon: '✍️', label: '오늘 묵상 쓰기', description: '작성 시 +15P', href: '/meditation/new' },
        { icon: '🗂️', label: '묵상 이력', href: '/history' },
      ]}
    />
  );
}

export function AssessmentBlock({ ctx }: BlockRenderProps) {
  return (
    <LinkList
      ctx={ctx}
      items={[
        { icon: '🧭', label: '성경인물 MBTI', description: 'Free', href: '/assessment' },
        { icon: '🎁', label: '은사 체크리스트', description: 'Free', href: '/assessment' },
        { icon: '💝', label: '사랑의 언어 테스트', description: 'Free', href: '/assessment' },
      ]}
    />
  );
}

export function GamesBlock({ ctx }: BlockRenderProps) {
  return (
    <LinkList
      ctx={ctx}
      items={[
        { icon: '🧠', label: '성경 퀴즈 배틀', description: '정답 +3P', href: '/games' },
        { icon: '🎯', label: '성경 빙고', description: '1줄 30P · 풀빙고 300P', href: '/games' },
      ]}
    />
  );
}

export function ShopBlock({ ctx }: BlockRenderProps) {
  return (
    <LinkList
      ctx={ctx}
      items={[{ icon: '🛍️', label: '포인트 상점', description: '테마·프레임·칭호·기부', href: '/shop' }]}
    />
  );
}

export function TogetherBlock({ ctx }: BlockRenderProps) {
  return (
    <LinkList
      ctx={ctx}
      items={[
        { icon: '🤝', label: '함께읽기', description: '커플·소그룹·교회', href: '/together' },
        { icon: '🏆', label: '챌린지', description: '포인트 걸기 · 보증금', href: '/together' },
      ]}
    />
  );
}

export function InternalLinksBlock({ ctx }: BlockRenderProps) {
  return (
    <LinkList
      ctx={ctx}
      items={[
        { icon: '📊', label: '일독 진도', href: '/progress' },
        { icon: '📝', label: '묵상 노트', href: '/notes' },
        { icon: '🧭', label: '검사 결과', href: '/assessment' },
      ]}
    />
  );
}

export function ExternalLinksBlock({ block, ctx }: BlockRenderProps) {
  const links = (block.config.links as LinkButton[] | undefined) ?? [];
  if (links.length === 0) {
    return (
      <p className="py-4 text-center text-sm opacity-50">
        {ctx.isOwner ? '설정(⚙)에서 외부 링크를 추가해주세요' : '등록된 링크가 없어요'}
      </p>
    );
  }
  return (
    <LinkList
      ctx={ctx}
      items={links.map((l) => ({
        icon: l.icon || '🔗',
        label: l.label,
        href: l.url,
        external: true,
      }))}
    />
  );
}

export function MusicBlock({ ctx }: BlockRenderProps) {
  return (
    <div className="rounded-xl border-2 border-dashed p-5 text-center text-sm opacity-60" style={{ borderColor: `${ctx.theme.accentColor}30` }}>
      <div className="mb-1 text-xl">🎵</div>
      EL MUSIC 플레이리스트는 Phase 3에서 열려요
    </div>
  );
}

export function NamecardBlock({ block }: BlockRenderProps) {
  const role = (block.config.role as string) || '';
  const church = (block.config.church as string) || '';
  const contact = (block.config.contact as string) || '';
  const rows = [
    role && { label: '직분', value: role },
    church && { label: '교회', value: church },
    contact && { label: '연락처', value: contact },
  ].filter(Boolean) as { label: string; value: string }[];

  if (rows.length === 0) {
    return <p className="py-4 text-center text-sm opacity-50">설정(⚙)에서 명함 정보를 입력해주세요</p>;
  }
  return (
    <dl className="space-y-1.5 text-sm">
      {rows.map((row) => (
        <div key={row.label} className="flex gap-3">
          <dt className="w-16 opacity-50">{row.label}</dt>
          <dd className="flex-1 font-medium">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}
