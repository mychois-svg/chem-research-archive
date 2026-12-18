import React, { useMemo, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  CalendarDays,
  User,
  ExternalLink,
  Sparkles,
  Loader2,
  Info,
} from 'lucide-react';

/**
 * [그룹미팅 관리 보드 컴포넌트 — 연구실 내부 전용]
 * 정기 랩 미팅 일정, 발표자, 발표 주제, 슬라이드 링크, 회의록 및 피드백을 관리합니다.
 */
export default function GroupMeetingBoard({
  meetings,
  isLoading,
  role,
  isSeeding,
  onOpenCreateModal,
  onOpenEditModal,
  onDeleteMeeting,
  onSeedExamples,
}) {
  const [filterStatus, setFilterStatus] = useState('전체');
  const isAdmin = role === 'admin';
  const hasSamples = useMemo(() => meetings.some((m) => m.isSample === true), [meetings]);

  const filtered = useMemo(() => {
    if (filterStatus === '전체') return meetings;
    return meetings.filter((m) => m.status === filterStatus);
  }, [meetings, filterStatus]);

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-navy-600">
            <CalendarDays className="h-3.5 w-3.5" />
            <span>Weekly Seminars · Group Meetings</span>
          </div>
          <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-navy-900">
            그룹미팅 일정 및 회의록
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            연구실 정기 그룹미팅 발표자, 안건, 발표 슬라이드(Google Drive) 및 토의 결과를 체계적으로 누적합니다.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-800 transition shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>그룹미팅 등록</span>
        </button>
      </div>

      {hasSamples && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs sm:text-sm text-amber-950">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <p>
            <strong>예시 자료 표시:</strong> <span className="rounded bg-amber-100 px-1.5 py-0.5 font-semibold">예시 자료</span> 항목은 실제 일정이 아닌 화면 확인용 예시입니다.
          </p>
        </div>
      )}

      <div className="flex items-center gap-2">
        {['전체', '예정', '완료'].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilterStatus(st)}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
              filterStatus === st
                ? 'bg-navy-900 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:border-navy-600 hover:text-navy-900'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white py-16 text-slate-500">
          <Loader2 className="h-7 w-7 animate-spin text-navy-800" />
          <p className="mt-3 text-sm">그룹미팅 기록을 불러오는 중입니다...</p>
        </div>
      ) : meetings.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center space-y-3">
          <p className="text-base font-bold text-navy-900">등록된 그룹미팅 일정이 없습니다.</p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={onOpenCreateModal}
              className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-800"
            >
              <Plus className="h-4 w-4" />
              첫 그룹미팅 등록하기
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
        <div className="space-y-4">
          {filtered.map((m) => (
            <article
              key={m.id}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  {m.isSample && (
                    <span className="rounded border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                      예시 자료
                    </span>
                  )}
                  <span
                    className={`rounded px-2.5 py-0.5 text-xs font-semibold ${
                      m.status === '예정'
                        ? 'bg-navy-900 text-white'
                        : 'border border-slate-200 bg-slate-100 text-slate-700'
                    }`}
                  >
                    {m.status}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-navy-900">
                    <CalendarDays className="h-3.5 w-3.5 text-navy-600" />
                    {m.meetingDate}
                  </span>
                  {m.researchArea && (
                    <span className="rounded border border-navy-200 bg-navy-50 px-2 py-0.5 text-xs font-medium text-navy-800">
                      {m.researchArea}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenEditModal(m)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    수정
                  </button>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => onDeleteMeeting(m.id, m.title)}
                      className="inline-flex items-center gap-1 rounded-md border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      삭제
                    </button>
                  )}
                </div>
              </div>

              <h3 className="mt-3 text-lg font-bold text-navy-900">{m.title}</h3>
              {m.presenter && (
                <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
                  <User className="h-3.5 w-3.5 text-slate-400" />
                  발표자: {m.presenter}
                </p>
              )}

              <div className="mt-3 rounded-lg border border-slate-100 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700 whitespace-pre-line">
                {m.summary}
              </div>

              {m.materialUrl && (
                <div className="mt-4 flex justify-end">
                  <a
                    href={m.materialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-navy-900 px-3.5 py-1.5 text-xs font-semibold text-navy-900 hover:bg-navy-900 hover:text-white transition"
                  >
                    <span>{m.materialLabel || '발표 자료 열기'}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
