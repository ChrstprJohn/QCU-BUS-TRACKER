import { type LucideIcon } from 'lucide-react';
import { cn } from '../../lib/utils';

interface FeatureCardProps {
    icon: LucideIcon;
    title: string;
    description: string;
    iconColor?: string;
    className?: string;
}

export function FeatureCard({
    icon: Icon,
    title,
    description,
    iconColor = 'bg-primary-100 text-primary-600',
    className,
}: FeatureCardProps) {
    return (
        <div
            className={cn(
                'group relative bg-white rounded-2xl p-6 border border-slate-100',
                'shadow-sm hover:shadow-lg hover:border-slate-200',
                'transition-all duration-300',
                className,
            )}
        >
            {/* Icon */}
            <div
                className={cn(
                    'w-12 h-12 rounded-xl flex items-center justify-center mb-4',
                    'transition-transform duration-300 group-hover:scale-110',
                    iconColor,
                )}
            >
                <Icon className='w-6 h-6' />
            </div>

            {/* Content */}
            <h3 className='font-semibold text-slate-900 mb-2'>{title}</h3>
            <p className='text-sm text-slate-500 leading-relaxed'>{description}</p>
        </div>
    );
}
