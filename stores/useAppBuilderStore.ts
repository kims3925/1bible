/**
 * v7.0 앱 빌더 스토어 — 초안(draft) 편집 + 발행 스냅샷
 * 기획서 10.1절 useAppBuilderStore. v6.0 useBlockStore 대체·확장.
 *
 * MVP: zustand persist(localStorage)로 초안/발행본을 저장한다.
 * 서버(Supabase) 연동 시 이 스토어의 액션이 /api/apps/me CRUD 호출로 대체된다
 * (타입·구조는 서버 스키마와 1:1 — 기획서 7.1절).
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  AppContentBlock,
  AppHeader,
  AppSnapshot,
  AppTheme,
  UserApp,
} from '@/types/app';
import { DEFAULT_APP_THEME, DEFAULT_SOCIAL_CONFIG } from '@/types/app';
import { BLOCK_DEFINITIONS, DEFAULT_BLOCK_TYPES } from '@/lib/blocks/definitions';
import { SlugSchema } from '@/lib/schemas/app';

interface InitDraftInput {
  userId: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  statusMessage?: string;
  theme?: Partial<AppTheme>;
}

export type PublishResult =
  | { ok: true; version: number; url: string }
  | { ok: false; error: string };

interface AppBuilderState {
  app: UserApp | null;
  header: AppHeader | null;
  blocks: AppContentBlock[];
  /** slug → 최신 발행 스냅샷 (서버의 app_publications 역할) */
  publications: Record<string, AppSnapshot>;

  initDraft: (input: InitDraftInput) => void;
  updateAppMeta: (updates: Partial<Pick<UserApp, 'slug' | 'name' | 'iconType' | 'iconValue'>>) => void;
  updateTheme: (updates: Partial<AppTheme>) => void;
  updateHeader: (updates: Partial<AppHeader>) => void;

  addBlock: (type: string) => string | null;
  removeBlock: (id: string) => void;
  moveBlock: (id: string, direction: 'up' | 'down') => void;
  reorderBlocks: (orderedIds: string[]) => void;
  toggleExpanded: (id: string) => void;
  toggleVisibility: (id: string) => void;
  toggleActive: (id: string) => void;
  updateBlockTitle: (id: string, title: string) => void;
  updateBlockConfig: (id: string, config: Record<string, unknown>) => void;

  publish: () => PublishResult;
  unpublish: () => void;
  getSnapshot: (slug: string) => AppSnapshot | null;
}

