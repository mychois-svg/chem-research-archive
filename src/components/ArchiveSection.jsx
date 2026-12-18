import React, { useMemo, useState } from 'react';
import {
  Search,
  ExternalLink,
  Plus,
  Pencil,
  Trash2,
  Calendar,
  Tag,
  X,
  FileText,
  Globe,
  Lock,
  Sparkles,
  Loader2,
} from 'lucide-react';

/**
 * [연구 자료 아카이브 컴포넌트]
 * 선명한 블루 & 골든 옐로우 학술 테마로 Firestore 연구 자료를 실시간으로 보여줍니다.
 * - 방문자: 공개(isPublic: true) 자료만 열람 및 검색
 * - 관리자: 비공개 자료 포함 전체 열람 + 등록·수정·삭제·공개여부 전환 + 초기 샘플 데이터 채우기
 */

const CATEGORY_STYLES = {
  '학술 논문': {
    badge: 'bg-blue-100 text-blue-800 ring-blue-300',
    bar: 'from-blue-600 to-indigo-500',
  },
  '실험 노트': {
    badge: 'bg-sky-100 text-sky-800 ring-sky-300',
    bar: 'from-sky-500 to-blue-500',
  },
  '발표 슬라이드': {
    badge: 'bg-amber-100 text-amber-900 ring-amber-300',
    bar: 'from-amber-400 to-yellow-500',
  },
  '프로토콜/데이터': {
    badge: 'bg-indigo-100 text-indigo-800 ring-indigo-300',
    bar: 'from-indigo-500 to-blue-600',
  },
};

