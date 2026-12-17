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
import LabProjectsTab from './components/LabProjectsTab';
import MeetingsTab from './components/MeetingsTab';
import IdeasTab from './components/IdeasTab';
import MembersModal from './components/MembersModal';
import { INITIAL_ARCHIVES } from './data/sampleData';
import { ADMIN_EMAIL, auth, db, googleProvider } from './firebase';

export default function App() {
  const [activeTab, setActiveTab] = useState('archive');
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState('');
  const [membersModalOpen, setMembersModalOpen] = useState(false);

  const [archives, setArchives] = useState([]);
  const [archivesLoading, setArchivesLoading] = useState(true);

  const [ideas, setIdeas] = useState([]);
  const [ideasLoading, setIdeasLoading] = useState(true);

  const [projects, setProjects] = useState([]);
  const [projectsLoading, setProjectsLoading] = useState(true);

  const [tasks, setTasks] = useState([]);

  const [meetings, setMeetings] = useState([]);
  const [meetingsLoading, setMeetingsLoading] = useState(true);

  const [members, setMembers] = useState([]);

  const userEmail = (user?.email || '').toLowerCase();
  const isAdmin = Boolean(userEmail && userEmail === ADMIN_EMAIL.toLowerCase());
  const isLabMember = Boolean(
    userEmail && members.some((m) => (m.email || '').toLowerCase() === userEmail)
  );
  const canAccessLab = isAdmin || isLabMember;

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!canAccessLab && (activeTab === 'projects' || activeTab === 'meetings')) {
      setActiveTab('archive');
    }
  }, [canAccessLab, activeTab]);

  useEffect(() => {
    const q = query(collection(db, 'researches'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setArchives(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
        setArchivesLoading(false);
      },
      () => setArchivesLoading(false)
    );
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const q = query(collection(db, 'ideas'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setIdeas(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
        setIdeasLoading(false);
      },
      () => setIdeasLoading(false)
    );
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const q = query(collection(db, 'members'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setMembers(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      () => {}
    );
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!canAccessLab) {
      setProjects([]);
      setTasks([]);
      setMeetings([]);
      setProjectsLoading(false);
      setMeetingsLoading(false);
      return;
    }

    const unsubProjects = onSnapshot(
      query(collection(db, 'projects'), orderBy('createdAt', 'desc')),
      (snapshot) => {
        setProjects(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
        setProjectsLoading(false);
      },
      () => setProjectsLoading(false)
    );

    const unsubTasks = onSnapshot(
      query(collection(db, 'tasks'), orderBy('createdAt', 'desc')),
      (snapshot) => {
        setTasks(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      () => {}
    );

    const unsubMeetings = onSnapshot(
      query(collection(db, 'meetings'), orderBy('createdAt', 'desc')),
      (snapshot) => {
        setMeetings(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
        setMeetingsLoading(false);
      },
      () => setMeetingsLoading(false)
    );

    return () => {
      unsubProjects();
      unsubTasks();
      unsubMeetings();
    };
  }, [canAccessLab]);

  const handleLogin = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      setAuthError(
        'Google 로그인 중 문제가 발생했습니다. 팝업 차단을 해제하고 다시 시도해 주세요.'
      );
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
      visibility: item.visibility || 'public',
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
      visibility: updated.visibility || 'public',
    });
  };

  const handleDeleteArchive = async (id) => {
    await deleteDoc(doc(db, 'researches', id));
  };

  const handleSeedSamples = async () => {
    for (const sample of INITIAL_ARCHIVES.slice(0, 3)) {
      await addDoc(collection(db, 'researches'), {
        title: sample.title,
        meta: sample.meta,
        summary: sample.summary,
        tags: sample.tags,
        url: sample.url,
        visibility: 'public',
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

  const handleAddProject = async (item) => {
    await addDoc(collection(db, 'projects'), {
      ...item,
      createdAt: serverTimestamp(),
    });
  };

  const handleUpdateProject = async (updated) => {
    await updateDoc(doc(db, 'projects', updated.id), {
      title: updated.title,
      lead: updated.lead,
      journal: updated.journal,
      stage: updated.stage,
      deadline: updated.deadline,
      notes: updated.notes,
    });
  };

  const handleDeleteProject = async (id) => {
    await deleteDoc(doc(db, 'projects', id));
  };

  const handleAddTask = async (task) => {
    await addDoc(collection(db, 'tasks'), {
      ...task,
      createdAt: serverTimestamp(),
    });
  };

  const handleAddTasksBatch = async (items) => {
    for (const item of items) {
      await addDoc(collection(db, 'tasks'), {
        title: item.title,
        assignee: item.assignee || '미지정',
        projectTitle: item.projectTitle || '공통',
        dueDate: item.dueDate || '',
        done: false,
        createdAt: serverTimestamp(),
      });
    }
  };

  const handleToggleTask = async (task) => {
    await updateDoc(doc(db, 'tasks', task.id), {
      done: !task.done,
    });
  };

  const handleDeleteTask = async (id) => {
    await deleteDoc(doc(db, 'tasks', id));
  };

  const handleAddMeeting = async (meeting) => {
    await addDoc(collection(db, 'meetings'), {
      ...meeting,
      createdAt: serverTimestamp(),
    });
  };

  const handleUpdateMeeting = async (updated) => {
    await updateDoc(doc(db, 'meetings', updated.id), {
      title: updated.title,
      date: updated.date,
      attendees: updated.attendees,
      notes: updated.notes,
    });
  };

  const handleDeleteMeeting = async (id) => {
    await deleteDoc(doc(db, 'meetings', id));
  };

  const handleSeedLabData = async () => {
    await addDoc(collection(db, 'projects'), {
      title: '생성형 AI 기반 예비교사 수업 성찰 역량 분석 연구',
      lead: '김OO 박사과정, 이OO 석사',
      journal: '한국교원교육연구',
      stage: '초고 작성',
      deadline: '2027-01-31',
      notes: '참여자 24명 인터뷰 전사 완료. 질적 코딩 2차 교차 검증 진행 중.',
      createdAt: serverTimestamp(),
    });
    await addDoc(collection(db, 'tasks'), {
      title: '인터뷰 코딩북 2차 교차 검증 및 일치도 산출',
      assignee: '김OO',
      projectTitle: '예비교사 수업 성찰 연구',
      dueDate: '2026-12-26',
      done: false,
      createdAt: serverTimestamp(),
    });
    await addDoc(collection(db, 'meetings'), {
      title: '12월 3주차 정기 랩 미팅 — 질적 코딩 및 투고 일정 점검',
      date: new Date().toISOString().slice(0, 10),
      attendees: '지도교수, 김OO, 이OO',
      notes:
        '예비교사 인터뷰 데이터에서 AI 피드백 수용 태도가 3가지 유형으로 구분됨. 다음 주까지 유형별 대표 인용문을 정리해 초고 3장 결과 부분에 반영하기로 함.',
      createdAt: serverTimestamp(),
    });
  };

  const handleAddMember = async (member) => {
    await addDoc(collection(db, 'members'), {
      email: member.email,
      name: member.name,
      createdAt: serverTimestamp(),
    });
  };

  const handleDeleteMember = async (id) => {
    await deleteDoc(doc(db, 'members', id));
  };

  const visibleArchiveCount = archives.filter(
    (item) => canAccessLab || (item.visibility || 'public') === 'public'
  ).length;

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        user={user}
        isAdmin={isAdmin}
        isLabMember={isLabMember}
        authLoading={authLoading}
        onLogin={handleLogin}
        onLogout={handleLogout}
        onOpenMembers={() => setMembersModalOpen(true)}
        archiveCount={visibleArchiveCount}
        projectCount={projects.length}
        meetingCount={meetings.length}
        ideaCount={ideas.length}
      />

      {isAdmin && (
        <div className="bg-[#FBF6E8] border-b border-[#E5C76B]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-2 text-xs text-[#0F1E36]">
            <span>
              <strong className="text-[#8C6D1F]">최고 관리자 모드</strong> ({user.email}) — 모든 공개·비공개 연구자료, 연구실 현황, 미팅 기록, AI 분석 및 연구원 권한을 관리할 수 있습니다.
            </span>
          </div>
        </div>
      )}

      {!isAdmin && isLabMember && (
        <div className="bg-[#FBF6E8] border-b border-[#E5C76B]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-2 text-xs text-[#0F1E36]">
            <span>
              <strong className="text-[#8C6D1F]">연구실 멤버 모드</strong> ({user.email}) — 비공개 연구자료, 연구 현황·업무, 미팅 기록 및 AI 분석을 이용할 수 있습니다.
            </span>
          </div>
        </div>
      )}

      {user && !canAccessLab && (
        <div className="bg-slate-100 border-b border-slate-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-2 text-xs text-slate-700">
            읽기 전용 방문자 모드입니다 (관리자 및 등록된 연구원 계정만 편집 및 비공개 자료 열람 가능)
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
        {activeTab === 'archive' && (
          <ArchiveTab
            archives={archives}
            loading={archivesLoading}
            isAdmin={canAccessLab}
            canViewPrivate={canAccessLab}
            onAdd={handleAddArchive}
            onUpdate={handleUpdateArchive}
            onDelete={handleDeleteArchive}
            onSeedSamples={handleSeedSamples}
          />
        )}

        {activeTab === 'projects' && canAccessLab && (
          <LabProjectsTab
            projects={projects}
            tasks={tasks}
            loading={projectsLoading}
            canEdit={canAccessLab}
            onAddProject={handleAddProject}
            onUpdateProject={handleUpdateProject}
            onDeleteProject={handleDeleteProject}
            onAddTask={handleAddTask}
            onToggleTask={handleToggleTask}
            onDeleteTask={handleDeleteTask}
            onSeedLabData={handleSeedLabData}
          />
        )}

        {activeTab === 'meetings' && canAccessLab && (
          <MeetingsTab
            meetings={meetings}
            projects={projects}
            tasks={tasks}
            loading={meetingsLoading}
            canEdit={canAccessLab}
            onAddMeeting={handleAddMeeting}
            onUpdateMeeting={handleUpdateMeeting}
            onDeleteMeeting={handleDeleteMeeting}
            onAddTasksBatch={handleAddTasksBatch}
          />
        )}

        {activeTab === 'ideas' && (
          <IdeasTab
            ideas={ideas}
            archives={archives}
            loading={ideasLoading}
            isAdmin={canAccessLab}
            onAdd={handleAddIdea}
            onUpdate={handleUpdateIdea}
            onDelete={handleDeleteIdea}
          />
        )}
      </main>

      <footer className="border-t border-[#C59B27]/40 bg-[#0F1E36] text-slate-300 py-6 mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
          <span className="text-[#E5C76B] font-medium">
            교육학 연구 아카이브 &amp; 연구실 통합 워크스페이스
          </span>
          <span>Powered by Vite + React + Firebase + Gemini 3.5</span>
        </div>
      </footer>

      {isAdmin && (
        <MembersModal
          isOpen={membersModalOpen}
          members={members}
          onAddMember={handleAddMember}
          onDeleteMember={handleDeleteMember}
          onClose={() => setMembersModalOpen(false)}
        />
      )}
    </div>
  );
}
