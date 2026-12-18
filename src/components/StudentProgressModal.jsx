import React, { useEffect, useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { DEGREE_TRACKS, PROGRESS_STATUSES, RESEARCH_AREA_NAMES } from '../data/sampleData.js';

/**
 * [학생별 연구 진행 상황 등록·수정 모달]
 */
export default function StudentProgressModal({
  isOpen,
  editingItem,
  defaultName,
  isSaving,
  onClose,
  onSave,
}) {
  const [studentName, setStudentName] = useState('');
  const [degreeTrack, setDegreeTrack] = useState(DEGREE_TRACKS[0]);
  const [researchArea, setResearchArea] = useState(RESEARCH_AREA_NAMES[0]);
  const [projectTitle, setProjectTitle] = useState('');
  const [progressPercent, setProgressPercent] = useState(30);
  const [status, setStatus] = useState(PROGRESS_STATUSES[0]);
  const [recentUpdate, setRecentUpdate] = useState('');
  const [nextMilestone, setNextMilestone] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingItem) {
      setStudentName(editingItem.studentName || '');
      setDegreeTrack(editingItem.degreeTrack || DEGREE_TRACKS[0]);
      setResearchArea(editingItem.researchArea || RESEARCH_AREA_NAMES[0]);
      setProjectTitle(editingItem.projectTitle || '');
      setProgressPercent(Number(editingItem.progressPercent) || 0);
      setStatus(editingItem.status || PROGRESS_STATUSES[0]);
      setRecentUpdate(editingItem.recentUpdate || '');
      setNextMilestone(editingItem.nextMilestone || '');
    } else {
      setStudentName(defaultName || '');
      setDegreeTrack(DEGREE_TRACKS[0]);
      setResearchArea(RESEARCH_AREA_NAMES[0]);
      setProjectTitle('');
      setProgressPercent(25);
      setStatus(PROGRESS_STATUSES[0]);
      setRecentUpdate('');
      setNextMilestone('');
    }
  }, [isOpen, editingItem, defaultName]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!studentName.trim() || !projectTitle.trim()) return;
    onSave({
      id: editingItem ? editingItem.id : null,
      studentName: studentName.trim(),
      degreeTrack,
      researchArea,
      projectTitle: projectTitle.trim(),
      progressPercent: Number(progressPercent),
      status,
      recentUpdate: recentUpdate.trim(),
      nextMilestone: nextMilestone.trim(),
      updatedAt: new Date().toISOString().slice(0, 10),
      isSample: false,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-xl bg-white shadow-2xl border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between bg-navy-900 px-6 py-4 text-white">
          <h3 className="font-serif text-lg font-bold">
            {editingItem ? '학생 연구 진행 현황 수정' : '학생 연구 진행 현황 등록'}
          </h3>
          <button type="button" onClick={onClose} className="rounded-md p-1 text-slate-300 hover:bg-white/10">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1.5">연구원 / 학생 이름 *</label>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="이름 입력"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-800"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1.5">과정 구분</label>
              <select
                value={degreeTrack}
                onChange={(e) => setDegreeTrack(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-navy-800"
              >
                {DEGREE_TRACKS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1.5">연구 분야</label>
              <select
                value={researchArea}
                onChange={(e) => setResearchArea(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-navy-800"
              >
                {RESEARCH_AREA_NAMES.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1.5">현재 상태</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-navy-800"
              >
                {PROGRESS_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900 mb-1.5">담당 연구 주제 *</label>
            <input
              type="text"
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
              placeholder="현재 수행 중인 연구 프로젝트 제목"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-800"
              required
            />
          </div>

          <div>
            <label className="flex items-center justify-between text-xs font-semibold text-navy-900 mb-1.5">
              <span>진행률 (%)</span>
              <span className="font-bold text-navy-900">{progressPercent}%</span>
            </label>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={progressPercent}
              onChange={(e) => setProgressPercent(Number(e.target.value))}
              className="w-full accent-navy-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900 mb-1.5">최근 실험 / 분석 업데이트</label>
            <textarea
              rows={4}
              value={recentUpdate}
              onChange={(e) => setRecentUpdate(e.target.value)}
              placeholder="최근 합성·측정(Raman, IC-XAS, 전기화학 등) 결과와 이슈를 정리해 주세요."
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900 mb-1.5">다음 목표 (Next Milestone)</label>
            <input
              type="text"
              value={nextMilestone}
              onChange={(e) => setNextMilestone(e.target.value)}
              placeholder="예: 다음 주 그룹미팅 전까지 TEM 및 Raman 데이터 보완"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-800"
            />
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-lg bg-navy-900 px-5 py-2 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-60"
            >
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{editingItem ? '수정 저장' : '저장하기'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
