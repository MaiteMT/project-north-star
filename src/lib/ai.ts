import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize Gemini (User must provide API key)
const getGenAI = (apiKey: string) => new GoogleGenerativeAI(apiKey);

export type CoachContext = {
    goal: string;
    category: string;
    recommendations: string;
    trustedSources: string;
    avoid: string;
};

export type AnalysisResult = {
    status: "green" | "yellow" | "red";
    confidence: number;
    reason: string;
    summary: string;
    takeaways: string[];
};

// List of preference if ListModels fails or for sorting
const PREFERRED_MODELS = [
    "gemini-1.5-flash",
    "gemini-1.5-flash-001",
    "gemini-1.5-pro",
    "gemini-1.5-pro-001",
    "gemini-1.0-pro",
    "gemini-pro"
];

let cachedModelName: string | null = null;

async function getBestModel(apiKey: string): Promise<string> {
    if (cachedModelName) return cachedModelName;

    try {
        // Dynamic Discovery: specific for the user's key/region
        console.log("Fetching available models...");
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
        if (!response.ok) {
            console.warn("ListModels failed, falling back to defaults.");
            throw new Error("ListModels failed");
        }

        const data = await response.json();
        const models = data.models || [];

        // Filter for generateContent support
        const supportedModels = models.filter((m: any) =>
            m.supportedGenerationMethods?.includes("generateContent")
        );

        if (supportedModels.length === 0) throw new Error("No supported models found.");

        // Find best match from preference list
        for (const pref of PREFERRED_MODELS) {
            const found = supportedModels.find((m: any) => m.name.includes(pref));
            if (found) {
                // Determine clean name (remove 'models/' prefix if API returns it)
                const name = found.name.replace("models/", "");
                console.log(`Discovered best model: ${name}`);
                cachedModelName = name;
                return name;
            }
        }

        // Fallback: just take the first supported one
        const fallback = supportedModels[0].name.replace("models/", "");
        console.log(`Using fallback discovered model: ${fallback}`);
        cachedModelName = fallback;
        return fallback;

    } catch (e) {
        console.error("Dynamic discovery error:", e);
        // Ultimate fallback if fetch fails (e.g. CORS or network)
        return "gemini-pro";
    }
}

async function generateWithFallback(apiKey: string, prompt: string) {
    const genAI = getGenAI(apiKey);

    // Get the dynamically confirmed model
    const modelName = await getBestModel(apiKey);

    try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent(prompt);
        return result;
    } catch (error: any) {
        console.error(`Dynamic model ${modelName} failed:`, error);
        // If the dynamic one failed, try 'gemini-pro' as a hail mary
        if (modelName !== 'gemini-pro') {
            console.log("Retrying with gemini-pro...");
            const model = genAI.getGenerativeModel({ model: "gemini-pro" });
            return await model.generateContent(prompt);
        }
        throw error;
    }
}

export async function analyzeContent(
    apiKey: string,
    content: string,
    context: CoachContext
): Promise<AnalysisResult> {
    if (!content) throw new Error("Content is required");

    const prompt = `
    You are an AI acting as a proxy for a human coach. 
    Your goal is to filter information for a user based on the Coach's strict principles.
    
    COACH CONTEXT:
    - User's Goal: "${context.goal}"
    - Category: "${context.category}"
    - Coach's Key Recommendations: "${context.recommendations}"
    - Trusted Sources: "${context.trustedSources}"
    - Red Flags/Avoid: "${context.avoid}"

    TASK:
    Analyze the following content (which may be a URL, text snippet, or description of an image):
    "${content}"

    Determine if this content is helpful ("green"), worth reviewing ("yellow"), or harmful/irrelevant ("red") for THIS specific user's goal.
    
    OUTPUT JSON ONLY:
    {
      "status": "green" | "yellow" | "red",
      "confidence": number (0-100),
      "reason": "Short explanation (1 sentence) linking back to coach principles.",
      "summary": "2-3 sentence summary of the content.",
      "takeaways": ["Actionable tip 1", "Actionable tip 2", "Actionable tip 3"]
    }
  `;

    try {
        const result = await generateWithFallback(apiKey, prompt);
        const text = result.response.text();
        const jsonStr = text.replace(/```json/g, "").replace(/```/g, "").trim();
        return JSON.parse(jsonStr) as AnalysisResult;
    } catch (error) {
        console.error("AI Analysis Failed Logic:", error);
        return {
            status: "yellow",
            confidence: 0,
            reason: "AI Service failed. Please check API Key.",
            summary: "Could not generate summary.",
            takeaways: []
        };
    }
}

export async function synthesizeLearnings(
    apiKey: string,
    items: AnalysisResult[],
    context: CoachContext
): Promise<string> {
    const prompt = `
    Based on the following list of content items that have been filtered for the goal: "${context.goal}",
    Create a "Master Guide" summary.
    
    Items:
    ${JSON.stringify(items.map(i => i.summary).slice(0, 10))}
    
    Create a concise, bulleted Markdown summary of the key learnings so far. Title it "Knowledge Base".
  `;

    try {
        const result = await generateWithFallback(apiKey, prompt);
        return result.response.text();
    } catch (error) {
        return "Could not synthesize learnings.";
    }
}

export async function generateCoachPlan(
    apiKey: string,
    context: CoachContext
): Promise<{ plan: string; articles: { title: string; reason: string }[] }> {
    const prompt = `
    You are an AI Coach.
    User's Goal: "${context.goal}"
    Category: "${context.category}"
    Coach's Principles: "${context.recommendations}"
    Avoid: "${context.avoid}"

    Create a 3-step Action Plan for the user to achieve their goal, strictly adhering to the coach's principles.
    ALSO, suggest 3 specific topics or types of articles they should read to get started.

    OUTPUT JSON ONLY:
    {
      "plan": "Markdown string of the 3-step plan",
      "articles": [
        { "title": "Topic/Article Title", "reason": "Why this aligns with the coach" }
      ]
    }
    `;

    try {
        const result = await generateWithFallback(apiKey, prompt);
        const text = result.response.text();
        const jsonStr = text.replace(/```json/g, "").replace(/```/g, "").trim();
        return JSON.parse(jsonStr);
    } catch (error) {
        console.error("Coach Plan Failed:", error);
        return { plan: "Could not generate plan.", articles: [] };
    }
}
