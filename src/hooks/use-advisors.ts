import { useState, useEffect } from 'react';
import { Advisor, DEFAULT_ADVISORS } from '@/types/advisor';
import { AdvisorStorage } from '@/services/advisor-storage';

export function useAdvisors() {
    const [advisors, setAdvisors] = useState<Advisor[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Load initial data
        let currentAdvisors = AdvisorStorage.getAdvisors();

        // Migration: Rename Dr. Vitalis to Dr. Mercedes if found
        const vitalisIndex = currentAdvisors.findIndex(a => a.name === 'Dr. Vitalis');
        if (vitalisIndex !== -1) {
            console.log("Migrating Health Advisor: Dr. Vitalis -> Dr. Mercedes");
            const newHealthAdvisor = DEFAULT_ADVISORS.find(a => a.id === 'default-health');
            if (newHealthAdvisor) {
                currentAdvisors[vitalisIndex] = newHealthAdvisor;
                AdvisorStorage.saveAdvisors(currentAdvisors);
            }
        }

        // Migration: Fix Strategos Icon (chess -> ♞)
        const strategosIndex = currentAdvisors.findIndex(a => a.id === 'default-strategy' && a.avatar === 'chess');
        if (strategosIndex !== -1) {
            console.log("Migrating Strategos Icon: chess -> ♞");
            currentAdvisors[strategosIndex].avatar = '♞';
            AdvisorStorage.saveAdvisors(currentAdvisors);
        }

        setAdvisors(currentAdvisors);
        setLoading(false);
    }, []);

    const addAdvisor = (advisor: Omit<Advisor, 'id'>) => {
        const newAdvisor: Advisor = {
            ...advisor,
            id: crypto.randomUUID()
        };
        const updated = AdvisorStorage.addAdvisor(newAdvisor);
        setAdvisors(updated);
    };

    const updateAdvisor = (advisor: Advisor) => {
        const updated = AdvisorStorage.updateAdvisor(advisor);
        setAdvisors(updated);
    };

    const deleteAdvisor = (id: string) => {
        const updated = AdvisorStorage.deleteAdvisor(id);
        setAdvisors(updated);
    };

    const resetAdvisors = () => {
        const defaults = AdvisorStorage.resetToDefaults();
        setAdvisors(defaults);
    }

    return {
        advisors,
        loading,
        addAdvisor,
        updateAdvisor,
        deleteAdvisor,
        resetAdvisors
    };
}
