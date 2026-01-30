import { forwardRef } from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    helperText?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
    ({ label, error, helperText, className = '', ...props }, ref) => {
        return (
            <div className='w-full'>
                {label && (
                    <label className='block text-sm font-medium text-gray-700 mb-1.5'>
                        {label}
                    </label>
                )}
                <input
                    ref={ref}
                    className={`w-full px-4 py-2.5 border rounded-xl transition-all outline-none bg-white ${
                        error
                            ? 'border-red-300 focus:ring-2 focus:ring-red-200 focus:border-red-400'
                            : 'border-gray-200 focus:ring-2 focus:ring-blue-100 focus:border-blue-500'
                    } ${className}`}
                    {...props}
                />
                {error && <p className='text-sm text-red-500 mt-1'>{error}</p>}
                {helperText && !error && <p className='text-sm text-gray-500 mt-1'>{helperText}</p>}
            </div>
        );
    },
);

Input.displayName = 'Input';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label?: string;
    error?: string;
    options: { value: string; label: string }[];
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
    ({ label, error, options, className = '', ...props }, ref) => {
        return (
            <div className='w-full'>
                {label && (
                    <label className='block text-sm font-medium text-gray-700 mb-1.5'>
                        {label}
                    </label>
                )}
                <select
                    ref={ref}
                    className={`w-full px-4 py-2.5 border rounded-xl transition-all outline-none bg-white ${
                        error
                            ? 'border-red-300 focus:ring-2 focus:ring-red-200 focus:border-red-400'
                            : 'border-gray-200 focus:ring-2 focus:ring-blue-100 focus:border-blue-500'
                    } ${className}`}
                    {...props}
                >
                    {options.map((option) => (
                        <option
                            key={option.value}
                            value={option.value}
                        >
                            {option.label}
                        </option>
                    ))}
                </select>
                {error && <p className='text-sm text-red-500 mt-1'>{error}</p>}
            </div>
        );
    },
);

Select.displayName = 'Select';

export default Input;
