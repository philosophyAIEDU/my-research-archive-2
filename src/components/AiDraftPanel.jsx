import { useState } from 'react';
import { BookMarked, Loader2, Save, Sparkles, X } from 'lucide-react';
import {
  generateAcademicDraft,
  mapContentTypeToCategory,
} from '../services/gemini';

const CONTENT_TYPES = [
  '학술 칼럼/에세이 초고',
  '학부생 강의안 아이디어',
  '연구 후속 주제 3가지 제안',
];

export default function AiDraftPanel({
  archives,
  apiKey,
  onSaveToIdeas,
  onClose,
}) {
  const [contentType, setContentType] = useState(CONTENT_TYPES[0]);
  const [selectedResearchId, setSelectedResearchId] = useState('');
  const [topic, setTopic] = useState('');

  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [resultTitle, setResultTitle] = useState('');
  const [resultContent, setResultContent] = useState('');
  const [hasResult, setHasResult] = useState(false);

  const selectedResearch =
    archives.find((item) => item.id === selectedResearchId) || null;

  const handleGenerate = async (e) => {
    e.preventDefault();
    setError('');

    if (!apiKey || !apiKey.trim()) {
      setError('먼저 상단의 [Gemini API 키 설정]에서 API 키를 입력해 주세요.');
      return;
    }

    if (!topic.trim() && !selectedResearch) {
      setError('직접 주제를 입력하거나 참고할 연구 자료를 선택해 주세요.');
      return;
    }

    setGenerating(true);
    try {
      const generated = await generateAcademicDraft({
        apiKey,
        contentType,
        topic,
        selectedResearch,
      });
      setResultTitle(generated.title);
      setResultContent(generated.content);
      setHasResult(true);
    } catch (err) {
      setError(err.message || 'AI 초고 생성 중 오류가 발생했습니다.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!resultTitle.trim()) return;
    setSaving(true);
    try {
      const today = new Date().toISOString().slice(0, 10);
      await onSaveToIdeas({
        title: resultTitle.trim(),
        category: mapContentTypeToCategory(contentType),
        status: '초고 작성 중',
        content: resultContent,
        updatedAt: today,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white border-2 border-[#C59B27] rounded-2xl p-6 sm:p-8 shadow-md space-y-6">
      <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8C6D1F] bg-[#FBF6E8] border border-[#E5C76B]/70 px-2.5 py-1 rounded-full">
            <Sparkles className="w-3.5 h-3.5 text-[#C59B27]" />
            <span>Gemini 3.5 Flash Lite</span>
          </div>
          <h3 className="font-serif-editorial text-xl font-bold text-[#0F1E36] mt-2">
            AI 연구 초고 &amp; 아이디어 생성기
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            직접 주제를 입력하거나 아카이브의 연구 자료를 선택하면 교육학 교수 어조로 초고를 작성합니다.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <form onSubmit={handleGenerate} className="space-y-4">
        {/* Content Type */}
        <div>
          <label className="block text-xs font-semibold text-[#0F1E36] mb-2">
            콘텐츠 유형 선택
          </label>
          <div className="flex flex-wrap gap-2">
            {CONTENT_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setContentType(type)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  contentType === type
                    ? 'bg-[#0F1E36] text-[#F4E7BC] border border-[#C59B27]'
                    : 'bg-[#F8F6F0] text-slate-600 border border-slate-200 hover:border-[#C59B27]/60'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Option B: Existing Research */}
          <div>
            <label className="block text-xs font-semibold text-[#0F1E36] mb-1.5">
              옵션 B · 기존 연구 자료 불러오기 (선택)
            </label>
            <div className="relative">
              <BookMarked className="w-4 h-4 text-[#8C6D1F] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={selectedResearchId}
                onChange={(e) => setSelectedResearchId(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:border-[#0F1E36]"
              >
                <option value="">선택 안 함 (직접 주제만 사용)</option>
                {archives.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.title}
                  </option>
                ))}
              </select>
            </div>
            {selectedResearch && (
              <p className="text-[11px] text-slate-500 mt-1.5 line-clamp-2 bg-[#F8F6F0] p-2 rounded-lg border border-slate-200">
                참고 요약: {selectedResearch.summary}
              </p>
            )}
          </div>

          {/* Option A: Direct Topic */}
          <div>
            <label className="block text-xs font-semibold text-[#0F1E36] mb-1.5">
              옵션 A · 직접 주제 또는 추가 요청 입력
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="예: AI 시대 대학생의 비판적 사고력 평가 방안"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#C59B27]/25 focus:border-[#0F1E36]"
            />
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-xs px-4 py-3 rounded-xl">
            {error}
          </div>
        )}

        <div className="flex items-center justify-end">
          <button
            type="submit"
            disabled={generating}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F1E36] text-[#F4E7BC] border border-[#C59B27] text-sm font-semibold hover:bg-[#192F52] transition-colors shadow-sm cursor-pointer disabled:opacity-60"
          >
            {generating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-[#E5C76B]" />
                <span>AI가 연구 내용을 바탕으로 초고를 작성하고 있습니다...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-[#E5C76B]" />
                <span>AI 초고 생성하기</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Preview & One-Click Save */}
      {hasResult && (
        <div className="pt-5 border-t border-slate-200 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h4 className="text-sm font-bold text-[#0F1E36]">
              생성된 초고 미리보기 (저장 전 자유롭게 다듬을 수 있습니다)
            </h4>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#C59B27] text-[#0F1E36] text-sm font-bold hover:bg-[#D4AF37] transition-colors shadow-sm cursor-pointer disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              <span>
                {saving
                  ? '저장 중...'
                  : '💾 내 아이디어 노트에 바로 저장하기'}
              </span>
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              제목
            </label>
            <input
              type="text"
              value={resultTitle}
              onChange={(e) => setResultTitle(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-[#0F1E36] focus:outline-none focus:border-[#0F1E36]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              본문 내용
            </label>
            <textarea
              rows={10}
              value={resultContent}
              onChange={(e) => setResultContent(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm leading-relaxed text-slate-800 focus:outline-none focus:border-[#0F1E36]"
            />
          </div>
        </div>
      )}
    </div>
  );
}
