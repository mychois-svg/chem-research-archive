import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { AlertCircle } from 'lucide-react';
import Header from './components/Header.jsx';
import ArchiveSection from './components/ArchiveSection.jsx';
import ArchiveModal from './components/ArchiveModal.jsx';
import IdeaBoard from './components/IdeaBoard.jsx';
import IdeaModal from './components/IdeaModal.jsx';
import { auth, googleProvider, ADMIN_EMAIL } from './firebase.js';
import {
  subscribeArchives,
  subscribeIdeas,
  subscribeSiteInfo,
  saveSiteTitle,
  createArchive,
  updateArchive,
  toggleArchiveVisibility,
  deleteArchive,
  createIdea,
  updateIdea,
  toggleIdeaVisibility,
  deleteIdea,
  seedSampleArchives,
  seedSampleIdeas,
  getFriendlyFirebaseError,
} from './services/firestoreService.js';
import { DEFAULT_SITE_INFO } from './data/sampleData.js';

/**
 * [메인 앱 컴포넌트]
 * Firebase Google 로그인 상태와 Firestore 실시간 데이터를 구독하며,
 * 방문자(읽기 전용)와 지정된 관리자 계정(작성·수정·삭제)의 권한을 분리해 화면을 구성합니다.
 */
export default function App() {
  const [activeTab, setActiveTab] = useState('archive');

  // Firebase Auth 로그인 상태
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // 관리자 이메일 일치 여부 확인
  const isAdmin = Boolean(
    user?.email && user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );

  // Firestore 실시간 데이터 상태
  const [siteInfo, setSiteInfo] = useState(DEFAULT_SITE_INFO);
  const [archives, setArchives] = useState([]);
  const [ideas, setIdeas] = useState([]);
  const [archivesLoading, setArchivesLoading] = useState(true);
  const [ideasLoading, setIdeasLoading] = useState(true);
  const [dbError, setDbError] = useState('');

  // 모달 & 저장 진행 상태
  const [isArchiveModalOpen, setIsArchiveModalOpen] = useState(false);
  const [editingArchive, setEditingArchive] = useState(null);
  const [isIdeaModalOpen, setIsIdeaModalOpen] = useState(false);
  const [editingIdea, setEditingIdea] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);

  // 하단 알림 메시지(토스트) 상태
  const [toast, setToast] = useState({ message: '', type: 'info' });

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev.message === message ? { message: '', type: 'info' } : prev));
    }, 3500);
  };

  // 1. Firebase 로그인 상태 감지
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // 2. 사이트 제목 실시간 구독
  useEffect(() => {
    const unsubscribe = subscribeSiteInfo(
      (info) => setSiteInfo(info),
      () => {
        // 설정 문서가 아직 없거나 권한이 제한된 경우 기본 제목 유지
      }
    );
    return () => unsubscribe();
  }, []);

  // 3. 연구 자료 & 아이디어 실시간 구독 (방문자: 공개 문서만 / 관리자: 전체 문서)
  useEffect(() => {
    if (authLoading) return;

    setArchivesLoading(true);
    setIdeasLoading(true);
    setDbError('');

    const unsubArchives = subscribeArchives(
      isAdmin,
      (items) => {
        setArchives(items);
        setArchivesLoading(false);
        setDbError('');
      },
      (error) => {
        setArchivesLoading(false);
        setDbError(getFriendlyFirebaseError(error));
      }
    );

    const unsubIdeas = subscribeIdeas(
      isAdmin,
      (items) => {
        setIdeas(items);
        setIdeasLoading(false);
      },
      (error) => {
        setIdeasLoading(false);
        setDbError(getFriendlyFirebaseError(error));
      }
    );

    return () => {
      unsubArchives();
      unsubIdeas();
    };
  }, [authLoading, isAdmin]);

  // Google 로그인 처리
  const handleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const email = result.user?.email || '';
      if (email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
        showToast('관리자 계정으로 로그인되었습니다. 모든 편집 기능이 활성화되었습니다.');
      } else {
        showToast('방문자 열람 모드로 로그인되었습니다. (관리자 권한 없음)');
      }
    } catch (error) {
      showToast(getFriendlyFirebaseError(error), 'error');
    }
  };

  // 로그아웃 처리
  const handleLogout = async () => {
    try {
      await signOut(auth);
      showToast('안전하게 로그아웃되었습니다. 방문자 열람 모드로 전환합니다.');
    } catch (error) {
      showToast(getFriendlyFirebaseError(error), 'error');
    }
  };

  // 사이트 제목 수정 (관리자 전용)
  const handleUpdateSiteTitle = async (newTitle) => {
    if (!isAdmin) return;
    try {
      await saveSiteTitle(newTitle);
      showToast('사이트 제목이 Firestore에 저장되었습니다.');
    } catch (error) {
      showToast(getFriendlyFirebaseError(error), 'error');
    }
  };

  // 연구 자료 등록/수정 저장
  const handleSaveArchive = async (item) => {
    if (!isAdmin) return;
    setIsSaving(true);
    try {
      if (item.id) {
        await updateArchive(item.id, item);
        showToast('연구 자료가 수정되었습니다.');
      } else {
        await createArchive(item);
        showToast('새 연구 자료가 Firestore에 등록되었습니다.');
      }
      setIsArchiveModalOpen(false);
      setEditingArchive(null);
    } catch (error) {
      showToast(getFriendlyFirebaseError(error), 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // 연구 자료 공개/비공개 전환
  const handleToggleArchiveVisibility = async (id, nextIsPublic) => {
    if (!isAdmin) return;
    try {
      await toggleArchiveVisibility(id, nextIsPublic);
      showToast(
        nextIsPublic
          ? '해당 연구 자료를 공개 상태로 전환했습니다.'
          : '해당 연구 자료를 비공개(관리자 전용)로 전환했습니다.'
      );
    } catch (error) {
      showToast(getFriendlyFirebaseError(error), 'error');
    }
  };

  // 연구 자료 삭제
  const handleDeleteArchive = async (id, title) => {
    if (!isAdmin) return;
    if (!window.confirm(`"${title}" 연구 자료를 정말 삭제하시겠습니까?`)) return;
    try {
      await deleteArchive(id);
      showToast('연구 자료가 삭제되었습니다.');
    } catch (error) {
      showToast(getFriendlyFirebaseError(error), 'error');
    }
  };

  // 아이디어 등록/수정 저장
  const handleSaveIdea = async (idea) => {
    if (!isAdmin) return;
    setIsSaving(true);
    try {
      if (idea.id) {
        await updateIdea(idea.id, idea);
        showToast('아이디어가 수정되었습니다.');
      } else {
        await createIdea(idea);
        showToast('새 아이디어가 Firestore에 저장되었습니다.');
      }
      setIsIdeaModalOpen(false);
      setEditingIdea(null);
    } catch (error) {
      showToast(getFriendlyFirebaseError(error), 'error');
    } finally {
      setIsSaving(false);
    }
  };

  // 아이디어 공개/비공개 전환
  const handleToggleIdeaVisibility = async (id, nextIsPublic) => {
    if (!isAdmin) return;
    try {
      await toggleIdeaVisibility(id, nextIsPublic);
      showToast(
        nextIsPublic
          ? '해당 아이디어를 공개 상태로 전환했습니다.'
          : '해당 아이디어를 비공개 초고(관리자 전용)로 전환했습니다.'
      );
    } catch (error) {
      showToast(getFriendlyFirebaseError(error), 'error');
    }
  };

  // 아이디어 삭제
  const handleDeleteIdea = async (id, title) => {
    if (!isAdmin) return;
    if (!window.confirm(`"${title}" 아이디어를 정말 삭제하시겠습니까?`)) return;
    try {
      await deleteIdea(id);
      showToast('아이디어가 삭제되었습니다.');
    } catch (error) {
      showToast(getFriendlyFirebaseError(error), 'error');
    }
  };

  // 초기 샘플 데이터 채우기 (연구 자료)
  const handleSeedSampleArchives = async () => {
    if (!isAdmin) return;
    setIsSeeding(true);
    try {
      await seedSampleArchives();
      showToast('화학 연구 샘플 자료 4건이 Firestore에 등록되었습니다!');
    } catch (error) {
      showToast(getFriendlyFirebaseError(error), 'error');
    } finally {
      setIsSeeding(false);
    }
  };

  // 초기 샘플 데이터 채우기 (아이디어)
  const handleSeedSampleIdeas = async () => {
    if (!isAdmin) return;
    setIsSeeding(true);
    try {
      await seedSampleIdeas();
      showToast('콘텐츠 아이디어 샘플 3건이 Firestore에 등록되었습니다!');
    } catch (error) {
      showToast(getFriendlyFirebaseError(error), 'error');
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-blue-50/70 via-white to-amber-50/40 text-slate-900">
      <Header
        siteInfo={siteInfo}
        onUpdateSiteTitle={handleUpdateSiteTitle}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        user={user}
        isAdmin={isAdmin}
        authLoading={authLoading}
        onLogin={handleLogin}
        onLogout={handleLogout}
        archiveCount={archives.length}
        ideaCount={ideas.length}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-6 lg:px-8 space-y-5">
        {/* 데이터베이스 연결 또는 권한 오류 배너 */}
        {dbError && (
          <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <div>
              <p className="font-semibold">데이터베이스 연결 안내</p>
              <p className="mt-0.5 text-xs sm:text-sm text-rose-700">{dbError}</p>
            </div>
          </div>
        )}

        {activeTab === 'archive' ? (
          <ArchiveSection
            archives={archives}
            isLoading={authLoading || archivesLoading}
            isAdmin={isAdmin}
            isSeeding={isSeeding}
            onOpenCreateModal={() => {
              setEditingArchive(null);
              setIsArchiveModalOpen(true);
            }}
            onOpenEditModal={(item) => {
              setEditingArchive(item);
              setIsArchiveModalOpen(true);
            }}
            onToggleVisibility={handleToggleArchiveVisibility}
            onDeleteArchive={handleDeleteArchive}
            onSeedSampleArchives={handleSeedSampleArchives}
          />
        ) : (
          <IdeaBoard
            ideas={ideas}
            isLoading={authLoading || ideasLoading}
            user={user}
            isAdmin={isAdmin}
            isSeeding={isSeeding}
            onOpenCreateModal={() => {
              setEditingIdea(null);
              setIsIdeaModalOpen(true);
            }}
            onOpenEditModal={(idea) => {
              setEditingIdea(idea);
              setIsIdeaModalOpen(true);
            }}
            onToggleVisibility={handleToggleIdeaVisibility}
            onDeleteIdea={handleDeleteIdea}
            onLogin={handleLogin}
            onSeedSampleIdeas={handleSeedSampleIdeas}
          />
        )}
      </main>

      <footer className="mt-auto border-t-2 border-blue-100 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p className="font-bold text-blue-900">
            © {new Date().getFullYear()} {siteInfo.title}. All rights reserved.
          </p>
          <p className="text-blue-700/80 font-medium">
            Firebase Auth(Google 로그인) · Cloud Firestore 실시간 클라우드 연동 중
          </p>
        </div>
      </footer>

      {/* 연구 자료 추가/수정 모달 */}
      <ArchiveModal
        isOpen={isArchiveModalOpen}
        editingItem={editingArchive}
        isSaving={isSaving}
        onClose={() => {
          if (isSaving) return;
          setIsArchiveModalOpen(false);
          setEditingArchive(null);
        }}
        onSave={handleSaveArchive}
      />

      {/* 아이디어 추가/수정 모달 */}
      <IdeaModal
        isOpen={isIdeaModalOpen}
        editingIdea={editingIdea}
        isSaving={isSaving}
        onClose={() => {
          if (isSaving) return;
          setIsIdeaModalOpen(false);
          setEditingIdea(null);
        }}
        onSave={handleSaveIdea}
      />

      {/* 하단 상태 알림 토스트 */}
      {toast.message && (
        <div
          className={`fixed bottom-5 right-5 z-50 max-w-md rounded-xl px-4 py-3 text-xs sm:text-sm font-semibold text-white shadow-xl ring-2 ${
            toast.type === 'error'
              ? 'bg-rose-700 ring-rose-300'
              : 'bg-blue-900 ring-amber-400'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
