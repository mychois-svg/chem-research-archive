import React from 'react';
import {
  Atom,
  Home,
  BookOpen,
  Lightbulb,
  Users,
  CalendarDays,
  FileSpreadsheet,
  ShieldCheck,
  UserCheck,
  Eye,
  Lock,
  LogIn,
  LogOut,
  Loader2,
  UserPlus,
  KeyRound,
} from 'lucide-react';

/**
 * [연구실 상단 헤더 컴포넌트]
 * 경상국립대학교 화학과 최명룡 교수 연구실의 네이비 & 화이트 학술 마스트헤드입니다.
 * 6개 메뉴 탭, 3단계 사용자 권한 배지(교수/연구실 멤버/방문자), 멤버 관리 및 로그인 버튼을 제공합니다.
 */

const NAV_ITEMS = [
  { id: 'overview', label: '연구실 소개', icon: Home, internalOnly: false },
  { id: 'archive', label: '공개 논문 아카이브', icon: BookOpen, internalOnly: false },
  { id: 'ideas', label: '비공개 연구 아이디어', icon: Lightbulb, internalOnly: true },
  { id: 'students', label: '학생 연구 현황', icon: Users, internalOnly: true },
  { id: 'meetings', label: '그룹미팅', icon: CalendarDays, internalOnly: true },
  { id: 'manuscripts', label: '논문 투고 관리', icon: FileSpreadsheet, internalOnly: true },
];

export default function Header({
  siteInfo,
  activeTab,
  onTabChange,
  user,
  role,
  memberProfile,
  authLoading,
  onLogin,
  onLogout,
  onOpenMemberModal,
  onOpenApiKeyModal,
  hasApiKey,
  counts,
}) {
  const isAdmin = role === 'admin';
  const isAuthorized = role === 'admin' || role === 'member';

  return (
    <header className="sticky top-0 z-30 border-b border-navy-800 bg-navy-900 text-white shadow-sm">
      {/* 최상단 소속 기관 스트립 */}
      <div className="border-b border-white/10 bg-navy-950">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 text-[11px] tracking-wide text-slate-300 sm:px-6 lg:px-8">
          <span className="truncate font-medium uppercase">
            {siteInfo.universityEn}
          </span>
          <span className="hidden sm:inline text-slate-400">
            {siteInfo.universityKo}
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* 브랜드 & 로그인/권한 영역 */}
        <div className="flex flex-col gap-4 py-4 md:flex-row md:items-center md:justify-between">
          <button
            type="button"
            onClick={() => onTabChange('overview')}
            className="flex items-center gap-3.5 text-left group min-w-0"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-white/20 bg-white/5 text-white group-hover:bg-white group-hover:text-navy-900 transition">
              <Atom className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <div className="flex items-baseline gap-2.5 flex-wrap">
                <h1 className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-white">
                  {siteInfo.title}
                </h1>
                <span className="hidden sm:inline text-xs font-medium tracking-wider uppercase text-slate-300">
                  Choi Research Group
                </span>
              </div>
              <p className="truncate text-xs text-slate-300/85 mt-0.5">
                {siteInfo.subtitle}
              </p>
            </div>
          </button>

          {/* 우측 권한 및 로그인 영역 */}
          <div className="flex flex-wrap items-center justify-between md:justify-end gap-2.5">
            {authLoading ? (
              <div className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-slate-300">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>권한 확인 중...</span>
              </div>
            ) : !user ? (
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs text-slate-300">
                  <Eye className="h-3.5 w-3.5" />
                  외부 방문자
                </span>
                <button
                  type="button"
                  onClick={onLogin}
                  className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-navy-900 shadow-sm hover:bg-navy-50 transition"
                >
                  <LogIn className="h-4 w-4" />
                  <span>연구실 로그인 (Google)</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                {/* 권한 배지 */}
                <div className="flex items-center gap-2.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5">
                  <div className="flex flex-col">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white leading-tight">
                      {isAdmin ? (
                        <>
                          <ShieldCheck className="h-3.5 w-3.5 text-sky-300" />
                          교수 · 관리자
                        </>
                      ) : role === 'member' ? (
                        <>
                          <UserCheck className="h-3.5 w-3.5 text-emerald-300" />
                          연구실 멤버 ({memberProfile?.name || '연구원'})
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5 text-amber-300" />
                          방문자 모드 (미등록 계정)
                        </>
                      )}
                    </span>
                    <span className="text-[11px] text-slate-300/80 max-w-[180px] truncate">
                      {user.email}
                    </span>
                  </div>
                </div>

                {/* 교수 전용 멤버 관리 & AI API 키 설정 버튼 */}
                {isAdmin && (
                  <>
                    <button
                      type="button"
                      onClick={onOpenApiKeyModal}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white hover:text-navy-900 transition"
                      title={hasApiKey ? 'AI 연결 준비 완료' : 'Gemini API 키 미설정'}
                    >
                      <KeyRound className="h-3.5 w-3.5" />
                      <span>🔑 AI API 키 설정</span>
                      <span
                        className={`h-2 w-2 rounded-full ${
                          hasApiKey ? 'bg-emerald-400' : 'bg-amber-400'
                        }`}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={onOpenMemberModal}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white hover:text-navy-900 transition"
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      <span>멤버 관리</span>
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 hover:text-white transition"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>로그아웃</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 네비게이션 탭 */}
        <nav
          className="-mb-px flex gap-1 sm:gap-2 overflow-x-auto border-t border-white/10 pt-1"
          aria-label="연구실 메뉴"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const isLocked = item.internalOnly && !isAuthorized;
            const badgeCount = counts?.[item.id];

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`inline-flex items-center gap-2 whitespace-nowrap border-b-2 px-3 py-3 text-xs sm:text-sm font-medium transition-colors ${
                  isActive
                    ? 'border-white text-white font-semibold'
                    : 'border-transparent text-slate-300/85 hover:border-white/40 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
                {isLocked ? (
                  <Lock className="h-3 w-3 text-slate-400" />
                ) : (
                  typeof badgeCount === 'number' && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[11px] leading-none ${
                        isActive
                          ? 'bg-white text-navy-900 font-semibold'
                          : 'bg-white/10 text-slate-200'
                      }`}
                    >
                      {badgeCount}
                    </span>
                  )
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
