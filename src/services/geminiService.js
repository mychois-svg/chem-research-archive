import { auth } from '../firebase.js';
import { DEFAULT_MODEL, requestGemini } from '../geminiConfig.js';

export const GEMINI_STORAGE_KEY = 'gemini_api_key';
export const GEMINI_MODEL = DEFAULT_MODEL;

export async function getServerModel() {
  try {
    const response = await fetch('/api/gemini', { signal: AbortSignal.timeout(8000) });
    if (!response.ok) return null;
    const status = await response.json();
    return status.configured ? status.model : null;
  } catch {
    return null;
  }
}

export const AI_GENERATION_MODES = [
  {
    id: 'followup',
    label: '후속 연구 & 융합 아이디어 3가지 제안',
    shortLabel: '후속 연구 3가지 제안',
    defaultCategory: '후속 논문 구상',
    defaultTags: ['AI제안', '후속연구', '융합아이디어'],
    description: '레이저 나노소재·전기촉매·광화학·Raman/IC-XAS 관점에서 발전 가능한 후속 연구 3가지를 제안합니다.',
  },
  {
    id: 'column',
    label: '학생·대중용 쉬운 과학 콘텐츠/칼럼 초고 작성',
    shortLabel: '쉬운 과학 칼럼 초고',
    defaultCategory: '신규 연구 주제',
    defaultTags: ['AI초고', '과학칼럼', '교육콘텐츠'],
    description: '학부생과 일반 독자도 흥미롭게 이해할 수 있는 비유와 스토리텔링 중심의 칼럼 초고를 작성합니다.',
  },
  {
    id: 'presentation',
    label: '학회 발표 및 강의 도입부 요약문 작성',
    shortLabel: '발표·강의 도입부 요약',
    defaultCategory: '공동연구 / 빔라인 제안',
    defaultTags: ['AI초고', '학회발표', '강의도입부'],
    description: '청중의 시선을 사로잡는 연구 배경, 핵심 문제의식, 연구실만의 차별화 포인트를 간결하게 정리합니다.',
  },
];

// --- 브라우저 localStorage 전용 API 키 관리 함수 ---

export function getStoredGeminiApiKey() {
  try {
    return (localStorage.getItem(GEMINI_STORAGE_KEY) || '').trim();
  } catch {
    return '';
  }
}

export function saveGeminiApiKey(apiKey) {
  const cleaned = (apiKey || '').trim();
  if (!cleaned) {
    localStorage.removeItem(GEMINI_STORAGE_KEY);
    return;
  }
  localStorage.setItem(GEMINI_STORAGE_KEY, cleaned);
}

export function clearGeminiApiKey() {
  try {
    localStorage.removeItem(GEMINI_STORAGE_KEY);
  } catch {
    // 무시
  }
}

export function hasGeminiApiKey() {
  return Boolean(getStoredGeminiApiKey());
}

// --- 프롬프트 생성기 ---

