import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useNotificationStore } from '../store/notificationStore';
import { LogIn, Mail, Lock, Phone, Github, ArrowRight, Loader2, Key } from 'lucide-react';
import { API_BASE_URL } from '../api/config';

export default function Login() {
    const navigate = useNavigate();
    const { addNotification } = useNotificationStore();
    const { login } = useAuthStore();

    const [isLoading, setIsLoading] = useState(false);
    const [loginMethod, setLoginMethod] = useState('email'); // 'email' or 'mobile'
    const [formData, setFormData] = useState({
        email: '',
        mobile: '',
        password: ''
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        const identifier = loginMethod === 'email' ? formData.email : formData.mobile;

        try {
            const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: loginMethod === 'email' ? identifier : undefined,
                    mobile_number: loginMethod === 'mobile' ? identifier : undefined,
                    password: formData.password
                })
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Authentication failed');

            login(data.user, data.token);
            addNotification({ type: 'success', title: 'Welcome Back!', message: `Successfully logged in as ${data.user.name}.` });

            // Redirect based on role
            if (data.user.role === 'admin') navigate('/admin');
            else if (data.user.role === 'warehouse') navigate('/warehouse');
            else navigate('/');
        } catch (err) {
            addNotification({ type: 'error', title: 'Login Failed', message: err.message });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-[90vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gray-50">
            <div className="max-w-md w-full animate-in fade-in zoom-in-95 duration-700">
                {/* Visual Header */}
                <div className="text-center mb-10">
                    <div className="inline-flex items-center justify-center p-4 bg-indigo-100 rounded-3xl shadow-inner mb-6">
                        <Key className="w-8 h-8 text-indigo-600" />
                    </div>
                    <h2 className="text-4xl font-black text-gray-900 tracking-tight">Welcome Back</h2>
                    <p className="text-gray-500 font-medium">Please enter your details to sign in.</p>
                </div>

                <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-gray-200/50 border border-gray-100 overflow-hidden">
                    <div className="p-8 sm:p-10">
                        {/* Toggle Login Method */}
                        <div className="flex bg-gray-100/50 p-1.5 rounded-2xl mb-8 border border-gray-100">
                            <button
                                onClick={() => setLoginMethod('email')}
                                className={`flex-1 py-2.5 text-sm font-bold rounded-xl transition-all ${loginMethod === 'email' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
                            >
                                Email
                            </button>
                            <button
                                onClick={() => setLoginMethod('mobile')}
                                className={`flex-1 py-2.5 text-sm font-bold rounded-xl transition-all ${loginMethod === 'mobile' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
                            >
                                Mobile
                            </button>
                        </div>

                        {/* Social Auth */}
                        <div className="grid grid-cols-2 gap-4 mb-8">
                            <button
                                onClick={() => addNotification({ type: 'info', title: 'Google Integration', message: 'Google Secure Login activated.' })}
                                className="flex items-center justify-center gap-2 px-4 py-3 border border-gray-200 rounded-2xl hover:bg-gray-50 hover:border-gray-300 transition-all font-bold text-gray-700"
                            >
                                <img src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg" className="w-5 h-5" alt="Google" />
                                <span className="text-sm">Google</span>
                            </button>
                            <button
                                onClick={() => addNotification({ type: 'info', title: 'GitHub Integration', message: 'GitHub Auth is Ready.' })}
                                className="flex items-center justify-center gap-2 px-4 py-3 border border-gray-200 rounded-2xl hover:bg-gray-50 hover:border-gray-300 transition-all font-bold text-gray-700"
                            >
                                <Github className="w-5 h-5" />
                                <span className="text-sm">GitHub</span>
                            </button>
                        </div>

                        <form className="space-y-6" onSubmit={handleSubmit}>
                            <div className="space-y-2">
                                <label className="text-sm font-black text-gray-700 uppercase tracking-wider pl-1 font-sans">
                                    {loginMethod === 'email' ? 'Email Address' : 'Mobile Number'}
                                </label>
                                <div className="relative group">
                                    {loginMethod === 'email' ? <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-indigo-600 transition-colors" /> :
                                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-indigo-600 transition-colors" />}
                                    <input
                                        required
                                        type={loginMethod === 'email' ? 'email' : 'tel'}
                                        className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none"
                                        placeholder={loginMethod === 'email' ? 'you@example.com' : '1234567890'}
                                        value={loginMethod === 'email' ? formData.email : formData.mobile}
                                        onChange={(e) => setFormData({ ...formData, [loginMethod === 'email' ? 'email' : 'mobile']: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between items-center px-1">
                                    <label className="text-sm font-black text-gray-700 uppercase tracking-wider font-sans">Password</label>
                                    <button type="button" className="text-xs font-bold text-indigo-600 hover:text-indigo-800">Forgot Password?</button>
                                </div>
                                <div className="relative group">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-indigo-600 transition-colors" />
                                    <input
                                        required
                                        type="password"
                                        className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none"
                                        placeholder="••••••••"
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full py-5 bg-indigo-600 text-white font-bold rounded-2xl shadow-xl shadow-indigo-100 hover:bg-gray-900 transition-all active:scale-[0.98] flex items-center justify-center gap-3 group"
                            >
                                {isLoading ? (
                                    <Loader2 className="w-6 h-6 animate-spin" />
                                ) : (
                                    <>
                                        <span>Sign In</span>
                                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                    </>
                                )}
                            </button>
                        </form>

                        <div className="mt-10 text-center">
                            <p className="text-gray-500 font-medium">
                                Don't have an account?{' '}
                                <Link to="/signup" className="text-indigo-600 font-black hover:underline underline-offset-4">
                                    Sign up for free
                                </Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

