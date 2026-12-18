import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  setDoc,
  getDoc,
  onSnapshot,
  query,
  where,
  writeBatch,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase.js';
import {
  DEFAULT_SITE_INFO,
  EXAMPLE_ARCHIVES,
  EXAMPLE_IDEAS,
  EXAMPLE_STUDENT_PROGRESS,
  EXAMPLE_MEETINGS,
  EXAMPLE_MANUSCRIPTS,
} from '../data/sampleData.js';

/**
 * [연구실 통합 Firestore 데이터베이스 서비스]
 * 경상국립대학교 최명룡 교수 연구실의 5대 핵심 관리 모듈 및 3단계 권한(교수/멤버/방문자)을
 * Cloud Firestore와 실시간으로 연동합니다.
 */

const COLLECTIONS = {
  archives: 'archives',
  ideas: 'ideas',
  studentProgress: 'studentProgress',
  meetings: 'meetings',
  manuscripts: 'manuscripts',
  labMembers: 'labMembers',
};

/**
 * 영문 Firebase 오류 코드를 이해하기 쉬운 한국어 메시지로 변환합니다.
 */
export function getFriendlyFirebaseError(error) {
  const code = error?.code || '';

  switch (code) {
    case 'permission-denied':
      return '접근 권한이 없습니다. 승인된 연구실 멤버 또는 교수 계정으로 로그인되어 있는지, 그리고 최신 Firestore 보안 규칙이 게시되었는지 확인해 주세요.';
    case 'unavailable':
      return '인터넷 연결이 불안정하거나 Firebase 서버에 일시적으로 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.';
    case 'auth/popup-closed-by-user':
      return 'Google 로그인 창이 닫혔습니다. 다시 로그인 버튼을 눌러 주세요.';
    case 'auth/cancelled-popup-request':
      return '이전 로그인 요청이 취소되었습니다. 다시 한 번 눌러 주세요.';
    case 'auth/popup-blocked':
      return '브라우저에서 로그인 팝업이 차단되었습니다. 팝업 차단을 해제한 뒤 다시 시도해 주세요.';
    case 'auth/unauthorized-domain':
      return '현재 도메인이 Firebase 승인된 도메인에 등록되지 않았습니다. Firebase 콘솔의 Authentication → 설정 → 승인된 도메인에 이 사이트 주소를 추가해 주세요.';
    case 'auth/network-request-failed':
      return '네트워크 연결 오류로 로그인하지 못했습니다. 인터넷 연결을 확인해 주세요.';
    default:
      return '요청을 처리하는 중 일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.';
  }
}

function getTimestampMillis(ts) {
  if (!ts) return 0;
  if (typeof ts.toMillis === 'function') return ts.toMillis();
  if (typeof ts.seconds === 'number') return ts.seconds * 1000;
  return 0;
}

// ======================================================
// 0. 사용자 권한 (연구실 멤버 확인 및 관리)
// ======================================================

/**
 * 로그인한 사용자의 이메일이 연구실 멤버(labMembers)로 등록되어 있는지 확인합니다.
 */
export async function checkLabMemberProfile(email) {
  if (!email) return null;
  const normalized = email.trim().toLowerCase();
  const snap = await getDoc(doc(db, COLLECTIONS.labMembers, normalized));
  if (!snap.exists()) return null;
  return { email: snap.id, ...snap.data() };
}

/**
 * 연구실 멤버 목록 실시간 구독 (교수/관리자 전용)
 */
export function subscribeLabMembers(onData, onError) {
  return onSnapshot(
    collection(db, COLLECTIONS.labMembers),
    (snapshot) => {
      const members = snapshot.docs
        .map((d) => ({ email: d.id, ...d.data() }))
        .sort((a, b) => (a.name || a.email).localeCompare(b.name || b.email));
      onData(members);
    },
    (err) => onError && onError(err)
  );
}

export async function addLabMember({ email, name, degreeTrack }) {
  const normalized = email.trim().toLowerCase();
  await setDoc(doc(db, COLLECTIONS.labMembers, normalized), {
    email: normalized,
    name: name.trim(),
    degreeTrack: degreeTrack || '연구원',
    role: 'member',
    createdAt: serverTimestamp(),
  });
}

export async function removeLabMember(email) {
  const normalized = email.trim().toLowerCase();
  await deleteDoc(doc(db, COLLECTIONS.labMembers, normalized));
}

// ======================================================
// 1. 공개 논문 아카이브 (archives)
// ======================================================

export function subscribeArchives(isAuthorized, onData, onError) {
  const colRef = collection(db, COLLECTIONS.archives);
  const q = isAuthorized ? colRef : query(colRef, where('isPublic', '==', true));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }))
        .sort((a, b) => {
          const dateDiff = (b.date || '').localeCompare(a.date || '');
          if (dateDiff !== 0) return dateDiff;
          return getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt);
        });
      onData(items);
    },
    (err) => onError && onError(err)
  );
}

