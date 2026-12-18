import React, { useEffect, useState } from 'react';
import { X, Globe, Lock, Loader2 } from 'lucide-react';
import { ARCHIVE_CATEGORIES, RESEARCH_AREA_NAMES } from '../data/sampleData.js';

/**
 * [공개 논문 아카이브 등록·수정 모달 컴포넌트]
 */
export default function ArchiveModal({ isOpen, editingItem, isSaving, onClose, onSave }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(ARCHIVE_CATEGORIES[0]);
  const [researchArea, setResearchArea] = useState(RESEARCH_AREA_NAMES[0]);
  const [authors, setAuthors] = useState('');
  const [journal, setJournal] = useState('');
  const [date, setDate] = useState('');
  const [summary, setSummary] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkLabel, setLinkLabel] = useState('논문 원문 보기 (DOI)');
  const [isPublic, setIsPublic] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingItem) {
      setTitle(editingItem.title || '');
      setCategory(editingItem.category || ARCHIVE_CATEGORIES[0]);
      setResearchArea(editingItem.researchArea || RESEARCH_AREA_NAMES[0]);
      setAuthors(editingItem.authors || '');
      setJournal(editingItem.journal || '');
      setDate(editingItem.date || new Date().toISOString().slice(0, 10));
      setSummary(editingItem.summary || '');
      setTagsInput((editingItem.tags || []).join(', '));
      setLinkUrl(editingItem.linkUrl || '');
      setLinkLabel(editingItem.linkLabel || '논문 원문 보기 (DOI)');
      setIsPublic(editingItem.isPublic !== false);
    } else {
      setTitle('');
      setCategory(ARCHIVE_CATEGORIES[0]);
      setResearchArea(RESEARCH_AREA_NAMES[0]);
      setAuthors('');
      setJournal('');
      setDate(new Date().toISOString().slice(0, 10));
      setSummary('');
      setTagsInput('');
      setLinkUrl('');
      setLinkLabel('논문 원문 보기 (DOI)');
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
      setErrorMsg('논문/자료 제목과 요약 내용을 입력해 주세요.');
      return;
    }

    const safeUrl = linkUrl.trim()
      ? /^https?:\/\//i.test(linkUrl.trim())
        ? linkUrl.trim()
        : `https://${linkUrl.trim()}`
      : '';

    onSave({
      id: editingItem ? editingItem.id : null,
      title: title.trim(),
      category,
      researchArea,
      authors: authors.trim(),
      journal: journal.trim(),
      date: date || new Date().toISOString().slice(0, 10),
      summary: summary.trim(),
      tags: parsedTags,
      linkUrl: safeUrl,
      linkLabel: linkLabel.trim() || '원문 링크 열기',
      isPublic,
      isSample: false,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl bg-white shadow-2xl border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 bg-navy-900 px-6 py-4 text-white">
          <h3 className="font-serif text-lg font-bold">
            {editingItem ? '논문 / 연구 자료 수정' : '새 논문 / 연구 자료 등록'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-slate-300 hover:bg-white/10 hover:text-white"
            aria-label="닫기"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {errorMsg && (
            <div className="rounded-lg bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700 border border-rose-200">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-navy-900 mb-1.5">
              논문 / 자료 제목 *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="논문 제목 또는 발표 자료 제목"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-800 focus:ring-2 focus:ring-navy-900/10"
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
                {ARCHIVE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1.5">연구 분야</label>
              <select
                value={researchArea}
                onChange={(e) => setResearchArea(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-navy-800"
              >
                {RESEARCH_AREA_NAMES.map((area) => (
                  <option key={area} value={area}>{area}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1.5">발표 / 게재일</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-navy-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1.5">저자</label>
              <input
                type="text"
                value={authors}
                onChange={(e) => setAuthors(e.target.value)}
                placeholder="예: 홍길동, 최명룡*"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1.5">학술지 / 학회명</label>
              <input
                type="text"
                value={journal}
                onChange={(e) => setJournal(e.target.value)}
                placeholder="예: Journal of Catalysis, 2026"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-800"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900 mb-1.5">공개 설정</label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setIsPublic(true)}
                className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs sm:text-sm font-semibold transition ${
                  isPublic
                    ? 'border-navy-900 bg-navy-900 text-white'
                    : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Globe className="h-4 w-4" />
                <span>외부 공개 (방문자 열람 가능)</span>
              </button>
              <button
                type="button"
                onClick={() => setIsPublic(false)}
                className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs sm:text-sm font-semibold transition ${
                  !isPublic
                    ? 'border-navy-900 bg-navy-900 text-white'
                    : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Lock className="h-4 w-4" />
                <span>연구실 내부 비공개</span>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900 mb-1.5">연구 요약 *</label>
            <textarea
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="주요 연구 내용과 성과를 간략히 정리해 주세요."
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-800"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900 mb-1.5">
              키워드 태그 (쉼표로 구분)
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="예: PLAL, 전기촉매, Raman, IC-XAS"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-800"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1.5">
                외부 링크 (DOI, Google Drive 등)
              </label>
              <input
                type="text"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://doi.org/..."
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-navy-900 mb-1.5">링크 버튼 이름</label>
              <input
                type="text"
                value={linkLabel}
                onChange={(e) => setLinkLabel(e.target.value)}
                placeholder="예: 논문 원문 보기 (DOI)"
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
              <span>{editingItem ? '수정 저장' : '등록하기'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
