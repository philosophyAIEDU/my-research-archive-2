import { useState } from 'react';
import {
  Calendar,
  CheckSquare,
  Loader2,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { analyzeLabRecords, getSavedGeminiKey } from '../services/gemini';

export default function MeetingsTab({
  meetings,
  projects,
  tasks,
  loading,
  canEdit,
  onAddMeeting,
  onUpdateMeeting,
  onDeleteMeeting,
  onAddTasksBatch,
}) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState(null);
  const [draft, setDraft] = useState({
    title: '',
    date: new Date().toISOString().slice(0, 10),
    attendees: '',
    notes: '',
  });

  const [focusNote, setFocusNote] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState('');
  const [analysisResult, setAnalysisResult] = useState(null);
  const [selectedActionIdxs, setSelectedActionIdxs] = useState([]);
  const [savingTasks, setSavingTasks] = useState(false);
  const [savedBanner, setSavedBanner] = useState('');

  const openCreate = () => {
    setEditingMeeting(null);
    setDraft({
      title: '',
      date: new Date().toISOString().slice(0, 10),
      attendees: '',
      notes: '',
    });
    setFormOpen(true);
  };

  const openEdit = (meeting) => {
    setEditingMeeting(meeting);
    setDraft({
      title: meeting.title || '',
      date: meeting.date || '',
      attendees: meeting.attendees || '',
      notes: meeting.notes || '',
    });
    setFormOpen(true);
  };

  const handleSaveMeeting = async (e) => {
    e.preventDefault();
    if (!draft.title.trim()) return;
    if (editingMeeting) {
      await onUpdateMeeting({
        ...editingMeeting,
        ...draft,
        title: draft.title.trim(),
      });
    } else {
      await onAddMeeting({
        ...draft,
        title: draft.title.trim(),
      });
    }
    setFormOpen(false);
    setEditingMeeting(null);
  };

  const handleRunAnalysis = async () => {
    setAnalysisError('');
    setSavedBanner('');
    const apiKey = getSavedGeminiKey();
    if (!apiKey) {
      setAnalysisError(
        '먼저 [콘텐츠 아이디어] 탭의 [🔑 Gemini API 키 설정]에서 API 키를 입력해 주세요.'
      );
      return;
    }

    setAnalyzing(true);
    try {
      const result = await analyzeLabRecords({
        apiKey,
        meetings,
        projects,
        tasks,
        focusNote,
      });
      setAnalysisResult(result);
      setSelectedActionIdxs(result.actionItems.map((_, idx) => idx));
    } catch (err) {
      setAnalysisError(err.message || 'AI 분석 중 오류가 발생했습니다.');
    } finally {
      setAnalyzing(false);
    }
  };

  const toggleActionIdx = (idx) => {
    setSelectedActionIdxs((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const handleImportTasks = async () => {
    if (!analysisResult) return;
    const chosen = analysisResult.actionItems.filter((_, idx) =>
      selectedActionIdxs.includes(idx)
    );
    if (chosen.length === 0) return;

    setSavingTasks(true);
    try {
      await onAddTasksBatch(chosen);
      setSavedBanner(
        `${chosen.length}건의 후속 업무를 [연구 현황 & 업무] 탭에 등록했습니다.`
      );
    } finally {
      setSavingTasks(false);
    }
  };

  return (
    <section className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="font-serif-editorial text-xl font-bold text-[#0F1E36] flex items-center gap-2.5">
            <span className="inline-block w-1.5 h-6 rounded-full bg-[#C59B27]" />
            랩 미팅 기록 &amp; AI 연구 진행 분석
          </h2>
          <p className="text-sm text-slate-600 mt-1 pl-4">
            축적된 미팅 기록과 연구 현황을 AI로 분석해 후속 연구 업무를 자동 도출합니다.
          </p>
        </div>

        {canEdit && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F1E36] text-[#F4E7BC] border border-[#C59B27] text-sm font-semibold hover:bg-[#192F52] shadow-sm cursor-pointer self-start md:self-auto"
          >
            <Plus className="w-4 h-4 text-[#E5C76B]" />
            <span>새 미팅 기록 작성</span>
          </button>
        )}
      </div>

      {/* AI Lab Analysis Panel */}
      {canEdit && (
        <div className="bg-white border-2 border-[#C59B27] rounded-2xl p-6 space-y-4 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8C6D1F] bg-[#FBF6E8] border border-[#E5C76B]/70 px-2.5 py-0.5 rounded-full">
                <Sparkles className="w-3.5 h-3.5 text-[#C59B27]" />
                <span>Gemini 3.5 Flash Lite · 연구실 통합 분석</span>
              </div>
              <h3 className="font-serif-editorial text-lg font-bold text-[#0F1E36] mt-2">
                미팅 기록 &amp; 연구 진행 상황 AI 브리핑
              </h3>
            </div>

            <button
              type="button"
              onClick={handleRunAnalysis}
              disabled={analyzing}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C59B27] text-[#0F1E36] text-sm font-bold hover:bg-[#D4AF37] shadow-sm cursor-pointer disabled:opacity-60 self-start md:self-auto"
            >
              {analyzing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>미팅 및 연구 현황 분석 중...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>✨ 누적 데이터 AI 분석 &amp; 후속 업무 도출</span>
                </>
              )}
            </button>
          </div>

          <input
            type="text"
            value={focusNote}
            onChange={(e) => setFocusNote(e.target.value)}
            placeholder="선택 입력: 특별히 집중 분석할 질문 (예: 다음 주 학회 마감 기준으로 우선순위 정해줘)"
            className="w-full px-3.5 py-2 rounded-xl bg-[#F8F6F0] border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-[#0F1E36]"
          />

          {analysisError && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs px-4 py-3 rounded-xl">
              {analysisError}
            </div>
          )}

          {savedBanner && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-4 py-3 rounded-xl font-medium">
              {savedBanner}
            </div>
          )}

          {analysisResult && (
            <div className="pt-4 border-t border-slate-200 space-y-4">
              {analysisResult.summary && (
                <div className="bg-[#F8F6F0] p-4 rounded-xl border border-slate-200 space-y-1">
                  <p className="text-xs font-bold text-[#8C6D1F]">
                    📌 핵심 흐름 요약
                  </p>
                  <p className="text-sm text-[#0F1E36] leading-relaxed whitespace-pre-wrap">
                    {analysisResult.summary}
                  </p>
                </div>
              )}

              {analysisResult.progressAssessment && (
                <div className="bg-[#F8F6F0] p-4 rounded-xl border border-slate-200 space-y-1">
                  <p className="text-xs font-bold text-[#0F1E36]">
                    🧭 연구 진행 상황 &amp; 병목 점검
                  </p>
                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                    {analysisResult.progressAssessment}
                  </p>
                </div>
              )}

              {analysisResult.actionItems.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <p className="text-xs font-bold text-[#0F1E36]">
                      ✅ AI가 도출한 후속 연구 업무
                    </p>
                    <button
                      type="button"
                      onClick={handleImportTasks}
                      disabled={savingTasks || selectedActionIdxs.length === 0}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F1E36] text-[#F4E7BC] border border-[#C59B27] text-xs font-semibold hover:bg-[#192F52] cursor-pointer disabled:opacity-50"
                    >
                      <CheckSquare className="w-3.5 h-3.5 text-[#E5C76B]" />
                      <span>
                        {savingTasks
                          ? '등록 중...'
                          : `선택한 업무 ${selectedActionIdxs.length}건 일괄 등록`}
                      </span>
                    </button>
                  </div>

                  <ul className="space-y-2">
                    {analysisResult.actionItems.map((item, idx) => (
                      <li
                        key={idx}
                        onClick={() => toggleActionIdx(idx)}
                        className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 hover:border-[#C59B27] cursor-pointer bg-white"
                      >
                        <input
                          type="checkbox"
                          checked={selectedActionIdxs.includes(idx)}
                          onChange={() => {}}
                          className="mt-1 accent-[#0F1E36]"
                        />
                        <div className="text-sm">
                          <p className="font-medium text-[#0F1E36]">
                            {item.title}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            담당: {item.assignee || '미지정'} · 주제:{' '}
                            {item.projectTitle || '공통'} · 권장 기한:{' '}
                            {item.dueDate || '미정'}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Meeting Create/Edit Form */}
      {canEdit && formOpen && (
        <form
          onSubmit={handleSaveMeeting}
          className="bg-white border-2 border-[#0F1E36] rounded-2xl p-6 space-y-4 shadow-md"
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="font-serif-editorial text-lg font-bold text-[#0F1E36]">
              {editingMeeting ? '미팅 기록 수정' : '새 미팅 기록 작성'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#0F1E36] mb-1">
                미팅 제목 *
              </label>
              <input
                type="text"
                required
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                placeholder="예: 12월 3주차 정기 랩 미팅 — 설문 문항 최종 검토"
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#0F1E36]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F1E36] mb-1">
                미팅 날짜
              </label>
              <input
                type="date"
                value={draft.date}
                onChange={(e) => setDraft({ ...draft, date: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#0F1E36]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F1E36] mb-1">
              참석 연구원
            </label>
            <input
              type="text"
              value={draft.attendees}
              onChange={(e) => setDraft({ ...draft, attendees: e.target.value })}
              placeholder="예: 지도교수, 김OO, 이OO, 박OO"
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#0F1E36]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F1E36] mb-1">
              논의 안건 및 회의 내용 *
            </label>
            <textarea
              required
              rows={6}
              value={draft.notes}
              onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
              placeholder="논의된 연구 진행 상황, 결정 사항, 각자 맡기로 한 후속 작업 등을 자유롭게 기록하세요."
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm leading-relaxed focus:outline-none focus:border-[#0F1E36]"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              취소
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#0F1E36] text-[#F4E7BC] border border-[#C59B27] hover:bg-[#192F52] cursor-pointer"
            >
              저장하기
            </button>
          </div>
        </form>
      )}

      {/* Meetings List */}
      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
          미팅 기록을 불러오는 중입니다...
        </div>
      ) : meetings.length === 0 ? (
        <div className="bg-white border border-dashed border-[#C59B27]/50 rounded-2xl p-10 text-center text-sm text-slate-500">
          아직 등록된 랩 미팅 기록이 없습니다.
        </div>
      ) : (
        <div className="space-y-4">
          {meetings.map((meeting) => (
            <article
              key={meeting.id}
              className="bg-white border border-slate-200 border-l-4 border-l-[#C59B27] rounded-2xl p-6 space-y-3 shadow-2xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-3 flex-wrap text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#8C6D1F] bg-[#FBF6E8] px-2.5 py-0.5 rounded-md">
                      <Calendar className="w-3.5 h-3.5" />
                      {meeting.date || '날짜 미정'}
                    </span>
                    {meeting.attendees && (
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-[#0F1E36]" />
                        {meeting.attendees}
                      </span>
                    )}
                  </div>
                  <h3 className="font-serif-editorial text-lg font-bold text-[#0F1E36] mt-2">
                    {meeting.title}
                  </h3>
                </div>

                {canEdit && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(meeting)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-[#0F1E36] hover:bg-slate-100 cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteMeeting(meeting.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                {meeting.notes}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
