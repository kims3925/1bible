/**
 * 컨테이너 설정 시트 — 제목 편집 + 타입별 Settings UI (레지스트리에서 해석)
 */

'use client';

import { BLOCK_REGISTRY } from '@/lib/blocks/registry';
import { useAppBuilderStore } from '@/stores/useAppBuilderStore';

interface BlockSettingsSheetProps {
  blockId: string | null;
  onClose: () => void;
}

export function BlockSettingsSheet({ blockId, onClose }: BlockSettingsSheetProps) {
  const { blocks, updateBlockTitle, updateBlockConfig } = useAppBuilderStore();
  const block = blocks.find((b) => b.id === blockId);
  if (!block) return null;

  const def = BLOCK_REGISTRY[block.type];
  const Settings = def?.Settings;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center" onClick={onClose}>
      <div
        className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-white p-5 sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-800">
            <span>{def?.icon}</span> {def?.label} 설정
          </h3>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100" aria-label="닫기">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="mb-4">
          <label className="mb-1 block text-xs font-medium text-slate-600">컨테이너 제목</label>
          <input
            type="text"
            value={block.title}
            onChange={(e) => updateBlockTitle(block.id, e.target.value.slice(0, 30))}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
          />
        </div>

        {Settings ? (
          <Settings block={block} onConfigChange={(config) => updateBlockConfig(block.id, config)} />
        ) : (
          <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-400">
            이 컨테이너는 추가 설정이 없어요
          </p>
        )}

        <button
          onClick={onClose}
          className="mt-5 w-full rounded-xl bg-slate-800 py-3 text-sm font-bold text-white hover:bg-slate-700"
        >
          완료
        </button>
      </div>
    </div>
  );
}
