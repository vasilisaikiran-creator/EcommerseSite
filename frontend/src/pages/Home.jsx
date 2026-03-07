import React, { useState, useEffect } from 'react';
import ProductCard from '../components/ProductCard';
import { Filter, Search, Loader2, ArrowRight } from 'lucide-react';
import { API_BASE_URL } from '../api/config';

export default function Home() {
    const [searchTerm, setSearchTerm] = useState('');
    const [activeCategory, setActiveCategory] = useState('All');
    const [products, setProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        document.title = "Vasili's Kitchen | A taste of Village foods";
        const fetchProducts = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/api/products`);
                if (!response.ok) throw new Error('Failed to fetch products');
                const data = await response.json();
                setProducts(data);
            } catch (err) {
                console.error('Fetch error for URL:', `${API_BASE_URL}/api/products`, err);
                setError(`Failed to connect to: ${API_BASE_URL || '(Internal Proxy)'}. Error: ${err.message}`);
            } finally {
                setIsLoading(false);
            }
        };
        fetchProducts();
    }, []);

    const categories = ['All', ...new Set(products.map(p => p.category))];

    const filteredProducts = products.filter((product) => {
        const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = activeCategory === 'All' || product.category === activeCategory;
        return matchesSearch && matchesCategory;
    });

    return (
        <div className="py-8 spices-pattern min-h-screen">
            {/* Hero Section */}
            <div className="mb-16 relative overflow-hidden rounded-[3rem] bg-gray-900 shadow-2xl shadow-orange-900/20 group h-[600px]">
                <div className="absolute inset-0 group-hover:opacity-90 transition-opacity duration-700">
                    <img
                        src="/assets/spices_banner.png"
                        alt="Village Spices"
                        className="w-full h-full object-cover transform transition-transform duration-[3000ms] group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent"></div>
                </div>

                <div className="relative z-10 h-full flex flex-col justify-center px-12 sm:px-16 max-w-4xl">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-orange-300 text-xs font-black uppercase tracking-[0.3em] mb-8 w-fit translate-y-4 opacity-0 animate-[fade-in_0.8s_ease-out_forwards]">
                        <span className="flex h-2 w-2 rounded-full bg-orange-400"></span>
                        Traditional Village Crafts
                    </div>
                    <h1 className="text-6xl sm:text-8xl font-black text-white mb-8 tracking-tighter leading-[0.9] drop-shadow-2xl translate-y-4 opacity-0 animate-[fade-in_0.8s_ease-out_0.2s_forwards]">
                        The <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-300 to-orange-200">Soul</span> of <br /> Spices.
                    </h1>
                    <p className="text-xl text-gray-200 font-medium max-w-xl drop-shadow-lg mb-12 translate-y-4 opacity-0 animate-[fade-in_0.8s_ease-out_0.4s_forwards]">
                        Indulge in authentic village-style cooking where every pinch of spice tells a story of heritage and handcrafted excellence.
                    </p>
                    <div className="flex flex-wrap gap-4 translate-y-4 opacity-0 animate-[fade-in_0.8s_ease-out_0.6s_forwards]">
                        <button className="px-10 py-5 bg-orange-600 text-white font-black rounded-2xl shadow-xl shadow-orange-600/30 hover:bg-white hover:text-gray-900 transition-all duration-300 hover:-translate-y-1 active:scale-95">
                            Order the Feast
                        </button>
                    </div>
                </div>
            </div>

            {/* Search and Filters */}
            <div className="bg-white/80 backdrop-blur-md p-6 rounded-3xl shadow-sm border border-gray-100 mb-12 flex flex-col md:flex-row gap-6 items-center justify-between">
                <div className="relative w-full md:w-96 group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Search className="h-5 w-5 text-gray-400 group-focus-within:text-orange-600 transition-colors duration-300" />
                    </div>
                    <input
                        type="text"
                        className="block w-full pl-11 pr-4 py-3.5 bg-gray-50/50 border border-gray-200 rounded-2xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-300 shadow-sm"
                        placeholder="Search for your favorite food..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 w-full md:w-auto scrollbar-hide">
                    {categories.map((category) => (
                        <button
                            key={category}
                            onClick={() => setActiveCategory(category)}
                            className={`whitespace-nowrap px-6 py-2.5 rounded-full font-semibold text-sm transition-all duration-300 shadow-sm ${activeCategory === category
                                ? 'bg-orange-600 text-white shadow-orange-900/20 scale-105'
                                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-900'
                                }`}
                        >
                            {category}
                        </button>
                    ))}
                </div>
            </div>

            {/* Product Grid */}
            {isLoading ? (
                <div className="flex justify-center py-20">
                    <Loader2 className="w-12 h-12 text-orange-600 animate-spin" />
                </div>
            ) : error ? (
                <div className="text-center py-20 bg-rose-50 rounded-3xl border border-rose-100 p-8">
                    <h3 className="text-rose-800 font-bold text-xl mb-2">Catalogue Sync Failed</h3>
                    <p className="text-rose-600">{error}</p>
                </div>
            ) : filteredProducts.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                    {filteredProducts.map((product) => (
                        <div key={product.id}>
                            <ProductCard product={product} />
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-20 bg-white/50 backdrop-blur-sm rounded-3xl border border-gray-100 border-dashed">
                    <p className="text-2xl font-bold text-gray-400">No products match your recipe search.</p>
                </div>
            )}

            {/* About Vasili's Kitchen Section */}
            <div className="mt-32 mb-20 village-theme-bg rounded-[3.5rem] p-12 sm:p-20 text-white relative overflow-hidden group border border-white/10">
                <div className="absolute top-0 right-0 w-96 h-96 bg-orange-500/20 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2"></div>

                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                    <div className="space-y-8">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-orange-300 text-xs font-black uppercase tracking-widest">
                            Heritage & Tradition
                        </div>
                        <h2 className="text-5xl font-black tracking-tight leading-tight">Authentic Village Roots,<br /><span className="text-orange-400">Handcrafted Love.</span></h2>
                        <p className="text-gray-300 text-lg font-medium leading-relaxed">
                            Founded by <span className="text-white font-bold underline underline-offset-4 decoration-orange-400">Padmasaikiran Vasili</span>, we bring the forgotten flavors of rural kitchens to your table. Every spice is hand-ground, and every recipe is a legacy passed down through generations.
                        </p>
                        <div className="flex gap-6">
                            <div className="bg-white/5 backdrop-blur-sm p-6 rounded-3xl border border-white/10 flex-1">
                                <p className="text-3xl font-black text-orange-400 mb-1">100%</p>
                                <p className="text-xs font-bold text-gray-400 uppercase">Natural Spices</p>
                            </div>
                            <div className="bg-white/5 backdrop-blur-sm p-6 rounded-3xl border border-white/10 flex-1">
                                <p className="text-3xl font-black text-amber-400 mb-1">Traditional</p>
                                <p className="text-xs font-bold text-gray-400 uppercase">Clay Pot Cooking</p>
                            </div>
                        </div>
                        <a
                            href="https://www.linkedin.com/in/padmasaikiran-vasili-341800101"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-3 px-8 py-4 bg-white text-gray-900 font-black rounded-2xl hover:bg-orange-400 hover:text-white transition-all group/btn"
                        >
                            Connect with Founder
                            <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-2 transition-transform" />
                        </a>
                    </div>
                    <div className="relative">
                        <div className="absolute inset-0 bg-orange-600 rounded-[2.5rem] rotate-3 group-hover:rotate-6 transition-transform duration-500 opacity-20"></div>
                        <img
                            src="/assets/village_bg.png"
                            alt="Traditional Village Kitchen"
                            className="relative z-10 w-full h-[500px] object-cover rounded-[2.5rem] shadow-2xl border-4 border-white/10 transform transition-transform duration-700 group-hover:scale-[1.02]"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
