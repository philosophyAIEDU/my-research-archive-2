import { useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import Header from './components/Header';
import ArchiveTab from './components/ArchiveTab';
import IdeasTab from './components/IdeasTab';
import { INITIAL_ARCHIVES } from './data/sampleData';
import { ADMIN_EMAIL, auth, db, googleProvider } from './firebase';

export default function App() {
  const [activeTab, setActiveTab] = useState('archive');
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  const [archives, setArchives] = useState([]);
  const [archivesLoading, setArchivesLoading] = useState(true);

  const [ideas, setIdeas] = useState([]);
  const [ideasLoading, setIdeasLoading] = useState(true);

  const isAdmin = Boolean(user?.email && user.email === ADMIN_EMAIL);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const q = query(collection(db, 'researches'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));
        setArchives(items);
        setArchivesLoading(false);
      },
      (err) => {
        console.error('Firestore researches error:', err);
        setArchivesLoading(false);
      }
    );
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const q = query(collection(db, 'ideas'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));
        setIdeas(items);
        setIdeasLoading(false);
      },
      (err) => {
        console.error('Firestore ideas error:', err);
        setIdeasLoading(false);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error('Login error:', err);
      setAuthError('Google 로그인 중 문제가 발생했습니다. 팝업 차단을 해제하고 다시 시도해 주세요.');
    }
  };

  const handleLogout = async () => {
    setAuthError('');
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const handleAddArchive = async (item) => {
    await addDoc(collection(db, 'researches'), {
      title: item.title,
      meta: item.meta,
      summary: item.summary,
      tags: item.tags,
      url: item.url,
      createdAt: serverTimestamp(),
    });
  };

  const handleUpdateArchive = async (updated) => {
    await updateDoc(doc(db, 'researches', updated.id), {
      title: updated.title,
      meta: updated.meta,
      summary: updated.summary,
      tags: updated.tags,
      url: updated.url,
    });
  };

  const handleDeleteArchive = async (id) => {
    await deleteDoc(doc(db, 'researches', id));
  };

  const handleSeedSamples = async () => {
    const samples = INITIAL_ARCHIVES.slice(0, 3);
    for (const sample of samples) {
      await addDoc(collection(db, 'researches'), {
        title: sample.title,
        meta: sample.meta,
        summary: sample.summary,
        tags: sample.tags,
        url: sample.url,
        createdAt: serverTimestamp(),
      });
    }
  };

  const handleAddIdea = async (item) => {
    const ref = await addDoc(collection(db, 'ideas'), {
      title: item.title,
      category: item.category,
      status: item.status,
      content: item.content,
      updatedAt: item.updatedAt,
      createdAt: serverTimestamp(),
    });
    return ref.id;
  };

  const handleUpdateIdea = async (updated) => {
    await updateDoc(doc(db, 'ideas', updated.id), {
      title: updated.title,
      category: updated.category,
      status: updated.status,
      content: updated.content,
      updatedAt: updated.updatedAt,
    });
  };

  const handleDeleteIdea = async (id) => {
    await deleteDoc(doc(db, 'ideas', id));
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        user={user}
        isAdmin={isAdmin}
        authLoading={authLoading}
        onLogin={handleLogin}
        onLogout={handleLogout}
        archiveCount={archives.length}
        ideaCount={ideas.length}
      />

      {isAdmin && (
        <div className="bg-[#FBF6E8] border-b border-[#E5C76B]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-2 text-xs text-[#0F1E36]">
            <span>
              <strong className="text-[#8C6D1F]">관리자 모드</strong>로 로그인되었습니다 ({user.email}). 작성·수정·삭제한 내용은 Firestore 데이터베이스에 실시간으로 저장됩니다.
            </span>
          </div>
        </div>
      )}

      {user && !isAdmin && (
        <div className="bg-slate-100 border-b border-slate-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-2 text-xs text-slate-700">
            읽기 전용 방문자 모드입니다 (관리자 계정만 편집 가능)
          </div>
        </div>
      )}

      {authError && (
        <div className="bg-red-50 border-b border-red-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-2 text-xs text-red-700">
            {authError}
          </div>
        </div>
      )}

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {activeTab === 'archive' ? (
          <ArchiveTab
            archives={archives}
            loading={archivesLoading}
            isAdmin={isAdmin}
            onAdd={handleAddArchive}
            onUpdate={handleUpdateArchive}
            onDelete={handleDeleteArchive}
            onSeedSamples={handleSeedSamples}
          />
        ) : (
          <IdeasTab
            ideas={ideas}
            archives={archives}
            loading={ideasLoading}
            isAdmin={isAdmin}
            onAdd={handleAddIdea}
            onUpdate={handleUpdateIdea}
            onDelete={handleDeleteIdea}
          />
        )}
      </main>

      <footer className="border-t border-[#C59B27]/40 bg-[#0F1E36] text-slate-300 py-6 mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
          <span className="text-[#E5C76B] font-medium">
            교육학 연구 아카이브 &amp; 아이디어 노트 · Firebase Edition
          </span>
          <span>Powered by Vite + React + Firebase</span>
        </div>
      </footer>
    </div>
  );
}
