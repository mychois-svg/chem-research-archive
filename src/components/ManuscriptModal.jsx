import React, { useEffect, useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { MANUSCRIPT_STAGES, RESEARCH_AREA_NAMES } from '../data/sampleData.js';

/**
 * [논문 투고 관리 등록·수정 모달]
 */
export default function ManuscriptModal({ isOpen, editingItem, isSaving, onClose, onSave }) {
  const [title, setTitle] = useState('');
  const [leadAuthor, setLeadAuthor] = useState('');
  const [targetJournal, setTargetJournal] = useState('');
  const [researchArea, setResearchArea] = useState(RESEARCH_AREA_NAMES[0]);
  const [stage, setStage] = useState(MANUSCRIPT_STAGES[0]);
  const [submittedDate, setSubmittedDate] = useState('');
  const [deadlineDate, setDeadlineDate] = useState('');
  const [notes, setNotes] = useState('');
  const [manuscriptUrl, setManuscriptUrl] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingItem) {
      setTitle(editingItem.title || '');
      setLeadAuthor(editingItem.leadAuthor || '');
      setTargetJournal(editingItem.targetJournal || '');
      setResearchArea(editingItem.researchArea || RESEARCH_AREA_NAMES[0]);
      setStage(editingItem.stage || MANUSCRIPT_STAGES[0]);
      setSubmittedDate(editingItem.submittedDate || '');
      setDeadlineDate(editingItem.deadlineDate || '');
      setNotes(editingItem.notes || '');
      setManuscriptUrl(editingItem.manuscriptUrl || '');
    } else {
      setTitle('');
      setLeadAuthor('');
      setTargetJournal('');
      setResearchArea(RESEARCH_AREA_NAMES[0]);
      setStage(MANUSCRIPT_STAGES[0]);
      setSubmittedDate('');
      setDeadlineDate('');
      setNotes('');
      setManuscriptUrl('');
    }
  }, [isOpen, editingItem]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    const safeUrl = manuscriptUrl.trim()
      ? /^https?:\/\//i.test(manuscriptUrl.trim())
        ? manuscriptUrl.trim()
        : `https://${manuscriptUrl.trim()}`
      : '';

    onSave({
      id: editingItem ? editingItem.id : null,
      title: title.trim(),
      leadAuthor: leadAuthor.trim(),
      targetJournal: targetJournal.trim(),
      researchArea,
      stage,
      submittedDate,
      deadlineDate,
      notes: notes.trim(),
      manuscriptUrl: safeUrl,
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
            {editingItem ? '투고 원고 정보 수정' : '새 투고 원고 등록'}
          </h3>
          <button type="button" onClick={onClose} className="rounded-md p-1 text-slate-300 hover:bg-white/10">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div>
            <label className="block text-xs font-semibold text-navy-900 mb-1.5">원고 제목 *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="투고 예정 또는 심사 중인 논문 제목"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-800"
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1.5">제1저자</label>
              <input
                type="text"
                value={leadAuthor}
                onChange={(e) => setLeadAuthor(e.target.value)}
                placeholder="제1저자 이름"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1.5">타깃 학술지</label>
              <input
                type="text"
                value={targetJournal}
                onChange={(e) => setTargetJournal(e.target.value)}
                placeholder="예: ACS Catalysis, Applied Catalysis B 등"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-800"
              />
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
              <label className="block text-xs font-semibold text-navy-900 mb-1.5">진행 단계</label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-navy-800"
              >
                {MANUSCRIPT_STAGES.map((st) => <option key={st} value={st}>{st}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1.5">투고일 (선택)</label>
              <input
                type="date"
                value={submittedDate}
                onChange={(e) => setSubmittedDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-navy-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1.5">목표 투고 / 리비전 마감일</label>
              <input
                type="date"
                value={deadlineDate}
                onChange={(e) => setDeadlineDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-navy-800"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900 mb-1.5">리뷰어 코멘트 대응 / 진행 메모</label>
            <textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="심사 의견 요약, 추가 실험 항목, Cover Letter 및 SI 진행 상황 등을 기록하세요."
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900 mb-1.5">원고 / 리뷰 폴더 링크 (Google Drive 등)</label>
            <input
              type="text"
              value={manuscriptUrl}
              onChange={(e) => setManuscriptUrl(e.target.value)}
              placeholder="https://drive.google.com/..."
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
