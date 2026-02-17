import { ArrowLeft, Share2, AlertTriangle, CheckCircle, Scale, User, RefreshCw } from 'lucide-react';
import { AnalysisResult } from '@/services/advisor-agent';
import { useAdvisors } from '@/hooks/use-advisors';

interface TheAuditProps {
    result: AnalysisResult;
    onReset: () => void;
}

export function TheAudit({ result, onReset }: TheAuditProps) {
    const { advisors } = useAdvisors();

    // Helper to find advisor avatar
    const getAdvisorAvatar = (name: string) => {
        const advisor = advisors.find(a => a.name === name);
        return advisor?.avatar || <User size={16} />;
    };

    return (
        <div className="w-full max-w-7xl mx-auto space-y-8 animate-fade-in pb-20">

            {/* Header / Nav Back */}
            <div className="flex items-center justify-between">
                <button
                    onClick={onReset}
                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-zinc-800/50 hover:bg-zinc-800 text-zinc-400 hover:text-white transition-all hover:scale-105"
                >
                    <ArrowLeft size={16} />
                    <span>New Analysis</span>
                </button>

                <div className="hidden md:flex items-center gap-2 px-4 py-1.5 bg-zinc-900/50 border border-white/5 rounded-full">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span className="text-xs text-zinc-400 uppercase tracking-widest font-medium">
                        Calibration Complete
                    </span>
                </div>

                <div className="flex items-center gap-2">
                    <button className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-full transition-colors">
                        <Share2 size={18} />
                    </button>
                </div>
            </div>

            {/* Topic Header */}
            <div className="text-center py-4">
                <h2 className="text-2xl md:text-3xl font-light text-white tracking-tight leading-snug">
                    "{result.topic}"
                </h2>
            </div>

            {/* Main Grid: Triptych Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Column 1: The Consensus */}
                <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-3 px-2">
                        <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400">
                            <Scale size={20} />
                        </div>
                        <h3 className="font-semibold text-zinc-100 tracking-tight">Board Consensus</h3>
                    </div>

                    <div className="h-full bg-zinc-900/60 backdrop-blur-xl border border-white/5 rounded-3xl p-6 shadow-xl ring-1 ring-white/5 flex flex-col gap-4">
                        <div className="text-lg leading-relaxed text-zinc-200 font-light">
                            {result.consensus}
                        </div>
                        <div className="mt-auto pt-4 border-t border-white/5 flex items-center gap-2 text-xs text-zinc-500 uppercase tracking-wider">
                            <CheckCircle size={14} className="text-emerald-500" />
                            <span>Verified by 2 Advisors</span>
                        </div>
                    </div>
                </div>

                {/* Column 2: The Analysis */}
                <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-3 px-2">
                        <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400">
                            <CheckCircle size={20} />
                        </div>
                        <h3 className="font-semibold text-zinc-100 tracking-tight">Key Perspectives</h3>
                    </div>

                    <div className="flex flex-col gap-4 h-full">
                        {result.analysisPoints.map((point, idx) => (
                            <div key={idx} className="bg-zinc-900/60 backdrop-blur-xl border border-white/5 rounded-3xl p-6 shadow-lg ring-1 ring-white/5 hover:bg-zinc-800/60 transition-colors">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-sm shadow-inner overflow-hidden">
                                            {getAdvisorAvatar(point.advisorName)}
                                        </div>
                                        <div>
                                            <div className="text-sm font-medium text-white">{point.advisorName}</div>
                                            <div className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold">{point.advisorDomain}</div>
                                        </div>
                                    </div>
                                </div>
                                <p className="text-zinc-400 text-sm leading-relaxed">
                                    {point.point}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Column 3: The Devil's Advocate */}
                <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-3 px-2">
                        <div className="p-2 bg-red-500/10 rounded-lg text-red-400">
                            <AlertTriangle size={20} />
                        </div>
                        <h3 className="font-semibold text-zinc-100 tracking-tight">The Other Side</h3>
                    </div>

                    <div className="h-full bg-gradient-to-b from-red-950/20 to-zinc-900/60 backdrop-blur-xl border border-red-500/10 rounded-3xl p-6 shadow-xl ring-1 ring-red-500/10">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-8 h-8 rounded-full bg-red-900/30 text-red-200 flex items-center justify-center text-sm shadow-inner border border-red-500/20">
                                {getAdvisorAvatar(result.devilsAdvocate.name)}
                            </div>
                            <div>
                                <div className="text-sm font-medium text-red-200">{result.devilsAdvocate.name}</div>
                                <div className="text-[10px] uppercase tracking-wider text-red-400/70 font-bold">Devil's Advocate</div>
                            </div>
                        </div>

                        <div className="relative">
                            <span className="absolute -top-2 -left-2 text-4xl text-red-500/20 font-serif">"</span>
                            <p className="text-zinc-300 italic leading-relaxed pl-4 border-l-2 border-red-500/20 py-1">
                                {result.devilsAdvocate.argument}
                            </p>
                            <span className="absolute -bottom-4 right-0 text-4xl text-red-500/20 font-serif">"</span>
                        </div>

                        <div className="mt-8 pt-4 border-t border-red-500/10">
                            <p className="text-xs text-zinc-500">
                                <strong className="text-red-400">Why this matters:</strong> Breaking the echo chamber requires considering the strongest possible counter-evidence.
                            </p>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
