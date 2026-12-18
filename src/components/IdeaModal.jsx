import React, { useEffect, useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { IDEA_CATEGORIES, IDEA_STATUSES, RESEARCH_AREA_NAMES } from '../data/sampleData.js';

/**
 * [비공개 연구 아이디어 작성·수정 모달]
 */
export default function IdeaModal({
  isOpen,
  editingIdea,
  prefillDraft,
  defaultAuthor,
  isSaving,
  onClose,
  onSave,
}) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(IDEA_CATEGORIES[0]);
  const [researchArea, setResearchArea] = useState(RESEARCH_AREA_NAMES[0]);
  const [status, setStatus] = useState(IDEA_STATUSES[0]);
  const [authorName, setAuthorName] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [content, setContent] = useState('');
  const [isAiGenerated, setIsAiGenerated] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (editingIdea) {
      setTitle(editingIdea.title || '');
      setCategory(editingIdea.category || IDEA_CATEGORIES[0]);
      setResearchArea(editingIdea.researchArea || RESEARCH_AREA_NAMES[0]);
      setStatus(editingIdea.status || IDEA_STATUSES[0]);
      setAuthorName(editingIdea.authorName || defaultAuthor || '');
      setTagsInput((editingIdea.tags || []).join(', '));
      setContent(editingIdea.content || '');
      setIsAiGenerated(Boolean(editingIdea.isAiGenerated));
    } else if (prefillDraft) {
      setTitle(prefillDraft.title || '');
      setCategory(prefillDraft.category || IDEA_CATEGORIES[0]);
      setResearchArea(prefillDraft.researchArea || RESEARCH_AREA_NAMES[0]);
      setStatus(IDEA_STATUSES[0]);
      setAuthorName(defaultAuthor || '');
      setTagsInput((prefillDraft.tags || []).join(', '));
      setContent(prefillDraft.content || '');
      setIsAiGenerated(Boolean(prefillDraft.isAiGenerated));
    } else {
      setTitle('');
      setCategory(IDEA_CATEGORIES[0]);
      setResearchArea(RESEARCH_AREA_NAMES[0]);
      setStatus(IDEA_STATUSES[0]);
      setAuthorName(defaultAuthor || '');
      setTagsInput('');
      setContent('');
      setIsAiGenerated(false);
    }
  }, [isOpen, editingIdea, prefillDraft, defaultAuthor]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    const tags = tagsInput
      .split(',')
      .map((t) => t.replace(/^#/, '').trim())
      .filter(Boolean);

    onSave({
      id: editingIdea ? editingIdea.id : null,
      title: title.trim(),
      category,
      researchArea,
      status,
      authorName: authorName.trim(),
      updatedAt: new Date().toISOString().slice(0, 10),
      tags,
      content: content.trim(),
      isSample: false,
      isAiGenerated,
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
            {editingIdea ? '비공개 연구 아이디어 수정' : '새 비공개 연구 아이디어 기록'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div>
            <label className="block text-xs font-semibold text-navy-900 mb-1.5">아이디어 제목 *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="신규 촉매 설계, 분광 분석 가설, 빔라인 제안 등"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-800"
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1.5">분류</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-navy-800"
              >
                {IDEA_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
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
              <label className="block text-xs font-semibold text-navy-900 mb-1.5">진행 상태</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-navy-800"
              >
                {IDEA_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1.5">작성자</label>
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="이름"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1.5">태그 (쉼표 구분)</label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="예: PLAL, In-situ Raman, 빔라인"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-800"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900 mb-1.5">상세 내용 (연구실 비공개) *</label>
            <textarea
              rows={6}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="가설, 실험 계획, 예상 분석 기법(Raman/IC-XAS 등)을 자유롭게 기록하세요."
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm leading-relaxed outline-none focus:border-navy-800"
              required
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
              <span>{editingIdea ? '수정 저장' : '비공개 저장'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