export default function ArchiveSection({
  archives,
  isLoading,
  isAdmin,
  isSeeding,
  onOpenCreateModal,
  onOpenEditModal,
  onToggleVisibility,
  onDeleteArchive,
  onSeedSampleArchives,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('전체');

  // 등록된 모든 자료에서 중복 없이 태그 목록을 추출합니다.
  const allTags = useMemo(() => {
    const tagSet = new Set();
    archives.forEach((item) => {
      (item.tags || []).forEach((tag) => tagSet.add(tag));
    });
    return ['전체', ...Array.from(tagSet)];
  }, [archives]);

  // 검색어와 선택된 태그에 맞는 자료만 걸러냅니다.
  const filteredArchives = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return archives.filter((item) => {
      const tags = item.tags || [];
      const matchesTag = selectedTag === '전체' || tags.includes(selectedTag);
      const matchesQuery =
        !q ||
        (item.title || '').toLowerCase().includes(q) ||
        (item.summary || '').toLowerCase().includes(q) ||
        (item.category || '').toLowerCase().includes(q) ||
        tags.some((t) => t.toLowerCase().includes(q));
      return matchesTag && matchesQuery;
    });
  }, [archives, searchQuery, selectedTag]);

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedTag('전체');
  };

  return (
    <section className="space-y-6">
      {/* 섹션 소개 배너 (선명한 블루 + 옐로우 포인트) */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 via-blue-600 to-sky-600 p-6 sm:p-7 text-white shadow-lg shadow-blue-900/15">
        <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-amber-300/25 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-12 left-1/3 h-36 w-36 rounded-full bg-sky-300/20 blur-2xl" />

        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3 py-1 text-xs font-extrabold text-blue-950 shadow-sm">
              <FileText className="h-3.5 w-3.5" />
              Research Repository
            </span>
            <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              연구 자료 아카이브
            </h2>
            <p className="mt-1.5 text-sm text-blue-100 max-w-2xl">
              논문 원문(DOI), 분광·전기화학 실험 노트, 학술대회 발표 슬라이드를 클라우드에 저장하고 태그별로 빠르게 찾아보세요.
            </p>
          </div>

          {isAdmin && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenCreateModal}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-extrabold text-blue-950 shadow-md shadow-blue-950/20 hover:bg-amber-300 transition"
              >
                <Plus className="h-4 w-4 stroke-[2.5]" />
                새 자료 등록
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 검색창 및 태그 필터 바 */}
      <div className="rounded-2xl border-2 border-blue-100 bg-white p-4 sm:p-5 shadow-sm space-y-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="논문 제목, 요약, 키워드(예: 전기촉매, XAS, OER)로 검색..."
            className="w-full rounded-xl border border-blue-200 bg-blue-50/40 py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/15 transition"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-blue-100 hover:text-blue-700"
              aria-label="검색어 지우기"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* 태그 필터 목록 */}
        <div className="flex items-start gap-2">
          <div className="flex items-center gap-1 pt-1.5 text-xs font-bold text-blue-800 shrink-0">
            <Tag className="h-3.5 w-3.5 text-amber-500" />
            <span>태그:</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {allTags.map((tag) => {
              const isSelected = selectedTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(tag)}
                  className={`rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                    isSelected
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30 ring-2 ring-amber-300'
                      : 'bg-blue-50 text-blue-800 hover:bg-amber-100 hover:text-amber-950'
                  }`}
                >
                  {tag === '전체' ? '전체 보기' : `#${tag}`}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 필터링 결과 건수 안내 */}
      <div className="flex items-center justify-between text-xs sm:text-sm text-slate-600 px-1">
        <span>
          총 <strong className="font-bold text-blue-700">{filteredArchives.length}</strong>건의 연구 자료
          {selectedTag !== '전체' && (
            <span className="ml-1.5 rounded-md bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-900">
              #{selectedTag}
            </span>
          )}
        </span>
        {(searchQuery || selectedTag !== '전체') && (
          <button
            type="button"
            onClick={handleClearFilters}
            className="text-xs font-bold text-blue-700 hover:underline"
          >
            필터 초기화
          </button>
        )}
      </div>

      {/* 로딩 / 빈 상태 / 연구 자료 카드 그리드 */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-blue-100 bg-white px-6 py-16 text-blue-700">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <p className="mt-3 text-sm font-semibold">Firestore에서 연구 자료를 불러오는 중입니다...</p>
        </div>
      ) : archives.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-blue-200 bg-white px-6 py-14 text-center space-y-3">
          <p className="text-base font-bold text-blue-950">
            아직 등록된 연구 자료가 없습니다.
          </p>
          {isAdmin ? (
            <>
              <p className="text-sm text-slate-600">
                아래 버튼을 눌러 화학 연구 샘플 자료 4건을 한 번에 Firestore에 채워 넣거나, 직접 새 자료를 등록해 보세요.
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={onSeedSampleArchives}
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
                  직접 새 자료 등록
                </button>
              </div>
            </>
          ) : (
            <p className="text-sm text-slate-500">
              관리자가 공개 연구 자료를 등록하면 이곳에 실시간으로 표시됩니다.
            </p>
          )}
        </div>
      ) : filteredArchives.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-blue-200 bg-white px-6 py-14 text-center">
          <p className="text-base font-bold text-blue-950">
            조건에 맞는 연구 자료가 없습니다.
          </p>
          <p className="mt-1 text-sm text-slate-500">
            검색어를 바꾸거나 다른 태그를 선택해 보세요.
          </p>
          <button
            type="button"
            onClick={handleClearFilters}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 transition"
          >
            전체 자료 다시 보기
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filteredArchives.map((item) => {
            const style = CATEGORY_STYLES[item.category] || {
              badge: 'bg-blue-100 text-blue-800 ring-blue-200',
              bar: 'from-blue-500 to-sky-500',
            };
            const isPublic = item.isPublic !== false;
            return (
              <article
                key={item.id}
                className={`group relative overflow-hidden flex flex-col justify-between rounded-2xl border-2 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg ${
                  isPublic
                    ? 'border-blue-100 hover:border-blue-400 hover:shadow-blue-900/10'
                    : 'border-amber-300 bg-amber-50/25 hover:border-amber-400 hover:shadow-amber-900/10'
                }`}
              >
                {/* 상단 컬러 포인트 바 */}
                <div className={`h-1.5 w-full bg-gradient-to-r ${style.bar}`} />

                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                  <div>
                    {/* 카드 상단: 카테고리, 공개 여부, 날짜, (관리자 전용 버튼) */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-lg px-2.5 py-0.5 text-xs font-bold ring-1 ring-inset ${style.badge}`}
                        >
                          {item.category}
                        </span>

                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => onToggleVisibility(item.id, !isPublic)}
                            className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-xs font-bold ring-1 ring-inset transition ${
                              isPublic
                                ? 'bg-emerald-50 text-emerald-700 ring-emerald-300 hover:bg-emerald-100'
                                : 'bg-amber-100 text-amber-900 ring-amber-400 hover:bg-amber-200'
                            }`}
                            title="클릭하여 공개/비공개 상태 전환"
                          >
                            {isPublic ? (
                              <>
                                <Globe className="h-3 w-3" />
                                공개
                              </>
                            ) : (
                              <>
                                <Lock className="h-3 w-3" />
                                비공개
                              </>
                            )}
                          </button>
                        )}

                        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                          <Calendar className="h-3.5 w-3.5 text-blue-500" />
                          {item.date}
                        </span>
                      </div>

                      {isAdmin && (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => onOpenEditModal(item)}
                            className="rounded-lg p-1.5 text-blue-400 hover:bg-blue-50 hover:text-blue-700 transition"
                            title="자료 수정"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteArchive(item.id, item.title)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition"
                            title="자료 삭제"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* 제목 & 요약 */}
                    <h3 className="mt-3 text-lg font-extrabold leading-snug text-slate-900 group-hover:text-blue-700 transition-colors">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600 whitespace-pre-line">
                      {item.summary}
                    </p>
                  </div>

                  {/* 하단: 태그 + 외부 링크 열기 버튼 */}
                  <div className="mt-5 space-y-4 pt-4 border-t border-blue-50">
                    <div className="flex flex-wrap gap-1.5">
                      {(item.tags || []).map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => setSelectedTag(tag)}
                          className="rounded-md bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 hover:bg-amber-200 hover:text-blue-950 transition"
                        >
                          #{tag}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center justify-end">
                      <a
                        href={item.linkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-xs sm:text-sm font-bold text-blue-800 hover:border-blue-600 hover:bg-blue-600 hover:text-white transition"
                      >
                        <span>{item.linkLabel || '외부 자료 링크 열기'}</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
