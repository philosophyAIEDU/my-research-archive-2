import { useEffect, useState } from 'react';
import {
  FileText,
  Pencil,
  Plus,
  Save,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';

const CATEGORIES = ['칼럼', '강의안', '연구 에세이', '연구 노트'];
const STATUSES = ['아이디어', '초고 작성 중', '검토 완료'];

export default function IdeasTab({ ideas, isAdmin, onAdd, onUpdate, onDelete }) {
  const [selectedId, setSelectedId] = useState(ideas[0]?.id || null);
  const [isEditing, setIsEditing] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [draft, setDraft] = useState({
    title: '',
    category: '칼럼',
    status: '아이디어',
    content: '',
  });

  const selectedIdea = ideas.find((i) => i.id === selectedId) || ideas[0] || null;

  useEffect(() => {
    if (!selectedId && ideas.length > 0) {
      setSelectedId(ideas[0].id);
    }
  }, [ideas, selectedId]);

  const startCreate = () => {
    setIsCreating(true);
    setIsEditing(true);
    setDraft({
      title: '',
      category: '칼럼',
      status: '아이디어',
      content: '',
    });
  };

  const startEdit = () => {
    if (!selectedIdea) return;
    setIsCreating(false);
    setIsEditing(true);
    setDraft({
      title: selectedIdea.title,
      category: selectedIdea.category,
      status: selectedIdea.status,
      content: selectedIdea.content,
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!draft.title.trim()) return;

    const today = new Date().toISOString().slice(0, 10);
    if (isCreating) {
      const newIdea = {
        id: `idea-${Date.now()}`,
        title: draft.title.trim(),
        category: draft.category,
        status: draft.status,
        content: draft.content,
        updatedAt: today,
      };
      onAdd(newIdea);
      setSelectedId(newIdea.id);
    } else if (selectedIdea) {
      onUpdate({
        ...selectedIdea,
        title: draft.title.trim(),
        category: draft.category,
        status: draft.status,
        content: draft.content,
        updatedAt: today,
      });
    }
    setIsEditing(false);
    setIsCreating(false);
  };

  const handleDelete = (id) => {
    onDelete(id);
    setIsEditing(false);
    setIsCreating(false);
    if (selectedId === id) {
      const remaining = ideas.filter((i) => i.id !== id);
      setSelectedId(remaining[0]?.id || null);
    }
  };

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="font-serif-editorial text-xl font-bold text-stone-900">
            콘텐츠 아이디어 &amp; 초고 작업실
          </h2>
          <p className="text-sm text-stone-500 mt-1">
            강의안, 학술 칼럼, 연구 에세이의 단상을 기록하고 초고로 발전시키는 공간입니다.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            disabled
            title="4교시에서 AI API 연동 후 활성화됩니다"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-stone-100 text-stone-400 border border-stone-200 text-sm font-medium cursor-not-allowed"
          >
            <Sparkles className="w-4 h-4" />
            <span>✨ AI 초고 생성 (4교시 오픈 예정)</span>
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={startCreate}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1E3A5F] text-white text-sm font-medium hover:bg-[#162C49] transition-colors shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>새 아이디어 작성</span>
            </button>
          )}
        </div>
      </div>

      {/* Master-Detail Editorial Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left List */}
        <div className="lg:col-span-5 space-y-3">
          {ideas.length === 0 ? (
            <div className="bg-white border border-dashed border-stone-300 rounded-2xl p-8 text-center text-sm text-stone-500">
              작성된 아이디어가 없습니다.
            </div>
          ) : (
            ideas.map((idea) => {
              const isSelected = !isCreating && selectedIdea?.id === idea.id;
              return (
                <button
                  key={idea.id}
                  type="button"
                  onClick={() => {
                    setIsCreating(false);
                    setIsEditing(false);
                    setSelectedId(idea.id);
                  }}
                  className={`w-full text-left p-5 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-white border-[#1E3A5F] shadow-sm ring-1 ring-[#1E3A5F]/20'
                      : 'bg-white/70 border-stone-200 hover:bg-white hover:border-stone-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#1E3A5F] bg-[#1E3A5F]/8 px-2.5 py-0.5 rounded-md">
                      {idea.category}
                    </span>
                    <span className="text-stone-400">{idea.status}</span>
                  </div>
                  <h3 className="font-serif-editorial font-bold text-stone-900 mt-2.5 leading-snug">
                    {idea.title}
                  </h3>
                  <p className="text-xs text-stone-400 mt-2">
                    최근 수정: {idea.updatedAt}
                  </p>
                </button>
              );
            })
          )}
        </div>

        {/* Right Detail / Editor */}
        <div className="lg:col-span-7 bg-white border border-stone-200 rounded-2xl p-6 sm:p-8 shadow-2xs min-h-[420px]">
          {isEditing ? (
            <form onSubmit={handleSave} className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                <h3 className="font-serif-editorial text-lg font-bold text-stone-900">
                  {isCreating ? '새 아이디어 / 초고 작성' : '아이디어 / 초고 수정'}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setIsCreating(false);
                  }}
                  className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    분류
                  </label>
                  <select
                    value={draft.category}
                    onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white focus:outline-none focus:border-[#1E3A5F]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    진행 상태
                  </label>
                  <select
                    value={draft.status}
                    onChange={(e) => setDraft({ ...draft, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white focus:outline-none focus:border-[#1E3A5F]"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  제목 *
                </label>
                <input
                  type="text"
                  required
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  placeholder="아이디어 또는 글의 제목을 입력하세요"
                  className="w-full px-3.5 py-2 rounded-lg border border-stone-300 text-sm focus:outline-none focus:border-[#1E3A5F]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  본문 메모 / 초고
                </label>
                <textarea
                  rows={11}
                  value={draft.content}
                  onChange={(e) => setDraft({ ...draft, content: e.target.value })}
                  placeholder="핵심 논지, 강의 구성안, 인용할 문헌 등을 자유롭게 작성하세요..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 text-sm leading-relaxed focus:outline-none focus:border-[#1E3A5F]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setIsCreating(false);
                  }}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-stone-600 hover:bg-stone-100 cursor-pointer"
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-[#1E3A5F] text-white hover:bg-[#162C49] cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>저장하기</span>
                </button>
              </div>
            </form>
          ) : selectedIdea ? (
            <div>
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-stone-100">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-semibold text-[#1E3A5F] bg-[#1E3A5F]/8 px-2.5 py-1 rounded-md">
                    {selectedIdea.category}
                  </span>
                  <span className="text-xs font-medium text-stone-500 bg-stone-100 px-2.5 py-1 rounded-md">
                    {selectedIdea.status}
                  </span>
                  <span className="text-xs text-stone-400">
                    · {selectedIdea.updatedAt}
                  </span>
                </div>

                {isAdmin && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={startEdit}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-stone-600 hover:text-[#1E3A5F] hover:bg-stone-100 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>편집</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(selectedIdea.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-stone-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>삭제</span>
                    </button>
                  </div>
                )}
              </div>

              <h3 className="font-serif-editorial text-2xl font-bold text-stone-900 mt-5 leading-snug">
                {selectedIdea.title}
              </h3>

              <div className="mt-6 text-sm sm:text-[15px] text-stone-700 leading-relaxed whitespace-pre-wrap">
                {selectedIdea.content || '작성된 본문 내용이 없습니다.'}
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-stone-400 py-16">
              <FileText className="w-10 h-10 mb-3 opacity-40" />
              <p className="text-sm">왼쪽 목록에서 아이디어 카드를 선택해 주세요.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
