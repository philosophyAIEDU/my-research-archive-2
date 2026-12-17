import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  ClipboardList,
  Database,
  FlaskConical,
  Pencil,
  Plus,
  Trash2,
  User,
  X,
} from 'lucide-react';

const STAGES = ['기획 중', '자료 수집', '초고 작성', '투고/심사 중', '게재 확정'];

const STAGE_STYLE = {
  '기획 중': 'bg-slate-100 text-slate-700 border-slate-200',
  '자료 수집': 'bg-sky-50 text-sky-800 border-sky-200',
  '초고 작성': 'bg-[#FBF6E8] text-[#8C6D1F] border-[#E5C76B]/70',
  '투고/심사 중': 'bg-indigo-50 text-indigo-800 border-indigo-200',
  '게재 확정': 'bg-emerald-50 text-emerald-800 border-emerald-200',
};

export default function LabProjectsTab({
  projects,
  tasks,
  loading,
  canEdit,
  onAddProject,
  onUpdateProject,
  onDeleteProject,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onSeedLabData,
}) {
  const [stageFilter, setStageFilter] = useState('전체');
  const [assigneeFilter, setAssigneeFilter] = useState('전체');
  const [seeding, setSeeding] = useState(false);

  const [projectFormOpen, setProjectFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [projectDraft, setProjectDraft] = useState({
    title: '',
    lead: '',
    journal: '',
    stage: '기획 중',
    deadline: '',
    notes: '',
  });

  const [taskDraft, setTaskDraft] = useState({
    title: '',
    assignee: '',
    projectTitle: '',
    dueDate: '',
  });

  const filteredProjects = useMemo(() => {
    if (stageFilter === '전체') return projects;
    return projects.filter((p) => p.stage === stageFilter);
  }, [projects, stageFilter]);

  const assignees = useMemo(() => {
    const set = new Set();
    tasks.forEach((t) => {
      if (t.assignee) set.add(t.assignee);
    });
    return ['전체', ...Array.from(set)];
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    if (assigneeFilter === '전체') return tasks;
    return tasks.filter((t) => t.assignee === assigneeFilter);
  }, [tasks, assigneeFilter]);

  const openCreateProject = () => {
    setEditingProject(null);
    setProjectDraft({
      title: '',
      lead: '',
      journal: '',
      stage: '기획 중',
      deadline: '',
      notes: '',
    });
    setProjectFormOpen(true);
  };

  const openEditProject = (project) => {
    setEditingProject(project);
    setProjectDraft({
      title: project.title || '',
      lead: project.lead || '',
      journal: project.journal || '',
      stage: project.stage || '기획 중',
      deadline: project.deadline || '',
      notes: project.notes || '',
    });
    setProjectFormOpen(true);
  };

  const handleSaveProject = async (e) => {
    e.preventDefault();
    if (!projectDraft.title.trim()) return;

    if (editingProject) {
      await onUpdateProject({
        ...editingProject,
        ...projectDraft,
        title: projectDraft.title.trim(),
      });
    } else {
      await onAddProject({
        ...projectDraft,
        title: projectDraft.title.trim(),
      });
    }
    setProjectFormOpen(false);
    setEditingProject(null);
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!taskDraft.title.trim()) return;
    await onAddTask({
      title: taskDraft.title.trim(),
      assignee: taskDraft.assignee.trim() || '미지정',
      projectTitle: taskDraft.projectTitle.trim() || '공통',
      dueDate: taskDraft.dueDate || '',
      done: false,
    });
    setTaskDraft({ title: '', assignee: '', projectTitle: '', dueDate: '' });
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await onSeedLabData();
    } finally {
      setSeeding(false);
    }
  };

  return (
    <section className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="font-serif-editorial text-xl font-bold text-[#0F1E36] flex items-center gap-2.5">
            <span className="inline-block w-1.5 h-6 rounded-full bg-[#C59B27]" />
            연구 주제 · 논문 현황 &amp; 연구원 업무
          </h2>
          <p className="text-sm text-slate-600 mt-1 pl-4">
            연구실의 진행 중인 논문 단계와 연구원별 후속 업무를 한눈에 추적합니다.
          </p>
        </div>

        {canEdit && (
          <div className="flex items-center gap-2 flex-wrap">
            {projects.length === 0 && tasks.length === 0 && (
              <button
                type="button"
                onClick={handleSeed}
                disabled={seeding}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FBF6E8] text-[#8C6D1F] border border-[#C59B27] text-sm font-semibold hover:bg-[#F5E9C9] cursor-pointer disabled:opacity-50"
              >
                <Database className="w-4 h-4" />
                <span>{seeding ? '채우는 중...' : '샘플 연구실 데이터 채우기'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={openCreateProject}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F1E36] text-[#F4E7BC] border border-[#C59B27] text-sm font-semibold hover:bg-[#192F52] shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#E5C76B]" />
              <span>새 연구 과제 등록</span>
            </button>
          </div>
        )}
      </div>

      {/* Stage Filter */}
      <div className="flex items-center gap-2 flex-wrap">
        {['전체', ...STAGES].map((stage) => (
          <button
            key={stage}
            type="button"
            onClick={() => setStageFilter(stage)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              stageFilter === stage
                ? 'bg-[#0F1E36] text-[#F4E7BC] border border-[#C59B27]'
                : 'bg-white text-slate-600 border border-slate-200 hover:border-[#C59B27]/60'
            }`}
          >
            {stage}
          </button>
        ))}
      </div>

      {/* Project Form Modal/Card */}
      {canEdit && projectFormOpen && (
        <form
          onSubmit={handleSaveProject}
          className="bg-white border-2 border-[#C59B27] rounded-2xl p-6 space-y-4 shadow-md"
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="font-serif-editorial text-lg font-bold text-[#0F1E36]">
              {editingProject ? '연구 과제 수정' : '새 연구 과제 등록'}
            </h3>
            <button
              type="button"
              onClick={() => setProjectFormOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#0F1E36] mb-1">
                연구 주제 / 논문 제목 *
              </label>
              <input
                type="text"
                required
                value={projectDraft.title}
                onChange={(e) =>
                  setProjectDraft({ ...projectDraft, title: e.target.value })
                }
                placeholder="예: 대학생의 AI 리터러시와 비판적 사고력 상관관계 연구"
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#0F1E36]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F1E36] mb-1">
                담당 연구원
              </label>
              <input
                type="text"
                value={projectDraft.lead}
                onChange={(e) =>
                  setProjectDraft({ ...projectDraft, lead: e.target.value })
                }
                placeholder="예: 김OO 박사과정, 이OO 석사"
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#0F1E36]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F1E36] mb-1">
                목표 학술지 / 학회
              </label>
              <input
                type="text"
                value={projectDraft.journal}
                onChange={(e) =>
                  setProjectDraft({ ...projectDraft, journal: e.target.value })
                }
                placeholder="예: 한국교육학연구 (KCI)"
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#0F1E36]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F1E36] mb-1">
                진행 단계
              </label>
              <select
                value={projectDraft.stage}
                onChange={(e) =>
                  setProjectDraft({ ...projectDraft, stage: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:border-[#0F1E36]"
              >
                {STAGES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F1E36] mb-1">
                목표 마감일
              </label>
              <input
                type="date"
                value={projectDraft.deadline}
                onChange={(e) =>
                  setProjectDraft({ ...projectDraft, deadline: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#0F1E36]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#0F1E36] mb-1">
                진행 메모 / 현재 이슈
              </label>
              <textarea
                rows={3}
                value={projectDraft.notes}
                onChange={(e) =>
                  setProjectDraft({ ...projectDraft, notes: e.target.value })
                }
                placeholder="IRB 승인 현황, 설문 회수율, 심사위원 코멘트 등"
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#0F1E36]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setProjectFormOpen(false)}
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

      {/* Projects Grid */}
      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
          연구 과제 현황을 불러오는 중입니다...
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="bg-white border border-dashed border-[#C59B27]/50 rounded-2xl p-10 text-center text-sm text-slate-500">
          등록된 연구 과제가 없습니다.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredProjects.map((project) => (
            <article
              key={project.id}
              className="bg-white border border-slate-200 border-t-2 border-t-[#C59B27] rounded-2xl p-6 space-y-3 shadow-2xs"
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-md border ${
                    STAGE_STYLE[project.stage] || STAGE_STYLE['기획 중']
                  }`}
                >
                  {project.stage}
                </span>

                {canEdit && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditProject(project)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-[#0F1E36] hover:bg-slate-100 cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteProject(project.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <h3 className="font-serif-editorial text-lg font-bold text-[#0F1E36] leading-snug flex items-start gap-2">
                <FlaskConical className="w-4 h-4 text-[#C59B27] shrink-0 mt-1" />
                <span>{project.title}</span>
              </h3>

              {project.notes && (
                <p className="text-sm text-slate-600 leading-relaxed">
                  {project.notes}
                </p>
              )}

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                <span>
                  <strong className="text-[#0F1E36]">담당:</strong>{' '}
                  {project.lead || '미지정'}
                </span>
                <span>
                  <strong className="text-[#0F1E36]">목표:</strong>{' '}
                  {project.journal || '미정'}
                </span>
                {project.deadline && (
                  <span>
                    <strong className="text-[#0F1E36]">마감:</strong>{' '}
                    {project.deadline}
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Tasks Section */}
      <div className="bg-white border border-slate-200 border-t-2 border-t-[#0F1E36] rounded-2xl p-6 sm:p-8 space-y-5 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-[#C59B27]" />
            <h3 className="font-serif-editorial text-lg font-bold text-[#0F1E36]">
              연구원별 후속 업무 (Action Items)
            </h3>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {assignees.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => setAssigneeFilter(name)}
                className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium cursor-pointer ${
                  assigneeFilter === name
                    ? 'bg-[#0F1E36] text-[#F4E7BC]'
                    : 'bg-[#F8F6F0] text-slate-600 hover:bg-slate-200'
                }`}
              >
                <User className="w-3 h-3" />
                <span>{name}</span>
              </button>
            ))}
          </div>
        </div>

        {canEdit && (
          <form
            onSubmit={handleCreateTask}
            className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 bg-[#F8F6F0] p-3.5 rounded-xl border border-slate-200"
          >
            <input
              type="text"
              required
              value={taskDraft.title}
              onChange={(e) => setTaskDraft({ ...taskDraft, title: e.target.value })}
              placeholder="새 업무 내용 입력 (예: 선행연구 10편 코딩 정리)"
              className="sm:col-span-5 px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:border-[#0F1E36]"
            />
            <input
              type="text"
              value={taskDraft.assignee}
              onChange={(e) =>
                setTaskDraft({ ...taskDraft, assignee: e.target.value })
              }
              placeholder="담당 연구원"
              className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:border-[#0F1E36]"
            />
            <input
              type="text"
              value={taskDraft.projectTitle}
              onChange={(e) =>
                setTaskDraft({ ...taskDraft, projectTitle: e.target.value })
              }
              placeholder="연결 연구 주제"
              className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:border-[#0F1E36]"
            />
            <input
              type="date"
              value={taskDraft.dueDate}
              onChange={(e) =>
                setTaskDraft({ ...taskDraft, dueDate: e.target.value })
              }
              className="sm:col-span-2 px-2.5 py-2 rounded-lg border border-slate-300 text-xs bg-white focus:outline-none focus:border-[#0F1E36]"
            />
            <button
              type="submit"
              className="sm:col-span-1 inline-flex items-center justify-center px-3 py-2 rounded-lg bg-[#0F1E36] text-[#F4E7BC] text-sm font-semibold hover:bg-[#192F52] cursor-pointer"
            >
              추가
            </button>
          </form>
        )}

        {filteredTasks.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-6">
            등록된 업무가 없습니다.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {filteredTasks.map((task) => (
              <li
                key={task.id}
                className="py-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <button
                    type="button"
                    disabled={!canEdit}
                    onClick={() => onToggleTask(task)}
                    className={`mt-0.5 shrink-0 ${
                      canEdit ? 'cursor-pointer' : 'cursor-default'
                    }`}
                  >
                    {task.done ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-300 hover:text-[#C59B27]" />
                    )}
                  </button>
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-medium ${
                        task.done
                          ? 'line-through text-slate-400'
                          : 'text-[#0F1E36]'
                      }`}
                    >
                      {task.title}
                    </p>
                    <div className="flex items-center gap-2 flex-wrap text-xs text-slate-500 mt-0.5">
                      <span className="font-semibold text-[#8C6D1F]">
                        {task.assignee || '미지정'}
                      </span>
                      {task.projectTitle && <span>· {task.projectTitle}</span>}
                      {task.dueDate && <span>· 기한 {task.dueDate}</span>}
                    </div>
                  </div>
                </div>

                {canEdit && (
                  <button
                    type="button"
                    onClick={() => onDeleteTask(task.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
