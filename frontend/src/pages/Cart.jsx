import React, { useState, useEffect } from 'react';
import { useCartStore } from '../store/cartStore';
import { useNotificationStore } from '../store/notificationStore';
import { useAuthStore } from '../store/authStore';
import { Trash2, Plus, Minus, CreditCard, ShoppingBag, Loader2, MapPin, Phone, User, Home, ArrowRight, ArrowLeft, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import PaymentModal from '../components/PaymentModal';

export default function Cart() {
    const { cart, removeFromCart, updateQuantity, getTotal, formatPrice, clearCart, currency } = useCartStore();
    const { addNotification } = useNotificationStore();
    const navigate = useNavigate();
    const { user } = useAuthStore();

    const [isProcessing, setIsProcessing] = useState(false);
    const [step, setStep] = useState('cart'); // 'cart', 'address'
    const [showPaymentModal, setShowPaymentModal] = useState(false);

    // Address Form State
    const [addressData, setAddressData] = useState({
        recipient: user?.name || '',
        phone: user?.mobile_number || '',
        street: '',
        city: '',
        pincode: ''
    });

    useEffect(() => {
        document.title = "Your Cart | Vasili's Kitchen";
    }, []);

    const handleFinalOrder = async () => {
        setIsProcessing(true);
        setShowPaymentModal(false);

        const fullAddress = `${addressData.street}, ${addressData.city} - ${addressData.pincode}`;

        try {
            const response = await fetch('http://localhost:5000/api/orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: user ? user.id : null,
                    cartItems: cart,
                    total_amount: getTotal(),
                    currency: currency,
                    address: fullAddress
                })
            });

            if (!response.ok) throw new Error('Order placement failed.');

            const data = await response.json();
            const orderNumber = data.orderId;

            clearCart();
            setIsProcessing(false);

            addNotification({
                type: 'success',
                title: 'Order Placed!',
                message: `Your feast is being prepared. Order #${orderNumber}.`
            });

            setTimeout(() => {
                addNotification({
                    type: 'sms',
                    title: 'New Text Message',
                    message: `Vasili's Kitchen: Order #${orderNumber} is confirmed! Estimated delivery: 45 min.`
                });
            }, 2000);

            navigate('/profile');
        } catch (err) {
            console.error(err);
            setIsProcessing(false);
            addNotification({
                type: 'error',
                title: 'Submission Error',
                message: 'Could not record the order. Database may be offline.'
            });
        }
    };

    if (cart.length === 0 && step === 'cart') {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 animate-in fade-in duration-500">
                <div className="w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center mb-6 shadow-inner ring-8 ring-indigo-50/50">
                    <ShoppingBag className="w-12 h-12 text-indigo-400" />
                </div>
                <h2 className="text-3xl font-black text-gray-900 mb-4 tracking-tight">Your Kitchen is Cold</h2>
                <p className="text-gray-500 mb-8 max-w-sm text-center">Your cart is empty. Add some authentic village flavors to get started!</p>
                <Link
                    to="/"
                    className="inline-flex items-center px-10 py-5 bg-gray-900 hover:bg-indigo-600 text-white font-bold rounded-[2rem] shadow-xl shadow-gray-200 transition-all duration-300 hover:-translate-y-1 active:scale-95"
                >
                    Explore Menu
                </Link>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
            {/* Payment Modal */}
            <PaymentModal
                isOpen={showPaymentModal}
                onClose={() => setShowPaymentModal(false)}
                onPaymentSuccess={handleFinalOrder}
                amount={getTotal()}
                currency={currency}
            />

            {/* Stepper Header */}
            <div className="flex items-center justify-center mb-16 gap-4">
                <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black ${step === 'cart' ? 'bg-indigo-600 text-white shadow-lg' : 'bg-emerald-500 text-white'}`}>
                        {step === 'cart' ? '1' : <CheckCircle icon={<ShieldCheck />} />}
                    </div>
                    <span className={`text-sm font-black uppercase tracking-widest ${step === 'cart' ? 'text-gray-900' : 'text-emerald-600'}`}>Review Cart</span>
                </div>
                <div className="w-12 h-0.5 bg-gray-200"></div>
                <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black ${step === 'address' ? 'bg-indigo-600 text-white shadow-lg' : 'bg-gray-100 text-gray-400'}`}>
                        2
                    </div>
                    <span className={`text-sm font-black uppercase tracking-widest ${step === 'address' ? 'text-gray-900' : 'text-gray-400'}`}>Shipping</span>
                </div>
            </div>

            {step === 'cart' ? (
                <div className="lg:grid lg:grid-cols-12 lg:gap-12 items-start animate-in slide-in-from-left-8 duration-500">
                    <section className="lg:col-span-8">
                        <div className="flex justify-between items-center mb-8">
                            <h1 className="text-4xl font-black text-gray-900 tracking-tight">Your Selection</h1>
                            <button onClick={clearCart} className="text-xs font-black text-rose-500 uppercase tracking-widest hover:text-rose-700 transition-colors bg-rose-50 px-4 py-2 rounded-xl border border-rose-100">Clear All</button>
                        </div>
                        <ul className="space-y-4">
                            {cart.map((item) => (
                                <li key={item.id} className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex items-center gap-6 group hover:shadow-md transition-all duration-300">
                                    <div className="w-24 h-24 rounded-2xl overflow-hidden shadow-inner shrink-0 group-hover:rotate-2 transition-transform">
                                        <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-start mb-2">
                                            <h3 className="text-xl font-bold text-gray-900 line-clamp-1">{item.name}</h3>
                                            <span className="text-lg font-black text-indigo-600">{formatPrice(item.price_inr * item.quantity)}</span>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <div className="bg-gray-100 p-1 rounded-xl flex items-center gap-3">
                                                <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-1.5 hover:bg-white rounded-lg transition-colors"><Minus className="w-4 h-4 text-gray-500" /></button>
                                                <span className="font-bold text-gray-900 w-4 text-center">{item.quantity}</span>
                                                <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-1.5 hover:bg-white rounded-lg transition-colors"><Plus className="w-4 h-4 text-gray-500" /></button>
                                            </div>
                                            <button onClick={() => removeFromCart(item.id)} className="text-xs font-bold text-gray-300 hover:text-rose-500 transition-colors uppercase tracking-widest flex items-center gap-1">
                                                <Trash2 className="w-3.5 h-3.5" /> Remove
                                            </button>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </section>

                    <section className="lg:col-span-4 mt-12 lg:mt-0 sticky top-24">
                        <div className="bg-gray-900 rounded-[2.5rem] p-10 text-white shadow-2xl shadow-indigo-100 relative overflow-hidden">
                            <h2 className="text-2xl font-black mb-8">Summary</h2>
                            <div className="space-y-4 mb-10 opacity-80 text-sm font-medium">
                                <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(getTotal())}</span></div>
                                <div className="flex justify-between"><span>Packaging</span><span>{formatPrice(20)}</span></div>
                                <div className="flex justify-between items-center"><span className="flex items-center gap-2">Logistics Fee <span className="text-[10px] bg-emerald-500 text-white px-2 py-0.5 rounded-full font-black uppercase tracking-widest">Free</span></span><span>{formatPrice(0)}</span></div>
                            </div>
                            <div className="pt-8 border-t border-white/10 flex justify-between items-center mb-10">
                                <span className="text-lg font-bold">Total Payable</span>
                                <span className="text-4xl font-black tracking-tighter text-indigo-400">{formatPrice(getTotal() + 20)}</span>
                            </div>
                            <button
                                onClick={() => setStep('address')}
                                className="w-full py-5 bg-indigo-600 text-white font-black rounded-2xl shadow-xl shadow-indigo-600/30 hover:bg-white hover:text-gray-900 transition-all active:scale-[0.98] transform flex items-center justify-center gap-3 group"
                            >
                                <span>Proceed to Shipping</span>
                                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </button>
                        </div>
                    </section>
                </div>
            ) : (
                <div className="max-w-3xl mx-auto animate-in slide-in-from-right-8 duration-500">
                    <div className="flex items-center gap-4 mb-10">
                        <button onClick={() => setStep('cart')} className="p-3 bg-white border border-gray-100 rounded-2xl hover:bg-gray-50 text-gray-500 transition-all"><ArrowLeft className="w-6 h-6" /></button>
                        <div>
                            <h1 className="text-4xl font-black text-gray-900 tracking-tight">Shipping Location</h1>
                            <p className="text-gray-500 font-medium">Where should we deliver the village flavor?</p>
                        </div>
                    </div>

                    <div className="bg-white rounded-[2.5rem] p-10 shadow-xl shadow-gray-100 border border-gray-100">
                        <form className="space-y-8">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                                <div className="space-y-2">
                                    <label className="text-sm font-black text-gray-700 uppercase tracking-widest pl-1">Full Name</label>
                                    <div className="relative group">
                                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-indigo-600 transition-colors" />
                                        <input
                                            type="text" required
                                            placeholder="Recipient's Name"
                                            className="w-full pl-12 pr-4 py-4 bg-gray-50/50 border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-600 transition-all font-medium"
                                            value={addressData.recipient}
                                            onChange={(e) => setAddressData({ ...addressData, recipient: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-black text-gray-700 uppercase tracking-widest pl-1">Contact Phone</label>
                                    <div className="relative group">
                                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-indigo-600 transition-colors" />
                                        <input
                                            type="tel" required
                                            placeholder="1234567890"
                                            className="w-full pl-12 pr-4 py-4 bg-gray-50/50 border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-600 transition-all font-medium"
                                            value={addressData.phone}
                                            onChange={(e) => setAddressData({ ...addressData, phone: e.target.value })}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-black text-gray-700 uppercase tracking-widest pl-1">Street / Landmark</label>
                                <div className="relative group">
                                    <Home className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-indigo-600 transition-colors" />
                                    <input
                                        type="text" required
                                        placeholder="H.No, Street, Village, Area"
                                        className="w-full pl-12 pr-4 py-4 bg-gray-50/50 border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-600 transition-all font-medium"
                                        value={addressData.street}
                                        onChange={(e) => setAddressData({ ...addressData, street: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-8">
                                <div className="space-y-2">
                                    <label className="text-sm font-black text-gray-700 uppercase tracking-widest pl-1">City / District</label>
                                    <input
                                        type="text" required
                                        placeholder="City Name"
                                        className="w-full px-6 py-4 bg-gray-50/50 border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-600 transition-all font-medium"
                                        value={addressData.city}
                                        onChange={(e) => setAddressData({ ...addressData, city: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-black text-gray-700 uppercase tracking-widest pl-1">PIN Code</label>
                                    <input
                                        type="text" required
                                        placeholder="500001"
                                        className="w-full px-6 py-4 bg-gray-50/50 border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-600 transition-all font-medium"
                                        value={addressData.pincode}
                                        onChange={(e) => setAddressData({ ...addressData, pincode: e.target.value })}
                                    />
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => {
                                    if (addressData.street && addressData.city && addressData.pincode) {
                                        setShowPaymentModal(true);
                                    } else {
                                        addNotification({ type: 'error', title: 'Details Required', message: 'Please fill in the complete address to dispatch.' });
                                    }
                                }}
                                className="w-full py-5 bg-gray-900 text-white font-black rounded-3xl shadow-2xl shadow-gray-200 hover:bg-indigo-600 transition-all transform hover:-translate-y-1 active:scale-95 flex items-center justify-center gap-3 group"
                            >
                                <span>Proceed to Secure Payment</span>
                                <CreditCard className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

// Utility for Circle Check icon in stepper
function CheckCircle({ icon }) {
    return icon;
}

