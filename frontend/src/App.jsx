import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import Navbar from './components/Navbar';
import NotificationToast from './components/NotificationToast';

// Lazy loading pages for Phase 5 SEO/Speed Optimization
const Home = lazy(() => import('./pages/Home'));
const Cart = lazy(() => import('./pages/Cart'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const WarehouseDashboard = lazy(() => import('./pages/WarehouseDashboard'));
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const Profile = lazy(() => import('./pages/Profile'));

const LoadingFallback = () => (
  <div className="flex flex-col items-center justify-center min-h-[60vh]">
    <Loader2 className="w-12 h-12 text-indigo-600 animate-spin" />
    <span className="mt-4 text-sm font-bold text-gray-500 uppercase tracking-widest">Loading...</span>
  </div>
);

function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col font-sans bg-gray-50 text-gray-900 selection:bg-indigo-500/30">

        {/* Global Notifications System Component */}
        <NotificationToast />

        {/* Modern Navbar */}
        <Navbar />

        {/* Main Content Area */}
        <main className="flex-grow w-full relative">

          {/* Subtle background decoration */}
          <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80">
            <div className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-[#ff80b5] to-[#9089fc] opacity-20 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem] clip-path-polygon"></div>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <Suspense fallback={<LoadingFallback />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/warehouse" element={<WarehouseDashboard />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/profile" element={<Profile />} />
              </Routes>
            </Suspense>
          </div>

        </main>

        {/* Minimal Footer */}
        <footer className="mt-auto border-t border-gray-200/50 bg-white/50 backdrop-blur-md pb-8 pt-12 relative z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center sm:flex sm:items-center sm:justify-between">
            <div className="flex justify-center items-center space-x-2">
              <span className="text-xl font-black text-gray-900 tracking-tight">Vasili's Kitchen</span>
              <span className="text-xs font-bold text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100 uppercase tracking-widest hidden sm:block">A taste of Village foods</span>
            </div>
            <p className="mt-4 text-xs font-bold text-gray-400 sm:mt-0 tracking-widest uppercase">
              &copy; 2026 Vasili's Kitchen. Crafted with precision.
            </p>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
