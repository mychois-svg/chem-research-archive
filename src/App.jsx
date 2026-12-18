import React, { useEffect, useState } from 'react';
import Header from './components/Header.jsx';
import ArchiveSection from './components/ArchiveSection.jsx';
import ArchiveModal from './components/ArchiveModal.jsx';
import IdeaBoard from './components/IdeaBoard.jsx';
import IdeaModal from './components/IdeaModal.jsx';
import {
  DEFAULT_SITE_INFO,
  INITIAL_ARCHIVES,
  INITIAL_IDEAS,
} from './data/sampleData.js';

/**
 * [메인 앱 컴포넌트]
 * 전체 화면의 상태(현재 선택된 탭, 관리자/방문자 모드, 연구 자료 목록, 아이디어 목록)를 관리하고
 * 각 하위 컴포넌트들을 조립해 완성된 홈페이지를 보여줍니다.
 */

const STORAGE_KEYS = {
  siteInfo: 'chem_archive_site_info_v1',
  archives: 'chem_archive_items_v1',
  ideas: 'chem_archive_ideas_v1',
};

function loadFromStorage(key, fallbackValue) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallbackValue;
  } catch {
    return fallbackValue;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState('archive');
  const [isAdmin, setIsAdmin] = useState(false);

  const [siteInfo, setSiteInfo] = useState(() =>
    loadFromStorage(STORAGE_KEYS.siteInfo, DEFAULT_SITE_INFO)
  );
  const [archives, setArchives] = useState(() =>
    loadFromStorage(STORAGE_KEYS.archives, INITIAL_ARCHIVES)
  );
  const [ideas, setIdeas] = useState(() =>
    loadFromStorage(STORAGE_KEYS.ideas, INITIAL_IDEAS)
  );

  // 연구 자료 모달 상태
  const [isArchiveModalOpen, setIsArchiveModalOpen] = useState(false);
  const [editingArchive, setEditingArchive] = useState(null);

  // 아이디어 모달 상태
  const [isIdeaModalOpen, setIsIdeaModalOpen] = useState(false);
  const [editingIdea, setEditingIdea] = useState(null);

  // 하단 알림 메시지(토스트) 상태
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.siteInfo, JSON.stringify(siteInfo));
  }, [siteInfo]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.archives, JSON.stringify(archives));
  }, [archives]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ideas, JSON.stringify(ideas));
  }, [ideas]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? '' : prev));
    }, 2800);
  };

  // 사이트 제목 수정
  const handleUpdateSiteTitle = (newTitle) => {
    setSiteInfo((prev) => ({ ...prev, title: newTitle }));
    showToast('사이트 제목이 수정되었습니다.');
  };

  // 관리자 모드 토글
  const handleToggleAdmin = () => {
    setIsAdmin((prev) => {
      const next = !prev;
      showToast(
        next
          ? '관리자 모드로 전환했습니다. 이제 등록·수정·삭제를 체험할 수 있습니다.'
          : '방문자 모드로 전환했습니다. 열람 및 검색 전용 화면입니다.'
      );
      return next;
    });
  };

  // 연구 자료 추가/수정 저장
  const handleSaveArchive = (item) => {
    setArchives((prev) => {
      const exists = prev.some((a) => a.id === item.id);
      if (exists) {
        return prev.map((a) => (a.id === item.id ? item : a));
      }
      return [item, ...prev];
    });
    setIsArchiveModalOpen(false);
    setEditingArchive(null);
    showToast(editingArchive ? '연구 자료가 수정되었습니다.' : '새 연구 자료가 등록되었습니다.');
  };

  // 연구 자료 삭제
  const handleDeleteArchive = (id, title) => {
    if (!window.confirm(`"${title}" 자료를 삭제하시겠습니까?`)) return;
    setArchives((prev) => prev.filter((item) => item.id !== id));
    showToast('연구 자료가 삭제되었습니다.');
  };

  // 아이디어 추가/수정 저장
  const handleSaveIdea = (idea) => {
    setIdeas((prev) => {
      const exists = prev.some((i) => i.id === idea.id);
      if (exists) {
        return prev.map((i) => (i.id === idea.id ? idea : i));
      }
      return [idea, ...prev];
    });
    setIsIdeaModalOpen(false);
    setEditingIdea(null);
    showToast(editingIdea ? '아이디어가 수정되었습니다.' : '새 아이디어가 저장되었습니다.');
  };

  // 아이디어 삭제
  const handleDeleteIdea = (id, title) => {
    if (!window.confirm(`"${title}" 아이디어를 삭제하시겠습니까?`)) return;
    setIdeas((prev) => prev.filter((item) => item.id !== id));
    showToast('아이디어가 삭제되었습니다.');
  };

  // 샘플 데이터 초기화
  const handleResetSampleData = () => {
    if (!window.confirm('직접 수정한 내용을 지우고 초기 샘플 데이터로 되돌리시겠습니까?')) {
      return;
    }
    setSiteInfo(DEFAULT_SITE_INFO);
    setArchives(INITIAL_ARCHIVES);
    setIdeas(INITIAL_IDEAS);
    showToast('초기 샘플 데이터로 복원되었습니다.');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        siteInfo={siteInfo}
        onUpdateSiteTitle={handleUpdateSiteTitle}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        isAdmin={isAdmin}
        onToggleAdmin={handleToggleAdmin}
        archiveCount={archives.length}
        ideaCount={ideas.length}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-6 lg:px-8">
        {activeTab === 'archive' ? (
          <ArchiveSection
            archives={archives}
            isAdmin={isAdmin}
            onOpenCreateModal={() => {
              setEditingArchive(null);
              setIsArchiveModalOpen(true);
            }}
            onOpenEditModal={(item) => {
              setEditingArchive(item);
              setIsArchiveModalOpen(true);
            }}
            onDeleteArchive={handleDeleteArchive}
            onResetSampleData={handleResetSampleData}
          />
        ) : (
          <IdeaBoard
            ideas={ideas}
            isAdmin={isAdmin}
            onOpenCreateModal={() => {
              setEditingIdea(null);
              setIsIdeaModalOpen(true);
            }}
            onOpenEditModal={(idea) => {
              setEditingIdea(idea);
              setIsIdeaModalOpen(true);
            }}
            onDeleteIdea={handleDeleteIdea}
            onEnableAdmin={() => {
              setIsAdmin(true);
              showToast('관리자 모드로 전환했습니다.');
            }}
          />
        )}
      </main>

      <footer className="mt-auto border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p className="font-medium text-slate-700">
            © {new Date().getFullYear()} {siteInfo.title}. All rights reserved.
          </p>
          <p>
            1단계 로컬 체험판 · 작성한 내용은 현재 브라우저에 임시 저장됩니다 (2단계에서 클라우드 DB 연동 예정)
          </p>
        </div>
      </footer>

      {/* 연구 자료 추가/수정 모달 */}
      <ArchiveModal
        isOpen={isArchiveModalOpen}
        editingItem={editingArchive}
        onClose={() => {
          setIsArchiveModalOpen(false);
          setEditingArchive(null);
        }}
        onSave={handleSaveArchive}
      />

      {/* 아이디어 추가/수정 모달 */}
      <IdeaModal
        isOpen={isIdeaModalOpen}
        editingIdea={editingIdea}
        onClose={() => {
          setIsIdeaModalOpen(false);
          setEditingIdea(null);
        }}
        onSave={handleSaveIdea}
      />

      {/* 하단 상태 알림 토스트 */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm rounded-xl bg-slate-900 px-4 py-3 text-xs sm:text-sm font-medium text-white shadow-xl ring-1 ring-teal-400/40">
          {toastMessage}
        </div>
      )}
    </div>
  );
}
