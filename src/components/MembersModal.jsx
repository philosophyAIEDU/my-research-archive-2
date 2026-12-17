import { useState } from 'react';
import { ShieldCheck, Trash2, UserPlus, X } from 'lucide-react';
import { ADMIN_EMAIL } from '../firebase';

export default function MembersModal({
  isOpen,
  members,
  onAddMember,
  onDeleteMember,
  onClose,
}) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [adding, setAdding] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) return;
    setAdding(true);
    try {
      await onAddMember({
        email: cleanEmail,
        name: name.trim() || cleanEmail.split('@')[0],
      });
      setEmail('');
      setName('');
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1E36]/50 backdrop-blur-[2px] p-4">
      <div className="bg-white border border-[#C59B27]/50 rounded-2xl shadow-xl w-full max-w-lg overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 bg-[#0F1E36] text-white border-b border-[#C59B27]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#E5C76B]" />
            <h3 className="font-serif-editorial text-lg font-bold">
              연구원 접근 권한 관리
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="text-xs text-slate-600 bg-[#FBF6E8] border border-[#E5C76B]/60 rounded-xl p-3.5 leading-relaxed">
            여기에 등록된 구글 이메일로 로그인한 연구원만 <strong>비공개 연구자료, 연구 현황·업무, 미팅 기록</strong>에 접근할 수 있습니다. 일반 방문자는 공개 자료만 열람합니다.
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="연구원 Gmail (예: lab@gmail.com)"
              className="sm:col-span-6 px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#0F1E36]"
            />
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="이름/직책"
              className="sm:col-span-4 px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#0F1E36]"
            />
            <button
              type="submit"
              disabled={adding}
              className="sm:col-span-2 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-[#0F1E36] text-[#F4E7BC] text-xs font-semibold hover:bg-[#192F52] cursor-pointer disabled:opacity-50"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>추가</span>
            </button>
          </form>

          <div className="space-y-2 max-h-60 overflow-y-auto">
            <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#0F1E36]/5 border border-[#0F1E36]/15 text-xs">
              <div>
                <span className="font-bold text-[#0F1E36]">{ADMIN_EMAIL}</span>
                <span className="ml-2 px-2 py-0.5 rounded-full bg-[#C59B27] text-[#0F1E36] font-semibold">
                  최고 관리자
                </span>
              </div>
            </div>

            {members.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">
                아직 추가 등록된 연구원이 없습니다.
              </p>
            ) : (
              members.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#F8F6F0] border border-slate-200 text-xs"
                >
                  <div>
                    <span className="font-semibold text-[#0F1E36]">{m.name}</span>
                    <span className="text-slate-500 ml-2">{m.email}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteMember(m.id)}
                    className="p-1 rounded text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
