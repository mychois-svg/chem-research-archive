import React from 'react';
import { Lock, LogIn, ShieldAlert } from 'lucide-react';

/**
 * [내부 연구실 전용 접근 제한 안내 컴포넌트]
 * 외부 방문자 또는 미등록 계정으로 비공개 연구관리 메뉴에 접근했을 때 표시됩니다.
 */
export default function AccessRestrictedNotice({
  sectionTitle,
  sectionDesc,
  user,
  onLogin,
  onGoPublicArchive,
}) {
  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 sm:p-12 text-center shadow-sm">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-navy-50 text-navy-900">
        {user ? <ShieldAlert className="h-7 w-7" /> : <Lock className="h-7 w-7" />}
      </div>

      <p className="mt-5 text-xs font-semibold uppercase tracking-[0.18em] text-navy-600">
        Internal Lab Access Only
      </p>
      <h2 className="mt-2 font-serif text-2xl font-bold text-navy-900">
        {sectionTitle}
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-slate-600">
        {sectionDesc}
      </p>

      {user ? (
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs sm:text-sm text-amber-950 text-left">
          <p className="font-semibold">현재 로그인 계정({user.email})은 연구실 멤버로 등록되어 있지 않습니다.</p>
          <p className="mt-1 text-amber-900/80">
            경상국립대학교 최명룡 교수 연구실 소속 학생·연구원이시라면, 교수님(관리자)께 상단의{' '}
            <strong>「멤버 관리」</strong> 메뉴에서 본인 Google 이메일 등록을 요청해 주세요.
          </p>
        </div>
      ) : (
        <p className="mt-4 text-xs text-slate-500">
          승인된 연구실 멤버 또는 교수 Google 계정으로 로그인하면 실시간으로 열람 및 기록할 수 있습니다.
        </p>
      )}

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        {!user && (
          <button
            type="button"
            onClick={onLogin}
            className="inline-flex items-center gap-2 rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-800 transition"
          >
            <LogIn className="h-4 w-4" />
            <span>연구실 Google 로그인</span>
          </button>
        )}
        <button
          type="button"
          onClick={onGoPublicArchive}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
        >
          공개 논문 아카이브로 이동
        </button>
      </div>
    </div>
  );
}
