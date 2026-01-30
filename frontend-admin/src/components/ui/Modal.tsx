import { X } from 'lucide-react';
import { useEffect } from 'react';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
    footer?: React.ReactNode;
    size?: 'sm' | 'md' | 'lg' | 'xl';
}

export function Modal({ isOpen, onClose, title, children, footer, size = 'md' }: ModalProps) {
    const sizeClasses = {
        sm: 'max-w-sm',
        md: 'max-w-lg',
        lg: 'max-w-2xl',
        xl: 'max-w-5xl',
    };

    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };

        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
            document.body.style.overflow = 'hidden';
        }

        return () => {
            document.removeEventListener('keydown', handleEscape);
            document.body.style.overflow = 'unset';
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div
            className='fixed inset-0 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-0 sm:p-4'
            onClick={onClose}
        >
            <div
                className={`bg-white w-full ${sizeClasses[size]} rounded-t-2xl sm:rounded-2xl shadow-xl max-h-[90vh] overflow-hidden flex flex-col animate-in fade-in slide-in-from-bottom-4 sm:slide-in-from-bottom-0 duration-200`}
                onClick={(e) => e.stopPropagation()}
            >
                <div className='flex items-center justify-between p-4 sm:p-5 border-b border-gray-100'>
                    <h3 className='text-lg font-semibold text-gray-900'>{title}</h3>
                    <button
                        onClick={onClose}
                        className='p-2 -mr-2 rounded-lg hover:bg-gray-100 transition-colors'
                    >
                        <X className='w-5 h-5 text-gray-400' />
                    </button>
                </div>
                <div className='flex-1 overflow-y-auto p-4 sm:p-5'>{children}</div>
                {footer && (
                    <div className='p-4 sm:p-5 border-t border-gray-100 bg-gray-50/50'>
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Modal;
