import { BookOpen, Lightbulb, Lock, Unlock } from 'lucide-react';

export default function Header({
  activeTab,
  onTabChange,
  isAdmin,
  onToggleAdmin,
  archiveCount,
  ideaCount,
}) {
  return (
    <header className="border-b border-stone-200 bg-white/80 backdrop-blur-sm sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Masthead */}
        <div className="py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-stone-100">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-stone-400">
              Educational Research Archive &amp; Idea Note
            </p>
            <h1 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-stone-900 mt-1 tracking-tight">
              교육학 연구 아카이브 &amp; 아이디어 노트
            </h1>
          </div>

          <button
            type="button"
            onClick={onToggleAdmin}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all cursor-pointer self-start sm:self-auto ${
              isAdmin
                ? 'bg-[#1E3A5F] text-white shadow-sm hover:bg-[#162C49]'
                : 'bg-stone-100 text-stone-700 hover:bg-stone-200 border border-stone-200'
            }`}
          >
            {isAdmin ? (
              <>
                <Unlock className="w-4 h-4" />
                <span>관리자 모드 ON (데모)</span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" />
                <span>관리자 로그인 (데모)</span>
              </>
            )}
          </button>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-6 -mb-px" aria-label="Tabs">
          <button
            type="button"
            onClick={() => onTabChange('archive')}
            className={`inline-flex items-center gap-2 py-3.5 border-b-2 text-sm font-medium transition-colors cursor-pointer ${
              activeTab === 'archive'
                ? 'border-[#1E3A5F] text-[#1E3A5F]'
                : 'border-transparent text-stone-500 hover:text-stone-800 hover:border-stone-300'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>연구 아카이브</span>
            <span
              className={`ml-1 px-2 py-0.5 text-xs rounded-full ${
                activeTab === 'archive'
                  ? 'bg-[#1E3A5F]/10 text-[#1E3A5F]'
                  : 'bg-stone-100 text-stone-500'
              }`}
            >
              {archiveCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('ideas')}
            className={`inline-flex items-center gap-2 py-3.5 border-b-2 text-sm font-medium transition-colors cursor-pointer ${
              activeTab === 'ideas'
                ? 'border-[#1E3A5F] text-[#1E3A5F]'
                : 'border-transparent text-stone-500 hover:text-stone-800 hover:border-stone-300'
            }`}
          >
            <Lightbulb className="w-4 h-4" />
            <span>콘텐츠 아이디어</span>
            <span
              className={`ml-1 px-2 py-0.5 text-xs rounded-full ${
                activeTab === 'ideas'
                  ? 'bg-[#1E3A5F]/10 text-[#1E3A5F]'
                  : 'bg-stone-100 text-stone-500'
              }`}
            >
              {ideaCount}
            </span>
          </button>
        </nav>
      </div>
    </header>
  );
}
