import { Sparkles } from 'lucide-react';

export default function Logo({ compact = false }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div className="relative h-9 w-9 rounded-xl bg-gradient-to-br from-violet-500 via-purple-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-900/50 ring-1 ring-white/20">
        <Sparkles className="h-5 w-5 text-white" />
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="text-base font-bold tracking-tight text-white">
            PitchCraft <span className="text-violet-400">AI</span>
          </span>
          <span className="text-[10px] text-slate-400 tracking-wide mt-0.5">
            IDEA → PLAN → DECK
          </span>
        </div>
      )}
    </div>
  );
}
