import { Link } from 'react-router-dom';
import type { Route } from '../../types';

interface SearchResultsProps {
    routes: Route[];
    searchQuery: string;
    isVisible: boolean;
    onClose?: () => void;
}

export function SearchResults({ routes, searchQuery, isVisible, onClose }: SearchResultsProps) {
    if (!isVisible || !searchQuery) return null;

    return (
        <div className='search-dropdown'>
            {routes.length > 0 ? (
                <ul className='divide-y divide-slate-100'>
                    {routes.slice(0, 5).map((route) => (
                        <li key={route.id}>
                            <Link
                                to={`/map?route=${route.id}`}
                                className='search-item'
                                onClick={onClose}
                            >
                                <span
                                    className='w-3 h-3 rounded-full'
                                    style={{ backgroundColor: route.color }}
                                />
                                <span className='font-medium text-slate-700'>{route.code}</span>
                                <span className='text-slate-500 flex-1'>{route.name}</span>
                                <span className='text-slate-400'>→</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            ) : (
                <div className='p-4 text-center text-slate-500'>
                    No routes found matching "{searchQuery}"
                </div>
            )}
        </div>
    );
}
