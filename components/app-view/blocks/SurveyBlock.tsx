/**
 * survey 컨테이너 — 설문조사형 AI 콘텐츠 (v6.0 커스텀 설문 승격)
 * MVP: 문항 구성 + 응답 UI. AI 해설 생성은 서버(Claude API) 연동 시 활성화.
 */

'use client';

import { useState } from 'react';
import type { BlockRenderProps, BlockSettingsProps } from '@/lib/blocks/types';
import type { SurveyQuestion } from '@/types';

export function SurveyBlock({ block, ctx }: BlockRenderProps) {
  const questions = (block.config.questions as SurveyQuestion[] | undefined) ?? [];
  const [submitted, setSubmitted] = useState(false);

  if (questions.length === 0) {
    return (
      <p className="py-4 text-center text-sm opacity-50">
        {ctx.isOwner ? '설정(⚙)에서 설문 문항을 추가해주세요' : '설문 준비 중이에요'}
      </p>
    );
  }

  if (submitted) {
    return (
      <div className="rounded-xl p-5 text-center" style={{ backgroundColor: `${ctx.theme.accentColor}10` }}>
        <div className="mb-1 text-xl">🙏</div>
        <p className="text-sm font-medium">응답이 저장되었어요</p>
        <p className="mt-1 text-xs opacity-60">AI 해설은 서버 연동 후 제공돼요</p>
      </div>
    );
  }

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        setSubmitted(true);
      }}
    >
      {questions.map((q, i) => (
        <fieldset key={q.id}>
          <legend className="mb-2 text-sm font-medium">
            {i + 1}. {q.text}
          </legend>
          {q.inputType === 'text' ? (
            <textarea
              rows={2}
              className="w-full rounded-xl border px-3 py-2 text-sm focus:outline-none"
              style={{ borderColor: `${ctx.theme.accentColor}30` }}
            />
          ) : (
            <div className="space-y-1.5">
              {(q.options ?? []).map((opt) => (
                <label key={opt} className="flex items-center gap-2 text-sm">
                  <input
                    type={q.inputType === 'checkbox' ? 'checkbox' : 'radio'}
                    name={q.id}
                    style={{ accentColor: ctx.theme.accentColor }}
                  />
                  {opt}
                </label>
              ))}
            </div>
          )}
        </fieldset>
      ))}
      <button
        type="submit"
        className="w-full rounded-xl py-2.5 text-sm font-medium text-white"
        style={{ backgroundColor: ctx.theme.accentColor }}
      >
        제출하기
      </button>
    </form>
  );
}

export function SurveySettings({ block, onConfigChange }: BlockSettingsProps) {
  const questions = (block.config.questions as SurveyQuestion[] | undefined) ?? [];
  const [text, setText] = useState('');
  const [inputType, setInputType] = useState<SurveyQuestion['inputType']>('checkbox');
  const [options, setOptions] = useState('');

  const addQuestion = () => {
    if (!text.trim()) return;
    const q: SurveyQuestion = {
      id: `q-${Date.now()}`,
      text: text.trim(),
      inputType,
      options:
        inputType === 'text'
          ? undefined
          : options.split(',').map((o) => o.trim()).filter(Boolean),
    };
    onConfigChange({ questions: [...questions, q] });
    setText('');
    setOptions('');
  };

  return (
    <div className="space-y-3">
      {questions.length > 0 && (
        <ul className="space-y-1.5">
          {questions.map((q) => (
            <li key={q.id} className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs">
              <span className="flex-1">{q.text}</span>
              <button
                type="button"
                onClick={() => onConfigChange({ questions: questions.filter((x) => x.id !== q.id) })}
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
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="문항 (예: 오늘 감사한 것 3가지)"
        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
      />
      <div className="flex gap-2">
        {(['checkbox', 'radio', 'text'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setInputType(t)}
            className={`rounded-lg border px-2.5 py-1.5 text-xs ${
              inputType === t ? 'border-blue-500 bg-blue-50 text-blue-700' : 'text-slate-500'
            }`}
          >
            {t === 'checkbox' ? '체크박스' : t === 'radio' ? '객관식' : '자유입력'}
          </button>
        ))}
      </div>
      {inputType !== 'text' && (
        <input
          type="text"
          value={options}
          onChange={(e) => setOptions(e.target.value)}
          placeholder="선택지 (쉼표로 구분)"
          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
        />
      )}
      <button
        type="button"
        onClick={addQuestion}
        className="w-full rounded-xl bg-slate-800 py-2 text-sm font-medium text-white hover:bg-slate-700"
      >
        + 문항 추가
      </button>
    </div>
  );
}