export async function createArchive(data) {
  await addDoc(collection(db, COLLECTIONS.archives), {
    title: data.title,
    category: data.category,
    researchArea: data.researchArea || '',
    authors: data.authors || '',
    journal: data.journal || '',
    date: data.date,
    summary: data.summary,
    tags: data.tags || [],
    linkUrl: data.linkUrl,
    linkLabel: data.linkLabel,
    isPublic: Boolean(data.isPublic),
    isSample: false,
    createdAt: serverTimestamp(),
    updatedAtServer: serverTimestamp(),
  });
}

export async function updateArchive(id, data) {
  await updateDoc(doc(db, COLLECTIONS.archives, id), {
    title: data.title,
    category: data.category,
    researchArea: data.researchArea || '',
    authors: data.authors || '',
    journal: data.journal || '',
    date: data.date,
    summary: data.summary,
    tags: data.tags || [],
    linkUrl: data.linkUrl,
    linkLabel: data.linkLabel,
    isPublic: Boolean(data.isPublic),
    isSample: Boolean(data.isSample),
    updatedAtServer: serverTimestamp(),
  });
}

export async function toggleArchiveVisibility(id, nextIsPublic) {
  await updateDoc(doc(db, COLLECTIONS.archives, id), {
    isPublic: Boolean(nextIsPublic),
    updatedAtServer: serverTimestamp(),
  });
}

export async function deleteArchive(id) {
  await deleteDoc(doc(db, COLLECTIONS.archives, id));
}

// ======================================================
// 2. 비공개 연구 아이디어 (ideas — 연구실 내부 전용)
// ======================================================

export function subscribeIdeas(onData, onError) {
  return onSnapshot(
    collection(db, COLLECTIONS.ideas),
    (snapshot) => {
      const items = snapshot.docs
        .map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }))
        .sort((a, b) => {
          const dateDiff = (b.updatedAt || '').localeCompare(a.updatedAt || '');
          if (dateDiff !== 0) return dateDiff;
          return getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt);
        });
      onData(items);
    },
    (err) => onError && onError(err)
  );
}

export async function createIdea(data) {
  await addDoc(collection(db, COLLECTIONS.ideas), {
    title: data.title,
    category: data.category,
    researchArea: data.researchArea || '',
    status: data.status,
    authorName: data.authorName || '',
    updatedAt: data.updatedAt,
    tags: data.tags || [],
    content: data.content,
    isPublic: false,
    isSample: false,
    isAiGenerated: Boolean(data.isAiGenerated),
    createdAt: serverTimestamp(),
    updatedAtServer: serverTimestamp(),
  });
}

export async function updateIdea(id, data) {
  await updateDoc(doc(db, COLLECTIONS.ideas, id), {
    title: data.title,
    category: data.category,
    researchArea: data.researchArea || '',
    status: data.status,
    authorName: data.authorName || '',
    updatedAt: data.updatedAt,
    tags: data.tags || [],
    content: data.content,
    isSample: Boolean(data.isSample),
    isAiGenerated: Boolean(data.isAiGenerated),
    updatedAtServer: serverTimestamp(),
  });
}

export async function deleteIdea(id) {
  await deleteDoc(doc(db, COLLECTIONS.ideas, id));
}

// ======================================================
// 3. 학생별 연구 진행 상황 (studentProgress — 연구실 내부 전용)
// ======================================================

export function subscribeStudentProgress(onData, onError) {
  return onSnapshot(
    collection(db, COLLECTIONS.studentProgress),
    (snapshot) => {
      const items = snapshot.docs
        .map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }))
        .sort((a, b) => {
          const dateDiff = (b.updatedAt || '').localeCompare(a.updatedAt || '');
          if (dateDiff !== 0) return dateDiff;
          return (a.studentName || '').localeCompare(b.studentName || '');
        });
      onData(items);
    },
    (err) => onError && onError(err)
  );
}

export async function createStudentProgress(data) {
  await addDoc(collection(db, COLLECTIONS.studentProgress), {
    studentName: data.studentName,
    degreeTrack: data.degreeTrack,
    researchArea: data.researchArea,
    projectTitle: data.projectTitle,
    progressPercent: Number(data.progressPercent) || 0,
    status: data.status,
    recentUpdate: data.recentUpdate,
    nextMilestone: data.nextMilestone,
    updatedAt: data.updatedAt,
    isSample: false,
    createdAt: serverTimestamp(),
    updatedAtServer: serverTimestamp(),
  });
}

export async function updateStudentProgress(id, data) {
  await updateDoc(doc(db, COLLECTIONS.studentProgress, id), {
    studentName: data.studentName,
    degreeTrack: data.degreeTrack,
    researchArea: data.researchArea,
    projectTitle: data.projectTitle,
    progressPercent: Number(data.progressPercent) || 0,
    status: data.status,
    recentUpdate: data.recentUpdate,
    nextMilestone: data.nextMilestone,
    updatedAt: data.updatedAt,
    isSample: Boolean(data.isSample),
    updatedAtServer: serverTimestamp(),
  });
}

export async function deleteStudentProgress(id) {
  await deleteDoc(doc(db, COLLECTIONS.studentProgress, id));
}

