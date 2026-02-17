import { useState, useEffect } from 'react';
import { ArrowRight, Globe, Link as LinkIcon, Sparkles, Shield, Scale, Eye } from 'lucide-react';
import { useAdvisors } from '@/hooks/use-advisors';
import { AdvisorAgent, AnalysisResult } from '@/services/advisor-agent';

interface TheFilterProps {
    onAnalyzeComplete: (result: AnalysisResult) => void;
}

export function TheFilter({ onAnalyzeComplete }: TheFilterProps) {
    const { advisors } = useAdvisors();
    const [input, setInput] = useState('');
    const [sources, setSources] = useState<string[]>([]);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [loadingText, setLoadingText] = useState('Scanning for Bias...');

    // Loading text cycle
    useEffect(() => {
        if (!isAnalyzing) return;
        const texts = ['Scanning for Bias...', 'Gathering the Board...', 'Consulting Board...', 'Synthesizing Truth...', 'Detecting Blindspots...'];
        let i = 0;
        const interval = setInterval(() => {
            i = (i + 1) % texts.length;
            setLoadingText(texts[i]);
        }, 800);
        return () => clearInterval(interval);
    }, [isAnalyzing]);

    const handleAnalyze = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();

        const finalSources = input.trim() ? [...sources, input.trim()] : sources;
        if (finalSources.length === 0) return;

        setIsAnalyzing(true);
        try {
            const contentToAnalyze = finalSources.join('\n\n---\n\n'); // Separate sources with clear delimiter
            const result = await AdvisorAgent.analyze(contentToAnalyze, advisors);
            onAnalyzeComplete(result);
        } catch (error) {
            console.error(error);
        } finally {
            setIsAnalyzing(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[80vh] text-center space-y-12 animate-fade-in max-w-5xl mx-auto">

            {/* Hero Section */}
            {!isAnalyzing && (
                <div className="space-y-6 max-w-3xl animate-slide-up">
                    <h1 className="text-5xl md:text-7xl font-semibold tracking-tighter bg-gradient-to-b from-white to-white/50 bg-clip-text text-transparent">
                        Stop Consuming.<br />Start Calibrating.
                    </h1>
                    <p className="text-xl text-zinc-400 font-light max-w-2xl mx-auto leading-relaxed">
                        The AI-powered "Cognitive Firewall" that filters your media through a personal Board of Advisors.
                        Establish a <strong className="text-zinc-200 font-medium">Baseline of Truth</strong> before you read, watch, or scroll.
                    </p>
                </div>
            )}

            {/* Input Section - Command Bar */}
            <div className={`w-full max-w-2xl relative transition-all duration-700 ${isAnalyzing ? 'scale-110' : ''}`}>
                <form onSubmit={(e) => {
                    e.preventDefault();
                    if (!input.trim() && sources.length > 0) {
                        handleAnalyze();
                        return;
                    }
                    if (input.trim()) {
                        setSources([...sources, input.trim()]);
                        setInput('');
                    }
                }} className="relative group z-20">
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/20 via-purple-500/20 to-emerald-500/20 rounded-2xl blur-2xl opacity-30 group-hover:opacity-50 group-focus-within:opacity-60 transition-opacity duration-500"></div>

                    <div className="relative bg-zinc-900/90 backdrop-blur-2xl border border-white/10 rounded-2xl p-2 flex items-center shadow-2xl ring-1 ring-white/5 group-focus-within:ring-white/20 group-focus-within:border-white/20 transition-all transform duration-300">
                        <div className="pl-5 pr-3 text-zinc-500">
                            {isAnalyzing ? (
                                <Sparkles className="animate-spin text-indigo-400" size={24} />
                            ) : input.startsWith('http') ? (
                                <LinkIcon size={24} />
                            ) : (
                                <Globe size={24} />
                            )}
                        </div>

                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    if (input.trim()) {
                                        setSources([...sources, input.trim()]);
                                        setInput('');
                                    } else if (sources.length > 0) {
                                        handleAnalyze();
                                    }
                                }
                            }}
                            placeholder={isAnalyzing ? loadingText : sources.length > 0 ? "Add another source or press Enter to calibrate..." : "Paste a URL or claim to establish a baseline..."}
                            className={`flex-1 bg-transparent border-none focus:ring-0 text-xl px-2 py-4 text-white placeholder-zinc-500 transition-all ${isAnalyzing ? 'text-center font-medium text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-purple-300 animate-pulse' : ''}`}
                            disabled={isAnalyzing}
                            autoFocus
                        />

                        {/* Clipboard Button */}
                        {!input && !isAnalyzing && (
                            <button
                                type="button"
                                onClick={async () => {
                                    try {
                                        const text = await navigator.clipboard.readText();
                                        if (text) setInput(text);
                                    } catch (err) {
                                        console.error('Failed to read clipboard', err);
                                        alert('Please allow clipboard access to use this feature.');
                                    }
                                }}
                                className="mr-2 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-zinc-400 hover:text-white transition-all flex items-center gap-2 whitespace-nowrap"
                                title="Copy a post from social media and click here"
                            >
                                <span className="hidden sm:inline">Paste from Clipboard</span>
                                <span className="sm:hidden">Paste</span>
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={() => {
                                if (input.trim()) {
                                    setSources([...sources, input.trim()]);
                                    setInput('');
                                } else if (sources.length > 0) {
                                    handleAnalyze();
                                }
                            }}
                            disabled={(!input.trim() && sources.length === 0) || isAnalyzing}
                            className={`p-3 rounded-xl transition-all duration-300 ${(input.trim() || sources.length > 0) && !isAnalyzing
                                ? 'bg-white text-black hover:scale-105 hover:shadow-[0_0_20px_rgba(255,255,255,0.3)]'
                                : 'bg-zinc-800/50 text-zinc-600 opacity-0'
                                }`}
                        >
                            {sources.length > 0 && !input.trim() ? <Sparkles size={24} /> : <ArrowRight size={24} />}
                        </button>
                    </div>
                </form>

                {/* Sources Stack (Pills) */}
                {sources.length > 0 && !isAnalyzing && (
                    <div className="flex flex-wrap gap-2 mt-4 justify-center animate-fade-in px-4">
                        {sources.map((src, idx) => (
                            <div key={idx} className="flex items-center gap-2 px-3 py-1.5 bg-zinc-800/80 border border-white/10 rounded-full text-sm text-zinc-300 shadow-sm backdrop-blur-md animate-scale-in">
                                <span className="max-w-[200px] truncate">{src}</span>
                                <button
                                    onClick={() => setSources(sources.filter((_, i) => i !== idx))}
                                    className="p-0.5 hover:text-white hover:bg-white/10 rounded-full transition-colors"
                                >
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                                </button>
                            </div>
                        ))}
                        <button
                            onClick={() => handleAnalyze()}
                            className="flex items-center gap-2 px-4 py-1.5 bg-indigo-500 hover:bg-indigo-400 text-white rounded-full text-sm font-medium shadow-lg shadow-indigo-500/20 transition-all hover:scale-105 animate-pulse"
                        >
                            <Sparkles size={14} />
                            Calibrate Board ({sources.length})
                        </button>
                    </div>
                )}
            </div>

            {/* Value Props - The Cards */}
            {!isAnalyzing && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full text-left mt-8 animate-slide-up" style={{ animationDelay: '0.1s' }}>

                    <div className="group p-6 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 hover:bg-white/10 transition-all duration-300 backdrop-blur-sm">
                        <div className="w-10 h-10 rounded-full bg-indigo-500/20 text-indigo-300 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                            <Shield size={20} />
                        </div>
                        <h3 className="font-medium text-zinc-200 mb-2">The Advisor Huddle</h3>
                        <p className="text-sm text-zinc-400 leading-relaxed">
                            Your personal board (Health, Strategy, Politics) vets every link against your long-term goals.
                        </p>
                    </div>

                    <div className="group p-6 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 hover:bg-white/10 transition-all duration-300 backdrop-blur-sm">
                        <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-300 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                            <Scale size={20} />
                        </div>
                        <h3 className="font-medium text-zinc-200 mb-2">The Truth Baseline</h3>
                        <p className="text-sm text-zinc-400 leading-relaxed">
                            Don't get swayed by the latest headline. Get a grounded, evidence-based summary first.
                        </p>
                    </div>

                    <div className="group p-6 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 hover:bg-white/10 transition-all duration-300 backdrop-blur-sm">
                        <div className="w-10 h-10 rounded-full bg-red-500/20 text-red-300 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                            <Eye size={20} />
                        </div>
                        <h3 className="font-medium text-zinc-200 mb-2">The Blindspot Detector</h3>
                        <p className="text-sm text-zinc-400 leading-relaxed">
                            Our <span className="text-red-300">Devil’s Advocate</span> automatically finds strong factual arguments from the "other side".
                        </p>
                    </div>

                </div>
            )}
        </div>
    );
}
