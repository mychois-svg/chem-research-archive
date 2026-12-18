/**
 * [연구실 기본 정보 및 예시 템플릿 데이터]
 * 경상국립대학교 화학과 최명룡 교수 연구실의 공식 연구 분야 정의와,
 * 화면 구성을 체험하기 위한 [예시 자료] 템플릿을 모아 둔 파일입니다.
 *
 * ※ 주의: 아래 예시 자료는 실제 논문이나 실제 학생 기록이 아닌
 *    화면을 미리 확인하기 위한 예시 템플릿이며, 모든 항목에 isSample: true가 표시됩니다.
 */

export const DEFAULT_SITE_INFO = {
  universityKo: '경상국립대학교 자연과학대학 화학과',
  universityEn: 'Department of Chemistry · Gyeongsang National University',
  title: '최명룡 교수 연구실',
  titleEn: 'Prof. Myong Yong Choi Research Laboratory',
  subtitle: 'Laser Nanomaterials · Electrocatalysis · Photochemistry · Raman & IC-XAS Spectroscopy',
  piName: '최명룡 교수 (Prof. Myong Yong Choi)',
  location: '경상남도 진주시 진주대로 501, 경상국립대학교 가좌캠퍼스 자연과학대학',
};

export const RESEARCH_AREAS = [
  {
    id: 'laser-nano',
    name: '레이저 나노소재 합성',
    nameEn: 'Laser-Assisted Nanomaterial Synthesis',
    shortDesc:
      '액상 펄스 레이저 어블레이션(PLAL) 등 친환경 레이저 공정을 통해 계면활성제 없이 고순도 금속·산화물·복합 나노구조체를 정밀 합성합니다.',
    keywords: ['PLAL', '나노입자', '이종접합 나노소재', '친환경 합성'],
  },
  {
    id: 'electrocatalysis',
    name: '전기촉매',
    nameEn: 'Electrocatalysis',
    shortDesc:
      '수전해(HER/OER), 이산화탄소 환원(CO₂RR), 질소/질산염 환원 등 차세대 친환경 에너지 전환을 위한 고활성·고내구성 전기촉매를 설계합니다.',
    keywords: ['수전해', 'OER/HER', 'CO₂ 환원', '에너지 전환'],
  },
  {
    id: 'photochemistry',
    name: '광화학',
    nameEn: 'Photochemistry',
    shortDesc:
      '빛과 나노소재의 상호작용을 규명하고, 광촉매 반응 및 광전기화학(PEC) 시스템에서의 전하 분리·전달 메커니즘을 연구합니다.',
    keywords: ['광촉매', '광전기화학', '전하 이동', '태양에너지 전환'],
  },
  {
    id: 'raman',
    name: 'Raman 분광학',
    nameEn: 'Raman & In-situ SERS Spectroscopy',
    shortDesc:
      '실시간(In-situ/Operando) 라만 및 표면증강라만분광(SERS)을 활용해 촉매 표면의 반응 중간체와 국소 구조 변화를 분자 수준에서 관찰합니다.',
    keywords: ['In-situ Raman', 'SERS', '반응 중간체', '표면 분석'],
  },
  {
    id: 'ic-xas',
    name: 'IC-XAS 분광학',
    nameEn: 'IC-XAS Spectroscopy',
    shortDesc:
      '방사광 및 X선 흡수 분광(IC-XAS) 분석을 통해 작동 조건 하 촉매 활성점의 산화 상태, 전자 구조 및 국소 배위 환경을 정밀 규명합니다.',
    keywords: ['IC-XAS', 'XANES/EXAFS', '전자 구조', '배위 환경'],
  },
];

export const RESEARCH_AREA_NAMES = RESEARCH_AREAS.map((area) => area.name);

export const ARCHIVE_CATEGORIES = [
  '학술 논문',
  '학술대회 발표',
  '특허 / 기술자료',
  '연구실 세미나 자료',
];

export const IDEA_CATEGORIES = [
  '신규 연구 주제',
  '후속 논문 구상',
  '공동연구 / 빔라인 제안',
  '실험 프로토콜 아이디어',
];

export const IDEA_STATUSES = [
  '아이디어 제안',
  '문헌 조사 중',
  '예비 실험 중',
  '연구 착수',
];

export const DEGREE_TRACKS = [
  '박사과정',
  '석·박통합과정',
  '석사과정',
  '박사후연구원',
  '학부연구생',
];

