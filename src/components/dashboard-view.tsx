"use client";

import { useEffect, useState, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { Plus, ExternalLink, Sparkles, Filter, ChevronRight, Copy, Image as ImageIcon, CheckCircle2, List, Key, UserCheck } from "lucide-react";
import { Button, Input, Card } from "@/components/ui/primitives";
import { cn } from "@/lib/cn";
import { analyzeContent, generateCoachPlan, type AnalysisResult } from "@/lib/ai";

type Item = {
    id: string;
    url: string;
    title: string;
    type?: "link" | "image";
    status: "green" | "yellow" | "red";
    confidence: number;
    reason: string;
    summary?: string;
    takeaways?: string[];
};

export function DashboardView() {
    const searchParams = useSearchParams();
    const id = searchParams.get("id");
    const [objective, setObjective] = useState<any>(null);
    const [items, setItems] = useState<Item[]>([]);
    const [newItemUrl, setNewItemUrl] = useState("");
    const [isProcessing, setIsProcessing] = useState(false);
    const [apiKey, setApiKey] = useState("");
    const [showKeyInput, setShowKeyInput] = useState(false);

    // V2.5 Coach Plan State
    const [coachPlan, setCoachPlan] = useState<{ plan: string, articles: any[] } | null>(null);
    const [loadingPlan, setLoadingPlan] = useState(false);

    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        // Check for cached key
        const cachedKey = localStorage.getItem("gemini_api_key");
        if (cachedKey) setApiKey(cachedKey);
        else setShowKeyInput(true);

        if (id) {
            const data = localStorage.getItem(`objective_${id}`);
            if (data) {
                setObjective(JSON.parse(data));
                const savedItems = localStorage.getItem(`items_${id}`);
                if (savedItems) setItems(JSON.parse(savedItems));
            }
        }
    }, [id]);

    const saveKey = (key: string) => {
        setApiKey(key);
        localStorage.setItem("gemini_api_key", key);
        setShowKeyInput(false);
    };

    const handleGeneratePlan = async () => {
        if (!apiKey) {
            setShowKeyInput(true);
            return;
        }
        setLoadingPlan(true);

        // V4: Construct context based on category
        let recs = objective.recommendations || "Prioritize scientific consensus.";
        if (objective.category === 'Lifestyle' && objective.lifestyle) {
            recs = `
            Sleep Advice: ${objective.lifestyle.sleep}
            Nutrition Advice: ${objective.lifestyle.nutrition}
            Exercise Advice: ${objective.lifestyle.exercise}
            `;
        } else if (objective.category === 'Connection' && objective.connection) { // V4.1
            recs = `
            Generate a plan to help me keep in touch with my friend.
            Our preferred frequency is: ${objective.connection.frequency}.
            Our preferred mode is: ${objective.connection.mode}.
            Our style is: ${objective.connection.style}.
            Please suggest simple, low-friction ways to maintain this connection.
            `;
        }

        const context = {
            goal: objective.goal,
            category: objective.category,
            recommendations: recs,
            trustedSources: objective.trustedSources || (objective.category === 'Connection' ? "Relationship Experts" : "PubMed, Nature"),
            avoid: objective.avoid || (objective.category === 'Connection' ? "Overwhelming commitments" : "Clickbait")
        };

        const result = await generateCoachPlan(apiKey, context);
        setCoachPlan(result);
        setLoadingPlan(false);
    };

    const handleAcceptArticle = (article: { title: string, reason: string }) => {
        // V3: Convert suggestion to a "green" item so it shows in learnings
        const newItem: Item = {
            id: Date.now().toString(),
            url: "#suggestion",
            title: article.title,
            type: "link",
            status: "green",
            confidence: 100,
            reason: `Coach Plan Suggestion: ${article.reason}`,
            summary: `Suggested Reading: ${article.title}. Reason: ${article.reason}`,
            takeaways: ["Recommended by AI Coach"]
        };

        const updated = [newItem, ...items];
        setItems(updated);
        localStorage.setItem(`items_${id}`, JSON.stringify(updated));
    };

    const handleAddItem = async (type: "link" | "image" = "link", content: string = newItemUrl) => {
        if (!content) return;
        if (!apiKey) {
            setShowKeyInput(true);
            return;
        }

        setIsProcessing(true);

        // V4: Construct context based on category
        let recs = objective.recommendations || "Prioritize scientific consensus.";
        if (objective.category === 'Lifestyle' && objective.lifestyle) {
            recs = `
            Sleep Advice: ${objective.lifestyle.sleep}
            Nutrition Advice: ${objective.lifestyle.nutrition}
            Exercise Advice: ${objective.lifestyle.exercise}
            `;
        } else if (objective.category === 'Connection' && objective.connection) { // V4.1
            recs = `
            Goal: Keep in touch with friend.
            Frequency: ${objective.connection.frequency}.
            Mode: ${objective.connection.mode}.
            Style: ${objective.connection.style}.
            `;
        }

        const context = {
            goal: objective.goal,
            category: objective.category,
            recommendations: recs,
            trustedSources: objective.trustedSources || (objective.category === 'Connection' ? "Relationship Experts" : "PubMed, Nature"),
            avoid: objective.avoid || (objective.category === 'Connection' ? "Overwhelming commitments" : "Clickbait")
        };

        const result = await analyzeContent(apiKey, content, context);

        const newItem: Item = {
            id: Date.now().toString(),
            url: type === "link" ? content : "Image Upload",
            title: type === "link" ? `Analyzed: ${content.substring(0, 30)}...` : `Analyzed Image`,
            type: type,
            status: result.status,
            confidence: result.confidence,
            reason: result.reason,
            summary: result.summary,
            takeaways: result.takeaways
        };

        const updated = [newItem, ...items];
        setItems(updated);
        localStorage.setItem(`items_${id}`, JSON.stringify(updated));
        setNewItemUrl("");
        setIsProcessing(false);
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            handleAddItem("image", file.name);
        }
    };

    if (!objective) return <div className="flex items-center justify-center min-h-[50vh]"><Sparkles className="w-6 h-6 animate-spin text-muted-foreground" /></div>;

    return (
        <div className="max-w-7xl mx-auto space-y-12 animate-in fade-in duration-700 pb-20 px-4 md:px-8">

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-border/40">
                <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground uppercase tracking-wider font-semibold">
                        <a href="/" className="hover:text-primary transition-colors">Home</a>
                        <ChevronRight className="w-4 h-4" />
                        <span>{objective.category}</span>
                        <ChevronRight className="w-4 h-4" />
                        <span>{objective.title || "Dashboard"}</span>
                    </div>
                    <div>
                        <h1 className="text-4xl font-bold tracking-tight text-foreground">
                            {objective.title || objective.goal}
                        </h1>
                        <p className="text-muted-foreground max-w-2xl mt-1 line-clamp-2">
                            {objective.userName ? `Goal for ${objective.userName}: ` : ''}{objective.goal}
                        </p>
                    </div>
                    {objective.duration && (
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Duration: {objective.duration} Weeks</span>
                        </div>
                    )}
                </div>

                <Button
                    variant="outline"
                    onClick={() => {
                        const url = `${window.location.origin}/coach/calibrate/${id}`;
                        navigator.clipboard.writeText(url);
                        alert("Copied Coach Link!");
                    }}
                    className="rounded-full px-6 border-primary/20 text-primary hover:bg-primary/5 hover:text-primary transition-all"
                >
                    <Copy className="w-4 h-4 mr-2" />
                    Copy Coach Link
                </Button>
            </div>

            {/* API Key Modal (Simple Overlay) */}
            {showKeyInput && (
                <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <Card className="max-w-md w-full p-6 shadow-2xl border-primary/20">
                        <h2 className="text-xl font-bold mb-2 flex items-center gap-2">
                            <Key className="w-5 h-5 text-primary" />
                            Enter Gemini API Key
                        </h2>
                        <p className="text-sm text-muted-foreground mb-4">
                            To use real AI analysis, please enter your Google Gemini API Key.
                            It will be stored locally in your browser.
                        </p>
                        <div className="flex gap-2">
                            <Input
                                placeholder="AIzaSy..."
                                type="password"
                                onChange={(e) => setApiKey(e.target.value)}
                            />
                            <Button onClick={() => saveKey(apiKey)}>Save</Button>
                        </div>
                        <div className="mt-4 text-xs text-center">
                            <a href="https://aistudio.google.com/app/apikey" target="_blank" className="underline text-primary">Get a key from Google AI Studio</a>
                        </div>
                    </Card>
                </div>
            )}

            {/* Main Layout Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                {/* Main Content Area (8 cols) */}
                <div className="lg:col-span-8 space-y-8">
                    {/* V5: Productivity Ask AI Interface */}
                    {objective.category === 'Productivity' ? (
                        <div className="space-y-6">
                            <Card className="p-6 border-2 border-primary/20 bg-background/50 backdrop-blur-sm min-h-[400px] flex flex-col">
                                <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                                    <Sparkles className="w-5 h-5 text-primary" />
                                    Ask Your Second Brain
                                </h3>

                                <div className="flex-1 space-y-4 mb-4 overflow-y-auto max-h-[400px] p-4 bg-muted/20 rounded-xl">
                                    <div className="flex gap-3">
                                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold">AI</div>
                                        <div className="bg-muted p-3 rounded-2xl rounded-tl-none text-sm max-w-[80%]">
                                            I have access to your connected sources (0 items) and coach recommendations ({objective.productivity_recommendations?.length || 0} items). ask me anything!
                                        </div>
                                    </div>
                                    {/* Mock Chat History would go here */}
                                </div>

                                <div className="flex gap-2">
                                    <Input
                                        placeholder="Summarize the key takeaways from my docs..."
                                        className="h-12 bg-background"
                                    />
                                    <Button className="h-12 w-12 rounded-xl">
                                        <ChevronRight className="w-5 h-5" />
                                    </Button>
                                </div>
                            </Card>
                        </div>
                    ) : (
                        /* Standard Content Processing List (Original) */
                        <div className="space-y-8">

                            {/* Input Area */}
                            <div className="max-w-2xl mx-auto space-y-4">
                                <div className="flex gap-2 justify-center pb-2">
                                    <Button variant="outline" size="sm" className="rounded-full text-xs gap-2 h-7 bg-background/50 backdrop-blur" onClick={() => alert("Coming soon")}>
                                        Connect Instagram
                                    </Button>
                                    <Button variant="outline" size="sm" className="rounded-full text-xs gap-2 h-7 bg-background/50 backdrop-blur" onClick={() => alert("Coming soon")}>
                                        Connect X
                                    </Button>
                                </div>

                                <Card className="p-1.5 rounded-2xl shadow-lg border-primary/10 bg-background/50 backdrop-blur-sm flex items-center gap-2 ring-4 ring-muted/30 transition-all focus-within:ring-primary/20">
                                    <div className="pl-4 text-muted-foreground">
                                        <Filter className="w-5 h-5" />
                                    </div>
                                    <Input
                                        placeholder="Paste link or text..."
                                        value={newItemUrl}
                                        onChange={(e) => setNewItemUrl(e.target.value)}
                                        className="border-0 shadow-none bg-transparent h-12 text-lg focus-visible:ring-0"
                                        onKeyDown={(e) => e.key === 'Enter' && handleAddItem()}
                                    />

                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        className="hidden"
                                        accept="image/*"
                                        onChange={handleImageUpload}
                                    />
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="text-muted-foreground hover:text-primary"
                                        title="Upload Image"
                                    >
                                        <ImageIcon className="w-5 h-5" />
                                    </Button>

                                    <Button
                                        onClick={() => handleAddItem("link")}
                                        disabled={!newItemUrl || isProcessing}
                                        className="h-10 rounded-xl px-6"
                                    >
                                        {isProcessing ? <Sparkles className="w-4 h-4 animate-spin" /> : "Analyze"}
                                    </Button>
                                </Card>
                                <p className="text-center text-xs text-muted-foreground">
                                    Tip: You can paste images (like food pics) or links directly.
                                </p>
                            </div>

                            {/* Coach Plan Section (V2.5 + V3) */}
                            <div className="border rounded-2xl p-6 bg-gradient-to-br from-primary/5 to-transparent border-primary/10">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-xl font-bold flex items-center gap-2">
                                        <Sparkles className="w-5 h-5 text-primary" />
                                        AI Coach Plan
                                    </h3>
                                    {!coachPlan && (
                                        <Button size="sm" onClick={handleGeneratePlan} disabled={loadingPlan}>
                                            {loadingPlan ? "Generating..." : "Generate Plan"}
                                        </Button>
                                    )}
                                </div>

                                {coachPlan ? (
                                    <div className="space-y-6 animate-in fade-in slide-in-from-top-4">
                                        <div className="prose prose-sm dark:prose-invert bg-card/50 p-4 rounded-xl border border-border/50">
                                            <h4 className="text-xs uppercase font-bold text-muted-foreground mb-2">3-Step Action Plan</h4>
                                            <div dangerouslySetInnerHTML={{ __html: coachPlan.plan.replace(/\n/g, '<br/>') }} />
                                        </div>
                                        <div>
                                            <h4 className="text-xs uppercase font-bold text-muted-foreground mb-3">Recommended Reading Topics</h4>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                {coachPlan.articles.map((art, i) => (
                                                    <div key={i} className="p-3 bg-card border rounded-lg text-sm flex flex-col justify-between gap-3 group">
                                                        <div>
                                                            <div className="font-medium text-primary">{art.title}</div>
                                                            <div className="text-xs text-muted-foreground mt-1">{art.reason}</div>
                                                        </div>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            className="w-full text-xs h-8 opacity-60 group-hover:opacity-100 transition-opacity"
                                                            onClick={() => handleAcceptArticle(art)}
                                                        >
                                                            <Plus className="w-3 h-3 mr-1" /> Add to Plan
                                                        </Button>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <p className="text-sm text-muted-foreground italic">
                                        Ask the AI to generate a starting plan based on your coach's principles.
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Priority Column */}
                                <div className="space-y-4">
                                    <h3 className="font-semibold text-sm text-green-600 flex items-center gap-2">
                                        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                                        PRIORITY READS
                                    </h3>
                                    <div className="space-y-3">
                                        {items.filter(i => i.status === "green").map(item => (
                                            <ResultCard key={item.id} item={item} />
                                        ))}
                                        {items.filter(i => i.status === "green").length === 0 && <EmptyState />}
                                    </div>
                                </div>

                                {/* Review/Filtered Column (Stacked for better space) */}
                                <div className="space-y-8">
                                    <div className="space-y-4">
                                        <h3 className="font-semibold text-sm text-yellow-600 flex items-center gap-2">
                                            <span className="w-2 h-2 rounded-full bg-yellow-500"></span>
                                            FOR REVIEW
                                        </h3>
                                        <div className="space-y-3">
                                            {items.filter(i => i.status === "yellow").map(item => (
                                                <ResultCard key={item.id} item={item} />
                                            ))}
                                            {items.filter(i => i.status === "yellow").length === 0 && <EmptyState />}
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <h3 className="font-semibold text-sm text-red-500 flex items-center gap-2">
                                            <span className="w-2 h-2 rounded-full bg-red-500"></span>
                                            FILTERED OUT
                                        </h3>
                                        <div className="space-y-3 opacity-60 hover:opacity-100 transition-opacity">
                                            {items.filter(i => i.status === "red").map(item => (
                                                <ResultCard key={item.id} item={item} />
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Sidebar: Learnings (4 cols) */}
                <div className="lg:col-span-4 space-y-6">
                    {/* Coach's Corner (NEW) */}
                    <Card className="p-6 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border-indigo-500/20">
                        <div className="flex items-center gap-2 mb-4 text-indigo-500 font-semibold">
                            <UserCheck className="w-5 h-5" />
                            <h2>Coach's Corner</h2>
                        </div>
                        <div className="space-y-4">
                            <div className="text-sm">
                                <span className="text-muted-foreground block text-xs uppercase font-bold mb-1">Your Coach</span>
                                <div className="font-medium text-foreground">{objective.coachName || objective.coachEmail || "Pending..."}</div>
                            </div>

                            {/* V4: Lifestyle Specific Advice */}
                            {objective.category === 'Lifestyle' && objective.lifestyle ? (
                                <div className="space-y-3 pt-2">
                                    {objective.lifestyle.sleep && (
                                        <div className="bg-background/40 p-3 rounded-lg border border-indigo-500/10">
                                            <span className="text-indigo-500 block text-xs uppercase font-bold mb-1 flex items-center gap-1">
                                                🛌 Sleep Strategy
                                            </span>
                                            <p className="text-sm text-foreground/80">{objective.lifestyle.sleep}</p>
                                        </div>
                                    )}
                                    {objective.lifestyle.nutrition && (
                                        <div className="bg-background/40 p-3 rounded-lg border border-indigo-500/10">
                                            <span className="text-indigo-500 block text-xs uppercase font-bold mb-1 flex items-center gap-1">
                                                🥗 Nutrition
                                            </span>
                                            <p className="text-sm text-foreground/80">{objective.lifestyle.nutrition}</p>
                                        </div>
                                    )}
                                    {objective.lifestyle.exercise && (
                                        <div className="bg-background/40 p-3 rounded-lg border border-indigo-500/10">
                                            <span className="text-indigo-500 block text-xs uppercase font-bold mb-1 flex items-center gap-1">
                                                🏃 Exercise
                                            </span>
                                            <p className="text-sm text-foreground/80">{objective.lifestyle.exercise}</p>
                                        </div>
                                    )}
                                </div>
                            ) : objective.category === 'Connection' && objective.connection ? (
                                // V4.1 Connection Specific Advice
                                <div className="space-y-3 pt-2">
                                    <div className="bg-background/40 p-3 rounded-lg border border-indigo-500/10 grid grid-cols-2 gap-2">
                                        <div>
                                            <span className="text-indigo-500 block text-xs uppercase font-bold mb-1">Frequency</span>
                                            <p className="text-sm font-medium">{objective.connection.frequency}</p>
                                        </div>
                                        <div>
                                            <span className="text-indigo-500 block text-xs uppercase font-bold mb-1">Mode</span>
                                            <p className="text-sm font-medium">{objective.connection.mode}</p>
                                        </div>
                                    </div>
                                    <div className="bg-background/40 p-3 rounded-lg border border-indigo-500/10">
                                        <span className="text-indigo-500 block text-xs uppercase font-bold mb-1">Communication Style</span>
                                        <p className="text-sm text-foreground/80">"{objective.connection.style}"</p>
                                    </div>
                                </div>
                            ) : (
                                /* Generic Advice */
                                <>
                                    {objective.recommendations && (
                                        <div className="bg-background/40 p-3 rounded-lg border border-indigo-500/10">
                                            <span className="text-indigo-500 block text-xs uppercase font-bold mb-2">Key Principles</span>
                                            <p className="text-sm text-foreground/80 italic">"{objective.recommendations}"</p>
                                        </div>
                                    )}

                                    {objective.trustedSources && (
                                        <div className="text-sm">
                                            <span className="text-muted-foreground block text-xs uppercase font-bold mb-1">Trusted Sources</span>
                                            <p>{objective.trustedSources}</p>
                                        </div>
                                    )}

                                    {objective.avoid && (
                                        <div className="text-sm">
                                            <span className="text-red-500/80 block text-xs uppercase font-bold mb-1">Avoid</span>
                                            <p className="text-red-500/80">{objective.avoid}</p>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    </Card>

                    {/* V5: Productivity specific "Sources" Panel */}
                    {objective.category === 'Productivity' && (
                        <Card className="p-6 border-blue-500/20 bg-blue-500/5">
                            <div className="flex items-center gap-2 mb-4 text-blue-600 font-semibold">
                                <Key className="w-5 h-5" />
                                <h2>Input Sources</h2>
                            </div>
                            <div className="space-y-3">
                                <Button variant="outline" className="w-full justify-start gap-2 h-12 border-dashed">
                                    <div className="w-6 h-6 rounded bg-orange-100 flex items-center justify-center text-orange-600 font-bold text-xs">G</div>
                                    Connect Granola
                                </Button>
                                <Button variant="outline" className="w-full justify-start gap-2 h-12 border-dashed">
                                    <div className="w-6 h-6 rounded bg-green-100 flex items-center justify-center text-green-600 font-bold text-xs">D</div>
                                    Connect Google Drive
                                </Button>
                                <p className="text-xs text-muted-foreground mt-2">
                                    * AI will index these sources to answer your questions.
                                </p>
                            </div>
                        </Card>
                    )}

                    {objective.category === 'Productivity' ? (
                        /* V5: Productivity Recommendations List */
                        <Card className="h-[calc(100vh-500px)] p-6 bg-muted/20 border-border/60 overflow-y-auto">
                            <div className="flex items-center gap-2 mb-4 text-primary font-semibold">
                                <Sparkles className="w-5 h-5" />
                                <h2>Coach Recommendations</h2>
                            </div>
                            <div className="space-y-4">
                                {objective.productivity_recommendations?.map((rec: any, idx: number) => (
                                    <div key={idx} className="p-4 rounded-xl bg-background border shadow-sm">
                                        <div className="font-semibold text-foreground">{rec.title}</div>
                                        {rec.author && <div className="text-xs text-muted-foreground mb-2">Rec by {rec.author}</div>}
                                        <p className="text-sm text-foreground/80 italic">"{rec.note}"</p>
                                        {rec.link && <a href={rec.link} target="_blank" className="text-xs text-primary underline block mt-2">View Resource</a>}
                                    </div>
                                ))}
                                {!objective.productivity_recommendations?.length && (
                                    <div className="text-center text-muted-foreground py-8">
                                        No recommendations yet. Share the Coach Link!
                                    </div>
                                )}
                            </div>
                        </Card>
                    ) : (
                        <Card className="h-[calc(100vh-400px)] sticky top-24 p-6 bg-muted/20 border-border/60 overflow-y-auto">
                            <div className="flex items-center gap-2 mb-4 text-primary font-semibold">
                                <Sparkles className="w-5 h-5" />
                                <h2>Learnings & Synthesis</h2>
                            </div>
                            {items.length === 0 ? (
                                <div className="text-center text-foreground/40 py-12">
                                    <p>No learnings yet.</p>
                                    <p className="text-sm">Process content to build your knowledge base.</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {items.map((item) => (
                                        <div key={item.id} className={cn(
                                            "p-4 rounded-xl border transition-all hover:shadow-md cursor-pointer group",
                                            item.status === 'green' ? "bg-green-500/10 border-green-500/20" :
                                                item.status === 'yellow' ? "bg-yellow-500/10 border-yellow-500/20" :
                                                    "bg-red-500/10 border-red-500/20"
                                        )}>
                                            <div className="flex justify-between items-start mb-2">
                                                <h3 className="font-semibold text-foreground leading-tight group-hover:text-primary transition-colors">
                                                    {item.title}
                                                </h3>
                                                <span className={cn(
                                                    "text-xs font-bold px-2 py-0.5 rounded-full uppercase tracking-wider",
                                                    item.status === 'green' ? "bg-green-500/20 text-green-700" :
                                                        item.status === 'yellow' ? "bg-yellow-500/20 text-yellow-700" :
                                                            "bg-red-500/20 text-red-700"
                                                )}>
                                                    {item.confidence}% Match
                                                </span>
                                            </div>
                                            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                                                {item.summary}
                                            </p>
                                            {item.takeaways && (
                                                <div className="pt-3 border-t border-border/50">
                                                    <ul className="space-y-1">
                                                        {item.takeaways.slice(0, 2).map((t, i) => (
                                                            <li key={i} className="text-xs text-foreground/70 flex items-start gap-1.5">
                                                                <span className="mt-1 w-1 h-1 rounded-full bg-primary/40 shrink-0" />
                                                                {t}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </Card>
                    )}
                </div>

            </div>
        </div>
    );
}

function ResultCard({ item }: { item: Item }) {
    const [expanded, setExpanded] = useState(false);
    const colorClass = item.status === "green" ? "border-l-green-500" : item.status === "yellow" ? "border-l-yellow-500" : "border-l-red-500";

    return (
        <div
            className={cn("group bg-card hover:bg-accent/30 rounded-xl border border-border shadow-sm transition-all hover:shadow-md cursor-pointer overflow-hidden", colorClass, "border-l-4")}
            onClick={() => setExpanded(!expanded)}
        >
            <div className="p-4">
                <div className="flex justify-between items-start gap-2">
                    <h4 className="font-medium line-clamp-2 leading-snug group-hover:text-primary transition-colors">{item.title}</h4>
                    {item.type === "image" && <ImageIcon className="w-4 h-4 text-muted-foreground shrink-0" />}
                </div>

                {!expanded && (
                    <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{item.reason}</p>
                )}

                <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/50">
                    <span className="text-[10px] font-mono bg-muted px-1.5 py-0.5 rounded text-muted-foreground">{item.confidence}% MATCH</span>
                    <ExternalLink className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
            </div>

            {/* Expanded Summary View */}
            {expanded && (item.summary || item.takeaways) && (
                <div className="bg-muted/30 p-4 border-t border-border/50 text-sm space-y-4 animate-in slide-in-from-top-2">
                    {item.summary && (
                        <div>
                            <h5 className="font-semibold text-xs uppercase text-muted-foreground mb-1">Summary</h5>
                            <p className="text-muted-foreground leading-relaxed">{item.summary}</p>
                        </div>
                    )}

                    {item.takeaways && (
                        <div>
                            <h5 className="font-semibold text-xs uppercase text-muted-foreground mb-2 flex items-center gap-1">
                                <List className="w-3 h-3" /> Key Takeaways
                            </h5>
                            <ul className="space-y-2">
                                {item.takeaways.map((point, idx) => (
                                    <li key={idx} className="flex gap-2 text-muted-foreground">
                                        <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                                        <span>{point}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

function EmptyState() {
    return (
        <div className="h-24 rounded-xl border border-dashed border-muted-foreground/20 flex items-center justify-center text-xs text-muted-foreground/50">
            Empty
        </div>
    );
}
