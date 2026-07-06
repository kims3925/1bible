/**
 * 컨테이너 라이브러리 — 레지스트리 기반 추가 패널 (기획서 9.2절)
 * BLOCK_REGISTRY에서 카테고리·maxInstances가 자동 반영된다.
 */

'use client';

import { getBlocksByCategory } from '@/lib/blocks/registry';
import { useAppBuilderStore } from '@/stores/useAppBuilderStore';
import { cn } from '@/lib/utils';

export function BlockLibrary() {
  const { blocks, addBlock } = useAppBuilderStore();
  const grouped = getBlocksByCategory();

  const countOf = (type: string) => blocks.filter((b) => b.type === type).length;

  return (
    <div className="space-y-4">
      {Object.entries(grouped).map(([category, defs]) => (
        <div key={category}>
          <h4 className="mb-2 text-xs font-semibold text-slate-500">{category}</h4>
          <div className="grid grid-cols-2 gap-2">
            {defs.map((def) => {
              const count = countOf(def.type);
              const full = count >= def.maxInstances;
              return (
                <button
                  key={def.type}
                  onClick={() => addBlock(def.type)}
                  disabled={full}
                  className={cn(
                    'flex items-center gap-2 rounded-xl border bg-white p-3 text-left text-xs transition-all',
                    full
                      ? 'cursor-not-allowed opacity-40'
                      : 'hover:border-blue-300 hover:shadow-sm active:scale-[0.98]'
                  )}
                >
                  <span className="text-base">{def.icon}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium text-slate-700">{def.label}</span>
                    {def.maxInstances > 1 && (
                      <span className="block text-[10px] text-slate-400">
                        {count}/{def.maxInstances}
                      </span>
                    )}
                  </span>
                  {!full && <span className="text-slate-300">+</span>}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
