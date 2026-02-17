"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Sparkles, UserPlus, ChevronRight } from "lucide-react";
import { Button, Input, Textarea } from "@/components/ui/primitives";
import { cn } from "@/lib/cn";

// Aesthetic updates: Simplified categories
const CATEGORIES = [
    { id: "Lifestyle", label: "Lifestyle", emoji: "🌿" },
    { id: "Productivity", label: "Productivity", emoji: "⚡️" },
    { id: "Connection", label: "Connection", emoji: "🤝" },
];

export function CreateObjectiveForm() {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);

    // State
    const [category, setCategory] = useState("");
    const [title, setTitle] = useState(""); // NEW
    const [goal, setGoal] = useState("");
    const [userName, setUserName] = useState("");
    const [coachEmail, setCoachEmail] = useState("");
    const [duration, setDuration] = useState(4); // Default 4 weeks

    const handleStart = async () => {
        setLoading(true);
        // Simulate AI thinking "NotebookLM style"
        await new Promise(resolve => setTimeout(resolve, 800));
        setLoading(false);
        setStep(2);
    };

    const handleFinish = async () => {
        setLoading(true);
        await new Promise(resolve => setTimeout(resolve, 1000));

        const objectiveId = Math.random().toString(36).substring(7);
        const data = {
            id: objectiveId,
            category,
            title: title || goal.substring(0, 20), // Fallback
            goal,
            userName,
            coachEmail,
            duration,
            createdAt: new Date().toISOString()
        };
        localStorage.setItem(`objective_${objectiveId}`, JSON.stringify(data));
        router.push(`/dashboard?id=${objectiveId}`);
    };

    // Step 1: The "Notebook" Entry
    if (step === 1) {
        return (
            <div className="max-w-xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 relative">
                <div className="absolute -top-12 left-0">
                    <Button variant="ghost" className="text-muted-foreground -ml-4" onClick={() => router.push('/')}>
                        ← Cancel
                    </Button>
                </div>
                <div className="space-y-2 text-center">
                    <h2 className="text-3xl font-semibold tracking-tight text-foreground">
                        What do you want to learn?
                    </h2>
                    <p className="text-muted-foreground">
                        Start by choosing a domain and describing your goal.
                    </p>
                </div>

                {/* Category Selection */}
                <div className="grid grid-cols-3 gap-4">
                    {CATEGORIES.map((cat) => (
                        <button
                            key={cat.id}
                            onClick={() => setCategory(cat.id)}
                            className={cn(
                                "flex flex-col items-center justify-center p-6 rounded-2xl border transition-all duration-200",
                                "hover:scale-[1.02] active:scale-[0.98]",
                                "focus:outline-none focus:ring-2 focus:ring-primary/20",
                                category === cat.id
                                    ? "border-primary bg-primary/5 shadow-[0_0_0_2px_hsl(var(--primary))]"
                                    : "border-border bg-card hover:bg-accent/50"
                            )}
                        >
                            <span className="text-3xl mb-3 block">{cat.emoji}</span>
                            <span className="font-medium text-sm">{cat.label}</span>
                        </button>
                    ))}
                </div>

                {/* Goal Input */}
                <div className={cn(
                    "space-y-4 transition-all duration-500",
                    category ? "opacity-100 translate-y-0" : "opacity-40 translate-y-4 pointer-events-none blur-[2px]"
                )}>

                    <Input
                        placeholder="Give your goal a short title (e.g. Marathon 2026)"
                        className="text-xl font-medium h-14 px-6 rounded-2xl border-2 focus-visible:ring-0 focus-visible:border-primary"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                    />

                    <div className="relative">
                        <Textarea
                            placeholder={`Describe your ${category.toLowerCase() || ""} goal...`}
                            value={goal}
                            onChange={(e) => setGoal(e.target.value)}
                            className="min-h-[120px] text-lg p-6 rounded-2xl resize-none shadow-sm border-2 focus-visible:ring-0 focus-visible:border-primary"
                        />
                        {goal && title && (
                            <div className="absolute bottom-4 right-4">
                                <Button
                                    size="icon"
                                    className="rounded-full h-10 w-10 shadow-lg"
                                    onClick={handleStart}
                                    disabled={loading}
                                >
                                    {loading ? <Sparkles className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    // Step 2: User Name
    if (step === 2) {
        return (
            <div className="max-w-lg mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
                <div className="space-y-2 text-center">
                    <h2 className="text-2xl font-semibold tracking-tight">
                        What should we call you?
                    </h2>
                    <p className="text-muted-foreground">
                        We'll personalize the dashboard for you.
                    </p>
                </div>

                <div className="bg-card p-2 rounded-2xl border shadow-sm">
                    <Input
                        className="border-0 shadow-none text-lg h-14 bg-transparent focus-visible:ring-0 px-4 text-center"
                        placeholder="Your Name (e.g. Maite)"
                        value={userName}
                        onChange={(e) => setUserName(e.target.value)}
                        autoFocus
                        onKeyDown={(e) => e.key === 'Enter' && userName && setStep(3)}
                    />
                </div>

                <Button
                    className="w-full h-12 rounded-xl text-lg font-medium shadow-md"
                    onClick={() => setStep(3)}
                    disabled={!userName}
                >
                    Next
                </Button>
            </div>
        );
    }

    // Step 3: Duration (NEW V3)
    if (step === 3) {
        return (
            <div className="max-w-xl mx-auto space-y-8 animate-in fade-in slide-in-from-right-8 duration-500">
                <div className="space-y-2 text-center">
                    <h2 className="text-3xl font-semibold tracking-tight text-foreground">
                        How many weeks for this goal?
                    </h2>
                    <p className="text-muted-foreground">
                        We'll help you track progress over time.
                    </p>
                </div>

                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        {[4, 8, 12, 24].map(w => (
                            <Button
                                key={w}
                                variant="outline"
                                className={cn(
                                    "h-24 text-xl flex flex-col items-center justify-center gap-1 border-2 hover:border-primary/50 hover:bg-primary/5",
                                    duration === w ? "border-primary bg-primary/5" : ""
                                )}
                                onClick={() => {
                                    setDuration(w);
                                    setStep(4);
                                }}
                            >
                                <span className="font-bold">{w}</span>
                                <span className="text-xs font-normal text-muted-foreground">WEEKS</span>
                            </Button>
                        ))}
                    </div>
                </div>
            </div>
        )
    }

    // Step 4: Invite Coach (Moved from Step 3)
    if (step === 4) {
        return (
            <div className="max-w-lg mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
                <div className="space-y-2 text-center">
                    <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-4">
                        <UserPlus className="w-6 h-6" />
                    </div>
                    <h2 className="text-2xl font-semibold tracking-tight">
                        Who do you trust?
                    </h2>
                    <p className="text-muted-foreground">
                        Add a coach to help filter the noise relative to <strong>{category}</strong>.
                    </p>
                </div>

                <div className="bg-card p-2 rounded-2xl border shadow-sm">
                    <Input
                        className="border-0 shadow-none text-lg h-14 bg-transparent focus-visible:ring-0 px-4"
                        placeholder="Coach's Name (e.g. Sarah)"
                        value={coachEmail}
                        onChange={(e) => setCoachEmail(e.target.value)}
                        autoFocus
                        onKeyDown={(e) => e.key === 'Enter' && coachEmail && handleFinish()}
                    />
                </div>

                <Button
                    className="w-full h-12 rounded-xl text-lg font-medium shadow-md"
                    onClick={handleFinish}
                    disabled={!coachEmail || loading}
                >
                    {loading ? "Creating..." : "Create & Get Link"}
                </Button>
            </div>
        );
    }

    return null;
}
