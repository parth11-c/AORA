/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Heart, ShoppingBag, Check, Shield, Globe, Star, Sparkles, Ruler } from 'lucide-react';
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
  const [sizeError, setSizeError] = useState(false);
  const [added, setAdded] = useState(false);

  // Set default selection when product changes
  useEffect(() => {
    if (product) {
      setSelectedSize(''); // Do not preselect size
      setSelectedColor(product.colors[0] || 'Default');
      setSizeError(false);
      setAdded(false);
    }
  }, [product]);

  const handleAddClick = () => {
    if (!product) return;
    if (!selectedSize) {
      setSizeError(true);
      return;
    }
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
                  <div className="space-y-5 mb-6">
                    {/* Size selector */}
                    <div className="space-y-2.5">
                      <div className="flex justify-between items-center text-[11px] font-sans font-bold tracking-widest text-neutral-900 uppercase">
                        <span>SIZE: {selectedSize ? selectedSize : (sizeError ? <span className="text-red-600 font-bold">SELECT A SIZE</span> : '')}</span>
                        <span className="flex items-center gap-1 text-[11px] font-sans text-neutral-800 hover:text-black font-semibold underline cursor-pointer">
                          <Ruler className="w-3.5 h-3.5" /> Size Guide
                        </span>
                      </div>

                      {/* Circular Size Buttons */}
                      <div className="flex gap-2.5 flex-wrap items-center">
                        {product.sizes.map((sz) => {
                          const isSelected = selectedSize === sz;
                          return (
                            <button
                              key={sz}
                              type="button"
                              onClick={() => {
                                setSelectedSize(sz);
                                setSizeError(false);
                              }}
                              className={`w-11 h-11 rounded-full border flex items-center justify-center font-sans text-xs transition-all duration-200 cursor-pointer ${
                                isSelected
                                  ? 'border-2 border-black bg-white text-black font-bold shadow-sm scale-105'
                                  : sizeError
                                  ? 'border-red-400 bg-red-50/40 text-neutral-900 hover:border-black font-medium'
                                  : 'border-neutral-300 bg-white text-neutral-900 hover:border-black font-medium'
                              }`}
                            >
                              {sz}
                            </button>
                          );
                        })}
                      </div>

                      {sizeError && (
                        <div className="p-2 bg-red-50 border border-red-200 text-red-700 text-[11px] font-mono font-medium">
                          PLEASE SELECT A SIZE BEFORE ADDING TO BAG.
                        </div>
                      )}
                    </div>

                    {/* Color Options */}
                    <div className="space-y-2.5">
                      <div className="text-[11px] font-sans font-bold tracking-widest text-neutral-900 uppercase text-left">
                        COLOR: {selectedColor.toUpperCase()}
                      </div>
                      <div className="flex gap-2.5 flex-wrap items-center">
                        {product.colors.map((color, idx) => {
                          const thumbImg = product.images?.[idx] || product.images?.[0] || product.image;
                          const isSelected = selectedColor === color;
                          return (
                            <button
                              key={color}
                              type="button"
                              onClick={() => setSelectedColor(color)}
                              className={`w-14 h-16 border overflow-hidden transition-all duration-200 cursor-pointer relative bg-neutral-100 ${
                                isSelected
                                  ? 'border-2 border-black shadow-md ring-1 ring-black/10'
                                  : 'border-neutral-200 hover:border-neutral-400 opacity-75 hover:opacity-100'
                              }`}
                              title={color}
                            >
                              <img
                                src={thumbImg}
                                alt={color}
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                              {isSelected && (
                                <div className="absolute inset-0 border-2 border-black pointer-events-none" />
                              )}
                            </button>
                          );
                        })}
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
