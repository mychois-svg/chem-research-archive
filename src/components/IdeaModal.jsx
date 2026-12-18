import React, { useEffect, useState } from 'react';
import { X, Globe, Lock, Loader2 } from 'lucide-react';
import { IDEA_CATEGORIES, IDEA_STATUSES } from '../data/sampleData.js';

/**
 * [아이디어 초고 작성·수정 모달 컴포넌트]
 * 관리자 모드에서 새 아이디어를 작성하거나 기존 초고를 편집해 Firestore에 저장하는 모달 창입니다.
 */
export default function IdeaModal({ isOpen, editingIdea, isSaving, onClose, onSave }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(IDEA_CATEGORIES[0]);
  const [status, setStatus] = useState(IDEA_STATUSES[0]);
  const [tagsInput, setTagsInput] = useState('');
  const [content, setContent] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingIdea) {
      setTitle(editingIdea.title || '');
      setCategory(editingIdea.category || IDEA_CATEGORIES[0]);
      setStatus(editingIdea.status || IDEA_STATUSES[0]);
      setTagsInput((editingIdea.tags || []).join(', '));
      setContent(editingIdea.content || '');
      setIsPublic(editingIdea.isPublic !== false);
    } else {
      setTitle('');
      setCategory(IDEA_CATEGORIES[0]);
      setStatus(IDEA_STATUSES[0]);
      setTagsInput('');
      setContent('');
      setIsPublic(true);
    }
    setErrorMsg('');
  }, [isOpen, editingIdea]);

  if (!isOpen) return null;

  const parsedTags = tagsInput
    .split(',')
    .map((t) => t.replace(/^#/, '').trim())
    .filter(Boolean);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setErrorMsg('아이디어 제목과 초고 내용을 모두 입력해 주세요.');
      return;
    }

    onSave({
      id: editingIdea ? editingIdea.id : null,
      title: title.trim(),
      category,
      status,
      updatedAt: new Date().toISOString().slice(0, 10),
      tags: parsedTags.length > 0 ? parsedTags : ['아이디어'],
      content: content.trim(),
      isPublic,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h3 className="text-lg font-bold text-slate-900">
            {editingIdea ? '아이디어 초고 수정' : '새 아이디어 작성'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="창 닫기"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {errorMsg && (
            <div className="rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700 ring-1 ring-rose-200">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              제목 *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="예: 고체 전해질 계면 분석에 관한 학부 세미나 주제"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                분류
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
              >
                {IDEA_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                진행 상태
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
              >
                {IDEA_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 공개 / 비공개 설정 */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              공개 설정
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setIsPublic(true)}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs sm:text-sm font-semibold transition ${
                  isPublic
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-800 ring-1 ring-emerald-500'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Globe className="h-4 w-4" />
                <span>공개 (방문자 열람 가능)</span>
              </button>
              <button
                type="button"
                onClick={() => setIsPublic(false)}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs sm:text-sm font-semibold transition ${
                  !isPublic
                    ? 'border-amber-500 bg-amber-50 text-amber-900 ring-1 ring-amber-500'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Lock className="h-4 w-4" />
                <span>비공개 초고 (관리자 전용)</span>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              태그 (쉼표로 구분)
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="예: 리뷰논문, 강의자료, 대중칼럼"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              초고 및 메모 내용 *
            </label>
            <textarea
              rows={6}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="떠오른 아이디어, 목차 구성, 참고할 실험 데이터 등을 자유롭게 적어주세요."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm leading-relaxed outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
              required
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-60 transition"
            >
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{editingIdea ? '수정 저장' : '아이디어 저장'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
