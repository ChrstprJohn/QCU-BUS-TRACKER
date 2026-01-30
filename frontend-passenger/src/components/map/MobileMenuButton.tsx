import { Menu } from 'lucide-react';
import { cn } from '../../lib/utils';

interface MobileMenuButtonProps {
    onClick: () => void;
    className?: string;
}

export function MobileMenuButton({ onClick, className }: MobileMenuButtonProps) {
    return (
        <button
            onClick={onClick}
            aria-label='Open menu'
            className={cn(
                'lg:hidden absolute top-4 left-4 z-20',
                'bg-primary-600 text-white p-2.5 rounded-lg shadow-lg',
                'flex items-center justify-center',
                'hover:bg-primary-700 transition-colors',
                className,
            )}
        >
            <Menu className='w-5 h-5' />
        </button>
    );
}
