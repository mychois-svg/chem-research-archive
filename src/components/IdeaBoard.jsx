import React, { useMemo, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  Clock,
  Lock,
  Sparkles,
  Loader2,
  Info,
  X,
} from 'lucide-react';
import { IDEA_CATEGORIES } from '../data/sampleData.js';
import AiIdeaAssistant from './AiIdeaAssistant.jsx';

/**
 * [비공개 연구 아이디어 보드 컴포넌트 — 연구실 내부 전용]
 * 신규 연구 가설, 후속 논문 구상, 방사광 IC-XAS 빔라인 제안 아이디어를
 * 연구실 내부에서만 안전하게 공유하고 발전시키는 공간입니다.
 */
export default function IdeaBoard({
  ideas,
  archives,
  isLoading,
  role,
  isSeeding,
  hasApiKey,
  serverModel,
  onOpenApiKeyModal,
  onOpenCreateModal,
  onOpenEditModal,
  onEditAiDraft,
  onDirectSaveAiDraft,
  onDeleteIdea,
  onSeedExampleIdeas,
}) {
  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [searchQuery, setSearchQuery] = useState('');

  const isAdmin = role === 'admin';
  const hasSamples = useMemo(() => ideas.some((i) => i.isSample === true), [ideas]);

  const filteredIdeas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ideas.filter((item) => {
      const matchesCat = selectedCategory === '전체' || item.category === selectedCategory;
      const matchesQ =
        !q ||
        (item.title || '').toLowerCase().includes(q) ||
        (item.content || '').toLowerCase().includes(q) ||
        (item.researchArea || '').toLowerCase().includes(q) ||
        (item.tags || []).some((t) => t.toLowerCase().includes(q));
      return matchesCat && matchesQ;
    });
  }, [ideas, selectedCategory, searchQuery]);

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-navy-600">
            <Lock className="h-3.5 w-3.5" />
            <span>Confidential · Internal Research Ideas</span>
          </div>
          <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-navy-900">
            비공개 연구 아이디어
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            외부에 공개되지 않는 연구실 내부 전용 공간입니다. 신규 실험 가설, 빔라인 제안, 후속 논문 아이디어를 기록하세요.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-800 transition shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>새 아이디어 기록</span>
        </button>
      </div>

      {/* 관리자 전용: ✨ AI 연구 아이디어 & 초고 도우미 패널 */}
      {isAdmin && (
        <AiIdeaAssistant
          archives={archives || []}
          hasApiKey={hasApiKey}
          serverModel={serverModel}
          onOpenApiKeyModal={onOpenApiKeyModal}
          onEditAndSaveDraft={onEditAiDraft}
          onDirectSaveDraft={onDirectSaveAiDraft}
        />
      )}

      {hasSamples && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs sm:text-sm text-amber-950">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <p>
            <strong>예시 자료 표시:</strong> <span className="rounded bg-amber-100 px-1.5 py-0.5 font-semibold">예시 자료</span> 배지가 붙은 글은 체험용 템플릿입니다. 실제 연구 아이디어로 수정하거나 삭제해 주세요.
          </p>
        </div>
      )}

      {/* 필터 & 검색 */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-navy-50/40 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {['전체', ...IDEA_CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                selectedCategory === cat
                  ? 'bg-navy-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-navy-600 hover:text-navy-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="아이디어 검색..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-9 text-sm outline-none focus:border-navy-800"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white py-16 text-slate-500">
          <Loader2 className="h-7 w-7 animate-spin text-navy-800" />
          <p className="mt-3 text-sm">비공개 연구 아이디어를 불러오는 중입니다...</p>
        </div>
      ) : ideas.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center space-y-3">
          <p className="text-base font-bold text-navy-900">등록된 비공개 연구 아이디어가 없습니다.</p>
          <p className="text-sm text-slate-500">
            첫 연구 아이디어를 작성하거나, 예시 템플릿을 불러와 구성을 확인해 보세요.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={onOpenCreateModal}
              className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-800"
            >
              <Plus className="h-4 w-4" />
              새 아이디어 작성
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={onSeedExampleIdeas}
                disabled={isSeeding}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                {isSeeding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4 text-navy-700" />}
                <span>예시 자료 불러오기</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredIdeas.map((idea) => (
            <article
              key={idea.id}
              className="rounded-xl border border-slate-200 border-l-4 border-l-navy-900 bg-white p-6 shadow-sm"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  {idea.isSample && (
                    <span className="rounded border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                      예시 자료
                    </span>
                  )}
                  {idea.isAiGenerated && (
                    <span className="inline-flex items-center gap-1 rounded border border-sky-200 bg-sky-50 px-2 py-0.5 text-[11px] font-bold text-sky-800">
                      <Sparkles className="h-3 w-3" />
                      AI 초고
                    </span>
                  )}
                  <span className="rounded bg-navy-900 px-2.5 py-0.5 text-xs font-semibold text-white">
                    {idea.category}
                  </span>
                  {idea.researchArea && (
                    <span className="rounded border border-navy-200 bg-navy-50 px-2.5 py-0.5 text-xs font-medium text-navy-800">
                      {idea.researchArea}
                    </span>
                  )}
                  <span className="rounded border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                    {idea.status}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <Clock className="h-3.5 w-3.5" />
                    {idea.updatedAt}
                    {idea.authorName && ` · ${idea.authorName}`}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenEditModal(idea)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    수정
                  </button>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => onDeleteIdea(idea.id, idea.title)}
                      className="inline-flex items-center gap-1 rounded-md border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      삭제
                    </button>
                  )}
                </div>
              </div>

              <h3 className="mt-3 text-lg font-bold text-navy-900">{idea.title}</h3>
              <div className="mt-3 rounded-lg border border-slate-200/80 bg-slate-50/70 p-4 text-sm leading-relaxed text-slate-700 whitespace-pre-line">
                {idea.content}
              </div>

              {(idea.tags || []).length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {idea.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded border border-slate-200 bg-white px-2 py-0.5 text-xs text-slate-600"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
