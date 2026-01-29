import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Bus, Shield, Eye, EyeOff, AlertCircle, Loader2, UserPlus } from 'lucide-react';

export default function LoginPage() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { login, setupAdmin, needsSetup } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            if (needsSetup) {
                await setupAdmin(name, email, password);
            } else {
                await login(email, password);
            }
            navigate('/');
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Login failed. Please try again.';
            setError(message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className='min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-700 flex items-center justify-center p-4'>
            {/* Background Pattern */}
            <div className='absolute inset-0 opacity-10'>
                <div
                    className='absolute inset-0'
                    style={{
                        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                    }}
                />
            </div>

            <div className='relative w-full max-w-md'>
                {/* Logo Section */}
                <div className='text-center mb-8'>
                    <div className='inline-flex items-center justify-center w-20 h-20 bg-white rounded-2xl shadow-2xl mb-4'>
                        <Shield className='w-10 h-10 text-blue-800' />
                    </div>
                    <h1 className='text-3xl font-bold text-white mb-2'>Admin Portal</h1>
                    <p className='text-amber-300'>Bus Tracking Management System</p>
                </div>

                {/* Login Card */}
                <div className='bg-white rounded-2xl shadow-2xl p-8'>
                    <div className='text-center mb-6'>
                        <h2 className='text-xl font-semibold text-gray-800'>
                            {needsSetup ? 'Create Admin Account' : 'Welcome Back'}
                        </h2>
                        <p className='text-gray-500 text-sm mt-1'>
                            {needsSetup
                                ? 'Set up your first administrator account'
                                : 'Sign in to access the admin dashboard'}
                        </p>
                    </div>

                    {/* Error Alert */}
                    {error && (
                        <div className='mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3'>
                            <AlertCircle className='w-5 h-5 text-red-500 flex-shrink-0 mt-0.5' />
                            <div>
                                <p className='text-sm font-medium text-red-800'>
                                    {needsSetup ? 'Setup Failed' : 'Authentication Failed'}
                                </p>
                                <p className='text-sm text-red-600 mt-0.5'>{error}</p>
                            </div>
                        </div>
                    )}

                    <form
                        onSubmit={handleSubmit}
                        className='space-y-5'
                    >
                        {/* Name Field (Setup only) */}
                        {needsSetup && (
                            <div>
                                <label
                                    htmlFor='name'
                                    className='block text-sm font-medium text-gray-700 mb-2'
                                >
                                    Full Name
                                </label>
                                <input
                                    id='name'
                                    type='text'
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className='w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none'
                                    placeholder='John Doe'
                                    required
                                />
                            </div>
                        )}

                        {/* Email Field */}
                        <div>
                            <label
                                htmlFor='email'
                                className='block text-sm font-medium text-gray-700 mb-2'
                            >
                                Email Address
                            </label>
                            <input
                                id='email'
                                type='email'
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className='w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none'
                                placeholder='admin@example.com'
                                required
                            />
                        </div>

                        {/* Password Field */}
                        <div>
                            <label
                                htmlFor='password'
                                className='block text-sm font-medium text-gray-700 mb-2'
                            >
                                Password
                            </label>
                            <div className='relative'>
                                <input
                                    id='password'
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className='w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none pr-12'
                                    placeholder='••••••••'
                                    required
                                    minLength={needsSetup ? 6 : undefined}
                                />
                                <button
                                    type='button'
                                    onClick={() => setShowPassword(!showPassword)}
                                    className='absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 transition-colors'
                                >
                                    {showPassword ? (
                                        <EyeOff className='w-5 h-5' />
                                    ) : (
                                        <Eye className='w-5 h-5' />
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Submit Button */}
                        <button
                            type='submit'
                            disabled={isLoading}
                            className='w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed shadow-lg shadow-blue-500/30'
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className='w-5 h-5 animate-spin' />
                                    {needsSetup ? 'Creating Account...' : 'Signing in...'}
                                </>
                            ) : needsSetup ? (
                                <>
                                    <UserPlus className='w-5 h-5' />
                                    Create Admin Account
                                </>
                            ) : (
                                <>
                                    <Shield className='w-5 h-5' />
                                    Sign In
                                </>
                            )}
                        </button>
                    </form>
                </div>

                {/* Footer */}
                <div className='text-center mt-6'>
                    <div className='flex items-center justify-center gap-2 text-white/60 text-sm'>
                        <Bus className='w-4 h-4' />
                        <span>Government Bus Tracking System</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