export const PROGRESS_STATUSES = [
  '정상 진행',
  '집중 실험',
  '데이터 분석',
  '논문 정리',
  '피드백 필요',
];

export const MEETING_STATUSES = [
  '예정',
  '완료',
];

export const MANUSCRIPT_STAGES = [
  '초고 작성 (Drafting)',
  '내부 검토 (Internal Review)',
  '투고 완료 (Submitted)',
  '심사 중 (Under Review)',
  '수정 중 (Revision)',
  '게재 확정 (Accepted)',
];

// --- 아래는 모두 화면 구성 확인을 위한 [예시 자료] 템플릿입니다 (실제 연구 실적 아님) ---

export const EXAMPLE_ARCHIVES = [
  {
    title: '[예시] 레이저 합성 나노촉매의 전기화학적 활성 및 구조 분석 논문 (실제 논문으로 교체하세요)',
    category: '학술 논문',
    researchArea: '레이저 나노소재 합성',
    authors: '연구자 A, 연구자 B, 최명룡* (예시 저자)',
    journal: '예시 학술지명 (실제 저널명·연도 입력)',
    date: '2026-06-01',
    summary:
      '※ 본 항목은 화면 구성을 확인하기 위한 예시 자료입니다. 실제 연구실의 레이저 나노소재 합성 및 전기촉매 관련 발표 논문의 제목, 초록 요약, DOI 링크를 입력해 사용해 주세요.',
    tags: ['예시자료', '레이저합성', '전기촉매'],
    linkUrl: 'https://scholar.google.com/',
    linkLabel: '논문 링크 열기 (예시)',
    isPublic: true,
    isSample: true,
  },
  {
    title: '[예시] In-situ Raman 및 IC-XAS 분광학을 활용한 촉매 표면 메커니즘 연구 (실제 논문으로 교체하세요)',
    category: '학술 논문',
    researchArea: 'IC-XAS 분광학',
    authors: '연구자 C, 최명룡* (예시 저자)',
    journal: '예시 학술지명 (실제 저널명·연도 입력)',
    date: '2026-09-15',
    summary:
      '※ 본 항목은 화면 구성을 확인하기 위한 예시 자료입니다. 실제 Raman/IC-XAS 분광 분석 논문이나 학술대회 발표 자료를 등록하면 외부 방문자에게 깔끔하게 공개됩니다.',
    tags: ['예시자료', 'Raman', 'IC-XAS'],
    linkUrl: 'https://scholar.google.com/',
    linkLabel: 'DOI / 원문 링크 열기 (예시)',
    isPublic: true,
    isSample: true,
  },
];

export const EXAMPLE_IDEAS = [
  {
    title: '[예시] 펄스 레이저 조건 변화에 따른 광화학-전기촉매 이종접합 구조 탐색 아이디어',
    category: '신규 연구 주제',
    researchArea: '광화학',
    status: '예비 실험 중',
    authorName: '연구실 멤버 (예시)',
    updatedAt: '2026-12-10',
    tags: ['예시자료', '레이저합성', '광화학'],
    content:
      '※ 본 문서는 비공개 연구 아이디어 보드 사용법을 보여주기 위한 예시 자료입니다.\n- 실제 연구실 내부에서만 공유할 새로운 실험 가설, 방사광 IC-XAS 빔라인 제안서 초안, 신규 촉매 설계 메모를 기록해 보세요.\n- 외부 방문자에게는 절대 노출되지 않으며, 승인된 연구실 멤버와 교수님만 열람할 수 있습니다.',
    isPublic: false,
    isSample: true,
  },
  {
    title: '[예시] Operando Raman 셀 개선 및 저파수 영역 피크 분해능 향상 아이디어',
    category: '실험 프로토콜 아이디어',
    researchArea: 'Raman 분광학',
    status: '아이디어 제안',
    authorName: '연구실 멤버 (예시)',
    updatedAt: '2026-12-15',
    tags: ['예시자료', 'Raman', '셀설계'],
    content:
      '※ 화면 구성 확인용 예시 자료입니다.\n1. 레이저 출력 및 노출 시간 최적화 조건 정리\n2. 전극 표면 기포 발생을 최소화하는 유로 구조 스케치 공유 예정',
    isPublic: false,
    isSample: true,
  },
];

