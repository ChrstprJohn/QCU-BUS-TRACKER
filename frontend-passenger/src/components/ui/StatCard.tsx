interface StatCardProps {
    icon: string;
    label: string;
    value: number | string;
    iconBgClass?: string;
    isLoading?: boolean;
}

export function StatCard({
    icon,
    label,
    value,
    iconBgClass = 'bg-primary-100 text-primary-600',
    isLoading = false,
}: StatCardProps) {
    return (
        <div className='stat-card'>
            <div className={`stat-card-icon ${iconBgClass}`}>{icon}</div>
            <div>
                <p className='text-small mb-1'>{label}</p>
                {isLoading ? (
                    <div className='skeleton h-8 w-16' />
                ) : (
                    <p className='text-3xl font-bold text-slate-900'>{value}</p>
                )}
            </div>
        </div>
    );
}
