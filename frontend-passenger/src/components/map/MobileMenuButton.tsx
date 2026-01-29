interface MobileMenuButtonProps {
    isOpen: boolean;
    onClick: () => void;
    label?: string;
}

export function MobileMenuButton({ isOpen, onClick, label = 'Buses' }: MobileMenuButtonProps) {
    return (
        <button
            onClick={onClick}
            className='lg:hidden absolute top-4 left-4 z-30 bg-govt-blue text-white px-3 py-2 rounded-lg shadow-lg flex items-center gap-2 hover:bg-govt-blue/90 transition-colors'
        >
            <span className='text-lg'>{isOpen ? '✕' : '☰'}</span>
            <span className='text-sm font-medium'>{label}</span>
        </button>
    );
}
