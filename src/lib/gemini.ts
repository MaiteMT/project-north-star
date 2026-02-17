import { GoogleGenerativeAI } from "@google/generative-ai";
import { AdviceItem, AdvisorCategory, AdvisorPlan } from "./store";

// Use the API key from environment variable
const API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "";

const getGenAI = () => new GoogleGenerativeAI(API_KEY);

const PERSONAS: Record<AdvisorCategory, string> = {
    Vitality: "You are a ruthless but caring health optimizer. Focus on longevity, energy, and strength. Your tone is direct and motivating.",
    Linguistic: "You are a warm, immersive language coach specializing in Brazilian culture and Portuguese. Focus on slang, fluidity, and cultural nuance. Your tone is joyous and encouraging.",
    Systems: "You are a high-performance productivity architect. Focus on leverage, automation, and clear thinking. Your tone is analytical and precise."
};

export async function generateAdvisorPlan(
    category: AdvisorCategory,
    items: AdviceItem[]
): Promise<AdvisorPlan> {
    if (!API_KEY) {
        throw new Error("Missing Gemini API Key");
    }

    const genAI = getGenAI();
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const recentAdvice = items
        .filter(i => i.category === category)
        .slice(0, 10) // Take last 10 items
        .map(i => `- [${i.source}]: ${i.content}`)
        .join("\n");

    const prompt = `
    ${PERSONAS[category]}

    You are analyzing the user's "Advice Vault" to create a weekly action plan.
    
    ADVICE VAULT CONTENT:
    ${recentAdvice || "No specific advice logged yet. Use general principles for this category."}

    TASK:
    Generate a JSON response with 3 sections:
    1. "alignment": A 2-sentence summary of the consensus of the advice.
    2. "weeklyPlan": A list of 3-5 specific, actionable checkboxes for this week based on the advice.
    3. "curation": A list of 2-3 key terms, slang, or concepts extracted from the advice (or relevant to the persona if empty).

    OUTPUT JSON ONLY (No markdown formatting):
    {
        "alignment": "string",
        "weeklyPlan": ["string", "string"],
        "curation": ["string", "string"]
    }
    `;

    try {
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const cleaned = text.replace(/```json/g, "").replace(/```/g, "").trim();
        return {
            ...JSON.parse(cleaned),
            timestamp: Date.now()
        };
    } catch (e) {
        console.error("Gemini Generation Failed", e);
        return {
            alignment: "Systems offline. Unable to sync with Advisor content.",
            weeklyPlan: ["Review manual notes", "Check back later"],
            curation: ["Error"],
            timestamp: Date.now()
        };
    }
}
