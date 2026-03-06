import React from 'react';
import { useCartStore } from '../store/cartStore';

export default function ProductCard({ product }) {
    const addToCart = useCartStore((state) => state.addToCart);
    const formatPrice = useCartStore((state) => state.formatPrice);

    return (
        <div className="bg-white/80 backdrop-blur-sm group rounded-[2rem] p-6 transition-all duration-500 hover:shadow-[0_20px_50px_rgba(234,88,12,0.15)] border border-orange-50/50 flex flex-col h-full relative overflow-hidden">
            {/* Category Badge */}
            <span className="absolute top-6 left-6 z-20 bg-orange-600/90 backdrop-blur-sm text-[10px] font-black uppercase tracking-[0.2em] text-white px-4 py-1.5 rounded-full shadow-lg shadow-orange-600/20">
                {product.category}
            </span>

            <div className="relative aspect-square mb-6 overflow-hidden rounded-2xl bg-orange-50/30">
                <img
                    src={product.image_url}
                    alt={product.name}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-orange-900/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            </div>

            <div className="flex flex-col flex-grow">
                <div className="flex justify-between items-start mb-3">
                    <h3 className="text-xl font-black text-gray-900 leading-tight tracking-tight">
                        {product.name}
                    </h3>
                </div>

                <p className="text-gray-500 text-sm leading-relaxed mb-6 line-clamp-2 font-medium">
                    {product.description}
                </p>

                <div className="mt-auto flex items-center justify-between gap-4">
                    <span className="text-2xl font-black text-orange-600">
                        {formatPrice(product.price_inr)}
                    </span>
                    <button
                        onClick={() => addToCart(product)}
                        className="px-6 py-3.5 text-xs font-black uppercase tracking-widest text-white transition-all duration-300 bg-gray-900 rounded-xl hover:bg-orange-600 hover:shadow-xl hover:shadow-orange-200 active:scale-[0.95]"
                    >
                        Add
                    </button>
                </div>
            </div>
        </div>
    );
}
