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

async function callGemini({ apiKey, systemInstruction, userPrompt, temperature = 0.7 }) {
  const cleanKey = (apiKey || '').trim();
  if (!cleanKey) {
    throw new Error('먼저 상단의 [Gemini API 키 설정]에서 API 키를 입력해 주세요.');
  }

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
          temperature,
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
      'AI가 응답을 생성하지 못했습니다. 입력 내용을 조금 더 구체적으로 작성해 보세요.'
    );
  }

  return rawText;
}

export async function generateAcademicDraft({
  apiKey,
  contentType,
  topic,
  selectedResearch,
}) {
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

  const rawText = await callGemini({ apiKey, systemInstruction, userPrompt });
  const lines = rawText.split('\n');
  let title = '';
  if (lines[0].startsWith('제목:')) {
    title = lines[0].replace(/^제목:\s*/, '').trim();
  } else {
    title = lines[0].replace(/^#+\s*/, '').trim();
  }

  const content = lines.slice(1).join('\n').trim();
  return {
    title: title || `${contentType} 초고`,
    content: content || rawText,
  };
}

export async function analyzeLabRecords({
  apiKey,
  meetings = [],
  projects = [],
  tasks = [],
  focusNote = '',
}) {
  const meetingText =
    meetings.length > 0
      ? meetings
          .slice(0, 6)
          .map(
            (m) =>
              `- [${m.date || '날짜 미정'}] ${m.title} (참석: ${m.attendees || '미기재'})\n  내용: ${m.notes || ''}`
          )
          .join('\n')
      : '등록된 미팅 기록 없음';

  const projectText =
    projects.length > 0
      ? projects
          .map(
            (p) =>
              `- ${p.title} | 단계: ${p.stage} | 담당: ${p.lead || '미지정'} | 목표: ${p.journal || '미정'} | 마감: ${p.deadline || '미정'}`
          )
          .join('\n')
      : '등록된 연구 과제 없음';

  const openTasksText =
    tasks.filter((t) => !t.done).length > 0
      ? tasks
          .filter((t) => !t.done)
          .slice(0, 10)
          .map((t) => `- ${t.title} (담당: ${t.assignee || '미지정'}, 기한: ${t.dueDate || '미정'})`)
          .join('\n')
      : '미완료 업무 없음';

  const userPrompt = `다음 연구실의 누적 데이터를 분석하여 JSON 형식으로만 응답해 주세요.

[최근 미팅 기록]
${meetingText}

[진행 중인 연구·논문 현황]
${projectText}

[현재 미완료 업무]
${openTasksText}

${focusNote ? `[추가 분석 요청]\n${focusNote}\n` : ''}
반드시 아래 JSON 스키마만 출력하세요 (설명 문구나 코드블록 없이 순수 JSON):
{
  "summary": "최근 미팅 및 연구 흐름 핵심 요약 (3~4문장)",
  "progressAssessment": "연구 진행 상황 평가 및 주의가 필요한 병목 지점 (3~4문장)",
  "actionItems": [
    {
      "title": "구체적인 후속 연구 업무 내용",
      "assignee": "담당 연구원 이름 (알 수 없으면 '전체' 또는 미팅 참석자 중 추천)",
      "projectTitle": "연결된 연구 주제명 (없으면 '공통')",
      "dueDate": "YYYY-MM-DD 형식의 권장 마감일"
    }
  ]
}`;

  const systemInstruction = `당신은 대학 연구실의 수석 연구 코디네이터 AI입니다.
미팅 기록과 연구 현황을 분석해 중복되지 않는 실행 가능한 후속 연구 업무(3~5개)를 도출하고, 연구 진행 상황을 객관적으로 요약합니다.
반드시 유효한 JSON 객체만 반환하세요.`;

  const rawText = await callGemini({
    apiKey,
    systemInstruction,
    userPrompt,
    temperature: 0.4,
  });

  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  try {
    const parsed = JSON.parse(cleaned);
    return {
      summary: parsed.summary || '',
      progressAssessment: parsed.progressAssessment || '',
      actionItems: Array.isArray(parsed.actionItems) ? parsed.actionItems : [],
    };
  } catch {
    return {
      summary: rawText,
      progressAssessment: '',
      actionItems: [],
    };
  }
}
