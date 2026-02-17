"use client";

import { useEffect, useState } from "react";
import { Check, ThumbsDown, ThumbsUp, MapPin, ExternalLink } from "lucide-react";
import { Button, Card, CardContent, CardFooter, CardHeader, CardTitle, Textarea, Input } from "@/components/ui/primitives";
import { cn } from "@/lib/cn";

// Mock content for rating with URLs
const SAMPLE_CONTENT = [
    { id: 1, title: "10-Minute Abs for fast results", source: "QuickFit Daily", url: "https://example.com/abs" },
    { id: 2, title: "Why you should sleep 8 hours", source: "Health Journal", url: "https://example.com/sleep" },
    { id: 3, title: "Supplements you need immediately", source: "Wellness Influencer", url: "https://example.com/supplements" },
    { id: 4, title: "Deep Work strategies", source: "Cal Newport Blog", url: "https://example.com/deepwork" },
    { id: 5, title: "The hidden dangers of kale", source: "FoodFear Site", url: "https://example.com/kale" },
];

const CONNECTION_CONTENT = [
    { id: 101, title: "We're Not Really Strangers (Card Game)", source: "Amazon", url: "#" },
    { id: 102, title: "Top 10 Multiplayer Games for 2026", source: "IGN", url: "#" },
    { id: 103, title: "The Bear (TV Series)", source: "Hulu", url: "#" },
    { id: 104, title: "Book: Attached (Science of Relationships)", source: "Goodreads", url: "#" },
    { id: 105, title: "Virtual Escape Rooms", source: "TeamBuilding.com", url: "#" },
];