function buildPrompt({ modeId, topic, selectedArchive }) {
  const labContext =
    '소속: 경상국립대학교 화학과 최명룡 교수 연구실 (핵심 연구 분야: 레이저 나노소재 합성(PLAL), 전기촉매, 광화학, Raman 분광학, IC-XAS 분광학).';

  const archiveBlock = selectedArchive
    ? [
        '[참고할 기존 연구 아카이브 자료]',
        `- 제목: ${selectedArchive.title || ''}`,
        selectedArchive.researchArea ? `- 연구 분야: ${selectedArchive.researchArea}` : '',
        selectedArchive.journal ? `- 학술지/출처: ${selectedArchive.journal}` : '',
        selectedArchive.summary ? `- 핵심 요약: ${selectedArchive.summary}` : '',
        selectedArchive.tags?.length ? `- 태그: ${selectedArchive.tags.join(', ')}` : '',
      ]
        .filter(Boolean)
        .join('\n')
    : '';

  const topicBlock = topic?.trim()
    ? `[교수님 추가 주제 및 요청]\n${topic.trim()}`
    : '';

  let taskInstruction = '';
  if (modeId === 'followup') {
    taskInstruction = `위 연구 배경을 바탕으로 실제 화학과 대학원 연구실에서 바로 착수할 수 있는 [후속 연구 & 융합 아이디어 3가지]를 제안해 주세요.
각 아이디어마다 아래 형식으로 정리해 주세요:
1) 아이디어 핵심 제목
2) 연구 가설 및 차별화 포인트 (레이저 합성·전기촉매·광화학·Raman/IC-XAS 연계 관점)
3) 추천 핵심 실험 및 분광 분석 전략`;
  } else if (modeId === 'column') {
    taskInstruction = `위 주제를 바탕으로 학부생과 일반 대중도 흥미롭게 읽을 수 있는 [쉬운 과학 콘텐츠/칼럼 초고]를 작성해 주세요.
- 어려운 화학 전문 용어는 일상적인 비유를 곁들여 친절하게 풀어 주세요.
- 구성: 흥미를 끄는 도입부 → 핵심 원리 쉽게 설명(2~3단락) → 미래 에너지·친환경 기술로서의 의의와 마무리.`;
  } else {
    taskInstruction = `위 주제를 바탕으로 학술대회 초청 강연이나 대학 강의 첫 3분 동안 청중을 몰입시킬 수 있는 [발표·강의 도입부 요약문]을 작성해 주세요.
- 구성: 1) 연구가 해결하려는 핵심 문제(Motivation) → 2) 기존 기술의 한계 → 3) 우리 연구실만의 접근법(레이저 나노소재/분광 분석 등)과 핵심 메시지(Take-home message) 3가지 요약.`;
  }

  return `당신은 세계적 수준의 화학과 연구실 연구 기획 및 학술 글쓰기 전문 어시스턴트입니다.
${labContext}

${archiveBlock}

${topicBlock}

[작성 지침]
${taskInstruction}

[출력 형식]
- 맨 첫 줄은 반드시 "제목: "으로 시작하는 한 줄 제목을 적어주세요.
- 두 번째 줄은 비우고, 세 번째 줄부터 본문을 깔끔한 한국어 문단과 번호/글머리 목록으로 작성해 주세요.
- 과도한 마크다운 기호(###, ** 등)는 최소화하고 읽기 편한 줄바꿈을 사용해 주세요.`;
}

/**
 * AI 응답 텍스트에서 첫 줄의 제목("제목: ...")과 본문을 분리합니다.
 */
function parseGeneratedOutput(rawText, fallbackTitle) {
  const cleaned = (rawText || '').trim();
  const lines = cleaned.split(/\r?\n/);
  const firstLine = (lines[0] || '').trim();

  if (/^(?:\*\*)?제목\s*[:：]\s*/.test(firstLine)) {
    const title = firstLine
      .replace(/^(?:\*\*)?제목\s*[:：]\s*/, '')
      .replace(/\*\*$/g, '')
      .trim();
    const content = lines.slice(1).join('\n').trim();
    return {
      title: title || fallbackTitle,
      content: content || cleaned,
    };
  }

  return {
    title: fallbackTitle,
    content: cleaned,
  };
}

/**
 * HTTP 상태 코드 및 오류 원인을 코딩 입문자도 바로 이해할 수 있는 한국어 메시지로 변환합니다.
 */
function buildFriendlyGeminiError(status, apiMessage) {
  const msgLower = (apiMessage || '').toLowerCase();

  if (status === 400) {
    if (msgLower.includes('api key')) {
      return '입력하신 Gemini API 키 형식이 올바르지 않습니다. 상단의 「🔑 AI API 키 설정」에서 Google AI Studio 키를 다시 복사해 저장해 주세요.';
    }
    return '요청을 처리하는 중 입력 형식 오류가 발생했습니다. 주제나 API 키 설정을 확인한 뒤 다시 시도해 주세요.';
  }

  if (status === 401 || status === 403) {
    return 'Gemini API 키가 유효하지 않거나 사용 권한이 거부되었습니다. Google AI Studio에서 키가 활성화되어 있는지 확인하고 「🔑 AI API 키 설정」에 다시 입력해 주세요.';
  }

  if (status === 404) {
    return `현재 API 키 또는 지역 정책에서 '${GEMINI_MODEL}' 모델을 찾을 수 없습니다. Google AI Studio에서 해당 모델의 사용 가능 여부를 확인해 주세요.`;
  }

  if (status === 429) {
    return 'API 사용 요청 한도를 일시적으로 초과했습니다. 약 1분 정도 잠시 기다리신 뒤 다시 생성 버튼을 눌러 주세요.';
  }

  if (status >= 500) {
    return 'Google AI 서버가 일시적으로 혼잡합니다. 잠시 후 다시 시도해 주세요.';
  }

  return 'AI 초고를 생성하는 중 예기치 않은 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.';
}