// ======================================================
// 4. 그룹미팅 (meetings — 연구실 내부 전용)
// ======================================================

export function subscribeMeetings(onData, onError) {
  return onSnapshot(
    collection(db, COLLECTIONS.meetings),
    (snapshot) => {
      const items = snapshot.docs
        .map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }))
        .sort((a, b) => (b.meetingDate || '').localeCompare(a.meetingDate || ''));
      onData(items);
    },
    (err) => onError && onError(err)
  );
}

export async function createMeeting(data) {
  await addDoc(collection(db, COLLECTIONS.meetings), {
    title: data.title,
    meetingDate: data.meetingDate,
    presenter: data.presenter,
    researchArea: data.researchArea,
    status: data.status,
    summary: data.summary,
    materialUrl: data.materialUrl,
    materialLabel: data.materialLabel,
    isSample: false,
    createdAt: serverTimestamp(),
    updatedAtServer: serverTimestamp(),
  });
}

export async function updateMeeting(id, data) {
  await updateDoc(doc(db, COLLECTIONS.meetings, id), {
    title: data.title,
    meetingDate: data.meetingDate,
    presenter: data.presenter,
    researchArea: data.researchArea,
    status: data.status,
    summary: data.summary,
    materialUrl: data.materialUrl,
    materialLabel: data.materialLabel,
    isSample: Boolean(data.isSample),
    updatedAtServer: serverTimestamp(),
  });
}

export async function deleteMeeting(id) {
  await deleteDoc(doc(db, COLLECTIONS.meetings, id));
}

// ======================================================
// 5. 논문 투고 관리 (manuscripts — 연구실 내부 전용)
// ======================================================

export function subscribeManuscripts(onData, onError) {
  return onSnapshot(
    collection(db, COLLECTIONS.manuscripts),
    (snapshot) => {
      const items = snapshot.docs
        .map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }))
        .sort((a, b) => {
          const d = (b.deadlineDate || b.submittedDate || '').localeCompare(
            a.deadlineDate || a.submittedDate || ''
          );
          if (d !== 0) return d;
          return getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt);
        });
      onData(items);
    },
    (err) => onError && onError(err)
  );
}

export async function createManuscript(data) {
  await addDoc(collection(db, COLLECTIONS.manuscripts), {
    title: data.title,
    leadAuthor: data.leadAuthor,
    targetJournal: data.targetJournal,
    researchArea: data.researchArea,
    stage: data.stage,
    submittedDate: data.submittedDate || '',
    deadlineDate: data.deadlineDate || '',
    notes: data.notes || '',
    manuscriptUrl: data.manuscriptUrl || '',
    isSample: false,
    createdAt: serverTimestamp(),
    updatedAtServer: serverTimestamp(),
  });
}

export async function updateManuscript(id, data) {
  await updateDoc(doc(db, COLLECTIONS.manuscripts, id), {
    title: data.title,
    leadAuthor: data.leadAuthor,
    targetJournal: data.targetJournal,
    researchArea: data.researchArea,
    stage: data.stage,
    submittedDate: data.submittedDate || '',
    deadlineDate: data.deadlineDate || '',
    notes: data.notes || '',
    manuscriptUrl: data.manuscriptUrl || '',
    isSample: Boolean(data.isSample),
    updatedAtServer: serverTimestamp(),
  });
}

export async function deleteManuscript(id) {
  await deleteDoc(doc(db, COLLECTIONS.manuscripts, id));
}

// ======================================================
// 6. 사이트 기본 설정 및 예시 자료 일괄 채우기
// ======================================================

export function subscribeSiteInfo(onData, onError) {
  return onSnapshot(
    doc(db, 'settings', 'siteInfo'),
    (docSnap) => {
      if (docSnap.exists()) {
        onData({ ...DEFAULT_SITE_INFO, ...docSnap.data() });
      } else {
        onData(DEFAULT_SITE_INFO);
      }
    },
    (err) => onError && onError(err)
  );
}

async function seedCollection(collectionName, records) {
  const batch = writeBatch(db);
  records.forEach((item) => {
    const ref = doc(collection(db, collectionName));
    batch.set(ref, {
      ...item,
      isSample: true,
      createdAt: serverTimestamp(),
      updatedAtServer: serverTimestamp(),
    });
  });
  await batch.commit();
}

export const seedExampleArchives = () =>
  seedCollection(COLLECTIONS.archives, EXAMPLE_ARCHIVES);
export const seedExampleIdeas = () =>
  seedCollection(COLLECTIONS.ideas, EXAMPLE_IDEAS);
export const seedExampleStudentProgress = () =>
  seedCollection(COLLECTIONS.studentProgress, EXAMPLE_STUDENT_PROGRESS);
export const seedExampleMeetings = () =>
  seedCollection(COLLECTIONS.meetings, EXAMPLE_MEETINGS);
export const seedExampleManuscripts = () =>
  seedCollection(COLLECTIONS.manuscripts, EXAMPLE_MANUSCRIPTS);
