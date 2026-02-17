"use client";

import React, { useState } from "react";
import { useStore, AdvisorCategory } from "@/lib/store";
import { generateAdvisorPlan } from "@/lib/gemini";
import { GlassCard } from "./GlassCard";
import { Plus, Sparkles, CheckCircle, Quote, ThumbsUp, ThumbsDown, Loader2, ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { motion, AnimatePresence } from "framer-motion";

export function Dashboard() {
    const {
        category,
        adviceVault,
        addAdvice,
        advisorPlans,
        setAdvisorPlan,
        feedbackLog,
        logFeedback
    } = useStore();

    const [input, setInput] = useState("");
    const [source, setSource] = useState("");
    const [isGenerating, setIsGenerating] = useState(false);

    // Filter advice for current category
    const currentAdvice = adviceVault.filter((i) => i.category === category);
    const currentPlan = advisorPlans[category];

    const handleAddAdvice = (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim()) return;
        addAdvice({
            category,
            content: input,
            source: source || "Self",
        });
        setInput("");
        setSource("");
    };

    const handleGeneratePlan = async () => {
        setIsGenerating(true);
        const plan = await generateAdvisorPlan(category, adviceVault);
        setAdvisorPlan(category, plan);
        setIsGenerating(false);
    };

    const categoryColor =
        category === "Vitality" ? "text-vitality decoration-vitality" :
            category === "Linguistic" ? "text-linguistic decoration-linguistic" :
                "text-systems decoration-systems";

    const buttonGradient =
        category === "Vitality" ? "from-vitality to-emerald-600" :
            category === "Linguistic" ? "from-linguistic to-amber-600" :
                "from-systems to-blue-600";

    return (
        <div className="space-y-8 pb-20">

            {/* Header Section */}
            <section className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-white/60">
                    {category} <span className="font-light italic text-xl">Advisor</span>
                </h1>
                <p className="text-sm text-slate-400">
                    {category === "Vitality" && "Health, Fitness, and Longevity optimization."}
                    {category === "Linguistic" && "Portuguese fluidity and Brazilian culture."}
                    {category === "Systems" && "Productivity, leverage, and automation."}
                </p>
            </section>

            {/* Input Section */}
            <GlassCard>
                <form onSubmit={handleAddAdvice} className="space-y-3">
                    <div className="flex gap-2">
                        <input
                            value={source}
                            onChange={(e) => setSource(e.target.value)}
                            placeholder="Source (e.g. Coach, Book)"
                            className="w-1/3 bg-black/20 border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-1 focus:ring-white/20"
                        />
                        <div className="flex-1 relative">
                            <input
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Add new advice..."
                                className="w-full bg-black/20 border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-1 focus:ring-white/20"
                            />
                            <button
                                type="submit"
                                disabled={!input.trim()}
                                className={cn(
                                    "absolute right-1 top-1 p-1 rounded-md transition-all",
                                    input.trim() ? "bg-white/20 hover:bg-white/30 text-white" : "text-white/10"
                                )}
                            >
                                <ArrowRight size={16} />
                            </button>
                        </div>
                    </div>
                </form>
            </GlassCard>

            {/* Agent Section */}
            <div className="space-y-4">
                <div className="flex justify-between items-center">
                    <h2 className="text-lg font-semibold flex items-center gap-2">
                        <Sparkles size={18} className={categoryColor} />
                        Advisor Plan
                    </h2>
                    <button
                        onClick={handleGeneratePlan}
                        disabled={isGenerating || currentAdvice.length === 0}
                        className={cn(
                            "px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 disabled:opacity-50 disabled:pointer-events-none",
                            `bg-gradient-to-r ${buttonGradient} text-white`
                        )}
                    >
                        {isGenerating ? <Loader2 className="animate-spin" size={14} /> : "Generate"}
                    </button>
                </div>

                <AnimatePresence mode="wait">
                    {currentPlan ? (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            key={currentPlan.timestamp}
                            className="space-y-4"
                        >
                            {/* Alignment */}
                            <GlassCard variant="darker" className="border-l-4" style={{ borderLeftColor: `hsl(var(--${category.toLowerCase()}))` }}>
                                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Alignment</h3>
                                <p className="text-sm italic text-slate-200">"{currentPlan.alignment}"</p>
                            </GlassCard>

                            {/* Weekly Plan */}
                            <div className="space-y-2">
                                {currentPlan.weeklyPlan.map((item, idx) => {
                                    const id = `${currentPlan.timestamp}-task-${idx}`;
                                    const feedback = feedbackLog[id];
                                    return (
                                        <GlassCard key={idx} className="flex flex-col gap-2 relative group">
                                            <div className="flex gap-3 items-start">
                                                <div className={`mt-1 min-w-4 w-4 h-4 rounded-full border-2 border-white/20`} />
                                                <span className="text-sm text-slate-100">{item}</span>
                                            </div>

                                            {/* Feedback Loop */}
                                            <div className="flex justify-end gap-2 mt-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => logFeedback(id, "spot-on")}
                                                    className={cn("px-2 py-1 rounded text-[10px] flex items-center gap-1 border border-white/5", feedback === "spot-on" ? "bg-green-500/20 text-green-300 border-green-500/30" : "bg-white/5 hover:bg-white/10")}
                                                >
                                                    <ThumbsUp size={10} /> Spot On
                                                </button>
                                                <button
                                                    onClick={() => logFeedback(id, "generic")}
                                                    className={cn("px-2 py-1 rounded text-[10px] flex items-center gap-1 border border-white/5", feedback === "generic" ? "bg-red-500/20 text-red-300 border-red-500/30" : "bg-white/5 hover:bg-white/10")}
                                                >
                                                    <ThumbsDown size={10} /> Generic
                                                </button>
                                            </div>
                                        </GlassCard>
                                    )
                                })}
                            </div>

                            {/* Curation */}
                            <div className="flex gap-2 flex-wrap">
                                {currentPlan.curation.map((tag, idx) => (
                                    <span key={idx} className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] text-slate-300 uppercase tracking-wide">
                                        {tag}
                                    </span>
                                ))}
                            </div>

                        </motion.div>
                    ) : (
                        <div className="p-8 text-center text-slate-500 text-sm border border-dashed border-white/10 rounded-xl">
                            Add advice and click Generate to see your customized plan.
                        </div>
                    )}
                </AnimatePresence>
            </div>

            {/* Feed Section */}
            <div className="space-y-4 pt-4 border-t border-white/5">
                <h2 className="text-lg font-semibold text-slate-300">Vault Feed</h2>
                <div className="space-y-3">
                    {currentAdvice.length === 0 && (
                        <p className="text-xs text-slate-600 text-center">No advice recorded yet.</p>
                    )}
                    {currentAdvice.map((item) => (
                        <div key={item.id} className="flex gap-3 text-sm text-slate-400 group">
                            <span className="text-xs font-mono text-slate-600 mt-0.5 shrink-0 w-16 truncate text-right">{item.source}</span>
                            <p className="text-slate-300">{item.content}</p>
                        </div>
                    ))}
                </div>
            </div>

        </div>
    );
}