export async function generateResearchDraft({ modeId, topic, selectedArchive }) {
  const apiKey = getStoredGeminiApiKey();

  if (!topic?.trim() && !selectedArchive) {
    const err = new Error(
      '생성할 주제를 직접 입력하거나, 아래 목록에서 참고할 연구 아카이브 자료를 하나 선택해 주세요.'
    );
    err.code = 'MISSING_INPUT';
    throw err;
  }

  const prompt = buildPrompt({ modeId, topic, selectedArchive });

  let response;
  try {
    if (apiKey) {
      response = await requestGemini(apiKey, DEFAULT_MODEL, prompt);
    } else {
      const token = await auth.currentUser?.getIdToken();
      response = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ prompt }),
        signal: AbortSignal.timeout(70000),
      });
    }
  } catch {
    const netErr = new Error(
      '인터넷 연결이 끊어졌거나 AI 서버에 접속할 수 없습니다. 와이파이/네트워크 연결 상태를 확인한 뒤 다시 시도해 주세요.'
    );
    netErr.code = 'NETWORK_ERROR';
    throw netErr;
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!apiKey) {
    if (data?.code === 'AUTH_REQUIRED') throw new Error('관리자 계정으로 다시 로그인해 주세요.');
    if (data?.code === 'INVALID_PROMPT') throw new Error('주제 또는 참고 자료의 길이를 줄여 주세요.');
    if (data?.code === 'MISSING_API_KEY' || !data) {
      throw Object.assign(new Error('서버에 Gemini 키를 설정하거나 개인 키를 등록해 주세요.'), { code: 'MISSING_API_KEY' });
    }
    if ([400, 401, 403, 404].includes(response.status)) {
      throw new Error('서버의 Gemini API 키, 모델 이름 및 접근 권한을 확인해 주세요.');
    }
  }
  if (!response.ok) {
    const apiMessage = data?.error?.message || '';
    const err = new Error(buildFriendlyGeminiError(response.status, apiMessage));
    err.status = response.status;
    err.code = response.status === 400 || response.status === 401 || response.status === 403
      ? 'INVALID_API_KEY'
      : 'API_ERROR';
    throw err;
  }

  const parts = data?.candidates?.[0]?.content?.parts || [];
  const rawText = parts.map((p) => p.text || '').join('\n').trim();

  if (!rawText) {
    throw new Error(
      'AI가 응답을 생성하지 못했습니다. 주제를 조금 더 구체적으로 입력한 뒤 다시 시도해 주세요.'
    );
  }

  const modeMeta = AI_GENERATION_MODES.find((m) => m.id === modeId) || AI_GENERATION_MODES[0];
  const fallbackTitle = selectedArchive
    ? `${selectedArchive.title} — ${modeMeta.shortLabel}`
    : `${topic.trim().slice(0, 40)} — ${modeMeta.shortLabel}`;

  const parsed = parseGeneratedOutput(rawText, fallbackTitle);

  const combinedTags = Array.from(
    new Set([
      ...modeMeta.defaultTags,
      ...(selectedArchive?.tags || []).filter((t) => t !== '예시자료').slice(0, 3),
    ])
  );

  return {
    title: parsed.title,
    content: parsed.content,
    category: modeMeta.defaultCategory,
    researchArea: selectedArchive?.researchArea || '레이저 나노소재 합성',
    tags: combinedTags,
    isAiGenerated: true,
    model: data.model || GEMINI_MODEL,
  };
}
