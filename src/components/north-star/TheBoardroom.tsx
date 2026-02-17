import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Advisor } from '@/types/advisor';
import { useAdvisors } from '@/hooks/use-advisors';
import { AdvisorCard } from './AdvisorCard';

export function TheBoardroom() {
    const { advisors, loading, addAdvisor, updateAdvisor, deleteAdvisor } = useAdvisors();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingAdvisor, setEditingAdvisor] = useState<Advisor | null>(null);

    // Form State
    const [formData, setFormData] = useState<Partial<Advisor>>({
        name: '',
        domain: 'strategy',
        philosophyPrompt: '',
        avatar: ''
    });

    const handleOpenModal = (advisor?: Advisor) => {
        if (advisor) {
            setEditingAdvisor(advisor);
            setFormData(advisor);
        } else {
            setEditingAdvisor(null);
            setFormData({ name: '', domain: 'strategy', philosophyPrompt: '', avatar: '' });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name || !formData.philosophyPrompt) return;

        if (editingAdvisor) {
            updateAdvisor({ ...editingAdvisor, ...formData } as Advisor);
        } else {
            addAdvisor(formData as Omit<Advisor, 'id'>);
        }
        setIsModalOpen(false);
    };

    if (loading) return <div className="p-8 text-center opacity-50">Assemble the board...</div>;

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="flex justify-between items-end">
                <div>
                    <h2 className="text-3xl font-light tracking-tight text-white mb-2">The Boardroom</h2>
                    <p className="text-zinc-400 font-light">Curate your council of trusted advisors.</p>
                </div>
                <button
                    onClick={() => handleOpenModal()}
                    className="flex items-center gap-2 px-5 py-2.5 bg-zinc-100 text-zinc-900 rounded-full font-medium hover:bg-white hover:scale-105 transition-all shadow-lg hover:shadow-zinc-500/20"
                >
                    <Plus size={18} />
                    <span>Recruit Advisor</span>
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {advisors.map(advisor => (
                    <AdvisorCard
                        key={advisor.id}
                        advisor={advisor}
                        onEdit={handleOpenModal}
                        onDelete={deleteAdvisor}
                    />
                ))}
            </div>

            {/* Simplified Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-lg shadow-2xl animate-scale-in">
                        <div className="flex justify-between items-center p-6 border-b border-white/5">
                            <h3 className="text-xl font-medium">{editingAdvisor ? 'Brief Advisor' : 'Recruit Advisor'}</h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-zinc-500 hover:text-white">
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-5">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-xs uppercase tracking-wider text-zinc-500 font-medium">Name</label>
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full bg-zinc-800/50 border border-zinc-700 rounded-lg px-4 py-2.5 focus:outline-none focus:border-zinc-500 transition-colors"
                                        placeholder="e.g. Marcus Aurelius"
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs uppercase tracking-wider text-zinc-500 font-medium">Domain</label>
                                    <select
                                        value={formData.domain}
                                        onChange={e => setFormData({ ...formData, domain: e.target.value as any })}
                                        className="w-full bg-zinc-800/50 border border-zinc-700 rounded-lg px-4 py-2.5 focus:outline-none focus:border-zinc-500 transition-colors appearance-none"
                                    >
                                        <option value="strategy">Strategy</option>
                                        <option value="health">Health</option>
                                        <option value="politics">Politics</option>
                                        <option value="devil">Devil's Advocate</option>
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs uppercase tracking-wider text-zinc-500 font-medium">Philosophy Prompt</label>
                                <textarea
                                    value={formData.philosophyPrompt}
                                    onChange={e => setFormData({ ...formData, philosophyPrompt: e.target.value })}
                                    className="w-full bg-zinc-800/50 border border-zinc-700 rounded-lg px-4 py-3 h-32 focus:outline-none focus:border-zinc-500 transition-colors resize-none"
                                    placeholder="Describe how this advisor should think and analyze content..."
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs uppercase tracking-wider text-zinc-500 font-medium">Avatar (Optional Emoji)</label>
                                <input
                                    type="text"
                                    value={formData.avatar}
                                    onChange={e => setFormData({ ...formData, avatar: e.target.value })}
                                    className="w-full bg-zinc-800/50 border border-zinc-700 rounded-lg px-4 py-2.5 focus:outline-none focus:border-zinc-500 transition-colors"
                                    placeholder="e.g. 🏛️"
                                />
                            </div>

                            <div className="pt-4 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-5 py-2.5 rounded-lg text-zinc-400 hover:text-white transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-6 py-2.5 bg-zinc-100 text-zinc-900 rounded-lg font-medium hover:bg-white shadow-lg shadow-zinc-900/20 transition-all hover:scale-[1.02]"
                                >
                                    {editingAdvisor ? 'Save Changes' : 'Recruit'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