const createBlock = (type: string, sortOrder: number): AppContentBlock | null => {
  const def = BLOCK_DEFINITIONS[type];
  if (!def) return null;
  return {
    id: `block-${type}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type,
    title: def.defaultTitle,
    config: { ...def.defaultConfig },
    sortOrder,
    isExpanded: def.defaultExpanded,
    visibility: def.defaultVisibility,
    isActive: true,
    requiresReading: def.requiresReading,
  };
};

const resort = (blocks: AppContentBlock[]) =>
  blocks
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((b, i) => ({ ...b, sortOrder: i }));

export const useAppBuilderStore = create<AppBuilderState>()(
  persist(
    (set, get) => ({
      app: null,
      header: null,
      blocks: [],
      publications: {},

      initDraft: ({ userId, username, displayName, avatarUrl, statusMessage, theme }) => {
        if (get().app) return; // 이미 초안 존재

        const appTheme: AppTheme = { ...DEFAULT_APP_THEME, ...theme };
        const app: UserApp = {
          id: `app-${userId}`,
          slug: username.toLowerCase(),
          name: `${displayName}의 성경앱`,
          iconType: 'emoji',
          iconValue: '📖',
          theme: appTheme,
          status: 'draft',
          currentVersion: 0,
        };
        const header: AppHeader = {
          layout: 'classic',
          displayName,
          statusMessage,
          avatarUrl,
          verseText: '주의 말씀은 내 발에 등이요 내 길에 빛이니이다',
          verseRef: '시 119:105',
          socialConfig: { ...DEFAULT_SOCIAL_CONFIG },
          linkButtons: [],
        };
        const blocks = DEFAULT_BLOCK_TYPES
          .map((type, i) => createBlock(type, i))
          .filter((b): b is AppContentBlock => b !== null);

        set({ app, header, blocks });
      },

      updateAppMeta: (updates) => {
        const { app } = get();
        if (!app) return;
        set({ app: { ...app, ...updates } });
      },

      updateTheme: (updates) => {
        const { app } = get();
        if (!app) return;
        set({ app: { ...app, theme: { ...app.theme, ...updates } } });
      },

      updateHeader: (updates) => {
        const { header } = get();
        if (!header) return;
        set({ header: { ...header, ...updates } });
      },

      addBlock: (type) => {
        const { blocks } = get();
        const def = BLOCK_DEFINITIONS[type];
        if (!def) return null;
        const count = blocks.filter((b) => b.type === type).length;
        if (count >= def.maxInstances) return null;
        const block = createBlock(type, blocks.length);
        if (!block) return null;
        set({ blocks: [...blocks, block] });
        return block.id;
      },

      removeBlock: (id) => {
        set({ blocks: resort(get().blocks.filter((b) => b.id !== id)) });
      },

      moveBlock: (id, direction) => {
        const sorted = resort(get().blocks);
        const idx = sorted.findIndex((b) => b.id === id);
        const target = direction === 'up' ? idx - 1 : idx + 1;
        if (idx < 0 || target < 0 || target >= sorted.length) return;
        [sorted[idx], sorted[target]] = [sorted[target], sorted[idx]];
        set({ blocks: sorted.map((b, i) => ({ ...b, sortOrder: i })) });
      },

      reorderBlocks: (orderedIds) => {
        const byId = new Map(get().blocks.map((b) => [b.id, b]));
        const reordered = orderedIds
          .map((id, i) => {
            const b = byId.get(id);
            return b ? { ...b, sortOrder: i } : null;
          })
          .filter((b): b is AppContentBlock => b !== null);
        if (reordered.length !== byId.size) return; // ID 불일치 시 무시
        set({ blocks: reordered });
      },

      toggleExpanded: (id) => {
        set({
          blocks: get().blocks.map((b) =>
            b.id === id ? { ...b, isExpanded: !b.isExpanded } : b
          ),
        });
      },

      toggleVisibility: (id) => {
        set({
          blocks: get().blocks.map((b) =>
            b.id === id
              ? { ...b, visibility: b.visibility === 'public' ? 'private' : 'public' }
              : b
          ),
        });
      },

      toggleActive: (id) => {
        set({
          blocks: get().blocks.map((b) =>
            b.id === id ? { ...b, isActive: !b.isActive } : b
          ),
        });
      },

      updateBlockTitle: (id, title) => {
        set({ blocks: get().blocks.map((b) => (b.id === id ? { ...b, title } : b)) });
      },

      updateBlockConfig: (id, config) => {
        set({
          blocks: get().blocks.map((b) =>
            b.id === id ? { ...b, config: { ...b.config, ...config } } : b
          ),
        });
      },

      /**
       * 출시 파이프라인 (기획서 10.2절)
       * 검증 → public+active만 포함한 불변 스냅샷 생성 → 버전 증가
       */
      publish: () => {
        const { app, header, blocks, publications } = get();
        if (!app || !header) return { ok: false, error: '앱 초안이 없어요' };

        const slugCheck = SlugSchema.safeParse(app.slug);
        if (!slugCheck.success)
          return { ok: false, error: slugCheck.error.issues[0]?.message ?? '앱 주소를 확인해주세요' };
        if (!header.displayName.trim()) return { ok: false, error: '헤더에 표시 이름을 입력해주세요' };

        const publicBlocks = resort(blocks).filter(
          (b) => b.isActive && b.visibility === 'public'
        );
        if (blocks.filter((b) => b.isActive).length === 0)
          return { ok: false, error: '활성 컨테이너가 1개 이상 필요해요' };

        const version = app.currentVersion + 1;
        const snapshot: AppSnapshot = {
          meta: {
            slug: app.slug,
            name: app.name,
            iconType: app.iconType,
            iconValue: app.iconValue,
            theme: app.theme,
          },
          header,
          blocks: publicBlocks,
          version,
          publishedAt: new Date().toISOString(),
        };

        set({
          app: { ...app, status: 'published', currentVersion: version },
          publications: { ...publications, [app.slug]: snapshot },
        });
        return { ok: true, version, url: `/u/${app.slug}` };
      },

      unpublish: () => {
        const { app } = get();
        if (!app) return;
        set({ app: { ...app, status: 'draft' } });
      },

      getSnapshot: (slug) => get().publications[slug.toLowerCase()] ?? null,
    }),
    { name: 'lazy-bible-app-builder' }
  )
);
