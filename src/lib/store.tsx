"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type AdvisorCategory = "Vitality" | "Linguistic" | "Systems";

export type AdviceItem = {
    id: string;
    category: AdvisorCategory;
    source: string;
    content: string;
    timestamp: number;
};

export type AdvisorPlan = {
    alignment: string;
    weeklyPlan: string[];
    curation: string[];
    timestamp: number;
};

type StoreContextType = {
    category: AdvisorCategory;
    setCategory: (c: AdvisorCategory) => void;
    adviceVault: AdviceItem[];
    addAdvice: (item: Omit<AdviceItem, "id" | "timestamp">) => void;
    advisorPlans: Record<AdvisorCategory, AdvisorPlan | null>;
    setAdvisorPlan: (category: AdvisorCategory, plan: AdvisorPlan) => void;
    feedbackLog: Record<string, "spot-on" | "generic">; // Key: Plan timestamp or ID
    logFeedback: (id: string, type: "spot-on" | "generic") => void;
};

const StoreContext = createContext<StoreContextType | null>(null);

const STORE_KEY = "trusted-advisor-vault-v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
    const [category, setCategory] = useState<AdvisorCategory>("Vitality");
    const [adviceVault, setAdviceVault] = useState<AdviceItem[]>([]);
    const [advisorPlans, setAdvisorPlans] = useState<Record<AdvisorCategory, AdvisorPlan | null>>({
        Vitality: null,
        Linguistic: null,
        Systems: null,
    });
    const [feedbackLog, setFeedbackLog] = useState<Record<string, "spot-on" | "generic">>({});
    const [isLoaded, setIsLoaded] = useState(false);

    // Load from LocalStorage
    useEffect(() => {
        const saved = localStorage.getItem(STORE_KEY);
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                setAdviceVault(parsed.adviceVault || []);
                setAdvisorPlans(parsed.advisorPlans || { Vitality: null, Linguistic: null, Systems: null });
                setFeedbackLog(parsed.feedbackLog || {});
            } catch (e) {
                console.error("Failed to load store", e);
            }
        }
        setIsLoaded(true);
    }, []);

    // Save to LocalStorage
    useEffect(() => {
        if (!isLoaded) return;
        const state = {
            adviceVault,
            advisorPlans,
            feedbackLog,
        };
        localStorage.setItem(STORE_KEY, JSON.stringify(state));
    }, [adviceVault, advisorPlans, feedbackLog, isLoaded]);

    const addAdvice = (item: Omit<AdviceItem, "id" | "timestamp">) => {
        const newItem: AdviceItem = {
            ...item,
            id: Math.random().toString(36).substring(7),
            timestamp: Date.now(),
        };
        setAdviceVault((prev) => [newItem, ...prev]);
    };

    const setAdvisorPlan = (cat: AdvisorCategory, plan: AdvisorPlan) => {
        setAdvisorPlans((prev) => ({ ...prev, [cat]: plan }));
    };

    const logFeedback = (id: string, type: "spot-on" | "generic") => {
        setFeedbackLog(prev => ({ ...prev, [id]: type }));
    }

    const value: StoreContextType = {
        category,
        setCategory,
        adviceVault,
        addAdvice,
        advisorPlans,
        setAdvisorPlan,
        feedbackLog,
        logFeedback
    };

    return (
        <StoreContext.Provider value= { value } >
        { children }
        </StoreContext.Provider>
    );
}

export function useStore() {
    const context = useContext(StoreContext);
    if (!context) throw new Error("useStore must be used within StoreProvider");
    return context;
}
