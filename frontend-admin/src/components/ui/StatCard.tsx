import { ReactNode } from 'react';

interface StatCardProps {
    title: string;
    value: string | number;
    icon: ReactNode;
    variant?: 'default' | 'primary';
    trend?: {
        value: number;
        isPositive: boolean;
    };
}

export function StatCard({ title, value, icon, variant = 'default', trend }: StatCardProps) {
    return (
        <div
            className={`bg-white rounded-xl p-4 lg:p-6 shadow-sm border ${
                variant === 'primary'
                    ? 'border-blue-600/20 bg-gradient-to-br from-blue-50 to-blue-100/50'
                    : 'border-gray-100'
            }`}
        >
            <div className='flex items-start justify-between gap-3'>
                <div className='min-w-0 flex-1'>
                    <p className='text-xs lg:text-sm font-medium text-gray-500 truncate'>{title}</p>
                    <p className='text-2xl lg:text-3xl font-bold text-gray-800 mt-1'>{value}</p>
                    {trend && (
                        <p
                            className={`text-xs lg:text-sm mt-1 lg:mt-2 flex items-center gap-1 ${
                                trend.isPositive ? 'text-emerald-600' : 'text-red-600'
                            }`}
                        >
                            <span className={trend.isPositive ? 'rotate-0' : 'rotate-180'}>↑</span>
                            {Math.abs(trend.value)}% from last week
                        </p>
                    )}
                </div>
                <div
                    className={`p-2.5 lg:p-3 rounded-xl flex-shrink-0 ${
                        variant === 'primary'
                            ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25'
                            : 'bg-gray-100 text-gray-600'
                    }`}
                >
                    {icon}
                </div>
            </div>
        </div>
    );
}

export default StatCard;
