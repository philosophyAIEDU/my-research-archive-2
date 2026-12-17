import {
  BookOpen,
  FlaskConical,
  Lightbulb,
  LogIn,
  LogOut,
  MessagesSquare,
  ShieldCheck,
  Users,
} from 'lucide-react';

export default function Header({
  activeTab,
  onTabChange,
  user,
  isAdmin,
  isLabMember,
  authLoading,
  onLogin,
  onLogout,
  onOpenMembers,
  archiveCount,
  projectCount,
  meetingCount,
  ideaCount,
}) {
  const canViewLab = isAdmin || isLabMember;

  return (
    <header className="bg-[#0F1E36] text-white border-b-2 border-[#C59B27] sticky top-0 z-30 shadow-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Masthead */}
        <div className="py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/10">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#E5C76B]">
              Educational Research Archive &amp; Lab Workspace
            </p>
            <h1 className="font-serif-editorial text-2xl sm:text-3xl font-bold text-white mt-1 tracking-tight">
              교육학 연구 아카이브 &amp; 연구실 워크스페이스
            </h1>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap self-start sm:self-auto">
            {isAdmin && (
              <button
                type="button"
                onClick={onOpenMembers}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-white/10 text-[#F4E7BC] hover:bg-white/15 border border-[#C59B27]/50 cursor-pointer"
              >
                <Users className="w-3.5 h-3.5 text-[#E5C76B]" />
                <span>연구원 권한 관리</span>
              </button>
            )}

            {user ? (
              <div className="flex items-center gap-2.5">
                <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs">
                  {canViewLab && (
                    <ShieldCheck className="w-3.5 h-3.5 text-[#E5C76B]" />
                  )}
                  <span className="text-slate-200 max-w-[180px] truncate">
                    {user.email}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onLogout}
                  disabled={authLoading}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all cursor-pointer ${
                    isAdmin
                      ? 'bg-[#C59B27] text-[#0F1E36] font-semibold shadow-sm hover:bg-[#D4AF37]'
                      : 'bg-white/10 text-[#F4E7BC] hover:bg-white/15 border border-[#C59B27]/50'
                  }`}
                >
                  <LogOut className="w-4 h-4" />
                  <span>{isAdmin ? '관리자 로그아웃' : '로그아웃'}</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onLogin}
                disabled={authLoading}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium bg-white/10 text-[#F4E7BC] hover:bg-white/15 border border-[#C59B27]/60 transition-all cursor-pointer disabled:opacity-50"
              >
                <LogIn className="w-4 h-4 text-[#E5C76B]" />
                <span>Google 로그인</span>
              </button>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav
          className="flex items-center gap-4 sm:gap-6 -mb-0.5 overflow-x-auto"
          aria-label="Tabs"
        >
          <button
            type="button"
            onClick={() => onTabChange('archive')}
            className={`inline-flex items-center gap-2 py-3.5 border-b-2 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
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

          {canViewLab && (
            <>
              <button
                type="button"
                onClick={() => onTabChange('projects')}
                className={`inline-flex items-center gap-2 py-3.5 border-b-2 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === 'projects'
                    ? 'border-[#E5C76B] text-[#E5C76B]'
                    : 'border-transparent text-slate-300 hover:text-white hover:border-white/30'
                }`}
              >
                <FlaskConical className="w-4 h-4" />
                <span>연구 현황 · 업무</span>
                <span
                  className={`ml-1 px-2 py-0.5 text-xs rounded-full ${
                    activeTab === 'projects'
                      ? 'bg-[#C59B27]/25 text-[#F4E7BC]'
                      : 'bg-white/10 text-slate-300'
                  }`}
                >
                  {projectCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onTabChange('meetings')}
                className={`inline-flex items-center gap-2 py-3.5 border-b-2 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === 'meetings'
                    ? 'border-[#E5C76B] text-[#E5C76B]'
                    : 'border-transparent text-slate-300 hover:text-white hover:border-white/30'
                }`}
              >
                <MessagesSquare className="w-4 h-4" />
                <span>미팅 · AI 분석</span>
                <span
                  className={`ml-1 px-2 py-0.5 text-xs rounded-full ${
                    activeTab === 'meetings'
                      ? 'bg-[#C59B27]/25 text-[#F4E7BC]'
                      : 'bg-white/10 text-slate-300'
                  }`}
                >
                  {meetingCount}
                </span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => onTabChange('ideas')}
            className={`inline-flex items-center gap-2 py-3.5 border-b-2 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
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
