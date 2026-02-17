import { useState } from 'react';
import { Users, LayoutGrid, Search } from 'lucide-react';
import { useAdvisors } from '@/hooks/use-advisors';
import { AnimatePresence, motion } from 'framer-motion';
import { TheBoardroom } from './TheBoardroom';
import { TheFilter } from './TheFilter';
import { TheAudit } from './TheAudit';
import { AnalysisResult } from '@/services/advisor-agent';

type View = 'filter' | 'boardroom' | 'audit';

export function NorthStarLayout() {
    const { advisors } = useAdvisors();
    const [view, setView] = useState<View>('filter');
    const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);

    const handleAnalysisComplete = (result: AnalysisResult) => {
        setAnalysisResult(result);
        setView('audit');
    };

    const handleReset = () => {
        setAnalysisResult(null);
        setView('filter');
    };

    return (
        <div className="min-h-screen bg-background text-foreground bg-[url('/noise.png')] flex">
            {/* Sidebar */}
            <aside className="fixed left-0 top-0 bottom-0 w-64 border-r border-white/5 bg-zinc-900/50 backdrop-blur-xl p-6 flex flex-col z-40 hidden md:flex">
                <div className="flex items-center gap-3 mb-10 cursor-pointer" onClick={handleReset}>
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-zinc-100 to-zinc-400 flex items-center justify-center text-black font-bold text-lg shadow-[0_0_15px_rgba(255,255,255,0.3)]">
                        N
                    </div>
                    <span className="font-medium tracking-tight text-lg">North Star</span>
                </div>

                {/* Your Board Section */}
                <div className="mb-8 animate-fade-in">
                    <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-widest mb-4">Your Board</h3>
                    <div className="space-y-3">
                        {advisors.map(advisor => (
                            <div key={advisor.id} className="flex items-center gap-3 text-zinc-400 hover:text-white transition-colors cursor-default group">
                                <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-sm border border-white/5 group-hover:border-white/20 transition-all">
                                    {advisor.avatar || advisor.name[0]}
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-sm font-medium">{advisor.name}</span>
                                    <span className="text-[10px] uppercase text-zinc-600">{advisor.domain}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Social Sync Section */}
                <div className="mb-auto animate-fade-in" style={{ animationDelay: '0.1s' }}>
                    <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                        Social Sync <span className="bg-zinc-800 text-[10px] px-1.5 py-0.5 rounded text-zinc-400">Beta</span>
                    </h3>
                    <div className="space-y-2">
                        {/* X / Twitter */}
                        <div className="group relative flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors cursor-not-allowed opacity-60 hover:opacity-100">
                            <div className="w-8 h-8 rounded-lg bg-black flex items-center justify-center border border-white/10">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" className="text-white"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
                            </div>
                            <span className="text-sm text-zinc-400 group-hover:text-white">X (Twitter)</span>
                            <div className="absolute left-full ml-2 px-2 py-1 bg-black border border-white/10 rounded text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none">
                                Coming Soon
                            </div>
                        </div>

                        {/* LinkedIn */}
                        <div className="group relative flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors cursor-not-allowed opacity-60 hover:opacity-100">
                            <div className="w-8 h-8 rounded-lg bg-[#0077b5] flex items-center justify-center border border-white/10">
                                <span className="font-bold text-white text-sm">in</span>
                            </div>
                            <span className="text-sm text-zinc-400 group-hover:text-white">LinkedIn</span>
                            <div className="absolute left-full ml-2 px-2 py-1 bg-black border border-white/10 rounded text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none">
                                Coming Soon
                            </div>
                        </div>

                        {/* Instagram */}
                        <div className="group relative flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors cursor-not-allowed opacity-60 hover:opacity-100">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-500 flex items-center justify-center border border-white/10">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white"><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg>
                            </div>
                            <span className="text-sm text-zinc-400 group-hover:text-white">Instagram</span>
                            <div className="absolute left-full ml-2 px-2 py-1 bg-black border border-white/10 rounded text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none">
                                Coming Soon
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-8 pt-6 border-t border-white/5">
                    <p className="text-[10px] text-zinc-600 uppercase tracking-widest text-center">
                        Project North Star v1.0
                    </p>
                </div>
            </aside>

            {/* Mobile Nav Top (visible only on small screens) */}
            <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4 flex md:hidden justify-between items-center backdrop-blur-sm border-b border-white/5 bg-background/80">
                <div className="flex items-center gap-2 cursor-pointer" onClick={handleReset}>
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-zinc-100 to-zinc-400 flex items-center justify-center text-black font-bold text-lg shadow-[0_0_15px_rgba(255,255,255,0.3)]">
                        N
                    </div>
                    <span className="font-medium tracking-tight text-lg">North Star</span>
                </div>
                {/* Mobile menu button would go here */}
            </nav>


            {/* Main Content Area */}
            <main className="flex-1 md:ml-64 pt-24 px-4 md:px-12 max-w-7xl mx-auto min-h-screen flex flex-col relative z-0">

                {/* View Toggles (Floating) */}
                <div className="absolute top-6 right-6 md:right-12 z-50 flex bg-zinc-900/50 backdrop-blur-md rounded-full p-1 border border-white/10">
                    <button
                        onClick={() => setView('filter')}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${view === 'filter' || view === 'audit' ? 'bg-zinc-800 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'
                            }`}
                    >
                        <div className="flex items-center gap-2">
                            <Search size={14} />
                            Filter
                        </div>
                    </button>
                    <button
                        onClick={() => setView('boardroom')}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${view === 'boardroom' ? 'bg-zinc-800 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'
                            }`}
                    >
                        <div className="flex items-center gap-2">
                            <Users size={14} />
                            Boardroom
                        </div>
                    </button>
                </div>

                <AnimatePresence mode="wait">
                    {view === 'filter' && (
                        <motion.div
                            key="filter"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.3 }}
                            className="w-full flex-1 flex flex-col justify-center"
                        >
                            <TheFilter onAnalyzeComplete={handleAnalysisComplete} />
                        </motion.div>
                    )}

                    {view === 'boardroom' && (
                        <motion.div
                            key="boardroom"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.3 }}
                            className="w-full"
                        >
                            <TheBoardroom />
                        </motion.div>
                    )}

                    {view === 'audit' && analysisResult && (
                        <motion.div
                            key="audit"
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.98 }}
                            transition={{ duration: 0.4, ease: "easeOut" }}
                            className="w-full"
                        >
                            <TheAudit result={analysisResult} onReset={handleReset} />
                        </motion.div>
                    )}
                </AnimatePresence>
            </main>
        </div>
    );
}
