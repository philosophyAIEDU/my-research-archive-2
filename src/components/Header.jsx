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
    <header className="bg-[#0F1E36] text-white border-b-2 border-[#C59B27] sticky top-0 z-30 shadow-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Masthead */}
        <div className="py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/10">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#E5C76B]">
              Educational Research Archive &amp; Idea Note
            </p>
            <h1 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-white mt-1 tracking-tight">
              교육학 연구 아카이브 &amp; 아이디어 노트
            </h1>
          </div>

          <button
            type="button"
            onClick={onToggleAdmin}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all cursor-pointer self-start sm:self-auto ${
              isAdmin
                ? 'bg-[#C59B27] text-[#0F1E36] font-semibold shadow-sm hover:bg-[#D4AF37]'
                : 'bg-white/10 text-[#F4E7BC] hover:bg-white/15 border border-[#C59B27]/50'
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
        <nav className="flex items-center gap-6 -mb-0.5" aria-label="Tabs">
          <button
            type="button"
            onClick={() => onTabChange('archive')}
            className={`inline-flex items-center gap-2 py-3.5 border-b-2 text-sm font-medium transition-colors cursor-pointer ${
              activeTab === 'archive'
                ? 'border-[#E5C76B] text-[#E5C76B]'
                : 'border-transparent text-slate-300 hover:text-white hover:border-white/30'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>연구 아카이브</span>
            <span
              className={`ml-1 px-2 py-0.5 text-xs rounded-full ${
                activeTab === 'archive'
                  ? 'bg-[#C59B27]/25 text-[#F4E7BC]'
                  : 'bg-white/10 text-slate-300'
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
                ? 'border-[#E5C76B] text-[#E5C76B]'
                : 'border-transparent text-slate-300 hover:text-white hover:border-white/30'
            }`}
          >
            <Lightbulb className="w-4 h-4" />
            <span>콘텐츠 아이디어</span>
            <span
              className={`ml-1 px-2 py-0.5 text-xs rounded-full ${
                activeTab === 'ideas'
                  ? 'bg-[#C59B27]/25 text-[#F4E7BC]'
                  : 'bg-white/10 text-slate-300'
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
