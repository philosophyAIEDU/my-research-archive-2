const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent';

export const GEMINI_STORAGE_KEY = 'gemini_api_key';

export function getSavedGeminiKey() {
  try {
    return localStorage.getItem(GEMINI_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function saveGeminiKey(key) {
  try {
    localStorage.setItem(GEMINI_STORAGE_KEY, key.trim());
  } catch {
    // Ignore storage errors
  }
}

export function removeGeminiKey() {
  try {
    localStorage.removeItem(GEMINI_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

const TYPE_TO_CATEGORY = {
  '학술 칼럼/에세이 초고': '칼럼',
  '학부생 강의안 아이디어': '강의안',
  '연구 후속 주제 3가지 제안': '연구 노트',
};

export function mapContentTypeToCategory(contentType) {
  return TYPE_TO_CATEGORY[contentType] || '연구 노트';
}

export async function generateAcademicDraft({
  apiKey,
  contentType,
  topic,
  selectedResearch,
}) {
  const cleanKey = (apiKey || '').trim();
  if (!cleanKey) {
    throw new Error('먼저 상단의 [Gemini API 키 설정]에서 API 키를 입력해 주세요.');
  }

  const contextLines = [];
  if (selectedResearch) {
    contextLines.push(
      `[참고 연구 자료]`,
      `- 제목: ${selectedResearch.title}`,
      `- 분류/학술지: ${selectedResearch.meta || '미지정'}`,
      `- 핵심 요약: ${selectedResearch.summary || ''}`
    );
  }
  if (topic && topic.trim()) {
    contextLines.push(`[작성 주제 / 요청 사항]\n${topic.trim()}`);
  }

  const userPrompt = [
    `콘텐츠 유형: ${contentType}`,
    ...contextLines,
    `위 내용을 바탕으로 첫 줄에 "제목: ..." 형식으로 제목을 작성하고, 한 줄 띄운 뒤 본문을 구조화하여 작성해 주세요.`,
  ].join('\n\n');

  const systemInstruction = `당신은 교육학 및 교육철학 분야의 대학 교수입니다.
연구자와 대학생에게 깊이 있는 통찰을 전하는 논리적이고 품격 있는 한국어 문체로 작성합니다.
- 반드시 첫 줄은 "제목: "으로 시작하는 명확한 제목을 제시하세요.
- 본문은 소제목, 핵심 논지, 구체적 사례나 수업/연구 적용 방안을 포함해 읽기 쉽게 구조화하세요.
- 마크다운 기호(** 등)를 과도하게 쓰지 말고 깔끔한 에디토리얼 노트 형식으로 작성하세요.`;

  let response;
  try {
    response = await fetch(`${GEMINI_ENDPOINT}?key=${encodeURIComponent(cleanKey)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemInstruction }],
        },
        contents: [
          {
            role: 'user',
            parts: [{ text: userPrompt }],
          },
        ],
        generationConfig: {
          temperature: 0.7,
        },
      }),
    });
  } catch {
    throw new Error(
      '네트워크 연결에 문제가 발생했습니다. 인터넷 연결 상태를 확인한 뒤 다시 시도해 주세요.'
    );
  }

  if (!response.ok) {
    if (response.status === 400 || response.status === 403) {
      throw new Error(
        'API 키가 올바르지 않거나 만료되었습니다. Google AI Studio에서 키를 다시 확인해 주세요.'
      );
    }
    if (response.status === 429) {
      throw new Error(
        '잠시 요청이 너무 많았습니다. 약 1분 뒤에 다시 시도해 주세요.'
      );
    }
    throw new Error(
      `AI 생성 중 오류가 발생했습니다 (오류 코드: ${response.status}). 잠시 후 다시 시도해 주세요.`
    );
  }

  const data = await response.json();
  const rawText =
    data?.candidates?.[0]?.content?.parts
      ?.map((p) => p.text || '')
      .join('\n')
      .trim() || '';

  if (!rawText) {
    throw new Error(
      'AI가 응답을 생성하지 못했습니다. 주제를 조금 더 구체적으로 입력해 보세요.'
    );
  }

  const lines = rawText.split('\n');
  let title = '';
  let bodyStartIndex = 0;

  if (lines[0].startsWith('제목:')) {
    title = lines[0].replace(/^제목:\s*/, '').trim();
    bodyStartIndex = 1;
  } else {
    title = lines[0].replace(/^#+\s*/, '').trim();
    bodyStartIndex = 1;
  }

  const content = lines.slice(bodyStartIndex).join('\n').trim();
  return {
    title: title || `${contentType} 초고`,
    content: content || rawText,
  };
}
