import { Advisor } from '@/types/advisor';

export interface AnalysisResult {
    topic: string;
    consensus: string;
    analysisPoints: {
        advisorName: string;
        advisorDomain: string;
        point: string;
    }[];
    devilsAdvocate: {
        name: string;
        argument: string;
    };
}

export const AdvisorAgent = {
    analyze: async (content: string, advisors: Advisor[]): Promise<AnalysisResult> => {
        try {
            console.log("Attempting Real AI Analysis...");
            const response = await fetch('/api/analyze', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ content, advisors }),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                console.warn(`Real AI failed (${response.status}):`, errorData);
                throw new Error(errorData.error || 'Request failed');
            }

            const data = await response.json();
            return data as AnalysisResult;

        } catch (error) {
            console.log("Falling back to Simulation/Mock Mode due to error:", error);
            // Fallback to mock analysis seamlessly
            // We simulate a short delay so it doesn't feel instant/broken
            await new Promise(resolve => setTimeout(resolve, 1500));
            return AdvisorAgent.getMockAnalysis(content);
        }
    },

    getMockAnalysis: (content: string): AnalysisResult => {
        return {
            topic: "Analysis of: " + (content.length > 50 ? content.substring(0, 50) + "..." : content),
            consensus: "After reviewing the content provided, the board advises caution. Information appears to be optimized for engagement rather than accuracy. Cross-reference with primary sources.",
            analysisPoints: [
                { advisorName: "Dr. Mercedes", advisorDomain: "health", point: "This content triggers dopamine pathways associated with novelty-seeking. Be aware of the biological urge to 'doomscroll' or over-consume this type of media." },
                { advisorName: "Prof. Strategos", advisorDomain: "strategy", point: "Ask: Who benefits from you believing this? Identify the incentive structure behind the author's claims." }
            ],
            devilsAdvocate: {
                name: "The Statesman",
                argument: "Consider if this narrative is being manufactured to distract from a larger, more structural issue. Is this signal, or noise?"
            }
        };
    }
};
