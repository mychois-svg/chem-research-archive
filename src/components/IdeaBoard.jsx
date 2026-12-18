import React, { useMemo, useState } from 'react';
import {
  Lightbulb,
  Plus,
  Pencil,
  Trash2,
  Search,
  Clock,
  Lock,
  X,
} from 'lucide-react';
import { IDEA_CATEGORIES } from '../data/sampleData.js';

/**
 * [콘텐츠 초고 & 아이디어 보드 컴포넌트]
 * 향후 논문 구상, 학부/대학원 강의 자료, 대중 과학 칼럼 등의 초고를 정리하는 공간입니다.
 * 관리자 모드를 켜면 새 아이디어를 바로 작성하고 수정·삭제할 수 있습니다.
 */

const STATUS_STYLES = {
  '아이디어 구상': 'bg-slate-100 text-slate-700 ring-slate-200',
  '초고 작성 중': 'bg-sky-50 text-sky-700 ring-sky-200',
  '검토 대기': 'bg-amber-50 text-amber-800 ring-amber-200',
  완료: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
};

export default function IdeaBoard({
  ideas,
  isAdmin,
  onOpenCreateModal,
  onOpenEditModal,
  onDeleteIdea,
  onEnableAdmin,
}) {
  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredIdeas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ideas.filter((item) => {
      const matchesCategory =
        selectedCategory === '전체' || item.category === selectedCategory;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q));
      return matchesCategory && matchesQuery;
    });
  }, [ideas, selectedCategory, searchQuery]);

  return (
    <section className="space-y-6">
      {/* 섹션 헤더 */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
            <Lightbulb className="h-3.5 w-3.5 text-amber-600" />
            Content & Draft Studio
          </span>
          <h2 className="mt-2 text-xl sm:text-2xl font-bold text-slate-900">
            콘텐츠 초고 & 아이디어
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            차기 리뷰 논문 구상, 물리·분석화학 강의안, 대중 과학 칼럼 아이디어를 자유롭게 기록하고 발전시켜 보세요.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={onOpenCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 transition shrink-0"
          >
            <Plus className="h-4 w-4" />
            새 아이디어 작성
          </button>
        )}
      </div>

      {/* 방문자 모드일 때 권한 분리 안내 배너 */}
      {!isAdmin && (
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-100/80 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
            <p className="text-xs sm:text-sm text-slate-700">
              현재 <strong>방문자 모드</strong>입니다. 공개된 아이디어 목록을 열람·검색할 수 있으며, 새 글 작성·수정·삭제는{' '}
              <strong>관리자 모드</strong>에서만 가능합니다.
            </p>
          </div>
          <button
            type="button"
            onClick={onEnableAdmin}
            className="shrink-0 self-start sm:self-auto rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700 transition"
          >
            관리자 모드 체험하기
          </button>
        </div>
      )}

      {/* 카테고리 필터 + 검색창 */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {['전체', ...IDEA_CATEGORIES].map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="아이디어 제목, 내용 검색..."
            className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2 pl-9 pr-9 text-sm outline-none focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-500/20"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-200"
              aria-label="검색어 지우기"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 아이디어 목록 */}
      {filteredIdeas.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <p className="text-base font-semibold text-slate-700">
            표시할 아이디어 초고가 없습니다.
          </p>
          <p className="mt-1 text-sm text-slate-500">
            필터를 변경하거나 관리자 모드에서 새 아이디어를 작성해 보세요.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredIdeas.map((idea) => {
            const statusClass =
              STATUS_STYLES[idea.status] || 'bg-slate-100 text-slate-700 ring-slate-200';
            return (
              <article
                key={idea.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm transition hover:border-teal-300 hover:shadow-md"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-slate-900 px-2.5 py-0.5 text-xs font-semibold text-white">
                      {idea.category}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${statusClass}`}
                    >
                      {idea.status}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                      <Clock className="h-3.5 w-3.5" />
                      최근 수정: {idea.updatedAt}
                    </span>
                  </div>

                  {isAdmin && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onOpenEditModal(idea)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        수정
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteIdea(idea.id, idea.title)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        삭제
                      </button>
                    </div>
                  )}
                </div>

                <h3 className="mt-3 text-lg font-bold text-slate-900">{idea.title}</h3>

                <div className="mt-3 rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700 whitespace-pre-line border border-slate-100">
                  {idea.content}
                </div>

                {idea.tags && idea.tags.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {idea.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
