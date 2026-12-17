import { useEffect, useState } from 'react';
import { ExternalLink, KeyRound, Trash2, X } from 'lucide-react';

export default function GeminiApiKeyModal({
  isOpen,
  hasKey,
  savedKey,
  onSave,
  onRemove,
  onClose,
}) {
  const [inputKey, setInputKey] = useState('');

  useEffect(() => {
    if (isOpen) {
      setInputKey(savedKey || '');
    }
  }, [isOpen, savedKey]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputKey.trim()) return;
    onSave(inputKey.trim());
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1E36]/50 backdrop-blur-[2px] p-4">
      <div className="bg-white border border-[#C59B27]/50 rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 bg-[#0F1E36] text-white border-b border-[#C59B27]">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#E5C76B]" />
            <h3 className="font-serif-editorial text-lg font-bold">
              Gemini API 키 설정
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

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="flex items-center justify-between text-xs bg-[#F8F6F0] px-3.5 py-2.5 rounded-xl border border-slate-200">
            <span className="font-medium text-slate-600">현재 연결 상태</span>
            <span
              className={`font-semibold ${
                hasKey ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              {hasKey ? '✅ API 키 연결됨' : '⚠️ API 키 미등록'}
            </span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F1E36] mb-1.5">
              Gemini API 키 (브라우저에만 안전하게 저장됩니다)
            </label>
            <input
              type="password"
              value={inputKey}
              onChange={(e) => setInputKey(e.target.value)}
              placeholder="AIza..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#C59B27]/30 focus:border-[#0F1E36]"
            />
          </div>

          <div className="text-xs text-slate-600 bg-[#FBF6E8] border border-[#E5C76B]/60 rounded-xl p-3.5 space-y-1.5 leading-relaxed">
            <p className="font-semibold text-[#8C6D1F]">
              무료 API 키 발급 방법:
            </p>
            <p>
              1. Google AI Studio에 접속해 구글 계정으로 로그인합니다.
              <br />
              2. <strong>Create API key</strong>를 눌러 키(`AIza...`)를 복사해 위 칸에 붙여넣으세요.
            </p>
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#0F1E36] hover:underline pt-1"
            >
              <span>Google AI Studio 열기</span>
              <ExternalLink className="w-3 h-3 text-[#C59B27]" />
            </a>
          </div>

          <div className="pt-2 flex items-center justify-between gap-2">
            {hasKey ? (
              <button
                type="button"
                onClick={() => {
                  onRemove();
                  setInputKey('');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>키 삭제</span>
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                닫기
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#0F1E36] text-[#F4E7BC] border border-[#C59B27] hover:bg-[#192F52] cursor-pointer"
              >
                저장
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
