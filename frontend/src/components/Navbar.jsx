import React from 'react';
import { Link } from 'react-router-dom';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';
import { ShoppingCart, LogIn, LogOut, Store, Shield, PackageOpen, User } from 'lucide-react';

export default function Navbar() {
    const { cart } = useCartStore();
    const { isAuthenticated, user, logout } = useAuthStore();
    const cartItemCount = cart.reduce((total, item) => total + item.quantity, 0);

    return (
        <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-20">

                    <Link to="/" className="flex items-center space-x-3 group">
                        <div className="p-2.5 bg-orange-600 rounded-xl group-hover:bg-gray-900 transition-colors duration-300 shadow-md shadow-orange-100">
                            <Store className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-xl font-black text-gray-900 tracking-tighter leading-tight">Vasili's</span>
                            <span className="text-xl font-black text-orange-600 tracking-tighter leading-tight -mt-1">Kitchen</span>
                        </div>
                    </Link>

                    {/* Right Navigation */}
                    <div className="flex items-center gap-6 sm:gap-8">
                        {/* Admin/Warehouse Links - Role Based */}
                        {isAuthenticated && (
                            <div className="hidden md:flex items-center space-x-4 border-r border-gray-200 pr-8">
                                {(user?.role === 'admin') && (
                                    <Link to="/admin" className="text-gray-500 hover:text-orange-600 font-semibold transition-colors duration-200 flex items-center gap-1.5 text-sm">
                                        <Shield className="w-4 h-4" /> Admin
                                    </Link>
                                )}
                                {(user?.role === 'warehouse' || user?.role === 'admin') && (
                                    <Link to="/warehouse" className="text-gray-500 hover:text-orange-600 font-semibold transition-colors duration-200 flex items-center gap-1.5 text-sm">
                                        <PackageOpen className="w-4 h-4" /> Warehouse
                                    </Link>
                                )}
                            </div>
                        )}

                        {/* Login/Logout/Profile Link */}
                        {isAuthenticated ? (
                            <div className="flex items-center gap-4">
                                <Link to="/profile" className="flex items-center gap-2 text-gray-700 hover:text-orange-600 font-bold transition-colors duration-200">
                                    <div className="w-8 h-8 bg-orange-100 text-orange-700 rounded-full flex items-center justify-center text-xs">
                                        {user?.name?.charAt(0).toUpperCase()}
                                    </div>
                                    <span className="hidden sm:inline">{user?.name}</span>
                                </Link>
                                <button onClick={logout} className="flex items-center space-x-2 text-rose-600 text-sm hover:text-rose-700 font-bold transition-colors duration-200 md:block hidden">
                                    <div className="flex items-center gap-2">
                                        <LogOut className="w-4 h-4" />
                                        <span>Log out</span>
                                    </div>
                                </button>
                            </div>
                        ) : (
                            <Link to="/login" className="flex items-center space-x-2 text-gray-600 hover:text-indigo-600 font-semibold transition-colors duration-200 md:block hidden">
                                <div className="flex items-center gap-2">
                                    <LogIn className="w-5 h-5" />
                                    <span>Login</span>
                                </div>
                            </Link>
                        )}

                        {/* Cart Icon */}
                        <Link to="/cart" className="relative p-2 text-gray-900 hover:text-orange-600 transition-colors duration-200 group bg-gray-50 hover:bg-orange-50 rounded-xl">
                            <ShoppingCart className="w-6 h-6" />
                            {cartItemCount > 0 && (
                                <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-orange-600 shadow-md border-[3px] border-white text-[11px] font-black text-white group-hover:scale-110 transition-transform duration-300">
                                    {cartItemCount}
                                </span>
                            )}
                        </Link>
                    </div>

                </div>
            </div>
        </nav>
    );
}
