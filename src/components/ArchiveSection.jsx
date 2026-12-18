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
 * Firestore에 저장된 연구 자료를 실시간으로 카드 형태로 보여줍니다.
 * - 방문자: 공개(isPublic: true) 자료만 열람 및 검색
 * - 관리자: 비공개 자료 포함 전체 열람 + 등록·수정·삭제·공개여부 전환 + 초기 샘플 데이터 채우기
 */

const CATEGORY_STYLES = {
  '학술 논문': 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  '실험 노트': 'bg-teal-50 text-teal-700 ring-teal-200',
  '발표 슬라이드': 'bg-amber-50 text-amber-800 ring-amber-200',
  '프로토콜/데이터': 'bg-sky-50 text-sky-700 ring-sky-200',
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
      {/* 섹션 소개 & 관리자 전용 버튼 영역 */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
            <FileText className="h-3.5 w-3.5 text-teal-600" />
            Research Repository
          </span>
          <h2 className="mt-2 text-xl sm:text-2xl font-bold text-slate-900">
            연구 자료 아카이브
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            논문 원문(DOI), 분광·전기화학 실험 노트, 학술대회 발표 슬라이드를 클라우드에 저장하고 태그별로 빠르게 찾아보세요.
          </p>
        </div>

        {isAdmin && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenCreateModal}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 transition"
            >
              <Plus className="h-4 w-4" />
              새 자료 등록
            </button>
          </div>
        )}
      </div>

      {/* 검색창 및 태그 필터 바 */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm space-y-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="논문 제목, 요약, 키워드(예: 전기촉매, XAS, OER)로 검색..."
            className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-500/20 transition"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
              aria-label="검색어 지우기"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* 태그 필터 목록 */}
        <div className="flex items-start gap-2">
          <div className="flex items-center gap-1 pt-1.5 text-xs font-semibold text-slate-500 shrink-0">
            <Tag className="h-3.5 w-3.5" />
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
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    isSelected
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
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
      <div className="flex items-center justify-between text-xs sm:text-sm text-slate-500 px-1">
        <span>
          총 <strong className="font-semibold text-slate-900">{filteredArchives.length}</strong>건의 연구 자료
          {selectedTag !== '전체' && (
            <span className="ml-1 text-teal-700 font-medium">(#{selectedTag})</span>
          )}
        </span>
        {(searchQuery || selectedTag !== '전체') && (
          <button
            type="button"
            onClick={handleClearFilters}
            className="text-xs font-semibold text-teal-700 hover:underline"
          >
            필터 초기화
          </button>
        )}
      </div>

      {/* 로딩 / 빈 상태 / 연구 자료 카드 그리드 */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-slate-500">
          <Loader2 className="h-7 w-7 animate-spin text-teal-600" />
          <p className="mt-3 text-sm font-medium">Firestore에서 연구 자료를 불러오는 중입니다...</p>
        </div>
      ) : archives.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center space-y-3">
          <p className="text-base font-bold text-slate-800">
            아직 등록된 연구 자료가 없습니다.
          </p>
          {isAdmin ? (
            <>
              <p className="text-sm text-slate-500">
                아래 버튼을 눌러 화학 연구 샘플 자료 4건을 한 번에 Firestore에 채워 넣거나, 직접 새 자료를 등록해 보세요.
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={onSeedSampleArchives}
                  disabled={isSeeding}
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 disabled:opacity-60 transition"
                >
                  {isSeeding ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  <span>{isSeeding ? '샘플 채우는 중...' : '초기 샘플 데이터 채우기'}</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenCreateModal}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition"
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
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <p className="text-base font-semibold text-slate-700">
            조건에 맞는 연구 자료가 없습니다.
          </p>
          <p className="mt-1 text-sm text-slate-500">
            검색어를 바꾸거나 다른 태그를 선택해 보세요.
          </p>
          <button
            type="button"
            onClick={handleClearFilters}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition"
          >
            전체 자료 다시 보기
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filteredArchives.map((item) => {
            const badgeStyle =
              CATEGORY_STYLES[item.category] || 'bg-slate-100 text-slate-700 ring-slate-200';
            const isPublic = item.isPublic !== false;
            return (
              <article
                key={item.id}
                className={`group flex flex-col justify-between rounded-2xl border bg-white p-5 sm:p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                  isPublic
                    ? 'border-slate-200 hover:border-teal-300'
                    : 'border-amber-200/80 bg-amber-50/20 hover:border-amber-300'
                }`}
              >
                <div>
                  {/* 카드 상단: 카테고리, 공개 여부, 날짜, (관리자 전용 버튼) */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${badgeStyle}`}
                      >
                        {item.category}
                      </span>

                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => onToggleVisibility(item.id, !isPublic)}
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold ring-1 ring-inset transition ${
                            isPublic
                              ? 'bg-emerald-50 text-emerald-700 ring-emerald-200 hover:bg-emerald-100'
                              : 'bg-amber-50 text-amber-800 ring-amber-200 hover:bg-amber-100'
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

                      <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                        <Calendar className="h-3.5 w-3.5" />
                        {item.date}
                      </span>
                    </div>

                    {isAdmin && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onOpenEditModal(item)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-900 transition"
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
                  <h3 className="mt-3 text-lg font-bold leading-snug text-slate-900 group-hover:text-teal-800 transition-colors">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600 whitespace-pre-line">
                    {item.summary}
                  </p>
                </div>

                {/* 하단: 태그 + 외부 링크 열기 버튼 */}
                <div className="mt-5 space-y-4 pt-4 border-t border-slate-100">
                  <div className="flex flex-wrap gap-1.5">
                    {(item.tags || []).map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setSelectedTag(tag)}
                        className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 hover:bg-teal-50 hover:text-teal-700 transition"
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
                      className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-800 hover:border-teal-600 hover:bg-teal-600 hover:text-white transition"
                    >
                      <span>{item.linkLabel || '외부 자료 링크 열기'}</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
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
