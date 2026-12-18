import React, { useMemo, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  FileSpreadsheet,
  ExternalLink,
  Calendar,
  Sparkles,
  Loader2,
  Info,
} from 'lucide-react';
import { MANUSCRIPT_STAGES } from '../data/sampleData.js';

/**
 * [논문 투고 관리 파이프라인 컴포넌트 — 연구실 내부 전용]
 * 초고 작성 → 내부 검토 → 투고 완료 → 심사 중 → 수정(Revision) → 게재 확정 단계별로
 * 연구실 원고의 투고 일정, 타깃 저널, 리비전 마감일, 리뷰어 대응 메모를 관리합니다.
 */

const STAGE_STYLE = {
  '초고 작성 (Drafting)': 'bg-slate-100 text-slate-700 border-slate-200',
  '내부 검토 (Internal Review)': 'bg-navy-50 text-navy-800 border-navy-200',
  '투고 완료 (Submitted)': 'bg-sky-50 text-sky-800 border-sky-200',
  '심사 중 (Under Review)': 'bg-indigo-50 text-indigo-800 border-indigo-200',
  '수정 중 (Revision)': 'bg-amber-50 text-amber-900 border-amber-300',
  '게재 확정 (Accepted)': 'bg-emerald-50 text-emerald-800 border-emerald-200',
};

export default function ManuscriptPipeline({
  manuscripts,
  isLoading,
  role,
  isSeeding,
  onOpenCreateModal,
  onOpenEditModal,
  onDeleteManuscript,
  onSeedExamples,
}) {
  const [selectedStage, setSelectedStage] = useState('전체');
  const isAdmin = role === 'admin';
  const hasSamples = useMemo(() => manuscripts.some((m) => m.isSample === true), [manuscripts]);

  const stageCounts = useMemo(() => {
    const counts = {};
    MANUSCRIPT_STAGES.forEach((s) => {
      counts[s] = 0;
    });
    manuscripts.forEach((m) => {
      if (counts[m.stage] !== undefined) counts[m.stage] += 1;
    });
    return counts;
  }, [manuscripts]);

  const filtered = useMemo(() => {
    if (selectedStage === '전체') return manuscripts;
    return manuscripts.filter((m) => m.stage === selectedStage);
  }, [manuscripts, selectedStage]);

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-navy-600">
            <FileSpreadsheet className="h-3.5 w-3.5" />
            <span>Submission Pipeline · Manuscript Management</span>
          </div>
          <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-navy-900">
            논문 투고 관리
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            작성 중인 초고부터 투고·심사·리비전·게재 확정까지 연구실 전체 원고의 진행 상태를 단계별로 추적합니다.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-800 transition shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>새 원고 등록</span>
        </button>
      </div>

      {hasSamples && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs sm:text-sm text-amber-950">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <p>
            <strong>예시 자료 표시:</strong> <span className="rounded bg-amber-100 px-1.5 py-0.5 font-semibold">예시 자료</span> 항목은 투고 관리 파이프라인 확인용 예시입니다.
          </p>
        </div>
      )}

      {/* 단계별 요약 카운터 스트립 */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-7">
        <button
          type="button"
          onClick={() => setSelectedStage('전체')}
          className={`rounded-lg border p-3 text-left transition ${
            selectedStage === '전체'
              ? 'border-navy-900 bg-navy-900 text-white'
              : 'border-slate-200 bg-white text-slate-700 hover:border-navy-600'
          }`}
        >
          <p className="text-[11px] opacity-80">전체 원고</p>
          <p className="mt-1 text-xl font-bold">{manuscripts.length}</p>
        </button>
        {MANUSCRIPT_STAGES.map((stage) => {
          const shortName = stage.split(' (')[0];
          const active = selectedStage === stage;
          return (
            <button
              key={stage}
              type="button"
              onClick={() => setSelectedStage(stage)}
              className={`rounded-lg border p-3 text-left transition ${
                active
                  ? 'border-navy-900 bg-navy-900 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-navy-600'
              }`}
            >
              <p className="truncate text-[11px] opacity-80">{shortName}</p>
              <p className="mt-1 text-xl font-bold">{stageCounts[stage] || 0}</p>
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white py-16 text-slate-500">
          <Loader2 className="h-7 w-7 animate-spin text-navy-800" />
          <p className="mt-3 text-sm">논문 투고 현황을 불러오는 중입니다...</p>
        </div>
      ) : manuscripts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center space-y-3">
          <p className="text-base font-bold text-navy-900">등록된 투고 원고가 없습니다.</p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={onOpenCreateModal}
              className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-800"
            >
              <Plus className="h-4 w-4" />
              원고 등록하기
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
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center text-sm text-slate-500">
          선택한 단계에 해당하는 원고가 없습니다.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((ms) => {
            const stageCls = STAGE_STYLE[ms.stage] || 'bg-slate-100 text-slate-700 border-slate-200';
            return (
              <article
                key={ms.id}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex flex-wrap items-center gap-2">
                    {ms.isSample && (
                      <span className="rounded border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                        예시 자료
                      </span>
                    )}
                    <span className={`rounded border px-2.5 py-0.5 text-xs font-semibold ${stageCls}`}>
                      {ms.stage}
                    </span>
                    {ms.researchArea && (
                      <span className="rounded border border-navy-200 bg-navy-50 px-2 py-0.5 text-xs font-medium text-navy-800">
                        {ms.researchArea}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenEditModal(ms)}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      수정
                    </button>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => onDeleteManuscript(ms.id, ms.title)}
                        className="inline-flex items-center gap-1 rounded-md border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        삭제
                      </button>
                    )}
                  </div>
                </div>

                <h3 className="mt-3 text-lg font-bold text-navy-900">{ms.title}</h3>

                <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs sm:text-sm text-slate-600">
                  <span>
                    <strong className="text-slate-800">제1저자:</strong> {ms.leadAuthor || '-'}
                  </span>
                  <span>
                    <strong className="text-slate-800">타깃 저널:</strong>{' '}
                    <span className="italic text-navy-800">{ms.targetJournal || '-'}</span>
                  </span>
                  {ms.submittedDate && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      투고일: {ms.submittedDate}
                    </span>
                  )}
                  {ms.deadlineDate && (
                    <span className="inline-flex items-center gap-1 font-semibold text-navy-900">
                      <Calendar className="h-3.5 w-3.5 text-navy-700" />
                      목표 / 리비전 마감: {ms.deadlineDate}
                    </span>
                  )}
                </div>

                {ms.notes && (
                  <div className="mt-3 rounded-lg border border-slate-100 bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-700 whitespace-pre-line">
                    {ms.notes}
                  </div>
                )}

                {ms.manuscriptUrl && (
                  <div className="mt-4 flex justify-end">
                    <a
                      href={ms.manuscriptUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-navy-900 px-3.5 py-1.5 text-xs font-semibold text-navy-900 hover:bg-navy-900 hover:text-white transition"
                    >
                      <span>원고 / 리뷰 폴더 열기</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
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