export const EXAMPLE_STUDENT_PROGRESS = [
  {
    studentName: '학생 A (예시)',
    degreeTrack: '박사과정',
    researchArea: '전기촉매',
    projectTitle: '[예시] 레이저 합성 합금 나노촉매의 전기촉매 내구성 평가',
    progressPercent: 65,
    status: '데이터 분석',
    recentUpdate:
      '※ 예시 진행 기록입니다. 최근 LSV/EIS 측정 및 장기 안정성 테스트 결과를 정리하고 있으며, 다음 주 IC-XAS 측정 샘플을 준비 중입니다.',
    nextMilestone: 'Raman 분광 데이터 보강 및 그림 1~3 초안 완성',
    updatedAt: '2026-12-16',
    isSample: true,
  },
  {
    studentName: '학생 B (예시)',
    degreeTrack: '석사과정',
    researchArea: '광화학',
    projectTitle: '[예시] 광화학 반응용 금속 산화물 나노구조체 합성 조건 최적화',
    progressPercent: 40,
    status: '집중 실험',
    recentUpdate:
      '※ 예시 진행 기록입니다. 용매 조성별 레이저 어블레이션 입자 크기 분포(TEM/UV-Vis)를 비교 중입니다.',
    nextMilestone: '광촉매 활성 재현성 테스트 3회 완료',
    updatedAt: '2026-12-14',
    isSample: true,
  },
];

export const EXAMPLE_MEETINGS = [
  {
    title: '[예시] 12월 3주차 정기 연구실 그룹미팅 — 분광학 데이터 토의',
    meetingDate: '2026-12-22',
    presenter: '학생 A, 학생 B (예시)',
    researchArea: 'Raman 분광학',
    status: '예정',
    summary:
      '※ 예시 그룹미팅 기록입니다.\n- 안건 1: 최근 전기촉매 및 In-situ Raman 측정 스펙트럼 해석 토의\n- 안건 2: 동계 학술대회 발표 초록 일정 확인\n- 안건 3: 장비 점검 및 시약 관리 공유',
    materialUrl: 'https://drive.google.com/',
    materialLabel: '발표 자료 폴더 열기 (예시)',
    isSample: true,
  },
  {
    title: '[예시] 12월 2주차 그룹미팅 — IC-XAS 분석 결과 리뷰 및 논문 일정 점검',
    meetingDate: '2026-12-15',
    presenter: '박사과정 연구원 (예시)',
    researchArea: 'IC-XAS 분광학',
    status: '완료',
    summary:
      '※ 예시 회의록입니다.\n- IC-XAS 피팅 파라미터 검증 완료\n- 리비전 대응 추가 실험 항목 확정 및 담당자 배정',
    materialUrl: 'https://drive.google.com/',
    materialLabel: '회의록 / 슬라이드 열기 (예시)',
    isSample: true,
  },
];

export const EXAMPLE_MANUSCRIPTS = [
  {
    title: '[예시] 레이저 기반 나노촉매의 전기촉매 메커니즘 규명 원고 (실제 원고 제목으로 수정하세요)',
    leadAuthor: '제1저자 A (예시)',
    targetJournal: '예시 투고 저널 (실제 저널명 입력)',
    researchArea: '전기촉매',
    stage: '수정 중 (Revision)',
    submittedDate: '2026-10-20',
    deadlineDate: '2027-01-10',
    notes:
      '※ 예시 투고 관리 항목입니다. Reviewer #2가 요청한 In-situ Raman 추가 데이터 및 대조군 실험 결과를 Response Letter에 반영 중입니다.',
    manuscriptUrl: 'https://drive.google.com/',
    isSample: true,
  },
  {
    title: '[예시] 광화학 및 IC-XAS 분석 기반 신규 나노소재 연구 초고 (실제 원고 제목으로 수정하세요)',
    leadAuthor: '제1저자 B (예시)',
    targetJournal: '예시 투고 저널 (실제 저널명 입력)',
    researchArea: '광화학',
    stage: '초고 작성 (Drafting)',
    submittedDate: '',
    deadlineDate: '2027-02-01',
    notes:
      '※ 예시 투고 관리 항목입니다. Experimental section과 Figure 1~4 초안 작성 후 교수님 1차 검토 예정입니다.',
    manuscriptUrl: 'https://drive.google.com/',
    isSample: true,
  },
];
