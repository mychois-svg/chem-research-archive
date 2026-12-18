import React, { useEffect, useState } from 'react';
import { X, Globe, Lock, Loader2 } from 'lucide-react';
import { ARCHIVE_CATEGORIES } from '../data/sampleData.js';

/**
 * [연구 자료 등록·수정 모달 컴포넌트]
 * 관리자 모드에서 새 연구 자료를 Firestore에 등록하거나 기존 자료를 수정하는 입력 창입니다.
 * 공개/비공개 설정과 외부 논문(DOI)·Google Drive 링크 입력을 지원합니다.
 */
export default function ArchiveModal({ isOpen, editingItem, isSaving, onClose, onSave }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(ARCHIVE_CATEGORIES[0]);
  const [date, setDate] = useState('');
  const [summary, setSummary] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkLabel, setLinkLabel] = useState('외부 자료 링크 열기');
  const [isPublic, setIsPublic] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingItem) {
      setTitle(editingItem.title || '');
      setCategory(editingItem.category || ARCHIVE_CATEGORIES[0]);
      setDate(editingItem.date || new Date().toISOString().slice(0, 10));
      setSummary(editingItem.summary || '');
      setTagsInput((editingItem.tags || []).join(', '));
      setLinkUrl(editingItem.linkUrl || '');
      setLinkLabel(editingItem.linkLabel || '외부 자료 링크 열기');
      setIsPublic(editingItem.isPublic !== false);
    } else {
      const today = new Date().toISOString().slice(0, 10);
      setTitle('');
      setCategory(ARCHIVE_CATEGORIES[0]);
      setDate(today);
      setSummary('');
      setTagsInput('');
      setLinkUrl('');
      setLinkLabel('Google Drive / DOI 링크 열기');
      setIsPublic(true);
    }
    setErrorMsg('');
  }, [isOpen, editingItem]);

  if (!isOpen) return null;

  const parsedTags = tagsInput
    .split(',')
    .map((t) => t.replace(/^#/, '').trim())
    .filter(Boolean);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) {
      setErrorMsg('제목과 요약 내용을 모두 입력해 주세요.');
      return;
    }

    const safeUrl = linkUrl.trim()
      ? /^https?:\/\//i.test(linkUrl.trim())
        ? linkUrl.trim()
        : `https://${linkUrl.trim()}`
      : 'https://drive.google.com/';

    onSave({
      id: editingItem ? editingItem.id : null,
      title: title.trim(),
      category,
      date: date || new Date().toISOString().slice(0, 10),
      summary: summary.trim(),
      tags: parsedTags.length > 0 ? parsedTags : ['연구자료'],
      linkUrl: safeUrl,
      linkLabel: linkLabel.trim() || '외부 자료 링크 열기',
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
            {editingItem ? '연구 자료 수정' : '새 연구 자료 등록'}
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
              자료 제목 *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="예: 니켈-철 층상복합수산화물 OER 촉매 성능 비교 분석"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                자료 분류
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
              >
                {ARCHIVE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                작성 / 발표 날짜
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
              />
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
                <span>비공개 (관리자 전용)</span>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              핵심 요약 *
            </label>
            <textarea
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="연구 배경, 주요 실험 결과, 핵심 결론 등을 간략히 적어주세요."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              태그 (쉼표로 구분)
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="예: 전기촉매, 분광학, XAS, 수전해"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
            />
            {parsedTags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {parsedTags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-teal-50 px-2 py-0.5 text-xs font-medium text-teal-700"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                외부 링크 주소 (Google Drive, DOI 등)
              </label>
              <input
                type="text"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://doi.org/... 또는 Google Drive 주소"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                링크 버튼 문구
              </label>
              <input
                type="text"
                value={linkLabel}
                onChange={(e) => setLinkLabel(e.target.value)}
                placeholder="예: 논문 원문 보기 (DOI)"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20"
              />
            </div>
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
              <span>{editingItem ? '수정 저장' : '자료 등록'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
