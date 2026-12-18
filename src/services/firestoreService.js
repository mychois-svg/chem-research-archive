import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  setDoc,
  onSnapshot,
  query,
  where,
  writeBatch,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase.js';
import {
  DEFAULT_SITE_INFO,
  INITIAL_ARCHIVES,
  INITIAL_IDEAS,
} from '../data/sampleData.js';

/**
 * [Firestore 데이터베이스 연동 서비스]
 * 연구 자료(archives), 콘텐츠 아이디어(ideas), 사이트 제목(settings)을
 * Firebase Firestore와 실시간으로 주고받는 함수들을 모아 둔 파일입니다.
 */

const ARCHIVES_COLLECTION = 'archives';
const IDEAS_COLLECTION = 'ideas';

/**
 * 영문 Firebase 오류 코드를 초보자도 이해하기 쉬운 한국어 안내 문구로 바꿔줍니다.
 */
export function getFriendlyFirebaseError(error) {
  const code = error?.code || '';

  switch (code) {
    case 'permission-denied':
      return '접근 권한이 없습니다. 관리자 Google 계정으로 로그인되어 있는지, 그리고 Firebase 보안 규칙이 게시되었는지 확인해 주세요.';
    case 'unavailable':
      return '인터넷 연결이 불안정하거나 Firebase 서버에 일시적으로 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.';
    case 'auth/popup-closed-by-user':
      return 'Google 로그인 창이 닫혔습니다. 다시 로그인 버튼을 눌러 주세요.';
    case 'auth/cancelled-popup-request':
      return '이전 로그인 요청이 취소되었습니다. 다시 한 번 눌러 주세요.';
    case 'auth/popup-blocked':
      return '브라우저에서 로그인 팝업이 차단되었습니다. 주소창 오른쪽의 팝업 차단을 해제한 뒤 다시 시도해 주세요.';
    case 'auth/unauthorized-domain':
      return '현재 접속 주소가 Firebase 승인된 도메인에 등록되지 않았습니다. Firebase 콘솔의 Authentication → 설정 → 승인된 도메인에 이 사이트 주소를 추가해 주세요.';
    case 'auth/network-request-failed':
      return '네트워크 연결 오류로 로그인하지 못했습니다. 인터넷 상태를 확인해 주세요.';
    default:
      return '처리 중 일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.';
  }
}

function getTimestampMillis(ts) {
  if (!ts) return 0;
  if (typeof ts.toMillis === 'function') return ts.toMillis();
  if (typeof ts.seconds === 'number') return ts.seconds * 1000;
  return 0;
}

/**
 * 연구 자료 목록 실시간 구독
 * - 방문자: 공개(isPublic == true) 문서만 조회 (보안 규칙 충족 및 별도 색인 불필요)
 * - 관리자: 공개 + 비공개 문서 전체 조회
 */
export function subscribeArchives(isAdmin, onData, onError) {
  const colRef = collection(db, ARCHIVES_COLLECTION);
  const q = isAdmin ? colRef : query(colRef, where('isPublic', '==', true));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }))
        .sort((a, b) => {
          const dateDiff = (b.date || '').localeCompare(a.date || '');
          if (dateDiff !== 0) return dateDiff;
          return getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt);
        });
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

/**
 * 콘텐츠 초고 & 아이디어 목록 실시간 구독
 */
export function subscribeIdeas(isAdmin, onData, onError) {
  const colRef = collection(db, IDEAS_COLLECTION);
  const q = isAdmin ? colRef : query(colRef, where('isPublic', '==', true));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }))
        .sort((a, b) => {
          const dateDiff = (b.updatedAt || '').localeCompare(a.updatedAt || '');
          if (dateDiff !== 0) return dateDiff;
          return getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt);
        });
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

/**
 * 사이트 제목 정보 실시간 구독
 */
