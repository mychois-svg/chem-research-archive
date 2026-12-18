import React, { useState } from 'react';
import { X, UserPlus, Trash2, ShieldCheck, Loader2 } from 'lucide-react';
import { DEGREE_TRACKS } from '../data/sampleData.js';

/**
 * [연구실 멤버 권한 관리 모달 — 교수(관리자) 전용]
 * 학생 및 연구원의 Google 이메일을 등록하면 해당 구성원이 로그인했을 때
 * 비공개 연구 아이디어, 학생 진행 현황, 그룹미팅, 논문 투고 관리 메뉴에 접근할 수 있습니다.
 */
export default function MemberManagementModal({
  isOpen,
  members,
  adminEmail,
  onClose,
  onAddMember,
  onRemoveMember,
}) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [degreeTrack, setDegreeTrack] = useState(DEGREE_TRACKS[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !name.trim()) return;
    setIsSubmitting(true);
    try {
      await onAddMember({ email: email.trim(), name: name.trim(), degreeTrack });
      setEmail('');
      setName('');
    } finally {
      setIsSubmitting(false);
    }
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
        <div className="flex items-center justify-between bg-navy-900 px-6 py-4 text-white">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-sky-300" />
            <h3 className="font-serif text-lg font-bold">연구실 접근 권한 · 멤버 관리</h3>
          </div>
          <button type="button" onClick={onClose} className="rounded-md p-1 text-slate-300 hover:bg-white/10">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6 p-6">
          {/* 3단계 권한 구조 요약 */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 text-xs">
            <div className="rounded-lg border border-navy-200 bg-navy-50/70 p-3">
              <p className="font-bold text-navy-900">1. 교수 (관리자)</p>
              <p className="mt-1 text-slate-600">전체 열람·작성·수정·삭제 및 멤버 관리 ({adminEmail})</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-3">
              <p className="font-bold text-navy-900">2. 연구실 멤버 (등록 학생)</p>
              <p className="mt-1 text-slate-600">내부 4대 연구관리 메뉴 열람·작성·수정 (삭제는 교수 전용)</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="font-bold text-slate-700">3. 외부 방문자</p>
              <p className="mt-1 text-slate-600">연구실 소개 및 공개 논문 아카이브만 열람 가능</p>
            </div>
          </div>

          {/* 새 연구실 멤버 추가 폼 */}
          <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
            <p className="text-xs font-bold text-navy-900">새 연구실 멤버 등록 (Google 계정 이메일)</p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@gmail.com"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-navy-800"
                required
              />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="학생 / 연구원 이름"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-navy-800"
                required
              />
              <select
                value={degreeTrack}
                onChange={(e) => setDegreeTrack(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-navy-800"
              >
                {DEGREE_TRACKS.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800 disabled:opacity-60"
              >
                {isSubmitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <UserPlus className="h-3.5 w-3.5" />}
                <span>연구실 멤버로 승인</span>
              </button>
            </div>
          </form>

          {/* 등록된 멤버 목록 */}
          <div>
            <p className="text-xs font-bold text-navy-900 mb-2">
              승인된 연구실 멤버 ({members.length}명)
            </p>
            {members.length === 0 ? (
              <p className="rounded-lg border border-dashed border-slate-300 p-5 text-center text-xs text-slate-500">
                아직 등록된 학생·연구원이 없습니다. 위 입력 칸에 학생의 Google 이메일을 등록하면 바로 내부 메뉴 접근 권한이 부여됩니다.
              </p>
            ) : (
              <div className="divide-y divide-slate-200 rounded-lg border border-slate-200">
                {members.map((m) => (
                  <div key={m.email} className="flex items-center justify-between px-4 py-3 text-sm">
                    <div>
                      <span className="font-semibold text-navy-900">{m.name}</span>
                      <span className="ml-2 rounded bg-navy-50 px-2 py-0.5 text-[11px] font-medium text-navy-800">
                        {m.degreeTrack}
                      </span>
                      <p className="text-xs text-slate-500 mt-0.5">{m.email}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveMember(m.email, m.name)}
                      className="inline-flex items-center gap-1 rounded-md border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      권한 해제
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
