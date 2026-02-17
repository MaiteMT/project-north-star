"use client";

import React from "react";
import { useStore, AdvisorCategory } from "@/lib/store";
import { Activity, Languages, Zap } from "lucide-react";
import { cn } from "@/lib/cn";

export function Shell({ children }: { children: React.ReactNode }) {
    const { category, setCategory } = useStore();

    const navItems: { id: AdvisorCategory; label: string; icon: React.ReactNode; color: string }[] = [
        {
            id: "Vitality",
            label: "Vitality",
            icon: <Activity size={20} />,
            color: "text-vitality"
        },
        {
            id: "Linguistic",
            label: "Linguistic",
            icon: <Languages size={20} />,
            color: "text-linguistic"
        },
        {
            id: "Systems",
            label: "Systems",
            icon: <Zap size={20} />,
            color: "text-systems"
        },
    ];

    return (
        <div className="flex flex-col min-h-screen text-slate-100 pb-24 md:pb-0">
            {/* Mobile Header (Optional, mostly for status) */}
            <div className="p-4 flex justify-between items-center bg-black/10 backdrop-blur-md md:hidden sticky top-0 z-50">
                <span className="font-bold text-lg tracking-tight">Trusted Advisor</span>
                <div className={cn("w-2 h-2 rounded-full",
                    category === 'Vitality' ? 'bg-vitality' :
                        category === 'Linguistic' ? 'bg-linguistic' : 'bg-systems'
                )} />
            </div>

            <main className="flex-1 container mx-auto p-4 max-w-md md:max-w-2xl">
                {children}
            </main>

            {/* Bottom Navigation */}
            <nav className="fixed bottom-0 left-0 right-0 bg-black/40 backdrop-blur-xl border-t border-white/10 z-50 pb-safe">
                <div className="flex justify-around items-center h-16">
                    {navItems.map((item) => {
                        const isActive = category === item.id;
                        return (
                            <button
                                key={item.id}
                                onClick={() => setCategory(item.id)}
                                className={cn(
                                    "flex flex-col items-center justify-center w-full h-full space-y-1 transition-all",
                                    isActive ? item.color : "text-slate-400 hover:text-slate-200"
                                )}
                            >
                                <div className={cn("p-1 rounded-xl transition-all", isActive && "bg-white/10")}>
                                    {item.icon}
                                </div>
                                <span className="text-[10px] font-medium tracking-wide">{item.label}</span>
                            </button>
                        );
                    })}
                </div>
            </nav>
        </div>
    );
}
