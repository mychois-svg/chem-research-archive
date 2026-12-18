import React, { useEffect, useState } from 'react';
import {
  X,
  KeyRound,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertTriangle,
  Trash2,
  ShieldCheck,
  ExternalLink,
} from 'lucide-react';
import {
  getStoredGeminiApiKey,
  saveGeminiApiKey,
  clearGeminiApiKey,
  GEMINI_MODEL,
} from '../services/geminiService.js';

/**
 * [관리자 전용 Gemini API 키 설정 모달]
 * 브라우저의 localStorage('gemini_api_key')에만 API 키를 저장·삭제합니다.
 * 개인 키는 Google API 호출에만 사용합니다.
 */
export default function ApiKeyModal({ isOpen, onClose, onKeyUpdated, serverModel }) {
  const [inputKey, setInputKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [savedExists, setSavedExists] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const stored = getStoredGeminiApiKey();
    setInputKey(stored);
    setSavedExists(Boolean(stored));
    setShowKey(false);
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    const trimmed = inputKey.trim();
    if (!trimmed) return;
    saveGeminiApiKey(trimmed);
    setSavedExists(true);
    onKeyUpdated(true, 'Gemini API 키가 현재 브라우저에 저장되었습니다.');
    onClose();
  };

  const handleClear = () => {
    if (!window.confirm('이 브라우저에 저장된 Gemini API 키를 삭제하시겠습니까?')) return;
    clearGeminiApiKey();
    setInputKey('');
    setSavedExists(false);
    onKeyUpdated(false, '저장된 Gemini API 키가 삭제(초기화)되었습니다.');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl bg-white shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 모달 헤더 */}
        <div className="flex items-center justify-between bg-navy-900 px-6 py-4 text-white">
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-sky-300" />
            <h3 className="font-serif text-lg font-bold">AI API 키 설정 (관리자 전용)</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-slate-300 hover:bg-white/10 hover:text-white"
            aria-label="닫기"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-5 p-6">
          <p className="text-sm text-slate-700">
            {serverModel ? `서버 키 설정됨 (${serverModel}) · 개인 키 없이 사용 가능합니다.` : '서버 키를 사용하려면 Vercel에 GEMINI_API_KEY를 등록하고 다시 배포하세요.'}
          </p>
          <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
            <div>
              <p className="text-xs font-medium text-slate-500">브라우저 개인 키 ({GEMINI_MODEL})</p>
              <div className="mt-1">
                {savedExists ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    AI 연결 준비 완료
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                    API 키 미설정
                  </span>
                )}
              </div>
            </div>

            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-navy-200 bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-navy-50 transition"
            >
              <span>무료 키 발급</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          {/* 비밀번호 형태 입력 칸 + 보기/숨기기 토글 */}
          <div>
            <label className="block text-xs font-semibold text-navy-900 mb-1.5">
              Google Gemini API 키
            </label>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={inputKey}
                onChange={(e) => setInputKey(e.target.value)}
                placeholder="AIza... 로 시작하는 API 키를 붙여넣으세요"
                autoComplete="off"
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-3.5 pr-11 text-sm font-mono text-slate-900 outline-none focus:border-navy-800 focus:ring-2 focus:ring-navy-900/10"
              />
              <button
                type="button"
                onClick={() => setShowKey((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-navy-900"
                title={showKey ? '키 숨기기' : '키 보기'}
                aria-label={showKey ? '키 숨기기' : '키 보기'}
              >
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* 보안 안심 안내 문구 */}
          <div className="flex items-start gap-2.5 rounded-lg border border-navy-100 bg-navy-50/70 p-3.5 text-xs leading-relaxed text-navy-900">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-navy-700" />
            <p>
              개인 키는 이 브라우저에 저장되며 서버 키보다 우선합니다. Google Gemini에 직접 전송되므로 공용 기기에서는 저장하지 마세요.
            </p>
          </div>

          {/* 하단 버튼 */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4">
            {savedExists ? (
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 transition"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>키 삭제(초기화)</span>
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                닫기
              </button>
              <button
                type="submit"
                disabled={!inputKey.trim()}
                className="rounded-lg bg-navy-900 px-5 py-2 text-sm font-semibold text-white hover:bg-navy-800 disabled:opacity-50 transition"
              >
                브라우저에 저장
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
