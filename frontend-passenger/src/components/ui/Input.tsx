import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '../../lib/utils';
import type { LucideIcon } from 'lucide-react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    error?: string;
    label?: string;
    leftIcon?: LucideIcon;
    rightIcon?: LucideIcon;
    onRightIconClick?: () => void;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
    (
        {
            className,
            error,
            label,
            leftIcon: LeftIcon,
            rightIcon: RightIcon,
            onRightIconClick,
            ...props
        },
        ref,
    ) => {
        return (
            <div className='space-y-1.5'>
                {label && (
                    <label className='block text-sm font-medium text-slate-700'>{label}</label>
                )}
                <div className='relative'>
                    {LeftIcon && (
                        <div className='absolute left-3 top-1/2 -translate-y-1/2 text-slate-400'>
                            <LeftIcon className='w-5 h-5' />
                        </div>
                    )}
                    <input
                        ref={ref}
                        className={cn(
                            'w-full rounded-lg border bg-white text-slate-900 text-sm',
                            'placeholder:text-slate-400',
                            'transition-all duration-200',
                            'focus:outline-none focus:ring-2',
                            // Padding based on icons
                            LeftIcon ? 'pl-10' : 'pl-4',
                            RightIcon ? 'pr-10' : 'pr-4',
                            'py-2.5',
                            // Error state
                            error
                                ? 'border-red-300 focus:ring-red-500/20 focus:border-red-500'
                                : 'border-slate-200 focus:ring-primary-500/20 focus:border-primary-500',
                            className,
                        )}
                        {...props}
                    />
                    {RightIcon && (
                        <button
                            type='button'
                            onClick={onRightIconClick}
                            className='absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors'
                        >
                            <RightIcon className='w-5 h-5' />
                        </button>
                    )}
                </div>
                {error && <p className='text-sm text-red-600'>{error}</p>}
            </div>
        );
    },
);

Input.displayName = 'Input';
