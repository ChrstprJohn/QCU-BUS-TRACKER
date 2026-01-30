import { Link } from 'react-router-dom';
import { ChevronRight, SearchX } from 'lucide-react';
import type { Route } from '../../types';
import { cn } from '../../lib/utils';

interface SearchResultsProps {
    routes: Route[];
    searchQuery: string;
    isVisible: boolean;
    onClose?: () => void;
    className?: string;
}

export function SearchResults({
    routes,
    searchQuery,
    isVisible,
    onClose,
    className,
}: SearchResultsProps) {
    if (!isVisible || !searchQuery) return null;

    return (
        <div
            className={cn(
                'absolute top-full left-0 right-0 mt-2',
                'bg-white rounded-xl shadow-lg border border-slate-200',
                'overflow-hidden z-50 animate-slide-down',
                className,
            )}
        >
            {routes.length > 0 ? (
                <ul className='divide-y divide-slate-100'>
                    {routes.slice(0, 5).map((route) => (
                        <li key={route.id}>
                            <Link
                                to={`/map?route=${route.id}`}
                                className='flex items-center gap-3 p-4 hover:bg-slate-50 transition-colors group'
                                onClick={onClose}
                            >
                                <div
                                    className='w-2.5 h-8 rounded-full'
                                    style={{ backgroundColor: route.color }}
                                />
                                <div className='flex-1 min-w-0'>
                                    <span className='font-medium text-slate-900 group-hover:text-primary-600 transition-colors'>
                                        {route.code}
                                    </span>
                                    <span className='text-slate-500 ml-2 text-sm'>
                                        {route.name}
                                    </span>
                                </div>
                                <ChevronRight className='w-5 h-5 text-slate-400 group-hover:text-primary-500 group-hover:translate-x-0.5 transition-all' />
                            </Link>
                        </li>
                    ))}
                </ul>
            ) : (
                <div className='p-6 text-center'>
                    <SearchX className='w-8 h-8 text-slate-300 mx-auto mb-2' />
                    <p className='text-slate-500 text-sm'>
                        No routes found matching "<span className='font-medium'>{searchQuery}</span>
                        "
                    </p>
                </div>
            )}
        </div>
    );
}
