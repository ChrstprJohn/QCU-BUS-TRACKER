import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Bus, Eye, EyeOff, AlertCircle, Loader2, User, Mail, Lock } from 'lucide-react';

export default function LoginPage() {
    const [isRegister, setIsRegister] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { login, register } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsSubmitting(true);

        try {
            if (isRegister) {
                await register(name, email, password);
            } else {
                await login(email, password);
            }
            navigate('/dashboard');
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className='min-h-screen bg-gradient-to-br from-driver-dark via-driver-primary to-driver-secondary flex items-center justify-center p-4'>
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
                        <Bus className='w-10 h-10 text-driver-primary' />
                    </div>
                    <h1 className='text-3xl font-bold text-white mb-2'>Driver Portal</h1>
                    <p className='text-driver-accent/80'>Bus Tracking System</p>
                </div>

                {/* Login Card */}
                <div className='bg-white rounded-2xl shadow-2xl p-8'>
                    <div className='text-center mb-6'>
                        <h2 className='text-xl font-semibold text-gray-800'>
                            {isRegister ? 'Create Account' : 'Welcome Back'}
                        </h2>
                        <p className='text-gray-500 text-sm mt-1'>
                            {isRegister
                                ? 'Register to start driving'
                                : 'Sign in to your driver account'}
                        </p>
                    </div>

                    {/* Error Alert */}
                    {error && (
                        <div className='mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3'>
                            <AlertCircle className='w-5 h-5 text-red-500 flex-shrink-0 mt-0.5' />
                            <div>
                                <p className='text-sm font-medium text-red-800'>
                                    {isRegister ? 'Registration Failed' : 'Login Failed'}
                                </p>
                                <p className='text-sm text-red-600 mt-0.5'>{error}</p>
                            </div>
                        </div>
                    )}

                    <form
                        onSubmit={handleSubmit}
                        className='space-y-5'
                    >
                        {/* Name Field (Register only) */}
                        {isRegister && (
                            <div>
                                <label
                                    htmlFor='name'
                                    className='block text-sm font-medium text-gray-700 mb-2'
                                >
                                    <div className='flex items-center gap-2'>
                                        <User className='w-4 h-4' />
                                        Full Name
                                    </div>
                                </label>
                                <input
                                    id='name'
                                    type='text'
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className='w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-driver-primary focus:border-driver-primary transition-all outline-none'
                                    placeholder='Your full name'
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
                                <div className='flex items-center gap-2'>
                                    <Mail className='w-4 h-4' />
                                    Email Address
                                </div>
                            </label>
                            <input
                                id='email'
                                type='email'
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className='w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-driver-primary focus:border-driver-primary transition-all outline-none'
                                placeholder='driver@example.com'
                                required
                            />
                        </div>

                        {/* Password Field */}
                        <div>
                            <label
                                htmlFor='password'
                                className='block text-sm font-medium text-gray-700 mb-2'
                            >
                                <div className='flex items-center gap-2'>
                                    <Lock className='w-4 h-4' />
                                    Password
                                </div>
                            </label>
                            <div className='relative'>
                                <input
                                    id='password'
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className='w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-driver-primary focus:border-driver-primary transition-all outline-none pr-12'
                                    placeholder='••••••••'
                                    required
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
                            disabled={isSubmitting}
                            className='w-full py-3 px-4 bg-driver-primary hover:bg-driver-secondary text-white font-medium rounded-xl transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed shadow-lg shadow-driver-primary/30'
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className='w-5 h-5 animate-spin' />
                                    Please wait...
                                </>
                            ) : (
                                <>
                                    <Bus className='w-5 h-5' />
                                    {isRegister ? 'Create Account' : 'Sign In'}
                                </>
                            )}
                        </button>
                    </form>

                    {/* Toggle Mode */}
                    <div className='mt-6 text-center'>
                        <p className='text-gray-600 text-sm'>
                            {isRegister ? 'Already have an account?' : "Don't have an account?"}
                            <button
                                onClick={() => {
                                    setIsRegister(!isRegister);
                                    setError('');
                                }}
                                className='ml-1 text-driver-primary hover:text-driver-secondary font-medium transition-colors'
                            >
                                {isRegister ? 'Sign In' : 'Register'}
                            </button>
                        </p>
                    </div>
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
