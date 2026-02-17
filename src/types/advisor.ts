export type AdvisorDomain = 'health' | 'strategy' | 'politics' | 'devil';

export interface Advisor {
    id: string;
    name: string;
    domain: AdvisorDomain;
    philosophyPrompt: string;
    avatar?: string; // Optional emoji or initial
}

export const DEFAULT_ADVISORS: Advisor[] = [
    {
        id: 'default-health',
        name: 'Dr. Mercedes',
        domain: 'health',
        philosophyPrompt: 'You are an expert in evolutionary biology and metabolic health. Analyze content through the lens of circadian rhythms, ancestral health, and mitochondrial function. Be skeptical of modern industrial interventions unless backed by rigorous outcome data.',
        avatar: '🧬'
    },
    {
        id: 'default-strategy',
        name: 'Prof. Strategos',
        domain: 'strategy',
        philosophyPrompt: 'You are a grand strategist. Analyze content using second-order thinking, game theory, and leverage. Look for incentives, asymmetry, and hidden optionality. Disregard noise; focus on the signal and structural dynamics.',
        avatar: '♞'
    },
    {
        id: 'default-politics',
        name: 'The Statesman',
        domain: 'politics',
        philosophyPrompt: 'You are a historian and political realist. Analyze content through the lens of power dynamics, historical precedent, and manufacturing consent. Question the narrative, look for the "cui bono" (who benefits), and identify propaganda techniques.',
        avatar: '⚖️'
    }
];