export function subscribeSiteInfo(onData, onError) {
  const ref = doc(db, 'settings', 'siteInfo');
  return onSnapshot(
    ref,
    (docSnap) => {
      if (docSnap.exists()) {
        onData({ ...DEFAULT_SITE_INFO, ...docSnap.data() });
      } else {
        onData(DEFAULT_SITE_INFO);
      }
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export async function saveSiteTitle(newTitle) {
  const ref = doc(db, 'settings', 'siteInfo');
  await setDoc(
    ref,
    {
      title: newTitle,
      subtitle: DEFAULT_SITE_INFO.subtitle,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

// --- 연구 자료 CRUD ---

export async function createArchive(archiveData) {
  await addDoc(collection(db, ARCHIVES_COLLECTION), {
    title: archiveData.title,
    category: archiveData.category,
    date: archiveData.date,
    summary: archiveData.summary,
    tags: archiveData.tags,
    linkUrl: archiveData.linkUrl,
    linkLabel: archiveData.linkLabel,
    isPublic: Boolean(archiveData.isPublic),
    createdAt: serverTimestamp(),
    updatedAtServer: serverTimestamp(),
  });
}

export async function updateArchive(id, archiveData) {
  const ref = doc(db, ARCHIVES_COLLECTION, id);
  await updateDoc(ref, {
    title: archiveData.title,
    category: archiveData.category,
    date: archiveData.date,
    summary: archiveData.summary,
    tags: archiveData.tags,
    linkUrl: archiveData.linkUrl,
    linkLabel: archiveData.linkLabel,
    isPublic: Boolean(archiveData.isPublic),
    updatedAtServer: serverTimestamp(),
  });
}

export async function toggleArchiveVisibility(id, nextIsPublic) {
  const ref = doc(db, ARCHIVES_COLLECTION, id);
  await updateDoc(ref, {
    isPublic: Boolean(nextIsPublic),
    updatedAtServer: serverTimestamp(),
  });
}

export async function deleteArchive(id) {
  await deleteDoc(doc(db, ARCHIVES_COLLECTION, id));
}

// --- 아이디어 초고 CRUD ---

export async function createIdea(ideaData) {
  await addDoc(collection(db, IDEAS_COLLECTION), {
    title: ideaData.title,
    category: ideaData.category,
    status: ideaData.status,
    updatedAt: ideaData.updatedAt,
    tags: ideaData.tags,
    content: ideaData.content,
    isPublic: Boolean(ideaData.isPublic),
    createdAt: serverTimestamp(),
    updatedAtServer: serverTimestamp(),
  });
}

export async function updateIdea(id, ideaData) {
  const ref = doc(db, IDEAS_COLLECTION, id);
  await updateDoc(ref, {
    title: ideaData.title,
    category: ideaData.category,
    status: ideaData.status,
    updatedAt: ideaData.updatedAt,
    tags: ideaData.tags,
    content: ideaData.content,
    isPublic: Boolean(ideaData.isPublic),
    updatedAtServer: serverTimestamp(),
  });
}

export async function toggleIdeaVisibility(id, nextIsPublic) {
  const ref = doc(db, IDEAS_COLLECTION, id);
  await updateDoc(ref, {
    isPublic: Boolean(nextIsPublic),
    updatedAt: new Date().toISOString().slice(0, 10),
    updatedAtServer: serverTimestamp(),
  });
}

export async function deleteIdea(id) {
  await deleteDoc(doc(db, IDEAS_COLLECTION, id));
}

/**
 * 초기 샘플 데이터 일괄 등록 (Firestore가 비어 있을 때 관리자 편의 기능)
 */
export async function seedSampleArchives() {
  const batch = writeBatch(db);
  INITIAL_ARCHIVES.forEach((item) => {
    const ref = doc(collection(db, ARCHIVES_COLLECTION));
    batch.set(ref, {
      ...item,
      createdAt: serverTimestamp(),
      updatedAtServer: serverTimestamp(),
    });
  });
  await batch.commit();
}

export async function seedSampleIdeas() {
  const batch = writeBatch(db);
  INITIAL_IDEAS.forEach((item) => {
    const ref = doc(collection(db, IDEAS_COLLECTION));
    batch.set(ref, {
      ...item,
      createdAt: serverTimestamp(),
      updatedAtServer: serverTimestamp(),
    });
  });
  await batch.commit();
}
