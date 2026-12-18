import React, { useMemo, useState } from 'react';
import {
  Sparkles,
  KeyRound,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  FileEdit,
  Save,
  BookOpen,
  AlertCircle,
  Check,
} from 'lucide-react';
import {
  AI_GENERATION_MODES,
  GEMINI_MODEL,
  generateResearchDraft,
} from '../services/geminiService.js';

/**
 * [AI 연구 아이디어 & 초고 도우미 패널 — 관리자 전용]
 * Gemini를 호출하여
 * 기존 연구 아카이브 자료나 입력 주제를 기반으로 후속 연구 아이디어, 과학 칼럼 초고,
 * 학회/강의 도입부 요약문을 생성하고 Firestore에 원클릭 저장합니다.
 */
export default function AiIdeaAssistant({
  archives,
  hasApiKey,
  serverModel,
  onOpenApiKeyModal,
  onEditAndSaveDraft,
  onDirectSaveDraft,
}) {
  const [selectedArchiveId, setSelectedArchiveId] = useState('');
  const [topic, setTopic] = useState('');
  const [modeId, setModeId] = useState(AI_GENERATION_MODES[0].id);

  const [isGenerating, setIsGenerating] = useState(false);
  const [errorInfo, setErrorInfo] = useState(null);
  const [result, setResult] = useState(null);
  const [isDirectSaving, setIsDirectSaving] = useState(false);
  const [savedJustNow, setSavedJustNow] = useState(false);

  const selectedArchive = useMemo(
    () => archives.find((a) => a.id === selectedArchiveId) || null,
    [archives, selectedArchiveId]
  );

  const handleGenerate = async (e) => {
    e.preventDefault();
    setErrorInfo(null);
    setSavedJustNow(false);
    setIsGenerating(true);

    try {
      const generated = await generateResearchDraft({
        modeId,
        topic,
        selectedArchive,
      });
      setResult(generated);
    } catch (error) {
      setErrorInfo({
        message: error.message || 'AI 초고를 생성하지 못했습니다.',
        needsKeyAction:
          error.code === 'MISSING_API_KEY' || error.code === 'INVALID_API_KEY',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDirectSave = async () => {
    if (!result || isDirectSaving) return;
    setIsDirectSaving(true);
    try {
      await onDirectSaveDraft(result);
      setSavedJustNow(true);
    } finally {
      setIsDirectSaving(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-navy-200 bg-white shadow-sm">
      {/* 패널 상단 헤더 */}
      <div className="flex flex-col gap-3 border-b border-navy-800 bg-navy-900 px-5 py-4 text-white sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-sky-300">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm sm:text-base font-bold text-white">
                ✨ AI 연구 아이디어 &amp; 초고 도우미
              </h3>
              <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[11px] text-slate-200">
                {serverModel || GEMINI_MODEL}
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              기존 연구 아카이브 자료나 주제를 바탕으로 후속 연구·칼럼·발표 도입부 초고를 바로 생성합니다.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {hasApiKey ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 px-2.5 py-1 text-[11px] font-semibold text-emerald-200">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {serverModel ? '서버 키 설정됨' : '개인 키 설정됨'}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 border border-amber-400/40 px-2.5 py-1 text-[11px] font-semibold text-amber-200">
              <AlertTriangle className="h-3.5 w-3.5" />
              API 키 미설정
            </span>
          )}

          <button
            type="button"
            onClick={onOpenApiKeyModal}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-navy-50 transition"
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>🔑 AI API 키 설정</span>
          </button>
        </div>
      </div>

      {/* 입력 폼 */}
      <form onSubmit={handleGenerate} className="space-y-5 p-5 sm:p-6">
        <p className="text-xs text-slate-600">생성 시 입력한 주제와 선택한 자료의 제목, 분야, 출처, 요약, 태그가 Google Gemini에 전송됩니다. 비공개 정보는 제외해 주세요.</p>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* 옵션 1: 내 연구 아카이브 자료 선택 */}
          <div>
            <label className="block text-xs font-semibold text-navy-900 mb-1.5">
              1. 참고할 내 연구 아카이브 자료 선택 (선택 사항)
            </label>
            <select
              value={selectedArchiveId}
              onChange={(e) => setSelectedArchiveId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-navy-800 focus:ring-2 focus:ring-navy-900/10"
            >
              <option value="">선택 안 함 (아래에 주제 직접 입력)</option>
              {archives.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.researchArea ? `[${item.researchArea}] ` : ''}
                  {item.title}
                </option>
              ))}
            </select>

            {selectedArchive && (
              <div className="mt-2.5 rounded-lg border border-navy-100 bg-navy-50/60 p-3 text-xs text-slate-700 space-y-1">
                <p className="inline-flex items-center gap-1 font-semibold text-navy-900">
                  <BookOpen className="h-3.5 w-3.5 text-navy-700" />
                  AI 참고 컨텍스트 자동 반영됨
                </p>
                <p className="line-clamp-2 text-slate-600">{selectedArchive.summary}</p>
                {(selectedArchive.tags || []).length > 0 && (
                  <p className="text-[11px] text-navy-700">
                    태그: {selectedArchive.tags.map((t) => `#${t}`).join(' ')}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* 옵션 2: 주제 직접 입력 */}
          <div>
            <label className="block text-xs font-semibold text-navy-900 mb-1.5">
              2. 연구 주제 또는 추가 요청 사항 직접 입력
            </label>
            <textarea
              rows={selectedArchive ? 4 : 3}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="예: 액상 펄스 레이저(PLAL)로 합성한 이종접합 촉매의 In-situ Raman 및 IC-XAS 분석 연계 아이디어"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-navy-800 focus:ring-2 focus:ring-navy-900/10"
            />
          </div>
        </div>

        {/* 옵션 3: 생성 유형 선택 */}
        <div>
          <label className="block text-xs font-semibold text-navy-900 mb-2">
            3. 생성 유형 선택
          </label>
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
            {AI_GENERATION_MODES.map((mode, idx) => {
              const active = modeId === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setModeId(mode.id)}
                  className={`rounded-lg border p-3.5 text-left transition ${
                    active
                      ? 'border-navy-900 bg-navy-900 text-white shadow-sm'
                      : 'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-navy-600 hover:bg-white'
                  }`}
                >
                  <p className="text-xs font-bold leading-snug">
                    {idx + 1}. {mode.label}
                  </p>
                  <p
                    className={`mt-1.5 text-[11px] leading-relaxed ${
                      active ? 'text-slate-200' : 'text-slate-500'
                    }`}
                  >
                    {mode.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* 생성 실행 버튼 */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-slate-100 pt-4">
          <p className="text-xs text-slate-500">
            아카이브 자료를 선택하고 주제를 함께 입력하면 더욱 정밀한 맞춤형 초고가 생성됩니다.
          </p>
          <button
            type="submit"
            disabled={isGenerating}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-navy-800 disabled:opacity-60 transition shrink-0"
          >
            {isGenerating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            <span>{isGenerating ? 'AI 초고 작성 중...' : '✨ AI 아이디어 / 초고 생성하기'}</span>
          </button>
        </div>
      </form>

      {/* 생성 중 로딩 상태 */}
      {isGenerating && (
        <div className="mx-5 mb-6 rounded-xl border border-navy-100 bg-navy-50/60 p-6 text-center sm:mx-6">
          <Loader2 className="mx-auto h-7 w-7 animate-spin text-navy-900" />
          <p className="mt-3 text-sm font-semibold text-navy-900">
            화학과 연구 컨텍스트를 바탕으로 초고를 작성하고 있습니다...
          </p>
          <p className="mt-1 text-xs text-slate-500">
            잠시만 기다려 주세요 ({serverModel || GEMINI_MODEL} 실시간 응답 대기 중)
          </p>
        </div>
      )}

      {/* 쉬운 한국어 오류 안내 */}
      {errorInfo && !isGenerating && (
        <div className="mx-5 mb-6 flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900 sm:mx-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <p className="text-xs sm:text-sm leading-relaxed">{errorInfo.message}</p>
          </div>
          {errorInfo.needsKeyAction && (
            <button
              type="button"
              onClick={onOpenApiKeyModal}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800 transition"
            >
              <KeyRound className="h-3.5 w-3.5" />
              API 키 설정 열기
            </button>
          )}
        </div>
      )}

      {/* AI 생성 결과 및 원클릭 저장 영역 */}
      {result && !isGenerating && (
        <div className="mx-5 mb-6 overflow-hidden rounded-xl border border-navy-200 bg-slate-50/70 sm:mx-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-navy-100 bg-navy-50 px-5 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded bg-navy-900 px-2 py-0.5 text-[11px] font-semibold text-white">
                <Sparkles className="h-3 w-3" />
                AI 생성 결과
              </span>
              <span className="text-xs font-medium text-navy-800">{result.category}</span>
            </div>
            <span className="text-[11px] text-slate-500">모델: {result.model}</span>
          </div>

          <div className="p-5 space-y-4">
            <h4 className="text-base sm:text-lg font-bold text-navy-900 leading-snug">
              {result.title}
            </h4>

            <div className="rounded-lg border border-slate-200 bg-white p-4 sm:p-5 text-sm leading-7 text-slate-800 whitespace-pre-line">
              {result.content}
            </div>

            {result.tags?.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {result.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded border border-slate-200 bg-white px-2 py-0.5 text-xs text-slate-600"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* 원클릭 저장 & 다듬기 버튼 */}
            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={() => onEditAndSaveDraft(result)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-navy-900 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-navy-900 hover:bg-navy-50 transition"
              >
                <FileEdit className="h-4 w-4" />
                <span>📝 내용 다듬어 저장하기</span>
              </button>

              <button
                type="button"
                onClick={handleDirectSave}
                disabled={isDirectSaving || savedJustNow}
                className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-65 transition"
              >
                {isDirectSaving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : savedJustNow ? (
                  <Check className="h-4 w-4 text-emerald-300" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                <span>
                  {isDirectSaving
                    ? 'Firestore 저장 중...'
                    : savedJustNow
                    ? 'Firestore에 저장 완료!'
                    : '💾 바로 Firestore에 저장하기'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
