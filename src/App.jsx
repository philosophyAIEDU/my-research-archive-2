import { useEffect, useState } from 'react';
import Header from './components/Header';
import ArchiveTab from './components/ArchiveTab';
import IdeasTab from './components/IdeasTab';
import { INITIAL_ARCHIVES, INITIAL_IDEAS } from './data/sampleData';

const ARCHIVE_STORAGE_KEY = 'edu_research_archives_v1';
const IDEA_STORAGE_KEY = 'edu_research_ideas_v1';

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState('archive');
  const [isAdmin, setIsAdmin] = useState(false);

  const [archives, setArchives] = useState(() =>
    loadFromStorage(ARCHIVE_STORAGE_KEY, INITIAL_ARCHIVES)
  );
  const [ideas, setIdeas] = useState(() =>
    loadFromStorage(IDEA_STORAGE_KEY, INITIAL_IDEAS)
  );

  useEffect(() => {
    try {
      localStorage.setItem(ARCHIVE_STORAGE_KEY, JSON.stringify(archives));
    } catch {
      // Ignore storage quota errors
    }
  }, [archives]);

  useEffect(() => {
    try {
      localStorage.setItem(IDEA_STORAGE_KEY, JSON.stringify(ideas));
    } catch {
      // Ignore storage quota errors
    }
  }, [ideas]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        isAdmin={isAdmin}
        onToggleAdmin={() => setIsAdmin((prev) => !prev)}
        archiveCount={archives.length}
        ideaCount={ideas.length}
      />

      {isAdmin && (
        <div className="bg-[#FBF6E8] border-b border-[#E5C76B]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-2 text-xs text-[#0F1E36] flex items-center justify-between">
            <span>
              <strong className="text-[#8C6D1F]">데모 관리자 모드</strong>가 활성화되었습니다. 추가·수정한 내용은 현재 브라우저(localStorage)에 저장됩니다.
            </span>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {activeTab === 'archive' ? (
          <ArchiveTab
            archives={archives}
            isAdmin={isAdmin}
            onAdd={(item) => setArchives((prev) => [item, ...prev])}
            onUpdate={(updated) =>
              setArchives((prev) =>
                prev.map((item) => (item.id === updated.id ? updated : item))
              )
            }
            onDelete={(id) =>
              setArchives((prev) => prev.filter((item) => item.id !== id))
            }
          />
        ) : (
          <IdeasTab
            ideas={ideas}
            isAdmin={isAdmin}
            onAdd={(item) => setIdeas((prev) => [item, ...prev])}
            onUpdate={(updated) =>
              setIdeas((prev) =>
                prev.map((item) => (item.id === updated.id ? updated : item))
              )
            }
            onDelete={(id) =>
              setIdeas((prev) => prev.filter((item) => item.id !== id))
            }
          />
        )}
      </main>

      <footer className="border-t border-[#C59B27]/40 bg-[#0F1E36] text-slate-300 py-6 mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
          <span className="text-[#E5C76B] font-medium">
            교육학 연구 아카이브 &amp; 아이디어 노트 · Navy &amp; Gold Edition
          </span>
          <span>Powered by Vite + React + Tailwind CSS</span>
        </div>
      </footer>
    </div>
  );
}
