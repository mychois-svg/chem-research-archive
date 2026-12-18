import React, { useEffect, useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { MEETING_STATUSES, RESEARCH_AREA_NAMES } from '../data/sampleData.js';

/**
 * [그룹미팅 등록·수정 모달]
 */
export default function GroupMeetingModal({ isOpen, editingItem, isSaving, onClose, onSave }) {
  const [title, setTitle] = useState('');
  const [meetingDate, setMeetingDate] = useState('');
  const [presenter, setPresenter] = useState('');
  const [researchArea, setResearchArea] = useState(RESEARCH_AREA_NAMES[0]);
  const [status, setStatus] = useState(MEETING_STATUSES[0]);
  const [summary, setSummary] = useState('');
  const [materialUrl, setMaterialUrl] = useState('');
  const [materialLabel, setMaterialLabel] = useState('발표 자료 / 회의록 열기');

  useEffect(() => {
    if (!isOpen) return;
    if (editingItem) {
      setTitle(editingItem.title || '');
      setMeetingDate(editingItem.meetingDate || new Date().toISOString().slice(0, 10));
      setPresenter(editingItem.presenter || '');
      setResearchArea(editingItem.researchArea || RESEARCH_AREA_NAMES[0]);
      setStatus(editingItem.status || MEETING_STATUSES[0]);
      setSummary(editingItem.summary || '');
      setMaterialUrl(editingItem.materialUrl || '');
      setMaterialLabel(editingItem.materialLabel || '발표 자료 / 회의록 열기');
    } else {
      setTitle('');
      setMeetingDate(new Date().toISOString().slice(0, 10));
      setPresenter('');
      setResearchArea(RESEARCH_AREA_NAMES[0]);
      setStatus(MEETING_STATUSES[0]);
      setSummary('');
      setMaterialUrl('');
      setMaterialLabel('발표 자료 / 회의록 열기');
    }
  }, [isOpen, editingItem]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    const safeUrl = materialUrl.trim()
      ? /^https?:\/\//i.test(materialUrl.trim())
        ? materialUrl.trim()
        : `https://${materialUrl.trim()}`
      : '';

    onSave({
      id: editingItem ? editingItem.id : null,
      title: title.trim(),
      meetingDate: meetingDate || new Date().toISOString().slice(0, 10),
      presenter: presenter.trim(),
      researchArea,
      status,
      summary: summary.trim(),
      materialUrl: safeUrl,
      materialLabel: materialLabel.trim() || '발표 자료 열기',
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
            {editingItem ? '그룹미팅 기록 수정' : '새 그룹미팅 등록'}
          </h3>
          <button type="button" onClick={onClose} className="rounded-md p-1 text-slate-300 hover:bg-white/10">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div>
            <label className="block text-xs font-semibold text-navy-900 mb-1.5">미팅 제목 *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="예: 1월 2주차 정기 그룹미팅 — 촉매 성능 리뷰"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-800"
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1.5">일시</label>
              <input
                type="date"
                value={meetingDate}
                onChange={(e) => setMeetingDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-navy-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1.5">상태</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-navy-800"
              >
                {MEETING_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1.5">주요 분야</label>
              <select
                value={researchArea}
                onChange={(e) => setResearchArea(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-navy-800"
              >
                {RESEARCH_AREA_NAMES.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900 mb-1.5">발표자</label>
            <input
              type="text"
              value={presenter}
              onChange={(e) => setPresenter(e.target.value)}
              placeholder="예: 홍길동, 김철수"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900 mb-1.5">안건 및 회의록 / 피드백</label>
            <textarea
              rows={5}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="발표 안건, 토의 내용, 교수님 피드백 및 추후 실행 과제를 기록하세요."
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-800"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1.5">발표 자료 링크 (Google Drive 등)</label>
              <input
                type="text"
                value={materialUrl}
                onChange={(e) => setMaterialUrl(e.target.value)}
                placeholder="https://drive.google.com/..."
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1.5">링크 버튼 이름</label>
              <input
                type="text"
                value={materialLabel}
                onChange={(e) => setMaterialLabel(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-800"
              />
            </div>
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
