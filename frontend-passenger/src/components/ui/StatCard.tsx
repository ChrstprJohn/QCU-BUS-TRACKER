import { type LucideIcon } from 'lucide-react';
import { cn } from '../../lib/utils';

interface StatCardProps {
    icon: LucideIcon;
    label: string;
    value: number | string;
    iconBgClass?: string;
    isLoading?: boolean;
    className?: string;
}

export function StatCard({
    icon: Icon,
    label,
    value,
    iconBgClass = 'bg-primary-100 text-primary-600',
    isLoading = false,
    className,
}: StatCardProps) {
    return (
        <div
            className={cn(
                'bg-white rounded-2xl shadow-sm border border-slate-100 p-6',
                'flex items-center gap-4',
                'transition-all duration-300 hover:shadow-md hover:border-slate-200',
                className,
            )}
        >
            <div
                className={cn(
                    'w-14 h-14 rounded-xl flex items-center justify-center',
                    'transition-transform duration-300 group-hover:scale-105',
                    iconBgClass,
                )}
            >
                <Icon className='w-7 h-7' />
            </div>
            <div>
                <p className='text-sm text-slate-500 mb-1'>{label}</p>
                {isLoading ? (
                    <div className='h-8 w-16 bg-slate-200 rounded animate-pulse' />
                ) : (
                    <p className='text-3xl font-bold text-slate-900'>{value}</p>
                )}
            </div>
        </div>
    );
}
