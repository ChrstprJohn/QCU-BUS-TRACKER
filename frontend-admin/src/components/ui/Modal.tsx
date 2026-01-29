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
            className='modal-overlay'
            onClick={onClose}
        >
            <div
                className={`modal ${sizeClasses[size]}`}
                onClick={(e) => e.stopPropagation()}
            >
                <div className='modal-header'>
                    <h3 className='text-lg font-semibold text-slate-900'>{title}</h3>
                    <button
                        onClick={onClose}
                        className='p-1 rounded-lg hover:bg-slate-100 transition-colors'
                    >
                        <X className='w-5 h-5 text-slate-400' />
                    </button>
                </div>
                <div className='modal-body'>{children}</div>
                {footer && <div className='modal-footer'>{footer}</div>}
            </div>
        </div>
    );
}

export default Modal;
