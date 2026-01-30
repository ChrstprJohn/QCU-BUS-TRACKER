import { type ReactNode } from 'react';
import { cn } from '../../lib/utils';

interface HeroProps {
    children: ReactNode;
    className?: string;
    variant?: 'default' | 'gradient' | 'image';
}

export function Hero({ children, className, variant = 'default' }: HeroProps) {
    const variantStyles = {
        default: 'bg-slate-50',
        gradient: 'bg-gradient-to-br from-slate-50 via-white to-primary-50',
        image: 'relative bg-slate-900',
    };

    return (
        <section className={cn('relative overflow-hidden', variantStyles[variant], className)}>
            {/* Background decorations */}
            {variant !== 'image' && (
                <>
                    {/* Animated gradient mesh background */}
                    <div className='absolute inset-0 overflow-hidden pointer-events-none'>
                        {/* Top-right primary gradient orb */}
                        <div className='absolute -top-40 -right-40 w-96 h-96 bg-primary-300/20 rounded-full blur-3xl animate-pulse' />

                        {/* Bottom-left emerald gradient orb */}
                        <div
                            className='absolute -bottom-40 -left-40 w-96 h-96 bg-emerald-300/20 rounded-full blur-3xl animate-pulse'
                            style={{ animationDelay: '1s' }}
                        />

                        {/* Center cyan accent orb (subtle) */}
                        <div
                            className='absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-cyan-300/10 rounded-full blur-3xl animate-pulse'
                            style={{ animationDelay: '0.5s' }}
                        />

                        {/* Additional floating orbs for depth */}
                        <div
                            className='absolute top-1/3 right-1/4 w-64 h-64 bg-primary-200/10 rounded-full blur-2xl animate-pulse'
                            style={{ animationDelay: '1.5s' }}
                        />
                        <div
                            className='absolute bottom-1/4 left-1/3 w-56 h-56 bg-emerald-200/10 rounded-full blur-2xl animate-pulse'
                            style={{ animationDelay: '2s' }}
                        />
                    </div>

                    {/* Grid pattern overlay */}
                    <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAwIDEwIEwgNDAgMTAgTSAxMCAwIEwgMTAgNDAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgxNSwgMjMsIDQyLCAwLjAzKSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-40" />

                    {/* Radial gradient overlay for depth */}
                    <div className='absolute inset-0 bg-gradient-radial from-transparent via-transparent to-slate-100/20 pointer-events-none' />
                </>
            )}
            <div className='relative z-10'>{children}</div>
        </section>
    );
}

interface HeroContentProps {
    children: ReactNode;
    className?: string;
}

export function HeroContent({ children, className }: HeroContentProps) {
    return (
        <div className={cn('pt-24 pb-16 md:pt-32 md:pb-24 lg:pt-40 lg:pb-32', className)}>
            {children}
        </div>
    );
}

interface HeroTitleProps {
    children: ReactNode;
    className?: string;
}

export function HeroTitle({ children, className }: HeroTitleProps) {
    return (
        <h1
            className={cn(
                'text-4xl md:text-5xl lg:text-6xl font-bold text-slate-900 tracking-tight leading-tight',
                className,
            )}
        >
            {children}
        </h1>
    );
}

interface HeroSubtitleProps {
    children: ReactNode;
    className?: string;
}

export function HeroSubtitle({ children, className }: HeroSubtitleProps) {
    return (
        <p className={cn('text-lg md:text-xl text-slate-600 leading-relaxed', className)}>
            {children}
        </p>
    );
}
