import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useNotificationStore } from '../store/notificationStore';
import { User, Mail, Lock, Phone, ShieldCheck, Github, ArrowRight, Loader2, Rocket } from 'lucide-react';

export default function Signup() {
    const navigate = useNavigate();
    const { addNotification } = useNotificationStore();
    const { register } = useAuthStore();

    const [isLoading, setIsLoading] = useState(false);
    const [otpSent, setOtpSent] = useState(false);
    const [otpVerified, setOtpVerified] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        mobile: '',
        otp: '',
        password: '',
        confirmPassword: ''
    });

    const handleSendOTP = () => {
        if (!formData.mobile || formData.mobile.length < 10) {
            addNotification({ type: 'error', title: 'Invalid Mobile', message: 'Please enter a valid 10-digit mobile number.' });
            return;
        }
        setIsLoading(true);
        setTimeout(() => {
            setOtpSent(true);
            setIsLoading(false);
            addNotification({ type: 'success', title: 'OTP Sent', message: 'A 6-digit code has been sent to your mobile number.' });
        }, 1500);
    };

    const handleVerifyOTP = () => {
        if (formData.otp === '123456') { // Mock OTP
            setOtpVerified(true);
            addNotification({ type: 'success', title: 'Verified', message: 'Mobile number verified successfully.' });
        } else {
            addNotification({ type: 'error', title: 'Verification Failed', message: 'The OTP entered is incorrect. Use 123456 for demo.' });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!otpVerified) {
            addNotification({ type: 'error', title: 'Action Required', message: 'Please verify your mobile number with OTP first.' });
            return;
        }
        if (formData.password !== formData.confirmPassword) {
            addNotification({ type: 'error', title: 'Passwords mismatch', message: 'Please ensure both passwords match.' });
            return;
        }

        setIsLoading(true);
        try {
            // Updated register to include mobile_number in the API call
            const success = await register(formData.name, formData.email, formData.password, formData.mobile);
            if (success) {
                addNotification({ type: 'success', title: 'Welcome!', message: 'Registration successful! Happy dining.' });
                navigate('/');
            }
        } catch (err) {
            addNotification({ type: 'error', title: 'Sign-Up Failed', message: err.message || 'Could not connect to authentication services.' });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-[90vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-xl w-full">
                {/* Visual Header */}
                <div className="text-center mb-10">
                    <div className="inline-flex items-center justify-center p-4 bg-indigo-600 rounded-3xl shadow-xl shadow-indigo-100 mb-6 transform hover:rotate-6 transition-transform">
                        <Rocket className="w-8 h-8 text-white" />
                    </div>
                    <h2 className="text-4xl font-black text-gray-900 tracking-tight mb-2">Create your account</h2>
                    <p className="text-gray-500 font-medium">Join Vasili's Kitchen and enjoy the authentic taste of the village.</p>
                </div>

                <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-indigo-100/50 border border-gray-100 overflow-hidden relative">
                    {/* Top Accent Bar */}
                    <div className="h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500"></div>

                    <div className="p-8 sm:p-12">
                        {/* Social Auth */}
                        <div className="grid grid-cols-2 gap-4 mb-8">
                            <button
                                onClick={() => addNotification({ type: 'info', title: 'Google integration', message: 'This would open a Google OAuth popup in production.' })}
                                className="flex items-center justify-center gap-2 px-4 py-3 border border-gray-200 rounded-2xl hover:bg-gray-50 hover:border-gray-300 transition-all font-bold text-gray-700"
                            >
                                <img src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg" className="w-5 h-5" alt="Google" />
                                <span className="text-sm">Google</span>
                            </button>
                            <button
                                onClick={() => addNotification({ type: 'info', title: 'Github integration', message: 'Auth services are active.' })}
                                className="flex items-center justify-center gap-2 px-4 py-3 border border-gray-200 rounded-2xl hover:bg-gray-50 hover:border-gray-300 transition-all font-bold text-gray-700"
                            >
                                <Github className="w-5 h-5" />
                                <span className="text-sm">GitHub</span>
                            </button>
                        </div>

                        <div className="relative flex items-center justify-center mb-8">
                            <span className="absolute inset-x-0 h-px bg-gray-100"></span>
                            <span className="relative px-4 text-xs font-black text-gray-400 uppercase tracking-widest bg-white">OR CONTINUE WITH EMAIL</span>
                        </div>

                        <form className="space-y-6" onSubmit={handleSubmit}>
                            {/* Full Name */}
                            <div className="space-y-2">
                                <label className="text-sm font-black text-gray-700 uppercase tracking-wider pl-1">Full Name</label>
                                <div className="relative group">
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-indigo-600 transition-colors" />
                                    <input
                                        type="text"
                                        required
                                        className="w-full pl-12 pr-4 py-4 bg-gray-50/50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none"
                                        placeholder="John Doe"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    />
                                </div>
                            </div>

                            {/* Email */}
                            <div className="space-y-2">
                                <label className="text-sm font-black text-gray-700 uppercase tracking-wider pl-1">Email Address</label>
                                <div className="relative group">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-indigo-600 transition-colors" />
                                    <input
                                        type="email"
                                        required
                                        className="w-full pl-12 pr-4 py-4 bg-gray-50/50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none"
                                        placeholder="john@example.com"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    />
                                </div>
                            </div>

                            {/* Mobile with OTP Simulation */}
                            <div className="space-y-2">
                                <label className="text-sm font-black text-gray-700 uppercase tracking-wider pl-1 font-sans">Mobile Number</label>
                                <div className="flex gap-3">
                                    <div className="relative group flex-1">
                                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-indigo-600 transition-colors" />
                                        <input
                                            type="tel"
                                            required
                                            disabled={otpVerified}
                                            className="w-full pl-12 pr-4 py-4 bg-gray-50/50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none disabled:opacity-50 disabled:bg-emerald-50 disabled:border-emerald-200"
                                            placeholder="1234567890"
                                            value={formData.mobile}
                                            onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                                        />
                                        {otpVerified && <ShieldCheck className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-500" />}
                                    </div>
                                    {!otpVerified && !otpSent && (
                                        <button
                                            type="button"
                                            onClick={handleSendOTP}
                                            className="px-6 py-4 bg-gray-900 text-white font-bold rounded-2xl hover:bg-indigo-600 transition-colors"
                                        >
                                            Get OTP
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* OTP Entry */}
                            {otpSent && !otpVerified && (
                                <div className="space-y-4 animate-in slide-in-from-top-4 duration-500">
                                    <div className="bg-indigo-50 p-4 rounded-2xl border border-indigo-100 flex items-center gap-3">
                                        <ShieldCheck className="w-5 h-5 text-indigo-600" />
                                        <p className="text-indigo-700 text-xs font-bold leading-snug">Demo Tip: Use OTP <span className="bg-white px-1.5 py-0.5 rounded border border-indigo-200">123456</span> to verify.</p>
                                    </div>
                                    <div className="flex gap-3">
                                        <input
                                            type="text"
                                            maxLength="6"
                                            className="w-full px-6 py-4 bg-indigo-50 focus:bg-white border border-indigo-200 rounded-2xl text-center font-black tracking-[0.5em] text-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                                            placeholder="000000"
                                            value={formData.otp}
                                            onChange={(e) => setFormData({ ...formData, otp: e.target.value })}
                                        />
                                        <button
                                            type="button"
                                            onClick={handleVerifyOTP}
                                            className="px-6 py-4 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-100"
                                        >
                                            Verify
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Password */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-black text-gray-700 uppercase tracking-wider pl-1 font-sans">Password</label>
                                    <div className="relative group">
                                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-indigo-600 transition-colors" />
                                        <input
                                            type="password"
                                            required
                                            className="w-full pl-12 pr-4 py-4 bg-gray-50/50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none"
                                            placeholder="••••••••"
                                            value={formData.password}
                                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-black text-gray-700 uppercase tracking-wider pl-1 font-sans">Confirm</label>
                                    <div className="relative group">
                                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-indigo-600 transition-colors" />
                                        <input
                                            type="password"
                                            required
                                            className="w-full pl-12 pr-4 py-4 bg-gray-50/50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none"
                                            placeholder="••••••••"
                                            value={formData.confirmPassword}
                                            onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                        />
                                    </div>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full py-5 bg-gray-900 text-white font-bold rounded-2xl shadow-xl shadow-gray-200 hover:bg-indigo-600 hover:shadow-indigo-200/50 transition-all active:scale-[0.98] flex items-center justify-center gap-3 group"
                            >
                                {isLoading ? (
                                    <Loader2 className="w-6 h-6 animate-spin" />
                                ) : (
                                    <>
                                        <span>Create Account</span>
                                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                    </>
                                )}
                            </button>
                        </form>

                        <div className="mt-10 text-center">
                            <p className="text-gray-500 font-medium">
                                Already have an account?{' '}
                                <Link to="/login" className="text-indigo-600 font-black hover:underline underline-offset-4">
                                    Login here
                                </Link>
                            </p>
                        </div>
                    </div>
                </div>

                {/* Footer Security Note */}
                <p className="mt-8 text-center text-xs text-gray-400 font-bold uppercase tracking-widest flex items-center justify-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                    Trusted by 5000+ Foodies. Secured with SHA-256 Encryption.
                </p>
            </div>
        </div>
    );
}
