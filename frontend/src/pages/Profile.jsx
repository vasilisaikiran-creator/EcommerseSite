import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { Package, MapPin, Clock, Truck, CheckCircle2, ShoppingBag, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { API_BASE_URL } from '../api/config';

export default function Profile() {
    const { user, token } = useAuthStore();
    const [orders, setOrders] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        document.title = "My Profile | FoodStore";
        const fetchUserOrders = async () => {
            if (!token) return;
            try {
                const response = await fetch(`${API_BASE_URL}/api/orders`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (response.ok) {
                    const data = await response.json();
                    setOrders(data);
                }
            } catch (err) {
                console.error("Error fetching user orders:", err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchUserOrders();
    }, [token]);

    const getStatusColor = (status) => {
        switch (status) {
            case 'Order Received': return 'bg-gray-100 text-gray-700 border-gray-200';
            case 'Processing': return 'bg-blue-100 text-blue-700 border-blue-200';
            case 'Packed': return 'bg-purple-100 text-purple-700 border-purple-200';
            case 'Shipped': return 'bg-indigo-100 text-indigo-700 border-indigo-200';
            case 'Delivered': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
            default: return 'bg-gray-100 text-gray-700 border-gray-200';
        }
    };

    if (!user) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh]">
                <h2 className="text-2xl font-black text-gray-900 mb-4">You need to log in!</h2>
                <Link to="/login" className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold">Go to Login</Link>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
            {/* Header */}
            <div className="bg-white rounded-3xl p-8 mb-8 shadow-sm border border-gray-100 flex items-center gap-6">
                <div className="w-20 h-20 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-full flex items-center justify-center text-white text-3xl font-black shadow-inner">
                    {user.name.charAt(0).toUpperCase()}
                </div>
                <div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight">{user.name}</h1>
                    <p className="text-gray-500 font-medium text-lg">{user.email}</p>
                    <span className="mt-2 inline-block px-3 py-1 bg-gray-100 text-gray-600 text-xs font-bold rounded-md uppercase tracking-widest border border-gray-200">
                        {user.role} Account
                    </span>
                </div>
            </div>

            {/* Orders Section */}
            <h2 className="text-2xl font-black text-gray-900 mb-6 flex items-center gap-2">
                <Package className="w-6 h-6 text-indigo-500" />
                Your Order History
            </h2>

            {isLoading ? (
                <div className="flex justify-center items-center py-20">
                    <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
                </div>
            ) : orders.length === 0 ? (
                <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm">
                    <ShoppingBag className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-gray-400 mb-2">No orders found</h3>
                    <p className="text-gray-500 mb-6">You haven't placed any orders yet. Start craving!</p>
                    <Link to="/" className="inline-flex items-center px-6 py-3 bg-gray-900 text-white font-bold rounded-xl hover:bg-indigo-600 transition-colors">
                        Browse Menu
                    </Link>
                </div>
            ) : (
                <div className="space-y-6">
                    {orders.map((order) => (
                        <div key={order.id} className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-300">
                            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                                <div>
                                    <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-1">Order Placed</p>
                                    <p className="font-bold text-gray-900">
                                        {new Date(order.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                                    </p>
                                </div>
                                <div className="sm:text-right">
                                    <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-1">Total Amount</p>
                                    <p className="font-black text-gray-900 text-lg">{order.currency} {order.total_amount}</p>
                                </div>
                                <div>
                                    <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border ${getStatusColor(order.order_status)}`}>
                                        {order.order_status}
                                    </span>
                                </div>
                            </div>
                            <div className="p-6">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="bg-indigo-50 p-3 rounded-2xl">
                                            {order.order_status === 'Delivered' ? <CheckCircle2 className="w-6 h-6 text-emerald-500" /> :
                                                order.order_status === 'Shipped' ? <Truck className="w-6 h-6 text-indigo-500" /> :
                                                    <Clock className="w-6 h-6 text-indigo-500" />}
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-900">Order #{order.id}</p>
                                            <p className="text-sm text-gray-500 font-medium tracking-wide">Standard Delivery to your saved address</p>
                                        </div>
                                    </div>
                                    <button className="text-indigo-600 font-bold text-sm tracking-wide hover:text-indigo-800 transition-colors">
                                        View Details &rarr;
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
