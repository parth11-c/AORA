/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Heart, ShoppingBag, Check, Shield, Globe, Star, Sparkles } from 'lucide-react';
import { Product } from '../data';

interface ProductDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
  onAddToCart: (product: Product, size: string, color: string) => void;
  onAddToWishlist: (product: Product) => void;
  isWishlisted: boolean;
}

export function ProductDetailModal({
  isOpen,
  onClose,
  product,
  onAddToCart,
  onAddToWishlist,
  isWishlisted
}: ProductDetailModalProps) {
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [added, setAdded] = useState(false);

  // Set default selection when product changes
  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[0] || 'M');
      setSelectedColor(product.colors[0] || 'Default');
      setAdded(false);
    }
  }, [product]);

  const handleAddClick = () => {
    if (!product) return;
    onAddToCart(product, selectedSize, selectedColor);
    setAdded(true);
    setTimeout(() => {
      setAdded(false);
      onClose();
    }, 1200);
  };

  return (
    <AnimatePresence>
      {isOpen && product && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 z-[80] pointer-events-auto"
          />

          {/* Modal Container */}
          <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-6 overflow-y-auto pointer-events-none">
            <motion.div
              initial={{ scale: 0.93, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.93, y: 15, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="bg-white text-black w-full max-w-4xl rounded-none overflow-hidden shadow-2xl flex flex-col md:grid md:grid-cols-12 pointer-events-auto max-h-[90vh] md:max-h-[85vh] border border-neutral-200/50"
            >
              {/* Product Gallery (Left) */}
              <div className="md:col-span-6 bg-neutral-50 relative h-64 md:h-full min-h-[250px] overflow-hidden border-b md:border-b-0 md:border-r border-neutral-200/50">
                <img 
                  src={product.image} 
                  alt={product.name} 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                
                {/* Visual Category Badge */}
                <div className="absolute top-4 left-4 bg-black text-white px-3 py-1 text-[9px] font-mono tracking-widest uppercase rounded-none">
                  {product.category.replace('-', ' ')}
                </div>
              </div>

              {/* Product Details (Right) */}
              <div className="md:col-span-6 flex flex-col justify-between p-6 md:p-8 overflow-y-auto max-h-[50vh] md:max-h-full bg-white">
                <div>
                  {/* Close and wishlist header row */}
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-[10px] font-mono tracking-widest text-[#B58A3D] uppercase font-bold flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-[#B58A3D]" /> BHƎИDƎ HAUTE ARCHIVE
                    </span>
                    <button 
                      onClick={onClose}
                      className="p-1.5 bg-neutral-50 hover:bg-neutral-900 hover:text-white rounded-none transition border border-neutral-200/30 cursor-pointer"
                      aria-label="Close details"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <h3 className="text-lg md:text-xl font-display font-bold text-neutral-900 tracking-wider uppercase mb-1.5 text-left">
                    {product.name}
                  </h3>
                  <div className="flex items-baseline gap-3 mb-4">
                    <span className="text-lg font-mono font-bold text-black">${product.price}</span>
                    <span className="text-[10px] text-neutral-400 font-mono">DUTY & TAX INCLUDED</span>
                  </div>

                  <p className="text-xs font-sans text-neutral-600 leading-relaxed mb-6 text-left">
                    {product.description}
                  </p>

                  {/* Attributes Configuration */}
                  <div className="space-y-4 mb-6">
                    {/* Size selector */}
                    <div>
                      <div className="flex justify-between text-[10px] font-mono text-neutral-500 uppercase font-bold mb-2">
                        <span>SELECT SIZE</span>
                        <span className="text-neutral-400">SIZING RUNS LOOSE</span>
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        {product.sizes.map((sz) => (
                          <button
                            key={sz}
                            onClick={() => setSelectedSize(sz)}
                            className={`px-3 py-2 border text-xs font-mono font-medium rounded-none transition cursor-pointer ${
                              selectedSize === sz
                                ? 'bg-black text-white border-black'
                                : 'bg-transparent text-neutral-700 border-neutral-200 hover:border-neutral-400'
                            }`}
                          >
                            {sz}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Color Options */}
                    <div>
                      <div className="text-[10px] font-mono text-neutral-500 uppercase font-bold mb-2 text-left">
                        SELECT COLORWAY
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        {product.colors.map((color) => (
                          <button
                            key={color}
                            onClick={() => setSelectedColor(color)}
                            className={`px-3 py-1.5 border text-xs font-mono rounded-none transition cursor-pointer ${
                              selectedColor === color
                                ? 'bg-black text-white border-black'
                                : 'bg-neutral-50 text-neutral-600 border-neutral-200 hover:border-neutral-400'
                            }`}
                          >
                            {color}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Premium Bullet specs */}
                  <div className="border-t border-neutral-100 pt-4 space-y-2 mb-6">
                    {product.details.map((detail, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-[11px] text-neutral-500 font-sans text-left">
                        <span className="text-[#B58A3D] font-bold">▪</span>
                        <span>{detail}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Foot actions */}
                <div className="flex gap-3 pt-4 border-t border-neutral-100 bg-white">
                  {/* Add to wishlist icon button */}
                  <button
                    onClick={() => onAddToWishlist(product)}
                    className={`p-3.5 border transition cursor-pointer ${
                      isWishlisted 
                        ? 'bg-red-500/5 border-red-200 text-red-500' 
                        : 'bg-transparent border-neutral-200 text-neutral-500 hover:bg-neutral-50 hover:text-black'
                    }`}
                    title={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                  >
                    <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
                  </button>

                  {/* Add to Cart button */}
                  <button
                    onClick={handleAddClick}
                    disabled={added}
                    className="flex-1 bg-neutral-900 text-white hover:bg-[#B58A3D] py-3.5 px-6 font-mono text-xs font-bold tracking-[0.15em] uppercase flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    {added ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-400" /> COUTURE RESERVED!
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4" /> ADD TO BAG
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
