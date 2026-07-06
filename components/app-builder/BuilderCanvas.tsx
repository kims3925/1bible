/**
 * 빌더 캔버스 — dnd-kit SortableContext 기반 컨테이너 배치 (기획서 9.3절)
 * 모바일: 드래그 핸들(⠿) + ↑/↓ 버튼 병행
 */

'use client';

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { cn } from '@/lib/utils';
import { useAppBuilderStore } from '@/stores/useAppBuilderStore';
import { BLOCK_DEFINITIONS } from '@/lib/blocks/definitions';
import type { AppContentBlock } from '@/types/app';

interface SortableRowProps {
  block: AppContentBlock;
  index: number;
  total: number;
  onOpenSettings: (id: string) => void;
}

function SortableRow({ block, index, total, onOpenSettings }: SortableRowProps) {
  const { toggleExpanded, toggleVisibility, toggleActive, moveBlock, removeBlock } =
    useAppBuilderStore();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: block.id });
  const def = BLOCK_DEFINITIONS[block.type];

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        'rounded-2xl border bg-white p-3',
        isDragging && 'z-10 shadow-lg',
        !block.isActive && 'opacity-50'
      )}
    >
      <div className="flex items-center gap-2">
        {/* 드래그 핸들 (⠿) — 44px 터치 타깃 */}
        <button
          {...attributes}
          {...listeners}
          aria-label="순서 이동"
          className="flex h-11 w-8 cursor-grab touch-none items-center justify-center text-slate-300 hover:text-slate-500 active:cursor-grabbing"
        >
          <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
            <path d="M7 2a2 2 0 10.001 4.001A2 2 0 007 2zm0 6a2 2 0 10.001 4.001A2 2 0 007 8zm0 6a2 2 0 10.001 4.001A2 2 0 007 14zm6-8a2 2 0 10-.001-4.001A2 2 0 0013 6zm0 2a2 2 0 10.001 4.001A2 2 0 0013 8zm0 6a2 2 0 10.001 4.001A2 2 0 0013 14z" />
          </svg>
        </button>

        {/* ↑/↓ 버튼 병행 */}
        <div className="flex flex-col">
          <button
            onClick={() => moveBlock(block.id, 'up')}
            disabled={index === 0}
            className="rounded p-0.5 text-slate-300 hover:text-slate-600 disabled:invisible"
            aria-label="위로"
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" /></svg>
          </button>
          <button
            onClick={() => moveBlock(block.id, 'down')}
            disabled={index === total - 1}
            className="rounded p-0.5 text-slate-300 hover:text-slate-600 disabled:invisible"
            aria-label="아래로"
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
          </button>
        </div>

        {/* 블록 정보 */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-700">
            <span>{def?.icon}</span>
            <span className="truncate">{block.title}</span>
            {block.requiresReading && <span title="읽기 선행 잠금">🔒</span>}
          </div>
          <div className="text-[10px] text-slate-400">
            {block.visibility === 'public' ? '공개' : '나만보기'} · {block.isExpanded ? '펼침' : '접힘'}
          </div>
        </div>

        {/* 컨트롤: 👁 공개, 🔽 접기, ⚙ 설정 */}
        <button
          onClick={() => toggleVisibility(block.id)}
          title={block.visibility === 'public' ? '공개 → 나만보기' : '나만보기 → 공개'}
          className={cn(
            'rounded-lg border px-2 py-1 text-xs',
            block.visibility === 'public'
              ? 'border-green-200 bg-green-50 text-green-700'
              : 'border-amber-200 bg-amber-50 text-amber-700'
          )}
        >
          {block.visibility === 'public' ? '👁' : '🙈'}
        </button>
        <button
          onClick={() => toggleExpanded(block.id)}
          title="기본 펼침/접힘"
          className={cn(
            'rounded-lg border px-2 py-1 text-xs',
            block.isExpanded ? 'border-blue-200 bg-blue-50 text-blue-700' : 'border-slate-200 text-slate-400'
          )}
        >
          {block.isExpanded ? '🔽' : '▶️'}
        </button>
        <button
          onClick={() => onOpenSettings(block.id)}
          title="설정"
          className="rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-500 hover:bg-slate-50"
        >
          ⚙
        </button>

        {/* 활성 토글 */}
        <button
          onClick={() => toggleActive(block.id)}
          aria-label="활성/비활성"
          className={cn('relative h-6 w-10 rounded-full transition-all', block.isActive ? 'bg-blue-500' : 'bg-slate-300')}
        >
          <div className={cn('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all', block.isActive ? 'left-[18px]' : 'left-0.5')} />
        </button>

        {/* 삭제 */}
        <button
          onClick={() => removeBlock(block.id)}
          aria-label="삭제"
          className="rounded-lg p-1.5 text-slate-300 hover:bg-red-50 hover:text-red-500"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export function BuilderCanvas({ onOpenSettings }: { onOpenSettings: (id: string) => void }) {
  const { blocks, reorderBlocks } = useAppBuilderStore();
  const sorted = [...blocks].sort((a, b) => a.sortOrder - b.sortOrder);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = sorted.findIndex((b) => b.id === active.id);
    const newIndex = sorted.findIndex((b) => b.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    reorderBlocks(arrayMove(sorted, oldIndex, newIndex).map((b) => b.id));
  };

  if (sorted.length === 0) {
    return (
      <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white py-16 text-center">
        <div className="mb-2 text-4xl">🧩</div>
        <p className="text-sm text-slate-500">아직 컨테이너가 없어요</p>
        <p className="text-xs text-slate-400">아래 라이브러리에서 추가해보세요</p>
      </div>
    );
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={sorted.map((b) => b.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-2">
          {sorted.map((block, i) => (
            <SortableRow
              key={block.id}
              block={block}
              index={i}
              total={sorted.length}
              onOpenSettings={onOpenSettings}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
