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
            className={`bg-white rounded-xl p-6 shadow-sm border ${
                variant === 'primary'
                    ? 'border-blue-600/20 bg-blue-600/5'
                    : 'border-gray-100'
            }`}
        >
            <div className='flex items-start justify-between'>
                <div>
                    <p className='text-sm font-medium text-gray-500'>{title}</p>
                    <p className='text-3xl font-bold text-gray-800 mt-1'>{value}</p>
                    {trend && (
                        <p
                            className={`text-sm mt-2 ${
                                trend.isPositive ? 'text-emerald-600' : 'text-red-600'
                            }`}
                        >
                            {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
                        </p>
                    )}
                </div>
                <div
                    className={`p-3 rounded-xl ${
                        variant === 'primary'
                            ? 'bg-blue-600 text-white'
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
