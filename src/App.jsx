import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { AlertCircle } from 'lucide-react';
import Header from './components/Header.jsx';
import LabOverview from './components/LabOverview.jsx';
import AccessRestrictedNotice from './components/AccessRestrictedNotice.jsx';
import ArchiveSection from './components/ArchiveSection.jsx';
import ArchiveModal from './components/ArchiveModal.jsx';
import IdeaBoard from './components/IdeaBoard.jsx';
import IdeaModal from './components/IdeaModal.jsx';
import StudentProgressBoard from './components/StudentProgressBoard.jsx';
import StudentProgressModal from './components/StudentProgressModal.jsx';
import GroupMeetingBoard from './components/GroupMeetingBoard.jsx';
import GroupMeetingModal from './components/GroupMeetingModal.jsx';
import ManuscriptPipeline from './components/ManuscriptPipeline.jsx';
import ManuscriptModal from './components/ManuscriptModal.jsx';
import MemberManagementModal from './components/MemberManagementModal.jsx';
import ApiKeyModal from './components/ApiKeyModal.jsx';
import { auth, googleProvider, ADMIN_EMAIL } from './firebase.js';
import { getServerModel, hasGeminiApiKey } from './services/geminiService.js';
import {
  checkLabMemberProfile,
  subscribeLabMembers,
  addLabMember,
  removeLabMember,
  subscribeSiteInfo,
  subscribeArchives,
  createArchive,
  updateArchive,
  toggleArchiveVisibility,
  deleteArchive,
  subscribeIdeas,
  createIdea,
  updateIdea,
  deleteIdea,
  subscribeStudentProgress,
  createStudentProgress,
  updateStudentProgress,
  deleteStudentProgress,
  subscribeMeetings,
  createMeeting,
  updateMeeting,
  deleteMeeting,
  subscribeManuscripts,
  createManuscript,
  updateManuscript,
  deleteManuscript,
  seedExampleArchives,
  seedExampleIdeas,
  seedExampleStudentProgress,
  seedExampleMeetings,
  seedExampleManuscripts,
  getFriendlyFirebaseError,
} from './services/firestoreService.js';
import { DEFAULT_SITE_INFO } from './data/sampleData.js';

/**
 * [경상국립대학교 최명룡 교수 연구실 통합 연구관리 시스템 — 메인 앱]
 * 3단계 접근 권한(교수·관리자 / 등록 연구실 멤버 / 외부 방문자)을 구분하고,
 * 공개 논문 아카이브 및 4대 내부 연구관리 모듈을 Cloud Firestore와 실시간 연동합니다.
 */
