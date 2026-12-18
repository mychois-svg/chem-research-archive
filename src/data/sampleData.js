/**
 * [샘플 데이터 파일]
 * 1단계에서는 서버(Firebase) 없이도 웹사이트가 풍부하게 동작하도록
 * 화학과 연구실의 샘플 자료와 콘텐츠 아이디어를 여기에 모아 두었습니다.
 * 추후 2단계에서 Firebase 데이터베이스를 연결할 때 이 파일의 구조만 교체하면 됩니다.
 */

export const DEFAULT_SITE_INFO = {
  title: '화학 연구 아카이브',
  subtitle: 'Electrocatalysis & Spectroscopy Research Lab · Archive & Idea Studio',
};

export const ARCHIVE_CATEGORIES = [
  '학술 논문',
  '실험 노트',
  '발표 슬라이드',
  '프로토콜/데이터',
];

export const IDEA_CATEGORIES = [
  '논문 구상',
  '강의 자료',
  '대중 과학 칼럼',
  '연구 메모',
];

export const IDEA_STATUSES = [
  '아이디어 구상',
  '초고 작성 중',
  '검토 대기',
  '완료',
];

export const INITIAL_ARCHIVES = [
  {
    id: 'arch-1',
    title: '전이금속 산화물(Co₃O₄/NiOOH) 이종접합 전기촉매의 산소발생반응(OER) 활성점 규명',
    category: '학술 논문',
    date: '2026-09-14',
    summary:
      '알칼리 수전해 조건에서 Co₃O₄ 나노시트 표면에 형성된 NiOOH 계면이 전하 이동 저항을 획기적으로 낮추고, 10 mA cm⁻² 기준 과전압을 238 mV까지 개선함을 전기화학 임피던스 및 DFT 계산으로 입증한 연구 논문입니다.',
    tags: ['전기촉매', 'OER', '전이금속산화물', '수전해'],
    linkUrl: 'https://doi.org/10.1021/acscatal.example2026',
    linkLabel: '논문 원문 보기 (DOI)',
  },
  {
    id: 'arch-2',
    title: '방사광 가속기 In-situ XAS 및 라만(Raman) 분광 분석 실험 노트',
    category: '실험 노트',
    date: '2026-10-28',
    summary:
      '포항방사광가속기(PLS-II) 빔라인에서 인가 전압 변화(1.1 V ~ 1.6 V vs. RHE)에 따라 실시간으로 측정한 Co K-edge XANES/EXAFS 스펙트럼과 In-situ 라만 피크 이동 데이터 정리 및 보정 메모입니다.',
    tags: ['분광학', 'XAS', '라만분광', '실시간분석'],
    linkUrl: 'https://drive.google.com/',
    linkLabel: 'Google Drive 실험 노트 열기',
  },
  {
    id: 'arch-3',
    title: '2026 대한화학회 추계학술대회 초청 강연: 차세대 그린수소 촉매 설계 전략',
    category: '발표 슬라이드',
    date: '2026-11-05',
    summary:
      '비귀금속 기반 고내구성 수전해 촉매의 구조-활성 상관관계(Structure-Activity Relationship)와 대면적 MEA 적용 시 직면하는 물질전달 한계 극복 방안을 정리한 초청 강연 슬라이드 자료입니다.',
    tags: ['학술발표', '그린수소', '전기촉매', '초청강연'],
    linkUrl: 'https://docs.google.com/presentation/',
    linkLabel: '발표 슬라이드 열기',
  },
  {
    id: 'arch-4',
    title: '금속-유기 골격체(MOF) 유도 다공성 전극 합성 프로토콜 및 CV/LSV 원시 데이터',
    category: '프로토콜/데이터',
    date: '2026-12-02',
    summary:
      'ZIF-67 전구체의 단계적 열분해 온도(550 °C ~ 750 °C)에 따른 비표면적 변화, BET 등온흡착 곡선, 회전원판전극(RDE) 순환전압전류법(CV) 측정 표준 작업절차서(SOP)와 데이터 시트입니다.',
    tags: ['MOF', '전극합성', '전기화학', '분광학'],
    linkUrl: 'https://drive.google.com/',
    linkLabel: '프로토콜 & 데이터 폴더 열기',
  },
];

export const INITIAL_IDEAS = [
  {
    id: 'idea-1',
    title: '단일원자 촉매(SAC)의 배위 환경 변화에 따른 CO₂ 전기환원 선택도 리뷰 논문 구상',
    category: '논문 구상',
    status: '초고 작성 중',
    updatedAt: '2026-12-15',
    tags: ['리뷰논문', '단일원자촉매', 'CO2환원'],
    content:
      '1. 서론: Fe-N₄, Ni-N₄ 중심 금속의 축방향 리간드(axial ligand) 조절이 *COOH 중간체 흡착 에너지에 미치는 영향 요약.\n2. 핵심 비교표: 최근 3년간 발표된 주요 단일원자 촉매의 패러데이 효율(FE_CO) 및 전류밀도 정리.\n3. 그림 구상: XAS 배위수(CN) 변화와 선택도 상관관계를 한눈에 보여주는 화산 곡선(Volcano plot) 도식화 필요.',
  },
  {
    id: 'idea-2',
    title: '학부 물리화학 강의안: 분자 진동 모드와 IR·라만 선택 규칙 직관적 시각화',
    category: '강의 자료',
    status: '아이디어 구상',
    updatedAt: '2026-12-10',
    tags: ['물리화학', '학부강의', '라만분광', '교육자료'],
    content:
      '학생들이 대칭성(Point group)과 분극률(Polarizability) 변화를 수식으로만 접하면 어려워함.\n- CO₂의 대칭 신축 / 비대칭 신축 / 굽힘 진동을 3가지 비교 카드로 구성.\n- "쌍극자 모멘트 변화 = IR 활성", "전자구름 찌그러짐 변화 = 라만 활성"이라는 직관적 비유와 퀴즈 3문제 추가 예정.',
  },
  {
    id: 'idea-3',
    title: '대중 과학 칼럼: "물에서 수소를 꺼내는 보이지 않는 다리, 전기촉매 이야기"',
    category: '대중 과학 칼럼',
    status: '검토 대기',
    updatedAt: '2026-12-17',
    tags: ['대중칼럼', '그린수소', '탄소중립'],
    content:
      '도입부: 물을 전기분해해 수소를 만드는 과정은 높은 산을 넘는 일과 같고, 촉매는 산허리에 뚫어 놓은 터널과 같다.\n본문: 백금·이리듐 같은 귀금속 대신 철·니켈·코발트 같은 풍부한 원소로 튼튼한 터널을 만드는 최신 화학 연구 소개.\n마무리: 실험실의 작은 전극 하나가 미래 에너지 지도를 어떻게 바꿀 수 있는지 독자 친화적인 어조로 마무리.',
  },
];
