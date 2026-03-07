import React, { useState, useEffect } from 'react';
import { Package, IndianRupee, TrendingUp, Users, Plus, Edit2, Trash2, Box, Loader2, X, Image as ImageIcon } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useNotificationStore } from '../store/notificationStore';
import { API_BASE_URL } from '../api/config';

export default function AdminDashboard() {
    const [activeTab, setActiveTab] = useState('overview');
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentProduct, setCurrentProduct] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price_inr: '',
        category: 'Main Course',
        image_url: '',
        stock: ''
    });

    const { token } = useAuthStore();
    const { addNotification } = useNotificationStore();

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const [productsRes, ordersRes] = await Promise.all([
                fetch(`${API_BASE_URL}/api/products`),
                fetch(`${API_BASE_URL}/api/orders`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                })
            ]);

            if (productsRes.ok && ordersRes.ok) {
                const [fetchedProducts, fetchedOrders] = await Promise.all([
                    productsRes.json(),
                    ordersRes.json()
                ]);
                setProducts(fetchedProducts);
                setOrders(fetchedOrders);
            }
        } catch (err) {
            console.error("Error fetching admin data:", err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        document.title = "Admin Console | FoodStore";
        fetchData();
    }, []);

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this product?')) return;
        try {
            const res = await fetch(`${API_BASE_URL}/api/products/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                addNotification({ type: 'success', title: 'Deleted', message: 'Product removed successfully.' });
                fetchData();
            }
        } catch (_) {
            addNotification({ type: 'error', title: 'Error', message: 'Failed to delete product.' });
        }
    };

    const handleOpenModal = (product = null) => {
        if (product) {
            setCurrentProduct(product);
            setFormData({
                name: product.name,
                description: product.description,
                price_inr: product.price_inr,
                category: product.category,
                image_url: product.image_url,
                stock: product.stock
            });
        } else {
            setCurrentProduct(null);
            setFormData({
                name: '',
                description: '',
                price_inr: '',
                category: 'Main Course',
                image_url: '',
                stock: ''
            });
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setCurrentProduct(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const method = currentProduct ? 'PUT' : 'POST';
        const url = currentProduct
            ? `${API_BASE_URL}/api/products/${currentProduct.id}`
            : `${API_BASE_URL}/api/products`;

        try {
            const res = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                addNotification({
                    type: 'success',
                    title: 'Success',
                    message: `Product ${currentProduct ? 'updated' : 'added'} successfully.`
                });
                handleCloseModal();
                fetchData();
            }
        } catch (_) {
            addNotification({ type: 'error', title: 'Error', message: 'Operation failed.' });
        }
    };

    // Calculate dynamic metrics based on real order logic
    const totalRevenue = orders.reduce((sum, order) => sum + parseFloat(order.total_amount), 0);
    const todaysOrdersCount = orders.length; // Simplified for demo instead of date filtering

    const metrics = [
        { id: 1, name: 'Total Revenue', value: `₹${totalRevenue.toLocaleString('en-IN')}`, change: '+12.5%', icon: IndianRupee, color: 'text-emerald-600', bg: 'bg-emerald-100' },
        { id: 2, name: 'Orders Total', value: todaysOrdersCount.toString(), change: '+18.2%', icon: Package, color: 'text-indigo-600', bg: 'bg-indigo-100' },
        { id: 3, name: 'Monthly Sales', value: '3,842', change: '-4.1%', icon: TrendingUp, color: 'text-rose-600', bg: 'bg-rose-100' }, // Static for demo
        { id: 4, name: 'Active Customers', value: '2,845', change: '+24.5%', icon: Users, color: 'text-blue-600', bg: 'bg-blue-100' }, // Static for demo
    ];

    if (isLoading) {
        return (
            <div className="flex justify-center items-center py-32">
                <Loader2 className="w-12 h-12 text-indigo-600 animate-spin" />
            </div>
        );
    }

    return (
        <div className="py-8">
            <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight">Admin Dashboard</h1>
                    <p className="text-gray-500 mt-1">Manage your store, view metrics, and track orders from DB.</p>
                </div>
                <div className="mt-4 sm:mt-0 flex gap-2 overflow-x-auto pb-2 sm:pb-0 scrollbar-hide">
                    {['overview', 'products', 'orders'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-5 py-2.5 rounded-xl font-bold text-sm capitalize transition-all duration-300 ${activeTab === tab
                                ? 'bg-gray-900 text-white shadow-lg shadow-gray-900/20'
                                : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
                                }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
            </div>

            {/* --- OVERVIEW TAB --- */}
            {activeTab === 'overview' && (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {/* Metrics Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {metrics.map((metric) => (
                            <div key={metric.id} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="text-sm font-semibold text-gray-500 mb-1">{metric.name}</p>
                                        <p className="text-3xl font-black text-gray-900 tracking-tight">{metric.value}</p>
                                    </div>
                                    <div className={`p-3 rounded-2xl ${metric.bg}`}>
                                        <metric.icon className={`w-6 h-6 ${metric.color}`} />
                                    </div>
                                </div>
                                <div className="mt-4 flex items-center text-sm font-semibold">
                                    <span className={metric.change.startsWith('+') ? 'text-emerald-600' : 'text-rose-600'}>
                                        {metric.change}
                                    </span>
                                    <span className="text-gray-400 ml-2">vs last month</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Recent Orders Preview */}
                    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                        <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                            <h3 className="text-lg font-bold text-gray-900">Recent Orders DB Sync</h3>
                            <button onClick={() => setActiveTab('orders')} className="text-sm font-semibold text-indigo-600 hover:text-indigo-800 transition-colors">
                                View All →
                            </button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50">
                                        <th className="px-6 py-4">Order ID</th>
                                        <th className="px-6 py-4">Amount</th>
                                        <th className="px-6 py-4">Payment</th>
                                        <th className="px-6 py-4">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {orders.slice(0, 5).map((order) => (
                                        <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="px-6 py-4 font-bold text-gray-900">#{order.id}</td>
                                            <td className="px-6 py-4 font-bold text-gray-900">{order.currency} {order.total_amount}</td>
                                            <td className="px-6 py-4 font-bold text-emerald-600">{order.payment_status}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-3 py-1 text-xs font-bold rounded-full ${order.order_status === 'Delivered' ? 'bg-emerald-100 text-emerald-700' :
                                                    order.order_status === 'Processing' ? 'bg-blue-100 text-blue-700' :
                                                        order.order_status === 'Packed' ? 'bg-amber-100 text-amber-700' :
                                                            'bg-gray-100 text-gray-700'
                                                    }`}>
                                                    {order.order_status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                    {orders.length === 0 && (
                                        <tr><td colSpan="4" className="text-center py-6 text-gray-500">No orders placed yet.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* --- PRODUCTS TAB --- */}
            {activeTab === 'products' && (
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                        <h3 className="text-lg font-bold text-gray-900">Product Catalog Sync</h3>
                        <button
                            onClick={() => handleOpenModal()}
                            className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-xl font-bold text-sm hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200"
                        >
                            <Plus className="w-4 h-4" /> Add Product
                        </button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50">
                                    <th className="px-6 py-4">ID</th>
                                    <th className="px-6 py-4">Product Name</th>
                                    <th className="px-6 py-4">Category</th>
                                    <th className="px-6 py-4">Price (INR)</th>
                                    <th className="px-6 py-4">Stock Limit</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {products.map((product) => (
                                    <tr key={product.id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-6 py-4 font-bold text-gray-500">{product.id}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-4">
                                                <img src={product.image_url} alt={product.name} className="w-12 h-12 rounded-lg object-cover border border-gray-200" />
                                                <span className="font-bold text-gray-900">{product.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-gray-600 font-medium">{product.category}</td>
                                        <td className="px-6 py-4 font-bold text-gray-900">₹{product.price_inr}</td>
                                        <td className="px-6 py-4 text-gray-600 font-medium">
                                            <div className="flex items-center gap-2">
                                                <Box className="w-4 h-4 text-gray-400" /> {product.stock}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-3">
                                                <button
                                                    onClick={() => handleOpenModal(product)}
                                                    className="text-gray-400 hover:text-indigo-600 transition-colors"
                                                >
                                                    <Edit2 className="w-5 h-5" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(product.id)}
                                                    className="text-gray-400 hover:text-rose-600 transition-colors"
                                                >
                                                    <Trash2 className="w-5 h-5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Add/Edit Product Modal */}
                    {isModalOpen && (
                        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-in fade-in duration-300">
                            <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                                <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                                    <h2 className="text-2xl font-black text-gray-900 tracking-tight">
                                        {currentProduct ? 'Edit Product' : 'Add New Product'}
                                    </h2>
                                    <button onClick={handleCloseModal} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
                                        <X className="w-6 h-6 text-gray-500" />
                                    </button>
                                </div>
                                <form onSubmit={handleSubmit} className="p-8 space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-700 uppercase tracking-widest pl-1">Product Name</label>
                                            <input
                                                required
                                                type="text"
                                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                                                placeholder="Classic Cheeseburger"
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-700 uppercase tracking-widest pl-1">Category</label>
                                            <select
                                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all appearance-none bg-white"
                                                value={formData.category}
                                                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                            >
                                                <option>Main Course</option>
                                                <option>Beverages</option>
                                                <option>Desserts</option>
                                                <option>Snacks</option>
                                            </select>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-700 uppercase tracking-widest pl-1">Price (INR)</label>
                                            <div className="relative">
                                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">₹</span>
                                                <input
                                                    required
                                                    type="number"
                                                    className="w-full pl-8 pr-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                                                    placeholder="299"
                                                    value={formData.price_inr}
                                                    onChange={(e) => setFormData({ ...formData, price_inr: e.target.value })}
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-700 uppercase tracking-widest pl-1">Stock Amount</label>
                                            <input
                                                required
                                                type="number"
                                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                                                placeholder="50"
                                                value={formData.stock}
                                                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                                            />
                                        </div>
                                        <div className="md:col-span-2 space-y-2">
                                            <label className="text-sm font-bold text-gray-700 uppercase tracking-widest pl-1">Image URL</label>
                                            <div className="flex gap-4">
                                                <div className="relative flex-1">
                                                    <ImageIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                                                    <input
                                                        required
                                                        type="url"
                                                        className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                                                        placeholder="https://images.unsplash.com/..."
                                                        value={formData.image_url}
                                                        onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                                                    />
                                                </div>
                                                {formData.image_url && (
                                                    <img src={formData.image_url} alt="Preview" className="w-12 h-12 rounded-xl object-cover border border-gray-100" />
                                                )}
                                            </div>
                                        </div>
                                        <div className="md:col-span-2 space-y-2">
                                            <label className="text-sm font-bold text-gray-700 uppercase tracking-widest pl-1">Description</label>
                                            <textarea
                                                required
                                                rows="3"
                                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                                                placeholder="Describe the dish..."
                                                value={formData.description}
                                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                            ></textarea>
                                        </div>
                                    </div>
                                    <div className="flex gap-4 pt-4">
                                        <button
                                            type="button"
                                            onClick={handleCloseModal}
                                            className="flex-1 py-4 px-6 border border-gray-200 text-gray-600 font-bold rounded-2xl hover:bg-gray-50 transition-colors"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            className="flex-1 py-4 px-6 bg-indigo-600 text-white font-black rounded-2xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-colors active:scale-95 transform"
                                        >
                                            {currentProduct ? 'Save Changes' : 'Create Product'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* --- ORDERS TAB --- */}
            {activeTab === 'orders' && (
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/50">
                        <h3 className="text-lg font-bold text-gray-900">Live Global Orders Dashboard</h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-50">
                                    <th className="px-6 py-4">Order Record #</th>
                                    <th className="px-6 py-4">Purchase Date</th>
                                    <th className="px-6 py-4">Amount</th>
                                    <th className="px-6 py-4">Payment</th>
                                    <th className="px-6 py-4">Status Fulfillment</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {orders.map((order) => (
                                    <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="font-bold text-gray-900 tracking-tight">ORD-{order.id}</div>
                                            <div className="text-[10px] text-gray-400 font-bold uppercase truncate max-w-[150px]">{order.address || 'Standard Delivery'}</div>
                                        </td>
                                        <td className="px-6 py-4 font-bold text-gray-500">
                                            {new Date(order.created_at).toLocaleString()}
                                        </td>
                                        <td className="px-6 py-4 text-gray-900 font-bold">
                                            {order.currency} {order.total_amount}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`text-sm font-bold ${order.payment_status === 'Paid' ? 'text-emerald-600' : 'text-amber-600'}`}>
                                                {order.payment_status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="font-bold text-gray-700 bg-gray-100 py-1.5 px-3 rounded-md">{order.order_status}</span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