export default function App() {
  const [activeTab, setActiveTab] = useState('overview');

  // 인증 및 3단계 권한 상태 ('admin' | 'member' | 'visitor')
  const [user, setUser] = useState(null);
  const [role, setRole] = useState('visitor');
  const [memberProfile, setMemberProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const isAdmin = role === 'admin';
  const isAuthorized = role === 'admin' || role === 'member';

  // Firestore 실시간 컬렉션 상태
  const [siteInfo, setSiteInfo] = useState(DEFAULT_SITE_INFO);
  const [archives, setArchives] = useState([]);
  const [ideas, setIdeas] = useState([]);
  const [studentProgress, setStudentProgress] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [manuscripts, setManuscripts] = useState([]);
  const [labMembers, setLabMembers] = useState([]);

  const [loadingMap, setLoadingMap] = useState({
    archives: true,
    ideas: false,
    students: false,
    meetings: false,
    manuscripts: false,
  });
  const [dbError, setDbError] = useState('');

  // 모달 상태
  const [archiveModal, setArchiveModal] = useState({ open: false, item: null });
  const [ideaModal, setIdeaModal] = useState({ open: false, item: null, prefill: null });
  const [studentModal, setStudentModal] = useState({ open: false, item: null });
  const [meetingModal, setMeetingModal] = useState({ open: false, item: null });
  const [manuscriptModal, setManuscriptModal] = useState({ open: false, item: null });
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [apiKeyModalOpen, setApiKeyModalOpen] = useState(false);
  const [personalKey, setHasApiKey] = useState(() => hasGeminiApiKey());
  const [serverModel, setServerModel] = useState(null);
  const hasApiKey = personalKey || Boolean(serverModel);
  useEffect(() => {
    if (isAdmin) getServerModel().then(setServerModel);
  }, [isAdmin]);

  const [isSaving, setIsSaving] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);
  const [toast, setToast] = useState({ message: '', type: 'info' });

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev.message === message ? { message: '', type: 'info' } : prev));
    }, 3600);
  };

  // 1. Firebase Auth 로그인 상태 및 3단계 권한 판별
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (!currentUser?.email) {
        setRole('visitor');
        setMemberProfile(null);
        setAuthLoading(false);
        return;
      }

      if (currentUser.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
        setRole('admin');
        setMemberProfile({ name: '최명룡 교수', degreeTrack: '교수' });
        setAuthLoading(false);
        return;
      }

      try {
        const profile = await checkLabMemberProfile(currentUser.email);
        if (profile) {
          setRole('member');
          setMemberProfile(profile);
        } else {
          setRole('visitor');
          setMemberProfile(null);
        }
      } catch {
        setRole('visitor');
        setMemberProfile(null);
      } finally {
        setAuthLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // 2. 사이트 기본 정보 구독
  useEffect(() => {
    return subscribeSiteInfo(
      (info) => setSiteInfo({ ...DEFAULT_SITE_INFO, ...info }),
      () => {}
    );
  }, []);

  // 3. 공개 논문 아카이브 실시간 구독 (방문자: 공개만 / 연구실 멤버·교수: 전체)
  useEffect(() => {
    if (authLoading) return;
    setLoadingMap((prev) => ({ ...prev, archives: true }));
    setDbError('');

    return subscribeArchives(
      isAuthorized,
      (items) => {
        setArchives(items);
        setLoadingMap((prev) => ({ ...prev, archives: false }));
      },
      (error) => {
        setLoadingMap((prev) => ({ ...prev, archives: false }));
        setDbError(getFriendlyFirebaseError(error));
      }
    );
  }, [authLoading, isAuthorized]);

  // 4. 연구실 내부 4대 컬렉션 실시간 구독 (승인된 멤버 및 교수 로그인 시에만 구독)
  useEffect(() => {
    if (authLoading) return;
    if (!isAuthorized) {
      setIdeas([]);
      setStudentProgress([]);
      setMeetings([]);
      setManuscripts([]);
      return;
    }

    setLoadingMap((prev) => ({
      ...prev,
      ideas: true,
      students: true,
      meetings: true,
      manuscripts: true,
    }));

    const unsubIdeas = subscribeIdeas(
      (items) => {
        setIdeas(items);
        setLoadingMap((prev) => ({ ...prev, ideas: false }));
      },
      (err) => {
        setLoadingMap((prev) => ({ ...prev, ideas: false }));
        setDbError(getFriendlyFirebaseError(err));
      }
    );

    const unsubStudents = subscribeStudentProgress(
      (items) => {
        setStudentProgress(items);
        setLoadingMap((prev) => ({ ...prev, students: false }));
      },
      (err) => {
        setLoadingMap((prev) => ({ ...prev, students: false }));
        setDbError(getFriendlyFirebaseError(err));
      }
    );

    const unsubMeetings = subscribeMeetings(
      (items) => {
        setMeetings(items);
        setLoadingMap((prev) => ({ ...prev, meetings: false }));
      },
      (err) => {
        setLoadingMap((prev) => ({ ...prev, meetings: false }));
        setDbError(getFriendlyFirebaseError(err));
      }
    );

    const unsubManuscripts = subscribeManuscripts(
      (items) => {
        setManuscripts(items);
        setLoadingMap((prev) => ({ ...prev, manuscripts: false }));
      },
      (err) => {
        setLoadingMap((prev) => ({ ...prev, manuscripts: false }));
        setDbError(getFriendlyFirebaseError(err));
      }
    );

    return () => {
      unsubIdeas();
      unsubStudents();
      unsubMeetings();
      unsubManuscripts();
    };
  }, [authLoading, isAuthorized]);

  // 5. 연구실 멤버 목록 구독 (교수/관리자 전용)
  useEffect(() => {
    if (!isAdmin) {
      setLabMembers([]);
      return;
    }
    return subscribeLabMembers(
      (members) => setLabMembers(members),
      () => {}
    );
  }, [isAdmin]);

  // 로그인 / 로그아웃
  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Google 계정 로그인을 확인했습니다.');
    } catch (error) {
      showToast(getFriendlyFirebaseError(error), 'error');
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setActiveTab('overview');
      showToast('안전하게 로그아웃되었습니다.');
    } catch (error) {
      showToast(getFriendlyFirebaseError(error), 'error');
    }
  };

  // 공통 저장 헬퍼
  const runSave = async (fn, successMsg, closeModal) => {
    setIsSaving(true);
    try {
      await fn();
      closeModal();
      showToast(successMsg);
    } catch (error) {
      showToast(getFriendlyFirebaseError(error), 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // 공통 예시 자료 불러오기 헬퍼
  const runSeed = async (fn, msg) => {
    if (!isAdmin) return;
    setIsSeeding(true);
    try {
      await fn();
      showToast(msg);
    } catch (error) {
      showToast(getFriendlyFirebaseError(error), 'error');
    } finally {
      setIsSeeding(false);
    }
  };

  const counts = {
    archive: archives.length,
    ideas: isAuthorized ? ideas.length : undefined,
    students: isAuthorized ? studentProgress.length : undefined,
    meetings: isAuthorized ? meetings.length : undefined,
    manuscripts: isAuthorized ? manuscripts.length : undefined,
  };

  const defaultAuthorName = memberProfile?.name || user?.displayName || '';

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Header
        siteInfo={siteInfo}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        user={user}
        role={role}
        memberProfile={memberProfile}
        authLoading={authLoading}
        onLogin={handleLogin}
        onLogout={handleLogout}
        onOpenMemberModal={() => setMemberModalOpen(true)}
        onOpenApiKeyModal={() => setApiKeyModalOpen(true)}
        hasApiKey={hasApiKey}
        counts={counts}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        {dbError && (
          <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <div>
              <p className="font-semibold">데이터베이스 권한 또는 연결 안내</p>
              <p className="mt-0.5 text-xs sm:text-sm text-rose-700">{dbError}</p>
            </div>
          </div>
        )}

        {activeTab === 'overview' && (
          <LabOverview
            siteInfo={siteInfo}
            role={role}
            counts={counts}
            onNavigate={setActiveTab}
            onLogin={handleLogin}
          />
        )}

        {activeTab === 'archive' && (
          <ArchiveSection
            archives={archives}
            isLoading={authLoading || loadingMap.archives}
            role={role}
            isSeeding={isSeeding}
            onOpenCreateModal={() => setArchiveModal({ open: true, item: null })}
            onOpenEditModal={(item) => setArchiveModal({ open: true, item })}
            onToggleVisibility={async (id, next) => {
              try {
                await toggleArchiveVisibility(id, next);
                showToast(next ? '외부 공개로 전환했습니다.' : '연구실 내부 비공개로 전환했습니다.');
              } catch (e) {
                showToast(getFriendlyFirebaseError(e), 'error');
              }
            }}
            onDeleteArchive={async (id, title) => {
              if (!window.confirm(`"${title}" 자료를 삭제하시겠습니까?`)) return;
              try {
                await deleteArchive(id);
                showToast('자료가 삭제되었습니다.');
              } catch (e) {
                showToast(getFriendlyFirebaseError(e), 'error');
              }
            }}
            onSeedExampleArchives={() =>
              runSeed(seedExampleArchives, '화면 확인용 [예시 자료] 2건이 등록되었습니다.')
            }
          />
        )}

        {activeTab === 'ideas' &&
          (isAuthorized ? (
            <IdeaBoard
              ideas={ideas}
              archives={archives}
              isLoading={loadingMap.ideas}
              role={role}
              isSeeding={isSeeding}
              hasApiKey={hasApiKey}
              serverModel={personalKey ? null : serverModel}
              onOpenApiKeyModal={() => setApiKeyModalOpen(true)}
              onOpenCreateModal={() => setIdeaModal({ open: true, item: null, prefill: null })}
              onOpenEditModal={(item) => setIdeaModal({ open: true, item, prefill: null })}
              onEditAiDraft={(draft) => setIdeaModal({ open: true, item: null, prefill: draft })}
              onDirectSaveAiDraft={async (draft) => {
                try {
                  await createIdea({
                    title: draft.title,
                    category: draft.category,
                    researchArea: draft.researchArea,
                    status: '아이디어 제안',
                    authorName: defaultAuthorName,
                    updatedAt: new Date().toISOString().slice(0, 10),
                    tags: draft.tags || ['AI초고'],
                    content: draft.content,
                    isAiGenerated: true,
                  });
                  showToast('AI 생성 초고가 Firestore(비공개 연구 아이디어)에 저장되었습니다!');
                } catch (e) {
                  showToast(getFriendlyFirebaseError(e), 'error');
                  throw e;
                }
              }}
              onDeleteIdea={async (id, title) => {
                if (!window.confirm(`"${title}" 아이디어를 삭제하시겠습니까?`)) return;
                try {
                  await deleteIdea(id);
                  showToast('아이디어가 삭제되었습니다.');
                } catch (e) {
                  showToast(getFriendlyFirebaseError(e), 'error');
                }
              }}
              onSeedExampleIdeas={() =>
                runSeed(seedExampleIdeas, '화면 확인용 [예시 아이디어] 2건이 등록되었습니다.')
              }
            />
          ) : (
            <AccessRestrictedNotice
              sectionTitle="비공개 연구 아이디어"
              sectionDesc="신규 실험 가설, 방사광 IC-XAS 빔라인 제안 및 후속 논문 구상은 경상국립대학교 최명룡 교수 연구실 구성원에게만 공개됩니다."
              user={user}
              onLogin={handleLogin}
              onGoPublicArchive={() => setActiveTab('archive')}
            />
          ))}

        {activeTab === 'students' &&
          (isAuthorized ? (
            <StudentProgressBoard
              items={studentProgress}
              isLoading={loadingMap.students}
              role={role}
              isSeeding={isSeeding}
              onOpenCreateModal={() => setStudentModal({ open: true, item: null })}
              onOpenEditModal={(item) => setStudentModal({ open: true, item })}
              onDeleteItem={async (id, name) => {
                if (!window.confirm(`"${name}" 학생의 진행 기록을 삭제하시겠습니까?`)) return;
                try {
                  await deleteStudentProgress(id);
                  showToast('학생 연구 진행 기록이 삭제되었습니다.');
                } catch (e) {
                  showToast(getFriendlyFirebaseError(e), 'error');
                }
              }}
              onSeedExamples={() =>
                runSeed(
                  seedExampleStudentProgress,
                  '화면 확인용 [예시 학생 진행 현황] 2건이 등록되었습니다.'
                )
              }
            />
          ) : (
            <AccessRestrictedNotice
              sectionTitle="학생별 연구 진행 상황"
              sectionDesc="연구실 구성원별 과제 진행률, 실험 업데이트 및 다음 마일스톤은 내부 연구실 멤버와 교수님만 열람할 수 있습니다."
              user={user}
              onLogin={handleLogin}
              onGoPublicArchive={() => setActiveTab('archive')}
            />
          ))}

        {activeTab === 'meetings' &&
          (isAuthorized ? (
            <GroupMeetingBoard
              meetings={meetings}
              isLoading={loadingMap.meetings}
              role={role}
              isSeeding={isSeeding}
              onOpenCreateModal={() => setMeetingModal({ open: true, item: null })}
              onOpenEditModal={(item) => setMeetingModal({ open: true, item })}
              onDeleteMeeting={async (id, title) => {
                if (!window.confirm(`"${title}" 그룹미팅 기록을 삭제하시겠습니까?`)) return;
                try {
                  await deleteMeeting(id);
                  showToast('그룹미팅 기록이 삭제되었습니다.');
                } catch (e) {
                  showToast(getFriendlyFirebaseError(e), 'error');
                }
              }}
              onSeedExamples={() =>
                runSeed(seedExampleMeetings, '화면 확인용 [예시 그룹미팅] 2건이 등록되었습니다.')
              }
            />
          ) : (
            <AccessRestrictedNotice
              sectionTitle="그룹미팅 일정 및 회의록"
              sectionDesc="정기 랩 세미나 일정, 발표 자료 및 내부 회의록은 승인된 연구실 구성원에게만 제공됩니다."
              user={user}
              onLogin={handleLogin}
              onGoPublicArchive={() => setActiveTab('archive')}
            />
          ))}

        {activeTab === 'manuscripts' &&
          (isAuthorized ? (
            <ManuscriptPipeline
              manuscripts={manuscripts}
              isLoading={loadingMap.manuscripts}
              role={role}
              isSeeding={isSeeding}
              onOpenCreateModal={() => setManuscriptModal({ open: true, item: null })}
              onOpenEditModal={(item) => setManuscriptModal({ open: true, item })}
              onDeleteManuscript={async (id, title) => {
                if (!window.confirm(`"${title}" 투고 원고 기록을 삭제하시겠습니까?`)) return;
                try {
                  await deleteManuscript(id);
                  showToast('투고 원고 기록이 삭제되었습니다.');
                } catch (e) {
                  showToast(getFriendlyFirebaseError(e), 'error');
                }
              }}
              onSeedExamples={() =>
                runSeed(seedExampleManuscripts, '화면 확인용 [예시 논문 투고 기록] 2건이 등록되었습니다.')
              }
            />
          ) : (
            <AccessRestrictedNotice
              sectionTitle="논문 투고 관리"
              sectionDesc="투고 준비 중인 초고, 심사 현황 및 리비전 마감 일정은 연구실 내부 전용 정보입니다."
              user={user}
              onLogin={handleLogin}
              onGoPublicArchive={() => setActiveTab('archive')}
            />
          ))}
      </main>

      {/* 학술 푸터 */}
      <footer className="mt-16 border-t border-slate-200 bg-navy-950 text-slate-300">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-8 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <p className="font-serif text-sm font-bold text-white">
              {siteInfo.title} · {siteInfo.universityKo}
            </p>
            <p className="mt-1 text-slate-400">{siteInfo.location}</p>
          </div>
          <div className="text-slate-400 sm:text-right">
            <p>Laser Nanomaterials · Electrocatalysis · Photochemistry · Raman &amp; IC-XAS</p>
            <p className="mt-1">
              © {new Date().getFullYear()} Prof. Myong Yong Choi Research Group, GNU. All rights reserved.
            </p>
          </div>
        </div>
      </footer>

      {/* 5대 기능 모달 + 멤버 권한 관리 모달 */}
      <ArchiveModal
        isOpen={archiveModal.open}
        editingItem={archiveModal.item}
        isSaving={isSaving}
        onClose={() => !isSaving && setArchiveModal({ open: false, item: null })}
        onSave={(data) =>
          runSave(
            () => (data.id ? updateArchive(data.id, data) : createArchive(data)),
            data.id ? '논문 아카이브가 수정되었습니다.' : '새 논문 자료가 등록되었습니다.',
            () => setArchiveModal({ open: false, item: null })
          )
        }
      />

      <IdeaModal
        isOpen={ideaModal.open}
        editingIdea={ideaModal.item}
        prefillDraft={ideaModal.prefill}
        defaultAuthor={defaultAuthorName}
        isSaving={isSaving}
        onClose={() => !isSaving && setIdeaModal({ open: false, item: null, prefill: null })}
        onSave={(data) =>
          runSave(
            () => (data.id ? updateIdea(data.id, data) : createIdea(data)),
            data.id ? '비공개 연구 아이디어가 수정되었습니다.' : '새 연구 아이디어가 저장되었습니다.',
            () => setIdeaModal({ open: false, item: null, prefill: null })
          )
        }
      />

      <StudentProgressModal
        isOpen={studentModal.open}
        editingItem={studentModal.item}
        defaultName={role === 'member' ? memberProfile?.name : ''}
        isSaving={isSaving}
        onClose={() => !isSaving && setStudentModal({ open: false, item: null })}
        onSave={(data) =>
          runSave(
            () => (data.id ? updateStudentProgress(data.id, data) : createStudentProgress(data)),
            data.id ? '학생 연구 진행 현황이 수정되었습니다.' : '학생 연구 진행 현황이 등록되었습니다.',
            () => setStudentModal({ open: false, item: null })
          )
        }
      />

      <GroupMeetingModal
        isOpen={meetingModal.open}
        editingItem={meetingModal.item}
        isSaving={isSaving}
        onClose={() => !isSaving && setMeetingModal({ open: false, item: null })}
        onSave={(data) =>
          runSave(
            () => (data.id ? updateMeeting(data.id, data) : createMeeting(data)),
            data.id ? '그룹미팅 기록이 수정되었습니다.' : '새 그룹미팅이 등록되었습니다.',
            () => setMeetingModal({ open: false, item: null })
          )
        }
      />

      <ManuscriptModal
        isOpen={manuscriptModal.open}
        editingItem={manuscriptModal.item}
        isSaving={isSaving}
        onClose={() => !isSaving && setManuscriptModal({ open: false, item: null })}
        onSave={(data) =>
          runSave(
            () => (data.id ? updateManuscript(data.id, data) : createManuscript(data)),
            data.id ? '투고 원고 정보가 수정되었습니다.' : '새 투고 원고가 등록되었습니다.',
            () => setManuscriptModal({ open: false, item: null })
          )
        }
      />

      <MemberManagementModal
        isOpen={memberModalOpen}
        members={labMembers}
        adminEmail={ADMIN_EMAIL}
        onClose={() => setMemberModalOpen(false)}
        onAddMember={async (member) => {
          try {
            await addLabMember(member);
            showToast(`${member.name}(${member.email}) 님을 연구실 멤버로 등록했습니다.`);
          } catch (e) {
            showToast(getFriendlyFirebaseError(e), 'error');
          }
        }}
        onRemoveMember={async (email, name) => {
          if (!window.confirm(`${name}(${email}) 님의 연구실 멤버 권한을 해제하시겠습니까?`)) return;
          try {
            await removeLabMember(email);
            showToast('연구실 멤버 권한이 해제되었습니다.');
          } catch (e) {
            showToast(getFriendlyFirebaseError(e), 'error');
          }
        }}
      />

      {isAdmin && (
        <ApiKeyModal
          serverModel={serverModel}
          isOpen={apiKeyModalOpen}
          onClose={() => setApiKeyModalOpen(false)}
          onKeyUpdated={(exists, msg) => {
            setHasApiKey(exists);
            if (msg) showToast(msg);
          }}
        />
      )}

      {/* 하단 알림 토스트 */}
      {toast.message && (
        <div
          className={`fixed bottom-5 right-5 z-50 max-w-md rounded-lg px-4 py-3 text-xs sm:text-sm font-medium text-white shadow-xl border ${
            toast.type === 'error'
              ? 'bg-rose-800 border-rose-500'
              : 'bg-navy-900 border-white/20'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
