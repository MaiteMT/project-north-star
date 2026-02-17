import { Advisor } from '@/types/advisor';
import { Edit2, Trash2, User } from 'lucide-react';

interface AdvisorCardProps {
    advisor: Advisor;
    onEdit: (advisor: Advisor) => void;
    onDelete: (id: string) => void;
}

export function AdvisorCard({ advisor, onEdit, onDelete }: AdvisorCardProps) {
    // Determine color theme based on domain
    const getDomainColor = (domain: string) => {
        switch (domain) {
            case 'health': return 'border-emerald-500/30 bg-emerald-500/5 text-emerald-200';
            case 'strategy': return 'border-blue-500/30 bg-blue-500/5 text-blue-200';
            case 'politics': return 'border-purple-500/30 bg-purple-500/5 text-purple-200';
            case 'devil': return 'border-red-500/30 bg-red-500/5 text-red-200';
            default: return 'border-zinc-500/30 bg-zinc-500/5 text-zinc-200';
        }
    };

    const domainStyles = getDomainColor(advisor.domain);

    return (
        <div className={`relative group p-6 rounded-2xl border backdrop-blur-sm transition-all duration-300 hover:scale-[1.02] hover:shadow-xl ${domainStyles}`}>
            <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-xl shadow-inner">
                        {advisor.avatar || <User size={18} />}
                    </div>
                    <div>
                        <h3 className="font-semibold text-lg tracking-tight">{advisor.name}</h3>
                        <span className="text-xs uppercase tracking-wider opacity-60 font-medium">{advisor.domain}</span>
                    </div>
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                        onClick={() => onEdit(advisor)}
                        className="p-2 rounded-lg hover:bg-white/10 text-white/70 hover:text-white"
                        aria-label="Edit"
                    >
                        <Edit2 size={16} />
                    </button>
                    <button
                        onClick={() => onDelete(advisor.id)}
                        className="p-2 rounded-lg hover:bg-red-500/20 text-white/70 hover:text-red-300"
                        aria-label="Delete"
                    >
                        <Trash2 size={16} />
                    </button>
                </div>
            </div>

            <p className="text-sm opacity-80 leading-relaxed line-clamp-3">
                {advisor.philosophyPrompt}
            </p>
        </div>
    );
}
