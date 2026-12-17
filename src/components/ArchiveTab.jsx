import { useMemo, useState } from 'react';
import {
  Database,
  ExternalLink,
  Lock,
  Pencil,
  Plus,
  Search,
  Tag,
  Trash2,
} from 'lucide-react';
import ArchiveModal from './ArchiveModal';

export default function ArchiveTab({
  archives,
  loading,
  isAdmin,
  canViewPrivate,
  onAdd,
  onUpdate,
  onDelete,
  onSeedSamples,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('전체');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [seeding, setSeeding] = useState(false);

  const visibleArchives = useMemo(() => {
    return archives.filter(
      (item) => canViewPrivate || (item.visibility || 'public') === 'public'
    );
  }, [archives, canViewPrivate]);

  const allTags = useMemo(() => {
    const tagSet = new Set();
    visibleArchives.forEach((item) =>
      (item.tags || []).forEach((t) => tagSet.add(t))
    );
    return ['전체', ...Array.from(tagSet)];
  }, [visibleArchives]);

  const filteredArchives = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return visibleArchives.filter((item) => {
      const tags = item.tags || [];
      const matchesTag = selectedTag === '전체' || tags.includes(selectedTag);
      const matchesQuery =
        !q ||
        (item.title || '').toLowerCase().includes(q) ||
        (item.summary || '').toLowerCase().includes(q) ||
        (item.meta || '').toLowerCase().includes(q) ||
        tags.some((t) => t.toLowerCase().includes(q));
      return matchesTag && matchesQuery;
    });
  }, [visibleArchives, searchQuery, selectedTag]);

  const handleOpenCreate = () => {
    setEditingItem(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setModalOpen(true);
  };

  const handleSave = async (savedItem) => {
    if (editingItem) {
      await onUpdate(savedItem);
    } else {
      await onAdd(savedItem);
    }
    setModalOpen(false);
    setEditingItem(null);
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await onSeedSamples();
    } finally {
      setSeeding(false);
    }
  };

  return (
    <section className="space-y-6">
      {/* Intro & Action Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="font-serif-editorial text-xl font-bold text-[#0F1E36] flex items-center gap-2.5">
            <span className="inline-block w-1.5 h-6 rounded-full bg-[#C59B27]" />
            선행 연구 &amp; 강의 자료 아카이브
          </h2>
          <p className="text-sm text-slate-600 mt-1 pl-4">
            관심 분야의 핵심 논문, 서적 요약 및 강의 리딩 자료를 키워드별로 정리합니다.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F1E36] text-[#F4E7BC] border border-[#C59B27] text-sm font-semibold hover:bg-[#192F52] transition-colors shadow-sm cursor-pointer self-start md:self-auto"
          >
            <Plus className="w-4 h-4 text-[#E5C76B]" />
            <span>새 연구 자료 추가</span>
          </button>
        )}
      </div>

      {/* Search & Tag Filter */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 space-y-4 shadow-2xs">
        <div className="relative">
          <Search className="w-4 h-4 text-[#8C6D1F] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="논문 제목, 요약 내용, 학술지 또는 키워드로 검색..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8F6F0] border border-slate-200 text-sm text-[#0F1E36] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#C59B27]/25 focus:border-[#0F1E36]"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#8C6D1F] mr-1">
            <Tag className="w-3.5 h-3.5" />
            태그:
          </span>
          {allTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setSelectedTag(tag)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                selectedTag === tag
                  ? 'bg-[#0F1E36] text-[#F4E7BC] border border-[#C59B27]'
                  : 'bg-[#F8F6F0] text-slate-600 border border-slate-200 hover:border-[#C59B27]/60 hover:text-[#0F1E36]'
              }`}
            >
              {tag === '전체' ? '전체' : `#${tag}`}
            </button>
          ))}
        </div>
      </div>

      {/* Archive Cards */}
      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-sm text-slate-500">
          데이터베이스에서 연구 자료를 불러오는 중입니다...
        </div>
      ) : archives.length === 0 ? (
        <div className="bg-white border border-dashed border-[#C59B27]/60 rounded-2xl p-12 text-center space-y-4">
          <p className="text-slate-600 text-sm">
            아직 등록된 연구 자료가 없습니다.
          </p>
          {isAdmin && (
            <button
              type="button"
              onClick={handleSeed}
              disabled={seeding}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F1E36] text-[#F4E7BC] border border-[#C59B27] text-sm font-semibold hover:bg-[#192F52] transition-colors shadow-sm cursor-pointer disabled:opacity-50"
            >
              <Database className="w-4 h-4 text-[#E5C76B]" />
              <span>
                {seeding
                  ? '샘플 데이터 저장 중...'
                  : '샘플 연구 데이터 3개 한 번에 채우기'}
              </span>
            </button>
          )}
        </div>
      ) : filteredArchives.length === 0 ? (
        <div className="bg-white border border-dashed border-[#C59B27]/50 rounded-2xl p-12 text-center">
          <p className="text-slate-500 text-sm">
            검색 조건에 해당하는 연구 자료가 없습니다.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredArchives.map((item) => (
            <article
              key={item.id}
              className="bg-white border border-slate-200/90 border-t-2 border-t-[#C59B27] rounded-2xl p-6 flex flex-col justify-between hover:border-[#0F1E36]/40 hover:shadow-md transition-all"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-semibold text-[#8C6D1F] bg-[#FBF6E8] border border-[#E5C76B]/60 px-2.5 py-1 rounded-md">
                      {item.meta}
                    </span>
                    {item.visibility === 'private' && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0F1E36] bg-slate-100 border border-slate-300 px-2 py-1 rounded-md">
                        <Lock className="w-3 h-3 text-[#C59B27]" />
                        <span>비공개</span>
                      </span>
                    )}
                  </div>

                  {isAdmin && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(item)}
                        title="수정"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-[#0F1E36] hover:bg-slate-100 cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(item.id)}
                        title="삭제"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                <h3 className="font-serif-editorial text-lg font-bold text-[#0F1E36] mt-3 leading-snug">
                  {item.title}
                </h3>

                <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                  {item.summary}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {(item.tags || []).map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setSelectedTag(tag)}
                      className="text-xs text-[#0F1E36]/80 bg-[#0F1E36]/5 hover:bg-[#0F1E36]/10 px-2.5 py-0.5 rounded-full transition-colors cursor-pointer"
                    >
                      #{tag}
                    </button>
                  ))}
                </div>

                {item.url && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F1E36] hover:text-[#8C6D1F] transition-colors"
                  >
                    <span>자료 링크</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#C59B27]" />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <ArchiveModal
        isOpen={modalOpen}
        initialItem={editingItem}
        onClose={() => {
          setModalOpen(false);
          setEditingItem(null);
        }}
        onSave={handleSave}
      />
    </section>
  );
}
