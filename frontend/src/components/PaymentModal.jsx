import React, { useState, useEffect } from 'react';
import { X, CreditCard, ShieldCheck, CheckCircle2, Loader2, IndianRupee, Smartphone } from 'lucide-react';

export default function PaymentModal({ isOpen, onClose, onPaymentSuccess, amount, currency }) {
    const [step, setStep] = useState('method'); // 'method', 'processing', 'success'
    const [selectedMethod, setSelectedMethod] = useState('card');

    useEffect(() => {
        if (!isOpen) {
            // Delay state update to avoid cascading render warning
            setTimeout(() => setStep('method'), 0);
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const handlePay = () => {
        setStep('processing');
        setTimeout(() => {
            setStep('success');
            setTimeout(() => {
                onPaymentSuccess();
            }, 2000);
        }, 3000);
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-gray-900/60 backdrop-blur-md animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden relative border border-white/20 animate-in zoom-in-95 slide-in-from-bottom-8 duration-500">

                {/* Header */}
                <div className="px-8 py-6 bg-gray-50/50 border-b border-gray-100 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-100">
                            <ShieldCheck className="w-5 h-5 text-white" />
                        </div>
                        <h3 className="text-xl font-black text-gray-900 tracking-tight">Secure Payment</h3>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white rounded-full transition-colors group">
                        <X className="w-6 h-6 text-gray-400 group-hover:text-rose-500" />
                    </button>
                </div>

                <div className="p-8 sm:p-10">
                    {step === 'method' && (
                        <div className="space-y-8">
                            {/* Summary Card */}
                            <div className="bg-gray-900 rounded-3xl p-6 text-white shadow-xl shadow-gray-200 relative overflow-hidden">
                                <div className="relative z-10 flex justify-between items-center">
                                    <div className="space-y-1">
                                        <p className="text-xs font-black text-gray-400 uppercase tracking-[0.2em]">Total Amount</p>
                                        <p className="text-4xl font-black">{currency} {amount}</p>
                                    </div>
                                    <IndianRupee className="w-10 h-10 text-indigo-400 opacity-50" />
                                </div>
                                <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-indigo-500/20 rounded-full blur-2xl"></div>
                            </div>

                            {/* Payment Methods */}
                            <div className="grid grid-cols-2 gap-4">
                                <button
                                    onClick={() => setSelectedMethod('card')}
                                    className={`p-5 rounded-[2rem] border-2 transition-all flex flex-col items-center gap-3 ${selectedMethod === 'card' ? 'border-indigo-600 bg-indigo-50/50 shadow-lg shadow-indigo-100' : 'border-gray-100 bg-white hover:border-gray-200'}`}
                                >
                                    <CreditCard className={`w-8 h-8 ${selectedMethod === 'card' ? 'text-indigo-600' : 'text-gray-400'}`} />
                                    <span className="text-sm font-black text-gray-900">Card</span>
                                </button>
                                <button
                                    onClick={() => setSelectedMethod('upi')}
                                    className={`p-5 rounded-[2rem] border-2 transition-all flex flex-col items-center gap-3 ${selectedMethod === 'upi' ? 'border-indigo-600 bg-indigo-50/50 shadow-lg shadow-indigo-100' : 'border-gray-100 bg-white hover:border-gray-200'}`}
                                >
                                    <Smartphone className={`w-8 h-8 ${selectedMethod === 'upi' ? 'text-indigo-600' : 'text-gray-400'}`} />
                                    <span className="text-sm font-black text-gray-900">UPI / GPay</span>
                                </button>
                            </div>

                            {selectedMethod === 'card' ? (
                                <div className="space-y-4 animate-in fade-in duration-300">
                                    <input
                                        type="text"
                                        placeholder="Card Number"
                                        className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-600 transition-all font-medium"
                                        defaultValue="4242 4242 4242 4242"
                                    />
                                    <div className="grid grid-cols-2 gap-4">
                                        <input type="text" placeholder="MM/YY" className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-600 transition-all font-medium" defaultValue="12/26" />
                                        <input type="text" placeholder="CVV" className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-600 transition-all font-medium" defaultValue="***" />
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-4 animate-in fade-in duration-300">
                                    <div className="p-6 bg-gray-50 border border-gray-100 rounded-3xl flex items-center justify-between group cursor-pointer hover:bg-white transition-colors">
                                        <div className="flex items-center gap-4">
                                            <img src="https://upload.wikimedia.org/wikipedia/commons/e/e1/UPI-Logo.png" className="h-6 grayscale opacity-50 group-hover:grayscale-0 group-hover:opacity-100 transition-all" alt="UPI" />
                                            <p className="font-bold text-gray-900">user@okicici</p>
                                        </div>
                                        <div className="w-6 h-6 border-2 border-indigo-600 rounded-full flex items-center justify-center p-1">
                                            <div className="w-full h-full bg-indigo-600 rounded-full"></div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <button
                                onClick={handlePay}
                                className="w-full py-5 bg-gray-900 text-white font-bold rounded-2xl shadow-xl shadow-gray-200 hover:bg-indigo-600 transition-all active:scale-[0.98] transform"
                            >
                                Confirm & Pay {currency} {amount}
                            </button>
                        </div>
                    )}

                    {step === 'processing' && (
                        <div className="py-12 flex flex-col items-center justify-center text-center animate-in zoom-in-95 duration-500">
                            <div className="w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center mb-8 relative">
                                <div className="absolute inset-0 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                                <ShieldCheck className="w-10 h-10 text-indigo-600" />
                            </div>
                            <h4 className="text-2xl font-black text-gray-900 mb-2">Processing Transaction</h4>
                            <p className="text-gray-500 font-medium">Please do not refresh or close the window. Authenticating with your bank...</p>
                        </div>
                    )}

                    {step === 'success' && (
                        <div className="py-12 flex flex-col items-center justify-center text-center animate-in zoom-in-95 duration-500">
                            <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mb-8 shadow-inner">
                                <CheckCircle2 className="w-12 h-12 text-emerald-600" />
                            </div>
                            <h4 className="text-3xl font-black text-gray-900 mb-2">Payment Verified</h4>
                            <p className="text-emerald-600 font-bold mb-8">Transaction ID: VKITCH-8923-01</p>
                            <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100 w-full">
                                <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">Returning to Store</p>
                                <div className="w-full h-1 bg-gray-200 rounded-full overflow-hidden mt-3">
                                    <div className="h-full bg-emerald-500 animate-[loading_2s_ease-in-out]"></div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Secure Badge */}
                <div className="px-8 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">PCI-DSS Compliant Gateway</span>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                @keyframes loading {
                    0% { width: 0% }
                    100% { width: 100% }
                }
            `}} />
        </div>
    );
}
