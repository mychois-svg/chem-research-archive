import React, { useState } from 'react';
import {
  FlaskConical,
  BookOpen,
  Lightbulb,
  ShieldCheck,
  Eye,
  Pencil,
  Check,
  X,
} from 'lucide-react';

/**
 * [상단 헤더 컴포넌트]
 * 홈페이지 맨 위에 고정되어 사이트 제목, 메뉴 탭(연구 자료 아카이브 / 콘텐츠 초고 & 아이디어),
 * 그리고 '방문자 모드'와 '관리자 모드'를 전환하는 스위치를 보여줍니다.
 */
export default function Header({
  siteInfo,
  onUpdateSiteTitle,
  activeTab,
  onTabChange,
  isAdmin,
  onToggleAdmin,
  archiveCount,
  ideaCount,
}) {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState(siteInfo.title);

  const handleStartEdit = () => {
    setDraftTitle(siteInfo.title);
    setIsEditingTitle(true);
  };

  const handleSaveTitle = (e) => {
    e.preventDefault();
    const trimmed = draftTitle.trim();
    if (trimmed) {
      onUpdateSiteTitle(trimmed);
    }
    setIsEditingTitle(false);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-900 text-white shadow-md">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* 상단 줄: 브랜드 제목 + 관리자 모드 스위치 */}
        <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-500/20 text-teal-300 ring-1 ring-teal-400/30">
              <FlaskConical className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              {isEditingTitle ? (
                <form onSubmit={handleSaveTitle} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    className="w-52 sm:w-64 rounded-lg border border-teal-400/60 bg-slate-800 px-2.5 py-1 text-base font-bold text-white outline-none focus:ring-2 focus:ring-teal-400"
                    placeholder="사이트 제목 입력"
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-teal-500 p-1.5 text-slate-950 hover:bg-teal-400 transition"
                    title="제목 저장"
                  >
                    <Check className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditingTitle(false)}
                    className="rounded-lg bg-slate-700 p-1.5 text-slate-200 hover:bg-slate-600 transition"
                    title="취소"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </form>
              ) : (
                <div className="flex items-center gap-2">
                  <h1 className="truncate text-lg sm:text-xl font-bold tracking-tight text-white">
                    {siteInfo.title}
                  </h1>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={handleStartEdit}
                      className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-teal-300 transition"
                      title="사이트 제목 수정"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              )}
              <p className="truncate text-xs text-slate-400">{siteInfo.subtitle}</p>
            </div>
          </div>

          {/* 우측: 관리자 모드 미리보기 토글 스위치 */}
          <div className="flex items-center justify-between sm:justify-end gap-3 rounded-xl bg-slate-800/80 px-3.5 py-2 ring-1 ring-slate-700/80">
            <div className="flex items-center gap-2 text-xs sm:text-sm">
              {isAdmin ? (
                <ShieldCheck className="h-4 w-4 text-teal-400 shrink-0" />
              ) : (
                <Eye className="h-4 w-4 text-slate-400 shrink-0" />
              )}
              <div className="flex flex-col">
                <span className="font-semibold text-slate-100 leading-tight">
                  {isAdmin ? '관리자 모드' : '방문자 모드'}
                </span>
                <span className="text-[11px] text-slate-400 leading-tight">
                  {isAdmin ? '등록·수정·삭제 활성화' : '열람·검색 전용 미리보기'}
                </span>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={isAdmin}
              aria-label="관리자 모드 미리보기 전환"
              onClick={onToggleAdmin}
              className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-offset-2 focus:ring-offset-slate-900 ${
                isAdmin ? 'bg-teal-500' : 'bg-slate-600'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform duration-200 ${
                  isAdmin ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        {/* 하단 줄: 메뉴 탭 */}
        <nav className="-mb-px flex gap-2 sm:gap-6 overflow-x-auto" aria-label="주요 메뉴">
          <button
            type="button"
            onClick={() => onTabChange('archive')}
            className={`group inline-flex items-center gap-2 whitespace-nowrap border-b-2 px-1 py-3 text-sm font-semibold transition-colors ${
              activeTab === 'archive'
                ? 'border-teal-400 text-teal-300'
                : 'border-transparent text-slate-400 hover:border-slate-600 hover:text-slate-200'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>연구 자료 아카이브</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs ${
                activeTab === 'archive'
                  ? 'bg-teal-500/20 text-teal-200'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              {archiveCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('ideas')}
            className={`group inline-flex items-center gap-2 whitespace-nowrap border-b-2 px-1 py-3 text-sm font-semibold transition-colors ${
              activeTab === 'ideas'
                ? 'border-teal-400 text-teal-300'
                : 'border-transparent text-slate-400 hover:border-slate-600 hover:text-slate-200'
            }`}
          >
            <Lightbulb className="h-4 w-4" />
            <span>콘텐츠 초고 & 아이디어</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs ${
                activeTab === 'ideas'
                  ? 'bg-teal-500/20 text-teal-200'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              {ideaCount}
            </span>
          </button>
        </nav>
      </div>
    </header>
  );
}
