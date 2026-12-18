import React, { useMemo, useState } from 'react';
import {
  Lightbulb,
  Plus,
  Pencil,
  Trash2,
  Search,
  Clock,
  Lock,
  Globe,
  X,
  LogIn,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { IDEA_CATEGORIES } from '../data/sampleData.js';

/**
 * [콘텐츠 초고 & 아이디어 보드 컴포넌트]
 * 따뜻한 노란색(골든 옐로우)과 선명한 파란색 조합으로 아이디어·초고를 관리하는 보드입니다.
 */

const STATUS_STYLES = {
  '아이디어 구상': 'bg-amber-100 text-amber-900 ring-amber-300',
  '초고 작성 중': 'bg-blue-100 text-blue-800 ring-blue-300',
  '검토 대기': 'bg-sky-100 text-sky-800 ring-sky-300',
  완료: 'bg-emerald-100 text-emerald-800 ring-emerald-300',
};

export default function IdeaBoard({
  ideas,
  isLoading,
  user,
  isAdmin,
  isSeeding,
  onOpenCreateModal,
  onOpenEditModal,
  onToggleVisibility,
  onDeleteIdea,
  onLogin,
  onSeedSampleIdeas,
}) {
  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredIdeas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ideas.filter((item) => {
      const tags = item.tags || [];
      const matchesCategory =
        selectedCategory === '전체' || item.category === selectedCategory;
      const matchesQuery =
        !q ||
        (item.title || '').toLowerCase().includes(q) ||
        (item.content || '').toLowerCase().includes(q) ||
        tags.some((t) => t.toLowerCase().includes(q));
      return matchesCategory && matchesQuery;
    });
  }, [ideas, selectedCategory, searchQuery]);

  return (
    <section className="space-y-6">
      {/* 섹션 헤더 배너 (따뜻한 노란색 + 파란색 포인트) */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-300 p-6 sm:p-7 text-blue-950 shadow-lg shadow-amber-900/10">
        <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-white/35 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-10 left-1/4 h-36 w-36 rounded-full bg-blue-500/15 blur-2xl" />

        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-800 px-3 py-1 text-xs font-extrabold text-amber-300 shadow-sm">
              <Lightbulb className="h-3.5 w-3.5" />
              Content & Draft Studio
            </span>
            <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight text-blue-950">
              콘텐츠 초고 & 아이디어
            </h2>
            <p className="mt-1.5 text-sm font-medium text-blue-950/80 max-w-2xl">
              차기 리뷰 논문 구상, 물리·분석화학 강의안, 대중 과학 칼럼 아이디어를 공개 또는 비공개 초고로 자유롭게 기록해 보세요.
            </p>
          </div>

          {isAdmin && (
            <button
              type="button"
              onClick={onOpenCreateModal}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-extrabold text-white shadow-md shadow-blue-900/20 hover:bg-blue-800 transition shrink-0"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              새 아이디어 작성
            </button>
          )}
        </div>
      </div>

      {/* 방문자 모드 안내 배너 */}
      {!isAdmin && (
        <div className="flex flex-col gap-3 rounded-2xl border-2 border-blue-200 bg-blue-50/80 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
            <p className="text-xs sm:text-sm text-blue-950">
              {user ? (
                <>
                  <strong>방문자 열람 모드입니다 (관리자 권한 없음).</strong> 공개된 아이디어만 열람할 수 있으며, 작성·수정·삭제는 지정된 관리자 계정만 가능합니다.
                </>
              ) : (
                <>
                  현재 <strong>방문자 모드</strong>입니다. 공개 설정된 아이디어만 열람할 수 있으며, 관리자 Google 계정으로 로그인하면 비공개 초고 열람 및 글 작성이 가능합니다.
                </>
              )}
            </p>
          </div>
          {!user && (
            <button
              type="button"
              onClick={onLogin}
              className="inline-flex shrink-0 self-start sm:self-auto items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-bold text-white hover:bg-blue-800 transition"
            >
              <LogIn className="h-3.5 w-3.5 text-amber-300" />
              관리자 Google 로그인
            </button>
          )}
        </div>
      )}

      {/* 카테고리 필터 + 검색창 */}
      <div className="flex flex-col gap-3 rounded-2xl border-2 border-amber-200/80 bg-white p-4 sm:p-5 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {['전체', ...IDEA_CATEGORIES].map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  active
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30 ring-2 ring-amber-300'
                    : 'bg-amber-50 text-amber-950 hover:bg-blue-50 hover:text-blue-800'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="아이디어 제목, 내용 검색..."
            className="w-full rounded-xl border border-blue-200 bg-blue-50/40 py-2 pl-9 pr-9 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/15"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-blue-100 hover:text-blue-700"
              aria-label="검색어 지우기"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 로딩 / 빈 상태 / 아이디어 목록 */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-amber-200 bg-white px-6 py-16 text-blue-700">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <p className="mt-3 text-sm font-semibold">Firestore에서 아이디어 목록을 불러오는 중입니다...</p>
        </div>
      ) : ideas.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-amber-300 bg-white px-6 py-14 text-center space-y-3">
          <p className="text-base font-bold text-blue-950">
            아직 등록된 아이디어 초고가 없습니다.
          </p>
          {isAdmin ? (
            <>
              <p className="text-sm text-slate-600">
                아래 버튼을 눌러 샘플 아이디어 3건(공개 2건 + 비공개 1건)을 Firestore에 바로 채워 넣거나 새 글을 작성해 보세요.
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={onSeedSampleIdeas}
                  disabled={isSeeding}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-600/20 hover:bg-blue-700 disabled:opacity-60 transition"
                >
                  {isSeeding ? (
                    <Loader2 className="h-4 w-4 animate-spin text-amber-300" />
                  ) : (
                    <Sparkles className="h-4 w-4 text-amber-300" />
                  )}
                  <span>{isSeeding ? '샘플 채우는 중...' : '초기 샘플 데이터 채우기'}</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenCreateModal}
                  className="inline-flex items-center gap-1.5 rounded-xl border-2 border-amber-400 bg-amber-50 px-4 py-2 text-sm font-bold text-blue-950 hover:bg-amber-100 transition"
                >
                  <Plus className="h-4 w-4" />
                  직접 새 아이디어 작성
                </button>
              </div>
            </>
          ) : (
            <p className="text-sm text-slate-500">
              관리자가 공개 아이디어를 등록하면 이곳에 실시간으로 표시됩니다.
            </p>
          )}
        </div>
      ) : filteredIdeas.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-amber-300 bg-white px-6 py-14 text-center">
          <p className="text-base font-bold text-blue-950">
            조건에 맞는 아이디어 초고가 없습니다.
          </p>
          <p className="mt-1 text-sm text-slate-500">
            검색어나 카테고리 필터를 변경해 보세요.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredIdeas.map((idea) => {
            const statusClass =
              STATUS_STYLES[idea.status] || 'bg-blue-50 text-blue-800 ring-blue-200';
            const isPublic = idea.isPublic !== false;
            return (
              <article
                key={idea.id}
                className={`rounded-2xl border-2 border-l-8 bg-white p-5 sm:p-6 shadow-sm transition hover:shadow-md ${
                  isPublic
                    ? 'border-blue-100 border-l-blue-600 hover:border-blue-300'
                    : 'border-amber-200 border-l-amber-400 bg-amber-50/20 hover:border-amber-300'
                }`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-blue-700 px-2.5 py-0.5 text-xs font-bold text-white">
                      {idea.category}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-lg px-2.5 py-0.5 text-xs font-bold ring-1 ring-inset ${statusClass}`}
                    >
                      {idea.status}
                    </span>

                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => onToggleVisibility(idea.id, !isPublic)}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-0.5 text-xs font-bold ring-1 ring-inset transition ${
                          isPublic
                            ? 'bg-emerald-50 text-emerald-700 ring-emerald-300 hover:bg-emerald-100'
                            : 'bg-amber-100 text-amber-900 ring-amber-400 hover:bg-amber-200'
                        }`}
                        title="클릭하여 공개/비공개 전환"
                      >
                        {isPublic ? (
                          <>
                            <Globe className="h-3 w-3" />
                            공개
                          </>
                        ) : (
                          <>
                            <Lock className="h-3 w-3" />
                            비공개 초고
                          </>
                        )}
                      </button>
                    )}

                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                      <Clock className="h-3.5 w-3.5 text-blue-500" />
                      최근 수정: {idea.updatedAt}
                    </span>
                  </div>

                  {isAdmin && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onOpenEditModal(idea)}
                        className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50/60 px-2.5 py-1.5 text-xs font-bold text-blue-800 hover:bg-blue-100 transition"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        수정
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteIdea(idea.id, idea.title)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 transition"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        삭제
                      </button>
                    </div>
                  )}
                </div>

                <h3 className="mt-3 text-lg font-extrabold text-slate-900">{idea.title}</h3>

                <div className="mt-3 rounded-xl bg-gradient-to-br from-blue-50/60 to-amber-50/50 p-4 text-sm leading-relaxed text-slate-800 whitespace-pre-line border border-blue-100/80">
                  {idea.content}
                </div>

                {idea.tags && idea.tags.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {idea.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-amber-100/80 px-2.5 py-0.5 text-xs font-semibold text-amber-950"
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
