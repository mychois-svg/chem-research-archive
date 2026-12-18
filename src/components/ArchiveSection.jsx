import React, { useMemo, useState } from 'react';
import {
  Search,
  ExternalLink,
  Plus,
  Pencil,
  Trash2,
  Calendar,
  X,
  Globe,
  Lock,
  Sparkles,
  Loader2,
  Info,
} from 'lucide-react';
import { RESEARCH_AREA_NAMES } from '../data/sampleData.js';

/**
 * [공개 논문 아카이브 컴포넌트]
 * 외부 방문자에게는 공개(isPublic: true)된 논문·발표 자료를 깔끔한 학술 목록으로 제공하고,
 * 연구실 멤버 및 교수에게는 등록·수정·(교수 전용)삭제 및 공개/비공개 전환 기능을 제공합니다.
 */
export default function ArchiveSection({
  archives,
  isLoading,
  role,
  isSeeding,
  onOpenCreateModal,
  onOpenEditModal,
  onToggleVisibility,
  onDeleteArchive,
  onSeedExampleArchives,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedArea, setSelectedArea] = useState('전체');

  const isAdmin = role === 'admin';
  const isAuthorized = role === 'admin' || role === 'member';

  const hasSampleItems = useMemo(
    () => archives.some((item) => item.isSample === true),
    [archives]
  );

  const filteredArchives = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return archives.filter((item) => {
      const matchesArea =
        selectedArea === '전체' || item.researchArea === selectedArea;
      const matchesQuery =
        !q ||
        (item.title || '').toLowerCase().includes(q) ||
        (item.authors || '').toLowerCase().includes(q) ||
        (item.journal || '').toLowerCase().includes(q) ||
        (item.summary || '').toLowerCase().includes(q) ||
        (item.tags || []).some((t) => t.toLowerCase().includes(q));
      return matchesArea && matchesQuery;
    });
  }, [archives, searchQuery, selectedArea]);

  return (
    <section className="space-y-6">
      {/* 섹션 헤더 */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-navy-600">
            Public Publications & Archive
          </p>
          <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-navy-900">
            공개 논문 아카이브
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            최명룡 교수 연구실의 주요 학술 논문, 학술대회 발표 및 공개 연구 자료를 연구 분야별로 검색하고 열람할 수 있습니다.
          </p>
        </div>

        {isAuthorized && (
          <button
            type="button"
            onClick={onOpenCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-navy-800 transition shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>새 논문 / 자료 등록</span>
          </button>
        )}
      </div>

      {/* 예시 자료 포함 안내 배너 */}
      {hasSampleItems && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs sm:text-sm text-amber-950">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <p>
            <strong>예시 자료 안내:</strong> <span className="rounded bg-amber-100 px-1.5 py-0.5 font-semibold">예시 자료</span> 배지가 표시된 항목은 실제 연구 실적이 아닌 화면 구성 확인용 템플릿입니다. 실제 논문 정보로 수정하거나 삭제하여 사용해 주세요.
          </p>
        </div>
      )}

      {/* 검색창 및 5대 연구 분야 필터 */}
      <div className="rounded-xl border border-slate-200 bg-navy-50/40 p-4 sm:p-5 space-y-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="논문 제목, 저자, 학술지명, 키워드(예: PLAL, Raman, IC-XAS)로 검색..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-navy-800 focus:ring-2 focus:ring-navy-900/10"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="검색어 지우기"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {['전체', ...RESEARCH_AREA_NAMES].map((area) => {
            const active = selectedArea === area;
            return (
              <button
                key={area}
                type="button"
                onClick={() => setSelectedArea(area)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-navy-900 text-white'
                    : 'border border-slate-200 bg-white text-slate-600 hover:border-navy-600 hover:text-navy-900'
                }`}
              >
                {area}
              </button>
            );
          })}
        </div>
      </div>

      {/* 건수 표시 */}
      <div className="flex items-center justify-between text-xs sm:text-sm text-slate-500">
        <span>
          검색 결과 <strong className="font-semibold text-navy-900">{filteredArchives.length}</strong>건
        </span>
        {(searchQuery || selectedArea !== '전체') && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedArea('전체');
            }}
            className="text-xs font-semibold text-navy-700 hover:underline"
          >
            필터 초기화
          </button>
        )}
      </div>

      {/* 본문 영역 */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white py-16 text-slate-500">
          <Loader2 className="h-7 w-7 animate-spin text-navy-800" />
          <p className="mt-3 text-sm">논문 아카이브를 불러오는 중입니다...</p>
        </div>
      ) : archives.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center space-y-3">
          <p className="text-base font-bold text-navy-900">
            아직 등록된 논문 아카이브가 없습니다.
          </p>
          {isAuthorized ? (
            <>
              <p className="text-sm text-slate-500">
                실제 연구실 논문을 바로 등록하거나, 화면 확인용 예시 자료(명확히 예시 표시됨)를 불러와 체험할 수 있습니다.
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={onOpenCreateModal}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-800 transition"
                >
                  <Plus className="h-4 w-4" />
                  실제 논문 등록하기
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={onSeedExampleArchives}
                    disabled={isSeeding}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60 transition"
                  >
                    {isSeeding ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Sparkles className="h-4 w-4 text-navy-700" />
                    )}
                    <span>예시 자료 불러오기 (화면 확인용)</span>
                  </button>
                )}
              </div>
            </>
          ) : (
            <p className="text-sm text-slate-500">
              공개 논문 자료가 등록되면 이곳에 실시간으로 표시됩니다.
            </p>
          )}
        </div>
      ) : filteredArchives.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <p className="text-sm font-semibold text-slate-700">조건에 맞는 자료가 없습니다.</p>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
          {filteredArchives.map((item) => {
            const isPublic = item.isPublic !== false;
            return (
              <article
                key={item.id}
                className={`p-6 transition hover:bg-navy-50/25 ${
                  !isPublic ? 'bg-slate-50/70' : ''
                }`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex flex-wrap items-center gap-2">
                    {item.isSample && (
                      <span className="inline-flex items-center rounded border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                        예시 자료
                      </span>
                    )}
                    <span className="rounded bg-navy-900 px-2.5 py-0.5 text-xs font-semibold text-white">
                      {item.category || '학술 논문'}
                    </span>
                    {item.researchArea && (
                      <span className="rounded border border-navy-200 bg-navy-50 px-2.5 py-0.5 text-xs font-medium text-navy-800">
                        {item.researchArea}
                      </span>
                    )}
                    {isAuthorized && (
                      <button
                        type="button"
                        onClick={() => isAdmin && onToggleVisibility(item.id, !isPublic)}
                        disabled={!isAdmin}
                        className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-medium border ${
                          isPublic
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                            : 'border-slate-300 bg-slate-100 text-slate-700'
                        } ${isAdmin ? 'cursor-pointer hover:opacity-80' : 'cursor-default'}`}
                        title={isAdmin ? '클릭하여 공개/비공개 전환' : '공개 상태'}
                      >
                        {isPublic ? <Globe className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                        <span>{isPublic ? '공개' : '비공개'}</span>
                      </button>
                    )}
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                      <Calendar className="h-3.5 w-3.5" />
                      {item.date}
                    </span>
                  </div>

                  {isAuthorized && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onOpenEditModal(item)}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 transition"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        수정
                      </button>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => onDeleteArchive(item.id, item.title)}
                          className="inline-flex items-center gap-1 rounded-md border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50 transition"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          삭제
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <h3 className="mt-3 text-lg font-bold leading-snug text-navy-900">
                  {item.title}
                </h3>

                {(item.authors || item.journal) && (
                  <p className="mt-1.5 text-xs sm:text-sm text-slate-600">
                    {item.authors && <span className="font-medium text-slate-800">{item.authors}</span>}
                    {item.authors && item.journal && <span className="mx-2 text-slate-300">|</span>}
                    {item.journal && <span className="italic text-navy-700">{item.journal}</span>}
                  </p>
                )}

                <p className="mt-2.5 text-sm leading-relaxed text-slate-600 whitespace-pre-line">
                  {item.summary}
                </p>

                <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap gap-1.5">
                    {(item.tags || []).map((tag) => (
                      <span
                        key={tag}
                        className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs text-slate-600"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>

                  {item.linkUrl && (
                    <a
                      href={item.linkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-navy-900 px-3.5 py-1.5 text-xs font-semibold text-navy-900 hover:bg-navy-900 hover:text-white transition shrink-0"
                    >
                      <span>{item.linkLabel || '원문 / DOI 링크 열기'}</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
