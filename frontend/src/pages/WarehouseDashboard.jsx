import React, { useState, useEffect } from 'react';
import { PackageOpen, Clock, CheckCircle2, Truck, ClipboardList, Loader2 } from 'lucide-react';
import { useNotificationStore } from '../store/notificationStore';
import { useAuthStore } from '../store/authStore';
import { API_BASE_URL } from '../api/config';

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

const getStatusIcon = (status) => {
    switch (status) {
        case 'Order Received': return <ClipboardList className="w-5 h-5" />;
        case 'Processing': return <Clock className="w-5 h-5" />;
        case 'Packed': return <PackageOpen className="w-5 h-5" />;
        case 'Shipped': return <Truck className="w-5 h-5" />;
        case 'Delivered': return <CheckCircle2 className="w-5 h-5" />;
        default: return null;
    }
};

export default function WarehouseDashboard() {
    const [orders, setOrders] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const { addNotification } = useNotificationStore();
    const { token } = useAuthStore();

    const fetchOrders = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/api/orders`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setOrders(data);
            }
        } catch (err) {
            console.error("Failed to fetch warehouse orders:", err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        document.title = "Logistics Center | FoodStore";
        fetchOrders();
        // In a real app, this would use WebSockets. For now, polling every 10 seconds.
        const interval = setInterval(fetchOrders, 10000);
        return () => clearInterval(interval);
    }, []);

    const handleStatusUpdate = async (id, newStatus) => {
        // Optimistic UI Update locally
        setOrders(orders.map(o => o.id === id ? { ...o, order_status: newStatus } : o));

        // Async DB update to Backend
        try {
            const response = await fetch(`${API_BASE_URL}/api/orders/${id}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ status: newStatus, user_id: null }) // user_id null for demo
            });

            if (!response.ok) throw new Error('Failed status update');

            addNotification({
                type: 'success',
                title: 'Tracking Updated',
                message: `Order #${id} is now marked as ${newStatus}.`
            });
        } catch (err) {
            console.error("Status update error:", err);
            // Revert UI on failure
            fetchOrders();
            addNotification({
                type: 'error',
                title: 'Update Failed',
                message: `Failed to update Order #${id}. Disconnected from server.`
            });
        }
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center py-32 flex-col">
                <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mb-4" />
                <p className="font-bold text-gray-500">Syncing with Logistics Server...</p>
            </div>
        );
    }

    return (
        <div className="py-8 max-w-6xl mx-auto">
            <div className="mb-8 p-8 bg-gray-900 rounded-3xl text-white shadow-xl shadow-gray-900/20 flex flex-col sm:flex-row sm:items-center sm:justify-between relative overflow-hidden">
                {/* Decorative Grid */}
                <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>

                <div className="relative z-10">
                    <h1 className="text-4xl font-black tracking-tight flex items-center gap-3">
                        <PackageOpen className="w-10 h-10 text-indigo-400" />
                        Fulfillment Center
                    </h1>
                    <p className="text-gray-400 mt-2 font-medium text-lg">Manage packing and LIVE database dispatch operations.</p>
                </div>

                <div className="mt-6 sm:mt-0 flex gap-4 relative z-10">
                    <div className="bg-white/10 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/10 text-center">
                        <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-1">To Pack</p>
                        <p className="text-3xl font-black">{orders.filter(o => ['Order Received', 'Processing'].includes(o.order_status)).length}</p>
                    </div>
                    <div className="bg-white/10 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/10 text-center">
                        <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-1">Ready</p>
                        <p className="text-3xl font-black">{orders.filter(o => o.order_status === 'Packed').length}</p>
                    </div>
                </div>
            </div>

            <div className="space-y-6">
                {orders.length === 0 && (
                    <div className="text-center py-20 bg-white border border-gray-100 border-dashed rounded-3xl">
                        <ClipboardList className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                        <h3 className="text-2xl font-black text-gray-400 mb-2">Queue is Empty</h3>
                        <p className="text-gray-500 font-medium">No live orders have been placed in the database yet.</p>
                    </div>
                )}

                {orders.filter(o => o.order_status !== 'Delivered').sort((a, b) => b.id - a.id).map((order) => (
                    <div key={order.id} className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow">

                        {/* Header */}
                        <div className="px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gray-50/50">
                            <div className="flex items-center gap-4">
                                <span className="text-xl font-black text-gray-900">#{order.id}</span>
                                <span className="text-sm font-semibold text-gray-500 bg-white px-3 py-1 rounded-full border border-gray-200">
                                    {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                                <span className="text-xs font-bold text-gray-500 bg-gray-200 px-3 py-1 rounded-full uppercase tracking-wider">
                                    DB LIVE
                                </span>
                            </div>

                            <div className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold border ${getStatusColor(order.order_status)} shrink-0`}>
                                {getStatusIcon(order.order_status)}
                                {order.order_status}
                            </div>
                        </div>

                        {/* Content Split */}
                        <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-8">

                            {/* Order Items to Pack */}
                            <div className="lg:col-span-1 space-y-4 border-r border-gray-50 pr-8">
                                <h4 className="text-sm font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                    <ClipboardList className="w-4 h-4 text-indigo-400" /> Items to Pack
                                </h4>
                                <div className="space-y-3">
                                    {order.items?.map((item) => (
                                        <div key={item.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-xl border border-gray-100 group hover:border-indigo-200 transition-colors">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 bg-white border border-gray-200 rounded-lg flex items-center justify-center font-black text-indigo-600 shadow-sm">
                                                    {item.quantity}
                                                </div>
                                                <span className="font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">{item.name}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-white border border-gray-100 text-[10px] font-black text-gray-400 uppercase tracking-tighter">
                                                SKU-{item.product_id}
                                            </div>
                                        </div>
                                    ))}
                                    {(!order.items || order.items.length === 0) && (
                                        <div className="text-rose-500 font-bold text-sm italic py-2">
                                            [WARN] No items found in DB for this order.
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Delivery & Logistics */}
                            <div className="lg:col-span-1 space-y-4">
                                <h4 className="text-sm font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                                    <Truck className="w-4 h-4 text-purple-400" /> Delivery Route
                                </h4>
                                <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-5 rounded-2xl border border-indigo-100/50">
                                    <div className="flex items-center gap-2 mb-3">
                                        <p className="font-black text-gray-900 leading-tight">Customer: {order.user_id ? `Account #${order.user_id}` : 'Guest'}</p>
                                    </div>
                                    <div className="bg-white p-4 rounded-xl border border-indigo-100 shadow-sm mb-4">
                                        <p className="text-xs font-black text-indigo-600 uppercase tracking-widest mb-2">Shipping Address</p>
                                        <p className="text-gray-900 font-bold text-sm leading-relaxed">{order.address || 'Address not captured in database.'}</p>
                                    </div>
                                    <div className="flex items-center gap-2 text-indigo-600 font-bold text-xs uppercase tracking-widest py-2 px-3 bg-white rounded-lg border border-indigo-100 shadow-sm w-fit">
                                        Priority: Normal
                                    </div>
                                </div>
                            </div>

                            {/* Action Bar based on State Machine */}
                            <div className="lg:col-span-1 space-y-4">
                                <h4 className="text-sm font-bold text-gray-400 uppercase tracking-widest">Fulfillment Actions</h4>

                                <div className="pt-2 flex flex-wrap gap-3 mt-6">
                                    {order.order_status === 'Order Received' && (
                                        <button onClick={() => handleStatusUpdate(order.id, 'Processing')} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-bold text-sm transition-colors shadow-sm shadow-blue-200 flex items-center gap-2">
                                            <Clock className="w-4 h-4" /> Acknowledge (Start Processing)
                                        </button>
                                    )}
                                    {order.order_status === 'Processing' && (
                                        <button onClick={() => handleStatusUpdate(order.id, 'Packed')} className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2.5 rounded-xl font-bold text-sm transition-colors shadow-sm shadow-purple-200 flex items-center gap-2">
                                            <PackageOpen className="w-4 h-4" /> Ready for Pickup (Mark Packed)
                                        </button>
                                    )}
                                    {order.order_status === 'Packed' && (
                                        <button onClick={() => handleStatusUpdate(order.id, 'Shipped')} className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl font-bold text-sm transition-colors shadow-sm shadow-indigo-200 flex items-center gap-2">
                                            <Truck className="w-4 h-4" /> Logistics Dispatch (Ship)
                                        </button>
                                    )}
                                    {order.order_status === 'Shipped' && (
                                        <button onClick={() => handleStatusUpdate(order.id, 'Delivered')} className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-xl font-bold text-sm transition-colors shadow-sm shadow-emerald-200 flex items-center gap-2">
                                            <CheckCircle2 className="w-4 h-4" /> Mark as Arrived (Delivered)
                                        </button>
                                    )}
                                </div>

                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