export function CoachCalibrationFlow({ objectiveId }: { objectiveId: string }) {
    const [step, setStep] = useState(1);
    const [objective, setObjective] = useState<any>(null);
    const [contextAnswers, setContextAnswers] = useState({
        recommendations: "",
        trustedSources: "",
        avoid: "",
        // V4 Lifestyle specific
        sleep: "",
        nutrition: "",
        exercise: "",
        // V4.1 Connection specific
        connection_frequency: "",
        connection_mode: "",
        connection_style: "",
        // V5 Productivity specific
        prod_rec_title: "",
        prod_rec_link: "",
        prod_rec_note: "",
        prod_rec_author: ""
    });
    const [ratings, setRatings] = useState<Record<number, "green" | "yellow" | "red">>([]);

    useEffect(() => {
        const data = localStorage.getItem(`objective_${objectiveId}`);
        if (data) {
            setObjective(JSON.parse(data));
        } else {
            // Do not enable fallback - clearer to show 'not found' than fake data
            setObjective(null);
        }
    }, [objectiveId]);

    const handleFinish = async () => {
        // Fetch fresh data to ensure we don't overwrite other parallel updates (naive implementation)
        const currentDataStr = localStorage.getItem(`objective_${objectiveId}`);
        const currentData = currentDataStr ? JSON.parse(currentDataStr) : objective;

        let updatedObjective = {
            ...currentData,
            // Generic fields (overwrite if not productivity)
            recommendations: contextAnswers.recommendations,
            trustedSources: contextAnswers.trustedSources,
            avoid: contextAnswers.avoid,
            // V4 Lifestyle fields
            lifestyle: {
                sleep: contextAnswers.sleep,
                nutrition: contextAnswers.nutrition,
                exercise: contextAnswers.exercise
            },
            // V4.1 Connection fields
            connection: {
                frequency: contextAnswers.connection_frequency,
                mode: contextAnswers.connection_mode,
                style: contextAnswers.connection_style
            },
            isCalibrated: true
        };

        // V5: Productivity Append Logic
        if (objective.category === 'Productivity') {
            const newRec = {
                id: Date.now(),
                title: contextAnswers.prod_rec_title,
                link: contextAnswers.prod_rec_link,
                note: contextAnswers.prod_rec_note,
                author: contextAnswers.prod_rec_author || "Anonymous Coach",
                date: new Date().toISOString()
            };

            // Check if array exists, if not create it
            const existingRecs = currentData.productivity_recommendations || [];
            updatedObjective = {
                ...updatedObjective,
                productivity_recommendations: [...existingRecs, newRec]
            };
        }

        localStorage.setItem(`objective_${objectiveId}`, JSON.stringify(updatedObjective));
        setObjective(updatedObjective);

        setStep(4);
        await new Promise(resolve => setTimeout(resolve, 1000));
    };

    if (!objective) return (
        <div className="flex flex-col items-center justify-center p-12 text-center text-muted-foreground">
            <div className="bg-muted px-4 py-2 rounded-lg mb-4">
                Loading or Goal Not Found
            </div>
            <p className="text-sm">
                Ensure you have the correct link and are on the same device where the goal was created.
            </p>
            <p className="text-xs font-mono mt-4 text-muted-foreground/50">
                Debug ID: {objectiveId}
            </p>
        </div>
    );

    return (
        <Card className="max-w-xl w-full border-0 shadow-xl ring-1 ring-border/50">
            <CardHeader className="bg-muted/30 pb-6 border-b border-border/40">
                <div className="flex items-center gap-2 text-sm text-primary font-medium mb-1">
                    <MapPin className="w-4 h-4" />
                    Coaching Request
                </div>
                <CardTitle className="text-2xl">
                    {step === 4 ? "Calibration Complete!" : `Help ${objective.userName || "your friend"} with ${objective.category}`}
                </CardTitle>
                {step < 4 && (
                    <p className="text-muted-foreground mt-2">
                        They want to: <span className="text-foreground font-medium">"{objective.goal}"</span>. <br />
                        Train the AI to filter information like you would.
                    </p>
                )}
            </CardHeader>

            <CardContent className="space-y-6 pt-6">
                {step === 1 && (
                    <div className="space-y-6 animate-in slide-in-from-right-4 duration-500">
                        <h3 className="font-semibold text-lg text-foreground">
                            {objective.category === 'Lifestyle' ? 'Part 1: Lifestyle Audit' : 'Part 1: Philosophy'}
                        </h3>

                        {objective.category === 'Lifestyle' ? (
                            // Lifestyle Specific Questions
                            <div className="space-y-5">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-foreground flex items-center gap-2">
                                        🛌 Sleep Strategy
                                    </label>
                                    <Textarea
                                        value={contextAnswers.sleep}
                                        onChange={e => setContextAnswers({ ...contextAnswers, sleep: e.target.value })}
                                        placeholder="e.g. 8h non-negotiable, no screens after 9pm..."
                                        className="bg-muted/30 min-h-[80px]"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-foreground flex items-center gap-2">
                                        🥗 Nutrition & Fueing
                                    </label>
                                    <Textarea
                                        value={contextAnswers.nutrition}
                                        onChange={e => setContextAnswers({ ...contextAnswers, nutrition: e.target.value })}
                                        placeholder="e.g. Whole foods, prioritizing protein..."
                                        className="bg-muted/30 min-h-[80px]"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-foreground flex items-center gap-2">
                                        🏃 Exercise & Movement
                                    </label>
                                    <Textarea
                                        value={contextAnswers.exercise}
                                        onChange={e => setContextAnswers({ ...contextAnswers, exercise: e.target.value })}
                                        placeholder="e.g. Zone 2 cardio, strength 3x week..."
                                        className="bg-muted/30 min-h-[80px]"
                                    />
                                </div>
                                <p className="text-xs text-muted-foreground italic mt-2">
                                    * These inputs will guide the AI on what to prioritize in each category.
                                </p>
                            </div>
                        ) : objective.category === 'Connection' ? (
                            // Connection Specific MCQs
                            <div className="space-y-6">
                                <div className="space-y-3">
                                    <label className="text-sm font-medium text-foreground">How often should we stay in touch?</label>
                                    <div className="grid grid-cols-3 gap-2">
                                        {["Weekly", "Bi-weekly", "Monthly"].map(opt => (
                                            <div
                                                key={opt}
                                                className={cn(
                                                    "border rounded-lg p-3 text-center cursor-pointer transition-all hover:bg-primary/5",
                                                    contextAnswers.connection_frequency === opt ? "border-primary bg-primary/10 text-primary font-medium ring-1 ring-primary" : "bg-card"
                                                )}
                                                onClick={() => setContextAnswers({ ...contextAnswers, connection_frequency: opt })}
                                            >
                                                {opt}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <label className="text-sm font-medium text-foreground">Preferred mode of communication?</label>
                                    <div className="grid grid-cols-2 gap-2">
                                        {["Text / Async", "Phone Call", "Video Chat", "In Person"].map(opt => (
                                            <div
                                                key={opt}
                                                className={cn(
                                                    "border rounded-lg p-3 text-center cursor-pointer transition-all hover:bg-primary/5",
                                                    contextAnswers.connection_mode === opt ? "border-primary bg-primary/10 text-primary font-medium ring-1 ring-primary" : "bg-card"
                                                )}
                                                onClick={() => setContextAnswers({ ...contextAnswers, connection_mode: opt })}
                                            >
                                                {opt}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <label className="text-sm font-medium text-foreground">What style works best?</label>
                                    <div className="grid grid-cols-1 gap-2">
                                        {["Casual & Spontaneous", "Scheduled & Structured", "Deep Dives Only"].map(opt => (
                                            <div
                                                key={opt}
                                                className={cn(
                                                    "border rounded-lg p-3 text-left px-4 cursor-pointer transition-all hover:bg-primary/5",
                                                    contextAnswers.connection_style === opt ? "border-primary bg-primary/10 text-primary font-medium ring-1 ring-primary" : "bg-card"
                                                )}
                                                onClick={() => setContextAnswers({ ...contextAnswers, connection_style: opt })}
                                            >
                                                {opt}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            // Generic Questions (Original)
                            <div className="space-y-3">
                                <div className="space-y-3">
                                    <label className="text-sm font-medium text-muted-foreground">What are 3 key principles they should follow?</label>
                                    <Textarea
                                        value={contextAnswers.recommendations}
                                        onChange={e => setContextAnswers({ ...contextAnswers, recommendations: e.target.value })}
                                        placeholder="e.g. Consistency over intensity..."
                                        className="bg-muted/30"
                                    />
                                </div>
                                <div className="space-y-3">
                                    <label className="text-sm font-medium text-muted-foreground">Any specific sources/authors you trust?</label>
                                    <Input
                                        value={contextAnswers.trustedSources}
                                        onChange={e => setContextAnswers({ ...contextAnswers, trustedSources: e.target.value })}
                                        placeholder="e.g. Huberman, Attia, FoundMyFitness..."
                                        className="bg-muted/30"
                                    />
                                </div>
                                <div className="space-y-3">
                                    <label className="text-sm font-medium text-muted-foreground">What should they avoid? (Red flags)</label>
                                    <Textarea
                                        value={contextAnswers.avoid}
                                        onChange={e => setContextAnswers({ ...contextAnswers, avoid: e.target.value })}
                                        placeholder="e.g. Detox teas, extreme caloric deficits..."
                                        className="bg-muted/30"
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {step === 2 && (
                    <div className="space-y-6 animate-in slide-in-from-right-4 duration-500">
                        <h3 className="font-semibold text-lg">Part 2: Rate this content</h3>
                        <p className="text-sm text-muted-foreground">Would you recommend these to {objective.userName || "them"}?</p>

                        <div className="space-y-4">
                            {(objective.category === 'Connection' ? CONNECTION_CONTENT : SAMPLE_CONTENT).map((item) => (
                                <div key={item.id} className="flex flex-col gap-3 p-4 border rounded-xl bg-card hover:bg-muted/20 transition-colors">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <div className="font-medium">{item.title}</div>
                                            <a
                                                href={item.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-xs text-primary hover:underline flex items-center gap-1 mt-1"
                                            >
                                                {item.source} <ExternalLink className="w-3 h-3" />
                                            </a>
                                        </div>
                                    </div>

                                    <div className="flex gap-2 w-full">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className={cn(
                                                "flex-1 transition-all border-transparent bg-muted/50 hover:bg-green-100 hover:text-green-700",
                                                ratings[item.id] === 'green' && "bg-green-100 text-green-700 ring-2 ring-green-500 ring-offset-1"
                                            )}
                                            onClick={() => setRatings({ ...ratings, [item.id]: 'green' })}
                                        >
                                            <ThumbsUp className="w-4 h-4 mr-2" /> Good
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className={cn(
                                                "flex-1 transition-all border-transparent bg-muted/50 hover:bg-yellow-100 hover:text-yellow-700",
                                                ratings[item.id] === 'yellow' && "bg-yellow-100 text-yellow-700 ring-2 ring-yellow-500 ring-offset-1"
                                            )}
                                            onClick={() => setRatings({ ...ratings, [item.id]: 'yellow' })}
                                        >
                                            Meh
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className={cn(
                                                "flex-1 transition-all border-transparent bg-muted/50 hover:bg-red-100 hover:text-red-700",
                                                ratings[item.id] === 'red' && "bg-red-100 text-red-700 ring-2 ring-red-500 ring-offset-1"
                                            )}
                                            onClick={() => setRatings({ ...ratings, [item.id]: 'red' })}
                                        >
                                            <ThumbsDown className="w-4 h-4 mr-2" /> Bad
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {step === 3 && (
                    <div className="text-center py-6 space-y-4 animate-in zoom-in-95 duration-500">
                        <h3 className="font-semibold text-xl">Ready to submit?</h3>
                        <p className="text-muted-foreground">You've defined the filter logic. The AI will now use your principles to filter future content for {objective.userName}.</p>
                    </div>
                )}

                {step === 4 && (
                    <div className="text-center py-6 space-y-4 animate-in zoom-in-95 duration-500">
                        <div className="mx-auto w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                            <Check className="w-8 h-8" />
                        </div>
                        <h3 className="font-semibold text-xl">Thank You!</h3>
                        <p className="text-muted-foreground">Your input has been saved. You can close this window.</p>
                    </div>
                )}
            </CardContent>

            <CardFooter className="flex justify-between bg-muted/20 py-4 border-t">
                {step < 4 && step > 1 && (
                    <Button variant="ghost" onClick={() => setStep(step - 1)}>Back</Button>
                )}

                {step === 1 && (
                    <Button onClick={() => {
                        if (objective.category === 'Productivity') {
                            handleFinish(); // Productivity is 1-step
                        } else {
                            setStep(2);
                        }
                    }} className="ml-auto w-full md:w-auto">
                        {objective.category === 'Productivity' ? "Submit Recommendation" : "Next Step"}
                    </Button>
                )}
                {step === 2 && (
                    <Button onClick={() => setStep(3)} className="ml-auto w-full md:w-auto" disabled={Object.keys(ratings).length < 3}>
                        {Object.keys(ratings).length < 3 ? "Rate at least 3" : "Finish"}
                    </Button>
                )}
                {step === 3 && (
                    <Button onClick={handleFinish} className="w-full">Initialize Filter</Button>
                )}
            </CardFooter>
        </Card>
    );
}
