import React from 'react';
import {
  Zap,
  Sparkles,
  Sun,
  Activity,
  ScanLine,
  ArrowRight,
  BookOpen,
  Lightbulb,
  Users,
  CalendarDays,
  FileSpreadsheet,
  Lock,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { RESEARCH_AREAS } from '../data/sampleData.js';

/**
 * [연구실 소개 & 통합 대시보드 컴포넌트]
 * 세계적인 대학 연구실 홈페이지 스타일의 네이비 & 화이트 에디토리얼 첫 화면입니다.
 * 5대 핵심 연구 분야를 소개하고, 권한에 따라 공개 아카이브 및 내부 연구관리 바로가기를 제공합니다.
 */

const AREA_ICONS = {
  'laser-nano': Sparkles,
  electrocatalysis: Zap,
  photochemistry: Sun,
  raman: Activity,
  'ic-xas': ScanLine,
};

export default function LabOverview({
  siteInfo,
  role,
  counts,
  onNavigate,
  onLogin,
}) {
  const isAuthorized = role === 'admin' || role === 'member';

  return (
    <div className="space-y-12">
      {/* 1. 아키텍처럴 네이비 히어로 섹션 */}
      <section className="relative overflow-hidden rounded-2xl bg-navy-900 text-white academic-grid-bg shadow-xl">
        <div className="relative px-6 py-12 sm:px-10 sm:py-16 lg:px-14">
          <div className="max-w-3xl space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3.5 py-1 text-xs font-medium tracking-wider uppercase text-slate-200">
              <span>Gyeongsang National University</span>
              <span className="text-white/40">·</span>
              <span>Department of Chemistry</span>
            </div>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight tracking-tight text-white">
              {siteInfo.title}
            </h2>
            <p className="font-serif text-lg sm:text-xl text-slate-300">
              {siteInfo.titleEn}
            </p>

            <p className="text-sm sm:text-base leading-relaxed text-slate-200/90 max-w-2xl">
              경상국립대학교 화학과 최명룡 교수 연구실은{' '}
              <strong className="font-semibold text-white">레이저 나노소재 합성</strong>을 기반으로{' '}
              <strong className="font-semibold text-white">전기촉매</strong>와{' '}
              <strong className="font-semibold text-white">광화학</strong> 에너지 전환 소재를 개발하며,{' '}
              <strong className="font-semibold text-white">Raman</strong> 및{' '}
              <strong className="font-semibold text-white">IC-XAS 분광학</strong>을 통해 반응 메커니즘을
              원자·분자 수준에서 규명합니다.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('archive')}
                className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-navy-900 shadow-sm hover:bg-navy-50 transition"
              >
                <BookOpen className="h-4 w-4" />
                <span>공개 논문 아카이브 보기</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              {!isAuthorized ? (
                <button
                  type="button"
                  onClick={onLogin}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/15 transition"
                >
                  <Lock className="h-4 w-4" />
                  <span>연구실 멤버 로그인</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('manuscripts')}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/15 transition"
                >
                  <FileSpreadsheet className="h-4 w-4" />
                  <span>논문 투고 현황 바로가기</span>
                </button>
              )}
            </div>
          </div>

          {/* 하단 연구실 위치/책임교수 메타 바 */}
          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-2 border-t border-white/15 pt-5 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-slate-400" />
              연구책임자: {siteInfo.piName}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-slate-400" />
              {siteInfo.location}
            </span>
          </div>
        </div>
      </section>

      {/* 2. 5대 핵심 연구 분야 (Research Pillars) */}
      <section className="space-y-6">
        <div className="flex flex-col gap-2 border-b border-slate-200 pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-navy-600">
              Research Areas
            </p>
            <h3 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-navy-900">
              5대 핵심 연구 분야
            </h3>
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            합성(Synthesis) · 촉매 응용(Catalysis) · 실시간 분광 분석(Operando Spectroscopy)
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {RESEARCH_AREAS.map((area, index) => {
            const Icon = AREA_ICONS[area.id] || Sparkles;
            return (
              <div
                key={area.id}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-all hover:border-navy-700 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-50 text-navy-900 group-hover:bg-navy-900 group-hover:text-white transition">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-serif text-sm font-bold text-slate-300">
                      0{index + 1}
                    </span>
                  </div>

                  <h4 className="mt-4 text-lg font-bold text-navy-900">
                    {area.name}
                  </h4>
                  <p className="text-xs font-medium text-slate-500 mt-0.5">
                    {area.nameEn}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    {area.shortDesc}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap gap-1.5 border-t border-slate-100 pt-4">
                  {area.keywords.map((kw) => (
                    <span
                      key={kw}
                      className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. 연구실 통합 관리 포털 (권한별 대시보드 카드) */}
      <section className="space-y-6">
        <div className="flex flex-col gap-2 border-b border-slate-200 pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-navy-600">
              Research Management Portal
            </p>
            <h3 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-navy-900">
              연구실 통합 관리 시스템
            </h3>
          </div>
          <span className="text-xs font-medium text-slate-500">
            {isAuthorized
              ? '연구실 권한 인증 완료 — 모든 내부 관리 메뉴에 접근할 수 있습니다.'
              : '공개 논문 아카이브는 누구나 열람 가능하며, 내부 메뉴는 연구실 로그인 후 이용할 수 있습니다.'}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            {
              id: 'archive',
              title: '공개 논문 아카이브',
              desc: '발표 논문·학술자료 공개 열람 및 검색',
              icon: BookOpen,
              count: counts.archive,
              locked: false,
            },
            {
              id: 'ideas',
              title: '비공개 연구 아이디어',
              desc: '신규 실험 가설 및 빔라인 제안 메모',
              icon: Lightbulb,
              count: counts.ideas,
              locked: !isAuthorized,
            },
            {
              id: 'students',
              title: '학생 연구 현황',
              desc: '구성원별 과제 진행률 및 마일스톤',
              icon: Users,
              count: counts.students,
              locked: !isAuthorized,
            },
            {
              id: 'meetings',
              title: '그룹미팅',
              desc: '정기 랩 세미나 일정·발표자료·회의록',
              icon: CalendarDays,
              count: counts.meetings,
              locked: !isAuthorized,
            },
            {
              id: 'manuscripts',
              title: '논문 투고 관리',
              desc: '초고·투고·심사·리비전 파이프라인',
              icon: FileSpreadsheet,
              count: counts.manuscripts,
              locked: !isAuthorized,
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onNavigate(card.id)}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left transition hover:border-navy-800 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <Icon className="h-5 w-5 text-navy-800" />
                    {card.locked ? (
                      <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
                        <Lock className="h-3 w-3" />
                        내부 전용
                      </span>
                    ) : (
                      <span className="rounded bg-navy-50 px-2 py-0.5 text-xs font-bold text-navy-900">
                        {card.count ?? 0}건
                      </span>
                    )}
                  </div>
                  <h4 className="mt-4 text-sm font-bold text-navy-900 group-hover:underline">
                    {card.title}
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                    {card.desc}
                  </p>
                </div>

                <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-navy-700">
                  <span>{card.locked ? '로그인 필요' : '바로가기'}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
