import React, { useMemo, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Users,
  Target,
  Clock,
  Sparkles,
  Loader2,
  Info,
  Search,
} from 'lucide-react';
import { RESEARCH_AREA_NAMES } from '../data/sampleData.js';

/**
 * [학생별 연구 진행 상황 보드 컴포넌트 — 연구실 내부 전용]
 * 대학원생·학부연구생·박사후연구원별 담당 연구 주제, 진행률(%), 최근 실험 현황, 다음 목표를 추적합니다.
 */

const STATUS_BADGE = {
  '정상 진행': 'bg-emerald-50 text-emerald-800 border-emerald-200',
  '집중 실험': 'bg-navy-50 text-navy-900 border-navy-200',
  '데이터 분석': 'bg-sky-50 text-sky-800 border-sky-200',
  '논문 정리': 'bg-indigo-50 text-indigo-800 border-indigo-200',
  '피드백 필요': 'bg-amber-50 text-amber-900 border-amber-300',
};

export default function StudentProgressBoard({
  items,
  isLoading,
  role,
  isSeeding,
  onOpenCreateModal,
  onOpenEditModal,
  onDeleteItem,
  onSeedExamples,
}) {
  const [selectedArea, setSelectedArea] = useState('전체');
  const [searchQuery, setSearchQuery] = useState('');

  const isAdmin = role === 'admin';
  const hasSamples = useMemo(() => items.some((i) => i.isSample === true), [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchesArea = selectedArea === '전체' || item.researchArea === selectedArea;
      const matchesQ =
        !q ||
        (item.studentName || '').toLowerCase().includes(q) ||
        (item.projectTitle || '').toLowerCase().includes(q) ||
        (item.recentUpdate || '').toLowerCase().includes(q);
      return matchesArea && matchesQ;
    });
  }, [items, selectedArea, searchQuery]);

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-navy-600">
            <Users className="h-3.5 w-3.5" />
            <span>Lab Members · Research Progress Tracker</span>
          </div>
          <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-navy-900">
            학생별 연구 진행 상황
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            연구원별 담당 과제, 실험 진척도, 최근 분석 결과 및 다음 마일스톤을 한눈에 공유하고 점검합니다.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-800 transition shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>진행 현황 등록</span>
        </button>
      </div>

      {hasSamples && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs sm:text-sm text-amber-950">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <p>
            <strong>예시 자료 표시:</strong> <span className="rounded bg-amber-100 px-1.5 py-0.5 font-semibold">예시 자료</span> 항목은 실제 학생 기록이 아닌 체험용 템플릿입니다.
          </p>
        </div>
      )}

      {/* 필터 & 검색 */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-navy-50/40 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {['전체', ...RESEARCH_AREA_NAMES].map((area) => (
            <button
              key={area}
              type="button"
              onClick={() => setSelectedArea(area)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                selectedArea === area
                  ? 'bg-navy-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-navy-600 hover:text-navy-900'
              }`}
            >
              {area}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="학생 이름 또는 과제 검색..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-navy-800"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white py-16 text-slate-500">
          <Loader2 className="h-7 w-7 animate-spin text-navy-800" />
          <p className="mt-3 text-sm">학생별 연구 진행 현황을 불러오는 중입니다...</p>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center space-y-3">
          <p className="text-base font-bold text-navy-900">아직 등록된 학생 연구 현황이 없습니다.</p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={onOpenCreateModal}
              className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-800"
            >
              <Plus className="h-4 w-4" />
              학생 현황 등록하기
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={onSeedExamples}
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
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filteredItems.map((item) => {
            const percent = Math.max(0, Math.min(100, Number(item.progressPercent) || 0));
            const statusStyle = STATUS_BADGE[item.status] || 'bg-slate-100 text-slate-700 border-slate-200';
            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-sm hover:border-navy-600 transition"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {item.isSample && (
                        <span className="rounded border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                          예시 자료
                        </span>
                      )}
                      <span className="text-base font-bold text-navy-900">{item.studentName}</span>
                      <span className="rounded bg-navy-900 px-2 py-0.5 text-[11px] font-semibold text-white">
                        {item.degreeTrack}
                      </span>
                      <span className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${statusStyle}`}>
                        {item.status}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onOpenEditModal(item)}
                        className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-navy-900"
                        title="수정"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => onDeleteItem(item.id, item.studentName)}
                          className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          title="삭제"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="mt-1.5 text-xs font-medium text-navy-700">{item.researchArea}</p>
                  <h3 className="mt-2 text-base font-bold text-slate-900 leading-snug">
                    {item.projectTitle}
                  </h3>

                  {/* 진행률 바 */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-medium text-slate-600">연구 진행률</span>
                      <span className="font-bold text-navy-900">{percent}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-navy-900 transition-all duration-300"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-4 rounded-lg border border-slate-100 bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-700 whitespace-pre-line">
                    {item.recentUpdate}
                  </div>
                </div>

                <div className="mt-4 space-y-2 border-t border-slate-100 pt-3.5">
                  {item.nextMilestone && (
                    <div className="flex items-start gap-2 text-xs text-navy-900">
                      <Target className="mt-0.5 h-3.5 w-3.5 shrink-0 text-navy-700" />
                      <span>
                        <strong>다음 목표:</strong> {item.nextMilestone}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center gap-1 text-[11px] text-slate-400">
                    <Clock className="h-3 w-3" />
                    <span>최근 업데이트: {item.updatedAt}</span>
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
