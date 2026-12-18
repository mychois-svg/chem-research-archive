import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

/**
 * [Firebase 연결 설정 파일]
 * 별도의 .env 환경변수 설정 없이도 GitHub 푸시만으로 Vercel에서 바로 동작하도록
 * Firebase 웹 앱 설정값과 관리자 Google 이메일을 이곳에 직접 작성했습니다.
 * (무료 Spark 요금제의 Auth와 Firestore만 사용합니다.)
 */

export const ADMIN_EMAIL = 'mychois@gmail.com';

const firebaseConfig = {
  apiKey: 'AIzaSyC5dCQb1zS7ounqwNbmx9cY5TuX39dbqGs',
  authDomain: 'echem-7958e.firebaseapp.com',
  projectId: 'echem-7958e',
  storageBucket: 'echem-7958e.firebasestorage.app',
  messagingSenderId: '601353662912',
  appId: '1:601353662912:web:dc9d6346e7843c40525825',
  measurementId: 'G-WSSH9NBEC4',
};

// Firebase 앱 초기화
const app = initializeApp(firebaseConfig);

// Google 로그인 인증 객체 및 제공자
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Cloud Firestore 데이터베이스 객체
export const db = getFirestore(app);
