import { useEffect, useState } from 'react';
import { Globe, Lock, X } from 'lucide-react';

const EMPTY_FORM = {
  title: '',
  meta: '',
  summary: '',
  tagsInput: '',
  url: '',
  visibility: 'public',
};

export default function ArchiveModal({ isOpen, initialItem, onClose, onSave }) {
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (initialItem) {
      setForm({
        title: initialItem.title || '',
        meta: initialItem.meta || '',
        summary: initialItem.summary || '',
        tagsInput: (initialItem.tags || []).join(', '),
        url: initialItem.url || '',
        visibility: initialItem.visibility || 'public',
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [initialItem, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.summary.trim()) return;

    const tags = form.tagsInput
      .split(',')
      .map((t) => t.trim().replace(/^#/, ''))
      .filter(Boolean);

    onSave({
      id: initialItem?.id || `arc-${Date.now()}`,
      title: form.title.trim(),
      meta: form.meta.trim() || '2026 · 연구 자료',
      summary: form.summary.trim(),
      tags: tags.length > 0 ? tags : ['교육학'],
      url: form.url.trim(),
      visibility: form.visibility,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1E36]/50 backdrop-blur-[2px] p-4">
      <div className="bg-white border border-[#C59B27]/40 rounded-2xl shadow-xl w-full max-w-lg overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 bg-[#0F1E36] text-white border-b border-[#C59B27]">
          <h3 className="font-serif-editorial text-lg font-bold">
            {initialItem ? '연구 자료 수정' : '새 연구 자료 추가'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#0F1E36] mb-1.5">
              공개 범위 설정
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setForm({ ...form, visibility: 'public' })}
                className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border text-xs font-semibold cursor-pointer ${
                  form.visibility === 'public'
                    ? 'bg-[#0F1E36] text-[#F4E7BC] border-[#C59B27]'
                    : 'bg-slate-50 text-slate-600 border-slate-200'
                }`}
              >
                <Globe className="w-3.5 h-3.5" />
                <span>전체 공개 (방문자 열람)</span>
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, visibility: 'private' })}
                className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border text-xs font-semibold cursor-pointer ${
                  form.visibility === 'private'
                    ? 'bg-[#0F1E36] text-[#F4E7BC] border-[#C59B27]'
                    : 'bg-slate-50 text-slate-600 border-slate-200'
                }`}
              >
                <Lock className="w-3.5 h-3.5" />
                <span>연구실 비공개 (멤버 전용)</span>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F1E36] mb-1.5">
              논문 / 자료 제목 *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="예: 생성형 AI와 고등교육 교수학습 설계"
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#C59B27]/30 focus:border-[#0F1E36]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F1E36] mb-1.5">
              발행연도 / 학술지 또는 분류
            </label>
            <input
              type="text"
              value={form.meta}
              onChange={(e) => setForm({ ...form, meta: e.target.value })}
              placeholder="예: 2026 · 한국교육학연구 (학술논문)"
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#C59B27]/30 focus:border-[#0F1E36]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F1E36] mb-1.5">
              핵심 요약 *
            </label>
            <textarea
              required
              rows={4}
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              placeholder="연구 목적, 방법론, 주요 시사점을 간략히 정리해 주세요."
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#C59B27]/30 focus:border-[#0F1E36]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F1E36] mb-1.5">
              키워드 태그 (쉼표로 구분)
            </label>
            <input
              type="text"
              value={form.tagsInput}
              onChange={(e) => setForm({ ...form, tagsInput: e.target.value })}
              placeholder="예: AI교육, 교육철학, 질적연구"
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#C59B27]/30 focus:border-[#0F1E36]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F1E36] mb-1.5">
              외부 논문 / Google Drive URL
            </label>
            <input
              type="url"
              value={form.url}
              onChange={(e) => setForm({ ...form, url: e.target.value })}
              placeholder="https://drive.google.com/..."
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#C59B27]/30 focus:border-[#0F1E36]"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              취소
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#0F1E36] text-[#F4E7BC] border border-[#C59B27] hover:bg-[#192F52] cursor-pointer"
            >
              {initialItem ? '수정 저장' : '아카이브에 추가'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
