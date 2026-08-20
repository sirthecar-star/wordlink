import React from 'react';
import { X, Clock, Mic, Flame, BookOpen } from 'lucide-react';

interface RulesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-xl bg-[#050505] border border-white/20 rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col gap-5 max-h-[90vh] overflow-y-auto custom-scrollbar">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex flex-col">
            <span className="text-[10px] tracking-[0.4em] uppercase text-white/50 font-bold">
              GAMEPLAY GUIDE
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-white uppercase tracking-tight">
              RULES & MECHANICS
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-white/50 hover:text-white hover:bg-neutral-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Section 1: 제한시간 */}
        <div className="flex gap-3 bg-[#0a0a0a] p-4 rounded-2xl border border-white/10">
          <div className="p-2.5 rounded-xl bg-neutral-900 text-white shrink-0 h-fit">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-black text-sm text-white uppercase tracking-wider">TURN TIME ATTACK (15초/10초)</h3>
            <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
              자신의 턴이 시작되면 카운트다운이 시작됩니다. <b>초급 모드는 15.0초</b>의 여유로운 시간이 주어지며, <b>중급/고급은 10.0초</b>의 긴박한 타임어택으로 진행됩니다. 빠르게 입력할수록 추가 보너스 점수를 얻습니다!
            </p>
          </div>
        </div>

        {/* Section 2: 텍스트 & 음성 입력 방식 */}
        <div className="flex gap-3 bg-[#0a0a0a] p-4 rounded-2xl border border-white/10">
          <div className="p-2.5 rounded-xl bg-red-950/60 text-red-500 shrink-0 h-fit">
            <Mic className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-black text-sm text-white uppercase tracking-wider">KEYBOARD & VOICE INPUT</h3>
            <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
              원하는 방식으로 단어를 입력하세요. <b>음성 모드</b>를 켜고 마이크 버튼을 누른 후 한국어로 단어를 또박또박 말하면 실시간으로 자동 입력 및 제출됩니다.
            </p>
          </div>
        </div>

        {/* Section 3: 연속 콤보 점수 시스템 */}
        <div className="flex gap-3 bg-[#0a0a0a] p-4 rounded-2xl border border-white/10">
          <div className="p-2.5 rounded-xl bg-neutral-900 text-yellow-400 shrink-0 h-fit">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-black text-sm text-white uppercase tracking-wider">STREAK COMBO MULTIPLIER</h3>
            <ul className="text-xs text-neutral-400 mt-1 space-y-1 font-mono">
              <li>• 기본 점수: 단어 글자 수 × 15점</li>
              <li>• 스피드 점수: 남은 시간(초) × 5점</li>
              <li>• <b className="text-yellow-400">연속 콤보 배수</b>: 1.2x, 1.4x, 2.0x... 점수 대폭 가산!</li>
              <li>• 4글자 이상 긴 단어 보너스 (+50점)</li>
            </ul>
          </div>
        </div>

        {/* Section 4: 국립국어원 두음법칙 공식 지원 */}
        <div className="flex gap-3 bg-[#0a0a0a] p-4 rounded-2xl border border-white/10">
          <div className="p-2.5 rounded-xl bg-neutral-900 text-white shrink-0 h-fit">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-black text-sm text-white uppercase tracking-wider">STANDARD DUEUM LAW</h3>
            <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
              끝 글자가 'ㄹ' 또는 'ㄴ'으로 끝나는 경우, 국립국어원 표준 두음법칙에 따른 대체 글자로 시작할 수 있습니다.
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs font-mono text-white">
              <span className="bg-neutral-900 p-2 rounded-xl border border-white/10 font-bold">력, 련 → 역, 연</span>
              <span className="bg-neutral-900 p-2 rounded-xl border border-white/10 font-bold">류, 림 → 유, 임</span>
              <span className="bg-neutral-900 p-2 rounded-xl border border-white/10 font-bold">라, 로 → 나, 노</span>
              <span className="bg-neutral-900 p-2 rounded-xl border border-white/10 font-bold">녀, 뇨 → 여, 요</span>
            </div>
          </div>
        </div>

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="w-full bg-white hover:bg-neutral-200 text-black font-black py-3.5 rounded-2xl text-xs uppercase tracking-widest transition-all"
        >
          CLOSE GUIDE
        </button>
      </div>
    </div>
  );
};

