import { Advisor, DEFAULT_ADVISORS } from '@/types/advisor';

const STORAGE_KEY = 'north_star_advisors_v1';

export const AdvisorStorage = {
    getAdvisors: (): Advisor[] => {
        if (typeof window === 'undefined') return DEFAULT_ADVISORS;

        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (!stored) {
                // Initialize with defaults if empty
                localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_ADVISORS));
                return DEFAULT_ADVISORS;
            }
            return JSON.parse(stored);
        } catch (error) {
            console.error('Failed to load advisors:', error);
            return DEFAULT_ADVISORS;
        }
    },

    saveAdvisors: (advisors: Advisor[]): void => {
        if (typeof window === 'undefined') return;
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(advisors));
        } catch (error) {
            console.error('Failed to save advisors:', error);
        }
    },

    addAdvisor: (advisor: Advisor): Advisor[] => {
        const current = AdvisorStorage.getAdvisors();
        const updated = [...current, advisor];
        AdvisorStorage.saveAdvisors(updated);
        return updated;
    },

    updateAdvisor: (updatedAdvisor: Advisor): Advisor[] => {
        const current = AdvisorStorage.getAdvisors();
        const updated = current.map(a => a.id === updatedAdvisor.id ? updatedAdvisor : a);
        AdvisorStorage.saveAdvisors(updated);
        return updated;
    },

    deleteAdvisor: (id: string): Advisor[] => {
        const current = AdvisorStorage.getAdvisors();
        const updated = current.filter(a => a.id !== id);
        AdvisorStorage.saveAdvisors(updated);
        return updated;
    },

    resetToDefaults: (): Advisor[] => {
        AdvisorStorage.saveAdvisors(DEFAULT_ADVISORS);
        return DEFAULT_ADVISORS;
    }
};
