import { ReactNode } from 'react';

interface TableProps {
    children: ReactNode;
    className?: string;
}

export function Table({ children, className = '' }: TableProps) {
    return (
        <div className='overflow-x-auto'>
            <table className={`w-full ${className}`}>{children}</table>
        </div>
    );
}

interface TableHeadProps {
    children: ReactNode;
    className?: string;
}

export function TableHead({ children, className = '' }: TableHeadProps) {
    return <thead className={className}>{children}</thead>;
}

interface TableBodyProps {
    children: ReactNode;
    className?: string;
}

export function TableBody({ children, className = '' }: TableBodyProps) {
    return <tbody className={className}>{children}</tbody>;
}

interface TableRowProps {
    children: ReactNode;
    className?: string;
    onClick?: () => void;
}

export function TableRow({ children, className = '', onClick }: TableRowProps) {
    return (
        <tr
            className={`border-b border-gray-50 hover:bg-gray-50/50 transition-colors ${onClick ? 'cursor-pointer' : ''} ${className}`}
            onClick={onClick}
        >
            {children}
        </tr>
    );
}

interface TableHeaderProps {
    children: ReactNode;
    className?: string;
    align?: 'left' | 'center' | 'right';
}

export function TableHeader({ children, className = '', align = 'left' }: TableHeaderProps) {
    const alignClass = {
        left: 'text-left',
        center: 'text-center',
        right: 'text-right',
    };

    return (
        <th
            className={`py-4 px-4 lg:px-6 text-sm font-semibold text-gray-600 bg-gray-50/50 first:rounded-tl-lg last:rounded-tr-lg ${alignClass[align]} ${className}`}
        >
            {children}
        </th>
    );
}

interface TableCellProps {
    children: ReactNode;
    className?: string;
    align?: 'left' | 'center' | 'right';
}

export function TableCell({ children, className = '', align = 'left' }: TableCellProps) {
    const alignClass = {
        left: 'text-left',
        center: 'text-center',
        right: 'text-right',
    };

    return <td className={`py-4 px-4 lg:px-6 ${alignClass[align]} ${className}`}>{children}</td>;
}

export default Table;
